import { HomeRepository } from "../repositories/HomeRepository";
import { AppError } from "../utils/AppError";
import type {
  FeedCursor,
  HomeFeedPost,
  HomeFeedServiceResult,
} from "../types/homefeed.types";

export class HomeService {
  constructor(private readonly homeRepo: HomeRepository) {}

  async getHomeFeed(
    limit: number,
    userId: number,
    cursor: string | undefined,
  ): Promise<HomeFeedServiceResult<HomeFeedPost>> {
    let decodedCursor: FeedCursor | undefined;

    if (cursor !== undefined) {
      decodedCursor = this.decodeCursor(cursor);
    }

    const result = await this.homeRepo.getFollowedUsersPosts(
      limit,
      userId,
      decodedCursor,
    );

    let nextCursor: string | null = null;

    if (result.hasMore) {
      const lastPost = result.posts[result.posts.length - 1];

      if (!lastPost) {
        throw new AppError("Invalid feed result", 500);
      }

      const feedCursor: FeedCursor = {
        id: lastPost.id,
        createdAt: lastPost.created_at,
      };

      nextCursor = this.encodeCursor(feedCursor);
    }

    return {
      posts: result.posts,
      pagination: {
        nextCursor,
        hasMore: result.hasMore,
      },
    };
  }

  private encodeCursor(cursor: FeedCursor): string {
    const json = JSON.stringify(cursor);
    const encoded = Buffer.from(json).toString("base64url");

    return encoded;
  }

  private decodeCursor(cursor: string): FeedCursor {
    try {
      const decoded = Buffer.from(cursor, "base64url").toString("utf-8");
      const parsed: unknown = JSON.parse(decoded);

      if (typeof parsed !== "object" || parsed === null) {
        throw new Error("Invalid cursor structure");
      }

      const cursorData = parsed as Record<string, unknown>;

      if (
        typeof cursorData.id !== "number" ||
        !Number.isSafeInteger(cursorData.id) ||
        cursorData.id <= 0
      ) {
        throw new Error("Invalid cursor id");
      }

      if (typeof cursorData.createdAt !== "string") {
        throw new Error("Invalid cursor date");
      }

      const createdAt = new Date(cursorData.createdAt);

      if (Number.isNaN(createdAt.getTime())) {
        throw new Error("Invalid cursor date");
      }

      return {
        createdAt,
        id: cursorData.id,
      };
    } catch {
      throw new AppError("Invalid cursor value", 400);
    }
  }
}
