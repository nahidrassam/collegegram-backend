
import { RecentProfileVisitRepository } from "../repositories/RecentProfileVisitRepository";
import { AppError } from "../utils/AppError";

export class RecentProfileVisitService {
  constructor(
    private readonly recentProfileVisitRepo: RecentProfileVisitRepository,
  ) {}

  async saveVisit(viewerId: number, profileId: number) {
    if (!Number.isSafeInteger(profileId) || profileId <= 0) {
      throw new AppError("Invalid user id", 400);
    }

    if (viewerId === profileId) {
      throw new AppError("You cannot visit your own profile", 400);
    }

    return this.recentProfileVisitRepo.saveVisit(viewerId, profileId);
  }

  async getRecentUsers(viewerId: number) {
    return this.recentProfileVisitRepo.getRecentUsers(viewerId);
  }

  async deleteVisit(viewerId: number, profileId: number) {
    if (!Number.isSafeInteger(profileId) || profileId <= 0) {
      throw new AppError("Invalid user id", 400);
    }

    if (viewerId === profileId) {
      throw new AppError("You cannot delete your own profile visit", 400);
    }

    const result = await this.recentProfileVisitRepo.deleteVisit(
      viewerId,
      profileId,
    );

    return { deleted: result.count > 0 };
  }

  async clearVisits(viewerId: number) {
    const result = await this.recentProfileVisitRepo.clearVisits(viewerId);

    return { deletedCount: result.count };
  }
}
