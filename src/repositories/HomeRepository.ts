import { prisma } from "../lib/prisma";
import type {
  FeedCursor,
  HomeFeedPost,
  HomeFeedRepositoryResult,
} from "../types/homefeed.types";

export class HomeRepository {
  async getFollowedUsersPosts(
    limit: number,
    userId: number,
    cursor: FeedCursor | undefined,
  ): Promise<HomeFeedRepositoryResult<HomeFeedPost>> {
    const posts = await prisma.post.findMany({
      where: {
        user_id: {
          not: userId,
        },
        user: {
          followers: {
            some: {
              followerId: userId,
              status: "ACCEPTED",
            },
          },

          blocking: {
            none: {
              blockedId: userId,
            },
          },

          blockedBy: {
            none: {
              blockerId: userId,
            },
          },
        },

        AND: [
          {
            OR: [
              {
                is_close_friends: false,
              },
              {
                is_close_friends: true,
                user: {
                  followers: {
                    some: {
                      followerId: userId,
                      status: "ACCEPTED",
                      closeFriend: {
                        isNot: null,
                      },
                    },
                  },
                },
              },
            ],
          },
          ...(cursor
            ? [
                {
                  OR: [
                    {
                      created_at: {
                        lt: cursor.createdAt,
                      },
                    },
                    {
                      created_at: cursor.createdAt,
                      id: {
                        lt: cursor.id,
                      },
                    },
                  ],
                },
              ]
            : []),
        ],
      },
      orderBy: [{ created_at: "desc" }, { id: "desc" }],
      take: limit + 1,
      include: {
        _count: {
          select: {
            likes: true,
          },
        },
        likes: {
          where: { user_id: userId },
          select: { user_id: true },
          take: 1,
        },
        savedBy: {
          where: { user_id: userId },
          select: { user_id: true },
          take: 1,
        },
        user: {
          select: {
            id: true,
            user_name: true,
            profile: {
              select: {
                profile_pic: true,
                display_name: true,
              },
            },
          },
        },
        media: {
          orderBy: {
            position: "asc",
          },
          select: {
            id: true,
            image_url: true,
            position: true,
          },
        },
        hashtags: {
          select: {
            hashtag: {
              select: {
                id: true,
                name: true,
              },
            },
          },
        },
      },
    });
    const hasMore = posts.length > limit;
    const feedPosts = posts.slice(0, limit).map(({ _count, likes, savedBy, ...post }) => ({
      ...post,
      likeCount: _count.likes,
      isLiked: likes.length > 0,
      isSaved: savedBy.length > 0,
    }));

    return {
      posts: feedPosts,
      hasMore,
    };
  }
}
