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
    // Query will be implemented here
  }
}
