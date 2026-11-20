import { LikeRepository, type PostLikeState } from "../repositories/like.repository";
import { AppError } from "../utils/AppError";

export class LikeService {
  constructor(private readonly likeRepository: LikeRepository) {}

  async likePost(userId: number, postId: number): Promise<PostLikeState> {
    await this.ensurePostExists(postId);
    return this.likeRepository.addPostLike(userId, postId);
  }

  async unlikePost(userId: number, postId: number): Promise<PostLikeState> {
    await this.ensurePostExists(postId);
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

  private async ensurePostExists(postId: number): Promise<void> {
    const exists = await this.likeRepository.postExists(postId);
    if (!exists) {
      throw new AppError("Post not found", 404);
    }
  }
}
