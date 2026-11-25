
import { prisma } from "../lib/prisma";
import type {
  ExploreCursor,
  ExploreFilter,
  ExploreHashtag,
  ExplorePerson,
  ExploreRepositoryResult,
} from "../types/explore.types";
import type { HomeFeedPost } from "../types/homefeed.types";

export class ExploreRepository {
  async getExplorePosts(
    limit: number,
    userId: number,
    cursor: ExploreCursor | undefined,
    search: string | undefined,
  ): Promise<ExploreRepositoryResult<HomeFeedPost>> {
    const posts = await prisma.post.findMany({
      where: {
        user_id: {
          not: userId,
        },
        user: {
          OR: [
            {
              is_private: false,
            },
            {
              is_private: true,
              followers: {
                some: {
                  followerId: userId,
                  status: "ACCEPTED",
                },
              },
            },
          ],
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
          ...(search
            ? [
                {
                  OR: [
                    {
                      caption: {
                        contains: search,
                      },
                    },
                    {
                      hashtags: {
                        some: {
                          hashtag: {
                            name: {
                              contains: search,
                            },
                          },
                        },
                      },
                    },
                  ],
                },
              ]
            : []),
          ...(cursor?.type === "posts"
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
      orderBy: [
        {
          created_at: "desc",
        },
        {
          id: "desc",
        },
      ],
      take: limit + 1,
      include: {
        _count: {
          select: {
            likes: true,
          },
        },
        likes: {
          where: {
            user_id: userId,
          },
          select: {
            user_id: true,
          },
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

    return {
      items: posts.slice(0, limit).map(({ _count, likes, ...post }) => ({
        ...post,
        likeCount: _count.likes,
        isLiked: likes.length > 0,
        isSaved: false,
      })),
      hasMore: posts.length > limit,
    };
  }

  async getExplorePeople(
    limit: number,
    userId: number,
    cursor: ExploreCursor | undefined,
    search: string | undefined,
  ): Promise<ExploreRepositoryResult<ExplorePerson>> {
    const people = await prisma.client.findMany({
      where: {
        id: {
          not: userId,
          ...(cursor?.type === "people"
            ? {
                lt: cursor.id,
              }
            : {}),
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
        ...(search
          ? {
              OR: [
                {
                  user_name: {
                    contains: search,
                  },
                },
                {
                  profile: {
                    is: {
                      display_name: {
                        contains: search,
                      },
                    },
                  },
                },
              ],
            }
          : {}),
      },
      orderBy: {
        id: "desc",
      },
      take: limit + 1,
      select: {
        id: true,
        user_name: true,
        profile: {
          select: {
            profile_pic: true,
            display_name: true,
          },
        },
        followers: {
          where: {
            followerId: userId,
          },
          select: {
            status: true,
          },
        },
      },
    });

    return {
      items: people.slice(0, limit).map(({ followers, ...person }) => ({
        ...person,
        followStatus: followers[0]?.status ?? null,
      })),
      hasMore: people.length > limit,
    };
  }

  async getExploreHashtags(
    limit: number,
    userId: number,
    cursor: ExploreCursor | undefined,
    search: string | undefined,
  ): Promise<ExploreRepositoryResult<ExploreHashtag>> {
    const hashtags = await prisma.hashtag.findMany({
      where: {
        id:
          cursor?.type === "hashtags"
            ? {
                lt: cursor.id,
              }
            : undefined,
        ...(search
          ? {
              name: {
                contains: search,
              },
            }
          : {}),
        posts: {
          some: {
            post: {
              user_id: {
                not: userId,
              },
              user: {
                OR: [
                  {
                    is_private: false,
                  },
                  {
                    is_private: true,
                    followers: {
                      some: {
                        followerId: userId,
                        status: "ACCEPTED",
                      },
                    },
                  },
                ],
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
              ],
            },
          },
        },
      },
      orderBy: {
        id: "desc",
      },
      take: limit + 1,
      select: {
        id: true,
        name: true,
      },
    });

    return {
      items: hashtags.slice(0, limit),
      hasMore: hashtags.length > limit,
    };
  }

  async getHashtagById(hashtagId: number): Promise<ExploreHashtag | null> {
    return prisma.hashtag.findUnique({
      where: {
        id: hashtagId,
      },
      select: {
        id: true,
        name: true,
      },
    });
  }

  async getHashtagPosts(
    limit: number,
    userId: number,
    hashtagId: number,
    cursor: ExploreCursor | undefined,
  ): Promise<ExploreRepositoryResult<HomeFeedPost>> {
    const posts = await prisma.post.findMany({
      where: {
        hashtags: {
          some: {
            hashtag_id: hashtagId,
          },
        },
        user: {
          OR: [
            {
              id: userId,
            },
            {
              is_private: false,
            },
            {
              is_private: true,
              followers: {
                some: {
                  followerId: userId,
                  status: "ACCEPTED",
                },
              },
            },
          ],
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
                OR: [
                  {
                    user_id: userId,
                  },
                  {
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
            ],
          },
          ...(cursor?.type === "posts"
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
      orderBy: [
        {
          created_at: "desc",
        },
        {
          id: "desc",
        },
      ],
      take: limit + 1,
      include: {
        _count: {
          select: {
            likes: true,
          },
        },
        likes: {
          where: {
            user_id: userId,
          },
          select: {
            user_id: true,
          },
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

    return {
      items: posts.slice(0, limit).map(({ _count, likes, ...post }) => ({
        ...post,
        likeCount: _count.likes,
        isLiked: likes.length > 0,
        isSaved: false,
      })),
      hasMore: posts.length > limit,
    };
  }
}
