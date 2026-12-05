import { PostRepository } from "../repositories/PostRepository";
import { SharePostRepository } from "../repositories/share-post.repository";
import type { SharePostInput } from "../schemas/share-post.schema";
import { AppError } from "../utils/AppError";
import { notifyConversationUpdated } from "../lib/chatEvents";

type RecipientResult = {
  recipientId: number;
  sent: boolean;
  reason?: "SELF" | "NO_CONVERSATION" | "NO_ACCESS" | "BLOCKED";
  messageId?: number;
};

export class SharePostService {
  constructor(
    private readonly sharePostRepository: SharePostRepository,
    private readonly postRepository: PostRepository,
  ) {}

  async sharePost(senderId: number, input: SharePostInput) {
    const visiblePost = await this.postRepository.findPostById(
      input.postId,
      senderId,
    );

    if (!visiblePost) {
      throw new AppError("Post not found or unavailable", 404);
    }

    const post = await this.sharePostRepository.findPostForSharing(input.postId);
    if (!post) {
      throw new AppError("Post not found", 404);
    }

    if (post.is_close_friends) {
      throw new AppError("Close Friends posts cannot be shared", 403);
    }

    const postOwnerId = post.user_id;
    const postOwnerIsPrivate = post.user.is_private;
    const results: RecipientResult[] = [];

    for (const recipientId of input.recipientIds) {
      if (recipientId === senderId) {
        results.push({
          recipientId,
          sent: false,
          reason: "SELF",
        });
        continue;
      }

      const isBlocked = await this.sharePostRepository.isBlockedEitherWay(
        senderId,
        recipientId,
      );

      if (isBlocked) {
        results.push({
          recipientId,
          sent: false,
          reason: "BLOCKED",
        });
        continue;
      }

      const conversation =
        await this.sharePostRepository.findExistingConversation(
          senderId,
          recipientId,
        );

      if (!conversation) {
        results.push({
          recipientId,
          sent: false,
          reason: "NO_CONVERSATION",
        });
        continue;
      }

      const recipientFollow = postOwnerIsPrivate
        ? await this.sharePostRepository.isAcceptedFollower(
            recipientId,
            postOwnerId,
          )
        : null;

      if (
        postOwnerIsPrivate &&
        recipientId !== postOwnerId &&
        recipientFollow?.status !== "ACCEPTED"
      ) {
        results.push({
          recipientId,
          sent: false,
          reason: "NO_ACCESS",
        });
        continue;
      }

      const message = await this.sharePostRepository.createPostMessage(
        conversation.id,
        senderId,
        post.id,
      );
      notifyConversationUpdated(senderId, recipientId);
      notifyConversationUpdated(recipientId, senderId);

      results.push({
        recipientId,
        sent: true,
        messageId: message.id,
      });
    }

    return {
      postId: post.id,
      results,
    };
  }
}
