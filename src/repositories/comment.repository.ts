import { Prisma } from "../generated/prisma/client";
import { prisma } from "../lib/prisma";

export type CommentLikeState = {
  likeCount: number;
  isLiked: boolean;
};

export class CommentRepository {
  async getAccessiblePost(postId: number, viewerId: number) {
    const post = await prisma.post.findUnique({
      where: { id: postId },
      select: {
        id: true,
        user_id: true,
        comments_disabled: true,
        is_close_friends: true,
        user: {
          select: {
            is_private: true,
            blocking: { where: { blockedId: viewerId }, select: { blockerId: true }, take: 1 },
            blockedBy: { where: { blockerId: viewerId }, select: { blockedId: true }, take: 1 },
            followers: {
              where: { followerId: viewerId, status: "ACCEPTED" },
              select: { followerId: true, closeFriend: { select: { friendId: true } } },
              take: 1,
            },
          },
        },
      },
    });

    if (!post) return null;
    const isOwner = post.user_id === viewerId;
    const isBlocked = post.user.blocking.length > 0 || post.user.blockedBy.length > 0;
    const followsPrivately = !post.user.is_private || post.user.followers.length > 0;
    const isCloseFriend = post.user.followers.some((follow) => follow.closeFriend !== null);
    const canView = isOwner || (!isBlocked && followsPrivately && (!post.is_close_friends || isCloseFriend));

    return canView ? post : null;
  }

  async listComments(postId: number, viewerId: number, skip: number, take: number) {
    const [totalCount, comments] = await Promise.all([
      prisma.comment.count({ where: { post_id: postId, parent_id: null } }),
      prisma.comment.findMany({
        where: { post_id: postId, parent_id: null },
        skip,
        take,
        orderBy: [{ created_at: "asc" }, { id: "asc" }],
        select: {
          id: true,
          content: true,
          created_at: true,
          user: {
            select: {
              id: true,
              user_name: true,
              profile: { select: { display_name: true, profile_pic: true } },
            },
          },
          _count: { select: { replies: true, commentLikes: true } },
          commentLikes: {
            where: { user_id: viewerId },
            select: { user_id: true },
          },
        },
      }),
    ]);

    const data = comments.map(
      ({ user, _count, commentLikes, ...comment }) => ({
        ...comment,
        author: {
          id: user.id,
          user_name: user.user_name,
          display_name: user.profile?.display_name ?? null,
          profile_pic: user.profile?.profile_pic ?? null,
        },
        replyCount: _count.replies,
        likeCount: _count.commentLikes,
        isLiked: commentLikes.length > 0,
      }),
    );

    return { comments: data, totalCount };
  }

  async listReplies(
    parentCommentId: number,
    viewerId: number,
    skip: number,
    take: number,
  ) {
    const where = { parent_id: parentCommentId };
    const [totalCount, replies] = await Promise.all([
      prisma.comment.count({ where }),
      prisma.comment.findMany({
        where,
        skip,
        take,
        orderBy: [{ created_at: "asc" }, { id: "asc" }],
        select: {
          id: true,
          content: true,
          created_at: true,
          user: {
            select: {
              id: true,
              user_name: true,
              profile: { select: { display_name: true, profile_pic: true } },
            },
          },
          _count: { select: { replies: true, commentLikes: true } },
          commentLikes: {
            where: { user_id: viewerId },
            select: { user_id: true },
          },
        },
      }),
    ]);

    const data = replies.map(
      ({ user, _count, commentLikes, ...reply }) => ({
        ...reply,
        author: {
          id: user.id,
          user_name: user.user_name,
          display_name: user.profile?.display_name ?? null,
          profile_pic: user.profile?.profile_pic ?? null,
        },
        replyCount: _count.replies,
        likeCount: _count.commentLikes,
        isLiked: commentLikes.length > 0,
      }),
    );

    return { replies: data, totalCount };
  }

  async createComment(
    postId: number,
    userId: number,
    content: string,
    db: Prisma.TransactionClient,
    parentId: number | null = null,
  ) {
    return db.comment.create({
      data: {
        post_id: postId,
        user_id: userId,
        content,
        parent_id: parentId,
      },
      select: {
        id: true,
        content: true,
        created_at: true,
        user: {
          select: {
            id: true,
            user_name: true,
            profile: { select: { display_name: true, profile_pic: true } },
          },
        },
      },
    });
  }

  async findComment(commentId: number) {
    return prisma.comment.findUnique({
      where: { id: commentId },
      select: { id: true, user_id: true, post_id: true, post: { select: { user_id: true } } },
    });
  }

  async deleteComment(commentId: number) {
    await prisma.comment.delete({ where: { id: commentId } });
  }

  async countComments(postId: number): Promise<number> {
    return prisma.comment.count({ where: { post_id: postId, parent_id: null } });
  }

  async countReplies(parentCommentId: number): Promise<number> {
    return prisma.comment.count({ where: { parent_id: parentCommentId } });
  }

  async addCommentLike(userId: number, commentId: number): Promise<CommentLikeState> {
    await prisma.$executeRaw`
      INSERT INTO CommentLike (user_id, comment_id, created_at)
      VALUES (${userId}, ${commentId}, CURRENT_TIMESTAMP)
      ON DUPLICATE KEY UPDATE user_id = VALUES(user_id)
    `;
    return this.getCommentLikeState(userId, commentId);
  }

  async removeCommentLike(userId: number, commentId: number): Promise<CommentLikeState> {
    await prisma.$executeRaw`
      DELETE FROM CommentLike WHERE user_id = ${userId} AND comment_id = ${commentId}
    `;
    return this.getCommentLikeState(userId, commentId);
  }

  private async getCommentLikeState(userId: number, commentId: number): Promise<CommentLikeState> {
    const rows = await prisma.$queryRaw<Array<{ likeCount: bigint | number; isLiked: bigint | number }>>`
      SELECT COUNT(*) AS likeCount,
             EXISTS(SELECT 1 FROM CommentLike WHERE user_id = ${userId} AND comment_id = ${commentId}) AS isLiked
      FROM CommentLike WHERE comment_id = ${commentId}
    `;
    return { likeCount: Number(rows[0]?.likeCount ?? 0), isLiked: Number(rows[0]?.isLiked ?? 0) > 0 };
  }
}
