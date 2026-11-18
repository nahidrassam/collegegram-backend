import { prisma } from "../lib/prisma";

export type PostLikeState = {
  likeCount: number;
  isLiked: boolean;
};

export class LikeRepository {
  async addPostLike(userId: number, postId: number): Promise<PostLikeState> {
    await prisma.like.upsert({
      where: {
        user_id_post_id: { user_id: userId, post_id: postId },
      },
      create: { user_id: userId, post_id: postId },
      update: {},
    });

    return this.getPostLikeState(userId, postId);
  }

  async removePostLike(userId: number, postId: number): Promise<PostLikeState> {
    await prisma.like.deleteMany({
      where: { user_id: userId, post_id: postId },
    });

    return this.getPostLikeState(userId, postId);
  }

  async postExists(postId: number): Promise<boolean> {
    const post = await prisma.post.findUnique({
      where: { id: postId },
      select: { id: true },
    });

    return post !== null;
  }

  async getPostLikeStates(
    userId: number,
    postIds: number[],
  ): Promise<Map<number, PostLikeState>> {
    if (postIds.length === 0) {
      return new Map<number, PostLikeState>();
    }

    const posts = await prisma.post.findMany({
      where: { id: { in: postIds } },
      select: {
        id: true,
        _count: { select: { likes: true } },
        likes: {
          where: { user_id: userId },
          select: { user_id: true },
          take: 1,
        },
      },
    });

    return new Map(
      posts.map(({ id, _count, likes }) => [
        id,
        { likeCount: _count.likes, isLiked: likes.length > 0 },
      ]),
    );
  }

  private async getPostLikeState(
    userId: number,
    postId: number,
  ): Promise<PostLikeState> {
    const [likeCount, isLiked] = await Promise.all([
      prisma.like.count({ where: { post_id: postId } }),
      prisma.like.findUnique({
        where: {
          user_id_post_id: { user_id: userId, post_id: postId },
        },
        select: { user_id: true },
      }),
    ]);

    return { likeCount, isLiked: isLiked !== null };
  }
}
