
import { ExploreRepository } from "../repositories/ExploreRepository";
import { SearchHistoryService } from "./SearchHistoryService";
import { AppError } from "../utils/AppError";
import type {
  ExploreCursor,
  ExploreFilter,
  ExploreResult,
  ExploreHashtagPostsResult,
} from "../types/explore.types";

export class ExploreService {
  constructor(
    private readonly exploreRepo: ExploreRepository,
    private readonly searchHistoryService: SearchHistoryService,
  ) {}

  async getExplore(
    limit: number,
    userId: number,
    cursorValue: string | undefined,
    search: string | undefined,
    filter: ExploreFilter,
  ): Promise<ExploreResult> {
    const cursor = cursorValue
      ? this.decodeCursor(cursorValue, filter)
      : undefined;

    const normalizedSearch =
      search?.trim().replace(/^[@#]/, "").trim() || undefined;

    if (!cursor && normalizedSearch) {
      const searchType = filter.toUpperCase() as
        | "ALL"
        | "PEOPLE"
        | "HASHTAGS";

      try {
        await this.searchHistoryService.saveSearch(
          userId,
          normalizedSearch,
          searchType,
        );
      } catch {
        // History failure should not interrupt Explore search.
      }
    }

    if (filter === "all") {
      const [people, postsResult] = await Promise.all([
        cursor
          ? Promise.resolve({ items: [], hasMore: false })
          : this.exploreRepo.getExplorePeople(
              6,
              userId,
              undefined,
              normalizedSearch,
            ),
        this.exploreRepo.getExplorePosts(
          limit,
          userId,
          cursor,
          normalizedSearch,
        ),
      ]);

      const lastPost =
        postsResult.items[postsResult.items.length - 1];

      return {
        people: people.items,
        posts: postsResult.items,
        pagination: {
          hasMore: postsResult.hasMore,
          nextCursor:
            postsResult.hasMore && lastPost
              ? this.encodeCursor({
                  type: "posts",
                  id: lastPost.id,
                  createdAt: lastPost.created_at,
                })
              : null,
        },
      };
    }

    if (filter === "people") {
      const result = await this.exploreRepo.getExplorePeople(
        limit,
        userId,
        cursor,
        normalizedSearch,
      );

      const lastPerson = result.items[result.items.length - 1];

      return {
        people: result.items,
        pagination: {
          hasMore: result.hasMore,
          nextCursor:
            result.hasMore && lastPerson
              ? this.encodeCursor({
                  type: "people",
                  id: lastPerson.id,
                })
              : null,
        },
      };
    }

    const result = await this.exploreRepo.getExploreHashtags(
      limit,
      userId,
      cursor,
      normalizedSearch,
    );

    const lastHashtag = result.items[result.items.length - 1];

    return {
      hashtags: result.items,
      pagination: {
        hasMore: result.hasMore,
        nextCursor:
          result.hasMore && lastHashtag
            ? this.encodeCursor({
                type: "hashtags",
                id: lastHashtag.id,
              })
            : null,
      },
    };
  }

  private encodeCursor(cursor: ExploreCursor): string {
    return Buffer.from(JSON.stringify(cursor)).toString("base64url");
  }

  private decodeCursor(
    cursor: string,
    filter: ExploreFilter,
  ): ExploreCursor {
    try {
      const decoded = Buffer.from(cursor, "base64url").toString("utf-8");
      const parsed: unknown = JSON.parse(decoded);

      if (typeof parsed !== "object" || parsed === null) {
        throw new Error("Invalid cursor");
      }

      const data = parsed as Record<string, unknown>;

      const expectedType = filter === "all" ? "posts" : filter;

      if (data.type !== expectedType) {
        throw new Error("Cursor type mismatch");
      }

      if (
        typeof data.id !== "number" ||
        !Number.isSafeInteger(data.id) ||
        data.id <= 0
      ) {
        throw new Error("Invalid cursor id");
      }

      if (data.type === "posts") {
        if (typeof data.createdAt !== "string") {
          throw new Error("Invalid cursor date");
        }

        const createdAt = new Date(data.createdAt);

        if (Number.isNaN(createdAt.getTime())) {
          throw new Error("Invalid cursor date");
        }

        return {
          type: "posts",
          id: data.id,
          createdAt,
        };
      }

      if (data.type === "people" || data.type === "hashtags") {
        return {
          type: data.type,
          id: data.id,
        };
      }

      throw new Error("Invalid cursor type");
    } catch {
      throw new AppError("Invalid cursor value", 400);
    }
  }

  async getHashtagPosts(
    limit: number,
    userId: number,
    hashtagId: number,
    cursorValue: string | undefined,
  ): Promise<ExploreHashtagPostsResult> {
    const hashtag = await this.exploreRepo.getHashtagById(hashtagId);

    if (!hashtag) {
      throw new AppError("Hashtag not found", 404);
    }

    const cursor = cursorValue
      ? this.decodeCursor(cursorValue, "all")
      : undefined;

    const result = await this.exploreRepo.getHashtagPosts(
      limit,
      userId,
      hashtagId,
      cursor,
    );

    const lastPost = result.items[result.items.length - 1];

    return {
      hashtag,
      posts: result.items,
      pagination: {
        hasMore: result.hasMore,
        nextCursor:
          result.hasMore && lastPost
            ? this.encodeCursor({
                type: "posts",
                id: lastPost.id,
                createdAt: lastPost.created_at,
              })
            : null,
      },
    };
  }
}
