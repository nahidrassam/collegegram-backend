
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const { upsert, findMany } = vi.hoisted(() => ({
  upsert: vi.fn(),
  findMany: vi.fn(),
}));

vi.mock("../lib/prisma", () => ({
  prisma: {
    recentProfileVisit: {
      upsert,
      findMany,
    },
  },
}));

import { RecentProfileVisitRepository } from "../repositories/RecentProfileVisitRepository";

describe("Recent Profile Visit Repository", () => {
  let repository: RecentProfileVisitRepository;

  beforeEach(() => {
    repository = new RecentProfileVisitRepository();
  });

  afterEach(() => {
    vi.clearAllMocks();
  });

  it("should create or update a profile visit using upsert", async () => {
    upsert.mockResolvedValue({
      id: 1,
      viewer_id: 1,
      profile_id: 2,
      viewed_at: new Date(),
    });

    await repository.saveVisit(1, 2);

    expect(upsert).toHaveBeenCalledOnce();
    expect(upsert).toHaveBeenCalledWith({
      where: {
        viewer_id_profile_id: {
          viewer_id: 1,
          profile_id: 2,
        },
      },
      create: {
        viewer_id: 1,
        profile_id: 2,
      },
      update: {
        viewed_at: expect.any(Date),
      },
    });
  });

  it("should fetch recent users with correct filters and ordering", async () => {
    findMany.mockResolvedValue([]);

    await repository.getRecentUsers(1);

    expect(findMany).toHaveBeenCalledOnce();
    expect(findMany).toHaveBeenCalledWith({
      where: {
        viewer_id: 1,
        visitedUser: {
          is: {
            blocking: {
              none: {
                blockedId: 1,
              },
            },
            blockedBy: {
              none: {
                blockerId: 1,
              },
            },
          },
        },
      },
      orderBy: {
        viewed_at: "desc",
      },
      take: 10,
      include: {
        visitedUser: {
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
                followerId: 1,
              },
              select: {
                status: true,
              },
            },
          },
        },
      },
    });
  });

  it("should map database results to ExplorePerson", async () => {
    findMany.mockResolvedValue([
      {
        visitedUser: {
          id: 2,
          user_name: "ali",
          profile: {
            profile_pic: "ali.jpg",
            display_name: "Ali",
          },
          followers: [{ status: "ACCEPTED" }],
        },
      },
      {
        visitedUser: {
          id: 3,
          user_name: "sara",
          profile: null,
          followers: [],
        },
      },
    ]);

    const result = await repository.getRecentUsers(1);

    expect(result).toEqual([
      {
        id: 2,
        user_name: "ali",
        profile: {
          profile_pic: "ali.jpg",
          display_name: "Ali",
        },
        followStatus: "ACCEPTED",
      },
      {
        id: 3,
        user_name: "sara",
        profile: null,
        followStatus: null,
      },
    ]);
  });

  it("should return empty array when no visits exist", async () => {
    findMany.mockResolvedValue([]);

    const result = await repository.getRecentUsers(1);

    expect(result).toEqual([]);
  });
});
