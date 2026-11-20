import { prisma } from "../lib/prisma";

export type PostSaveState = {
  isSaved: boolean;
};

export class SaveRepository {
  async savePost(userId: number, postId: number): Promise<PostSaveState> {
    await prisma.savedPost.upsert({
      where: {
        user_id_post_id: { user_id: userId, post_id: postId },
      },
      create: { user_id: userId, post_id: postId },
      update: {},
    });

    return this.getPostSaveState(userId, postId);
  }

  async unsavePost(userId: number, postId: number): Promise<PostSaveState> {
    await prisma.savedPost.deleteMany({
      where: { user_id: userId, post_id: postId },
    });

    return this.getPostSaveState(userId, postId);
  }

  async postExists(postId: number): Promise<boolean> {
    const post = await prisma.post.findUnique({
      where: { id: postId },
      select: { id: true },
    });

    return post !== null;
  }

  async getSavedPosts(userId: number, skip: number, take: number) {
    const [totalCount, savedPosts] = await Promise.all([
      prisma.savedPost.count({ where: { user_id: userId } }),
      prisma.savedPost.findMany({
        where: { user_id: userId },
        skip,
        take,
        orderBy: { created_at: "desc" },
        select: {
          created_at: true,
          post: {
            select: {
              id: true,
              user_id: true,
              caption: true,
              is_close_friends: true,
              comments_disabled: true,
              created_at: true,
              updated_at: true,
              _count: { select: { likes: true } },
              likes: {
                where: { user_id: userId },
                select: { user_id: true },
                take: 1,
              },
              user: {
                select: {
                  id: true,
                  user_name: true,
                  profile: {
                    select: { profile_pic: true, display_name: true },
                  },
                },
              },
              media: {
                orderBy: { position: "asc" },
                select: { id: true, image_url: true, position: true },
              },
              hashtags: {
                select: {
                  hashtag: { select: { id: true, name: true } },
                },
              },
            },
          },
        },
      }),
    ]);

    const posts = savedPosts.map(({ created_at, post }) => {
      const { _count, likes, ...postData } = post;
      return {
        ...postData,
        likeCount: _count.likes,
        isLiked: likes.length > 0,
        isSaved: true,
        saved_at: created_at,
      };
    });

    return { posts, totalCount };
  }

  private async getPostSaveState(
    userId: number,
    postId: number,
  ): Promise<PostSaveState> {
    const savedPost = await prisma.savedPost.findUnique({
      where: {
        user_id_post_id: { user_id: userId, post_id: postId },
      },
      select: { user_id: true },
    });

    return { isSaved: savedPost !== null };
  }
}
