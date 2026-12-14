import { AppError } from "../utils/AppError";
import { CommentRepository } from "../repositories/comment.repository";
import { NotificationsService } from "./notifications.service";
import { prisma } from "../lib/prisma";

export class CommentService {
  constructor(
    private readonly commentRepository: CommentRepository,
    private readonly notificationsService: NotificationsService,
  ) {}

  async listComments(postId: number, viewerId: number, page: number, limit: number) {
    await this.ensureVisiblePost(postId, viewerId);
    return this.commentRepository.listComments(postId, viewerId, (page - 1) * limit, limit);
  }

  async createComment(postId: number, userId: number, content: string) {
    const post = await this.ensureVisiblePost(postId, userId);
    if (post.comments_disabled) throw new AppError("Comments are disabled for this post", 403);
    const comment = await prisma.$transaction(async (tx) => {
      const createdComment = await this.commentRepository.createComment(
        postId,
        userId,
        content,
        tx,
      );
      await this.notificationsService.createNotification(
        {
          recipientId: post.user_id,
          actorId: userId,
          type: "COMMENT",
          postId,
          commentId: createdComment.id,
        },
        tx,
      );
      return createdComment;
    });
    return {
      id: comment.id,
      content: comment.content,
      created_at: comment.created_at,
      author: {
        id: comment.user.id,
        user_name: comment.user.user_name,
        display_name: comment.user.profile?.display_name ?? null,
        profile_pic: comment.user.profile?.profile_pic ?? null,
      },
      likeCount: 0,
      isLiked: false,
      totalCount: await this.commentCountAfterCreate(postId),
    };
  }

  async listReplies(
    parentCommentId: number,
    viewerId: number,
    page: number,
    limit: number,
  ) {
    const parent = await this.getExistingComment(parentCommentId);
    await this.ensureVisiblePost(parent.post_id, viewerId);
    return this.commentRepository.listReplies(
      parentCommentId,
      viewerId,
      (page - 1) * limit,
      limit,
    );
  }

  async createReply(parentCommentId: number, userId: number, content: string) {
    const parent = await this.getExistingComment(parentCommentId);
    const post = await this.ensureVisiblePost(parent.post_id, userId);
    if (post.comments_disabled) {
      throw new AppError("Comments are disabled for this post", 403);
    }

    const reply = await prisma.$transaction(async (tx) => {
      const createdReply = await this.commentRepository.createComment(
        parent.post_id,
        userId,
        content,
        tx,
        parentCommentId,
      );
      await this.notificationsService.createNotification(
        {
          recipientId: parent.user_id,
          actorId: userId,
          type: "COMMENT",
          postId: parent.post_id,
          commentId: createdReply.id,
        },
        tx,
      );
      return createdReply;
    });

    return {
      id: reply.id,
      content: reply.content,
      created_at: reply.created_at,
      author: {
        id: reply.user.id,
        user_name: reply.user.user_name,
        display_name: reply.user.profile?.display_name ?? null,
        profile_pic: reply.user.profile?.profile_pic ?? null,
      },
      likeCount: 0,
      isLiked: false,
      replyCount: await this.commentRepository.countReplies(parentCommentId),
    };
  }

  async deleteComment(commentId: number, userId: number) {
    const comment = await this.commentRepository.findComment(commentId);
    if (!comment) throw new AppError("Comment not found", 404);
    if (comment.user_id !== userId && comment.post.user_id !== userId) {
      throw new AppError("You are not allowed to delete this comment", 403);
    }
    await this.commentRepository.deleteComment(commentId);
  }

  async likeComment(commentId: number, userId: number) {
    const comment = await this.getExistingComment(commentId);
    await this.ensureVisiblePost(comment.post_id, userId);
    return this.commentRepository.addCommentLike(userId, commentId);
  }

  async unlikeComment(commentId: number, userId: number) {
    const comment = await this.getExistingComment(commentId);
    await this.ensureVisiblePost(comment.post_id, userId);
    return this.commentRepository.removeCommentLike(userId, commentId);
  }

  private async ensureVisiblePost(postId: number, viewerId: number) {
    const post = await this.commentRepository.getAccessiblePost(postId, viewerId);
    if (!post) throw new AppError("Post not found", 404);
    return post;
  }

  private async getExistingComment(commentId: number) {
    const comment = await this.commentRepository.findComment(commentId);
    if (!comment) {
      throw new AppError("Comment not found", 404);
    }
    return comment;
  }

  private async commentCountAfterCreate(postId: number): Promise<number> {
    return this.commentRepository.countComments(postId);
  }
}
