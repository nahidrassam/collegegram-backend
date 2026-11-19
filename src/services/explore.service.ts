
import { ExploreRepository } from "../repositories/ExploreRepository";
import { AppError } from "../utils/AppError";
import type {
  FeedCursor,
  HomeFeedPost,
  HomeFeedServiceResult,
} from "../types/homefeed.types";

export class ExploreService {
  constructor(private readonly exploreRepo: ExploreRepository) {}

  async getExplorePosts(
    limit: number,
    userId: number,
    cursor: string | undefined,
  ): Promise<HomeFeedServiceResult<HomeFeedPost>> {
    let decodedCursor: FeedCursor | undefined;

    if (cursor !== undefined) {
      decodedCursor = this.decodeCursor(cursor);
    }

    const result = await this.exploreRepo.getExplorePosts(
      limit,
      userId,
      decodedCursor,
    );

    let nextCursor: string | null = null;

    if (result.hasMore) {
      const lastPost = result.posts[result.posts.length - 1];

      if (!lastPost) {
        throw new AppError("Invalid explore result", 500);
      }

      const exploreCursor: FeedCursor = {
        id: lastPost.id,
        createdAt: lastPost.created_at,
      };

      nextCursor = this.encodeCursor(exploreCursor);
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
    return Buffer.from(json).toString("base64url");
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
