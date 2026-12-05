
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { RecentProfileVisitService } from "../services/RecentProfileVisitService";
import { RecentProfileVisitRepository } from "../repositories/RecentProfileVisitRepository";

const viewerId = 1;
const profileId = 2;

const createRepository = () => ({
  saveVisit: vi.fn(),
  getRecentUsers: vi.fn(),
});

describe("Recent Profile Visit Service", () => {
  let repository: ReturnType<typeof createRepository>;
  let service: RecentProfileVisitService;

  beforeEach(() => {
    repository = createRepository();

    service = new RecentProfileVisitService(
      repository as unknown as RecentProfileVisitRepository,
    );
  });

  afterEach(() => {
    vi.clearAllMocks();
  });

  it("should save a profile visit", async () => {
    repository.saveVisit.mockResolvedValue({
      id: 1,
      viewer_id: viewerId,
      profile_id: profileId,
      viewed_at: new Date(),
    });

    await service.saveVisit(viewerId, profileId);

    expect(repository.saveVisit).toHaveBeenCalledWith(
      viewerId,
      profileId,
    );

    expect(repository.saveVisit).toHaveBeenCalledOnce();
  });

  it("should reject invalid profile id", async () => {
    await expect(
      service.saveVisit(viewerId, 0),
    ).rejects.toMatchObject({
      message: "Invalid user id",
      statusCode: 400,
    });

    expect(repository.saveVisit).not.toHaveBeenCalled();
  });

  it("should reject negative profile id", async () => {
    await expect(
      service.saveVisit(viewerId, -1),
    ).rejects.toMatchObject({
      message: "Invalid user id",
      statusCode: 400,
    });

    expect(repository.saveVisit).not.toHaveBeenCalled();
  });

  it("should reject non-integer profile id", async () => {
    await expect(
      service.saveVisit(viewerId, 2.5),
    ).rejects.toMatchObject({
      message: "Invalid user id",
      statusCode: 400,
    });

    expect(repository.saveVisit).not.toHaveBeenCalled();
  });

  it("should reject unsafe profile id", async () => {
    await expect(
      service.saveVisit(viewerId, Number.MAX_SAFE_INTEGER + 1),
    ).rejects.toMatchObject({
      message: "Invalid user id",
      statusCode: 400,
    });

    expect(repository.saveVisit).not.toHaveBeenCalled();
  });

  it("should reject visiting own profile", async () => {
    await expect(
      service.saveVisit(viewerId, viewerId),
    ).rejects.toMatchObject({
      message: "You cannot visit your own profile",
      statusCode: 400,
    });

    expect(repository.saveVisit).not.toHaveBeenCalled();
  });

  it("should return recent users", async () => {
    const users = [
      {
        id: 2,
        user_name: "ali",
        followStatus: null,
        profile: {
          profile_pic: null,
          display_name: "Ali",
        },
      },
      {
        id: 3,
        user_name: "sara",
        followStatus: "ACCEPTED" as const,
        profile: {
          profile_pic: "sara.jpg",
          display_name: "Sara",
        },
      },
    ];

    repository.getRecentUsers.mockResolvedValue(users);

    const result = await service.getRecentUsers(viewerId);

    expect(repository.getRecentUsers).toHaveBeenCalledWith(viewerId);
    expect(repository.getRecentUsers).toHaveBeenCalledOnce();
    expect(result).toEqual(users);
  });

  it("should return empty array when there are no recent users", async () => {
    repository.getRecentUsers.mockResolvedValue([]);

    const result = await service.getRecentUsers(viewerId);

    expect(result).toEqual([]);
    expect(repository.getRecentUsers).toHaveBeenCalledWith(viewerId);
  });
});
