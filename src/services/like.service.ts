import { LikeRepository, type PostLikeState } from "../repositories/like.repository";
import { AppError } from "../utils/AppError";
import { prisma } from "../lib/prisma";
import { NotificationsService } from "./notifications.service";

export class LikeService {
  constructor(
    private readonly likeRepository: LikeRepository,
    private readonly notificationsService: NotificationsService,
  ) {}

  async likePost(userId: number, postId: number): Promise<PostLikeState> {
    const recipientId = await this.likeRepository.postOwnerId(postId);
    if (recipientId === null) throw new AppError("Post not found", 404);

    return prisma.$transaction(async (tx) => {
      const { state, created } = await this.likeRepository.addPostLike(
        userId,
        postId,
        tx,
      );
      if (created) {
        await this.notificationsService.createNotification(
          { recipientId, actorId: userId, type: "LIKE", postId },
          tx,
        );
      }
      return state;
    });
  }

  async unlikePost(userId: number, postId: number): Promise<PostLikeState> {
    if ((await this.likeRepository.postOwnerId(postId)) === null) {
      throw new AppError("Post not found", 404);
    }
    return this.likeRepository.removePostLike(userId, postId);
  }

  async addPostLikeState<T extends { id: number }>(
    posts: T[],
    userId: number,
  ): Promise<Array<T & PostLikeState>> {
    const states = await this.likeRepository.getPostLikeStates(
      userId,
      posts.map((post) => post.id),
    );

    return posts.map((post) => ({
      ...post,
      ...(states.get(post.id) ?? { likeCount: 0, isLiked: false }),
    }));
  }

}
