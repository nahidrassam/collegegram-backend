import { prisma } from "../lib/prisma";
import type { CreatePostInput } from "../types/post.types";
import type { UpdatePostInput } from "../types/post.types";

export class PostRepository {
  // get post for auth user
  async findPostsByUserId(skip: number, take: number, userId: number) {
    const posts = await prisma.post.findMany({
      where: { user_id: userId },
      skip,
      take,
      orderBy: {
        created_at: "desc",
      },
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
        media: {
          orderBy: {
            position: "asc",
          },
        },
        hashtags: {
          include: {
            hashtag: true,
          },
        },
      },
    });

    return posts.map(({ _count, likes, ...post }) => ({
      ...post,
      likeCount: _count.likes,
      isLiked: likes.length > 0,
    }));
  }

  //create posts
  async createPost(postData: CreatePostInput) {
    return prisma.$transaction(async (tx) => {
      const newpost = await tx.post.create({
        data: {
          user_id: postData.userId,
          caption: postData.caption,
          link: postData.link ?? null,
          is_close_friends: postData.isCloseFriends ?? false,
          comments_disabled: postData.commentsDisabled ?? false,
        },
      });

      await tx.postMedia.createMany({
        data: postData.imageUrls.map((url, index) => ({
          post_id: newpost.id,
          image_url: url,
          position: index,
        })),
      });

      const uniqueHashtags = [...new Set(postData.hashtags ?? [])];

      if (uniqueHashtags.length > 0) {
        await tx.hashtag.createMany({
          data: uniqueHashtags.map((name) => ({ name })),
          skipDuplicates: true,
        });

        const hashtags = await tx.hashtag.findMany({
          where: {
            name: { in: uniqueHashtags },
          },
          select: { id: true },
        });

        await tx.postHashtag.createMany({
          data: hashtags.map(({ id }) => ({
            post_id: newpost.id,
            hashtag_id: id,
          })),
        });
      }

      return tx.post.findUnique({
        where: { id: newpost.id },
        include: {
          media: {
            orderBy: {
              position: "asc",
            },
          },
          hashtags: {
            include: {
              hashtag: true,
            },
          },
        },
      });
    });
  }
  // update post
  async updatePost(
    postId: number,
    userId: number,
    updateData: UpdatePostInput,
  ) {
    return prisma.$transaction(async (tx) => {
      const existingPost = await tx.post.findFirst({
        where: { id: postId, user_id: userId },
        include: {
          media: true,
        },
      });
      if (!existingPost) {
        return null;
      }
      await tx.postHashtag.deleteMany({
        where: { post_id: postId },
      });
      const uniqueHashtags = [...new Set(updateData.hashtags)];

      if (uniqueHashtags.length > 0) {
        await tx.hashtag.createMany({
          data: uniqueHashtags.map((name) => ({ name })),
          skipDuplicates: true,
        });

        const hashtags = await tx.hashtag.findMany({
          where: {
            name: { in: uniqueHashtags },
          },
          select: { id: true },
        });

        await tx.postHashtag.createMany({
          data: hashtags.map(({ id }) => ({
            post_id: postId,
            hashtag_id: id,
          })),
        });
      }
      await tx.post.update({
        where: { id: postId },
        data: {
          caption: updateData.caption,
          ...(updateData.link !== undefined ? { link: updateData.link } : {}),
          is_close_friends: updateData.isCloseFriends,
          comments_disabled: updateData.commentsDisabled,
        },
      });
      if (updateData.imageUrls !== undefined) {
        await tx.postMedia.deleteMany({
          where: { post_id: postId },
        });

        await tx.postMedia.createMany({
          data: updateData.imageUrls.map((url, index) => ({
            post_id: postId,
            image_url: url,
            position: index,
          })),
        });
      }
      const updatedPost = await tx.post.findUnique({
        where: { id: postId },
        include: {
          media: {
            orderBy: { position: "asc" },
          },
          hashtags: {
            include: { hashtag: true },
          },
        },
      });

      return {
        updatedPost,
        oldImageUrls:
          updateData.imageUrls !== undefined
            ? existingPost.media.map((media) => media.image_url)
            : [],
      };
    });
  }

  // delete a post owned by the user; returns the media image urls so the
  // caller can remove the uploaded files from disk. Media (and every other
  // related record) is removed from the database via cascade.
  async deletePost(postId: number, userId: number) {
    const post = await prisma.post.findFirst({
      where: { id: postId, user_id: userId },
      include: {
        media: true,
      },
    });

    if (!post) {
      return null;
    }

    await prisma.post.delete({ where: { id: postId } });

    return post.media.map((media) => media.image_url);
  }

  //find post by id
  async findPostById(postId: number, userId: number) {
    const post = await prisma.post.findFirst({
      where: { id: postId },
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
        media: {
          orderBy: {
            position: "asc",
          },
        },
        hashtags: {
          include: {
            hashtag: true,
          },
        },
        user: {
          select: {
            id: true,
            user_name: true,
            is_private: true,
            profile: {
              select: {
                display_name: true,
                profile_pic: true,
              },
            },
            blocking: {
              where: { blockedId: userId },
              select: { blockerId: true },
              take: 1,
            },
            blockedBy: {
              where: { blockerId: userId },
              select: { blockedId: true },
              take: 1,
            },
            followers: {
              where: { followerId: userId, status: "ACCEPTED" },
              select: {
                followerId: true,
                closeFriend: { select: { friendId: true } },
              },
              take: 1,
            },
          },
        },
      },
    });

    if (!post) {
      return null;
    }

    const isOwner = post.user_id === userId;
    const isBlocked =
      post.user.blocking.length > 0 || post.user.blockedBy.length > 0;
    const canSeePrivateAccount =
      !post.user.is_private || post.user.followers.length > 0;
    const isCloseFriend = post.user.followers.some(
      (follow) => follow.closeFriend !== null,
    );

    if (
      !isOwner &&
      (isBlocked ||
        !canSeePrivateAccount ||
        (post.is_close_friends && !isCloseFriend))
    ) {
      return null;
    }

    const { _count, likes, savedBy, user, ...postData } = post;
    return {
      ...postData,
      author: {
        id: user.id,
        user_name: user.user_name,
        display_name: user.profile?.display_name ?? null,
        profile_pic: user.profile?.profile_pic ?? null,
      },
      likeCount: _count.likes,
      isLiked: likes.length > 0,
      isSaved: savedBy.length > 0,
    };
  }






async findVisiblePosts(
  userId: number,
  canSeePosts: boolean,
  canSeeCloseFriends: boolean
) {
  if (!canSeePosts) {
    return [];
  }

  const posts = await prisma.post.findMany({
    where: {
      user_id: userId,
      ...(canSeeCloseFriends
        ? {}
        : { is_close_friends: false }),
    },
    orderBy: {
      created_at: "desc",
    },
    include: {
      _count: {
        select: {
          likes: true,
        },
      },
      media: {
        orderBy: {
          position: "asc",
        },
      },
      hashtags: {
        include: {
          hashtag: true,
        },
      },
    },
  });

  return posts.map(({ _count, ...post }) => ({
    ...post,
    likeCount: _count.likes,
  }));
}

}


