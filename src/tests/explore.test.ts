
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import jwt from "jsonwebtoken";
import type { Request, Response, NextFunction } from "express";
import { ExploreService } from "../services/explore.service";
import { ExploreRepository } from "../repositories/ExploreRepository";
import {
  getExplorePostsSchema,
  getHashtagPostsSchema,
  saveSearchHistorySchema,
} from "../schemas/explore.schema";
import { authMiddleware } from "../middlewares/auth-validation.middleware";

const JWT_SECRET = "explore-test-secret";
const userId = 1;

const createPost = (id: number) => ({
  id,
  user_id: 2,
  caption: `Test post ${id}`,
  created_at: new Date(
    `2026-11-${String(id).padStart(2, "0")}T10:00:00.000Z`,
  ),
  likeCount: 3,
  isLiked: true,
  media: [],
  user: {
    id: 2,
    user_name: "testuser",
    profile: null,
  },
});

const createRepository = () => ({
  getExplorePosts: vi.fn(),
  getExplorePeople: vi.fn(),
  getExploreHashtags: vi.fn(),
  getHashtagById: vi.fn(),
  getHashtagPosts: vi.fn(),
});

describe("Explore Service", () => {
  let repository: ReturnType<typeof createRepository>;
  let service: ExploreService;

  beforeEach(() => {
    repository = createRepository();

    repository.getExplorePeople.mockResolvedValue({
      items: [],
      hasMore: false,
    });

    service = new ExploreService(
      repository as unknown as ExploreRepository,
    );
  });

  afterEach(() => {
    vi.clearAllMocks();
  });

  it("should return posts and up to 6 people for all filter", async () => {
    const posts = [createPost(1), createPost(2)];
    const people = [
      {
        id: 2,
        user_name: "ali",
        followStatus: null,
        profile: {
          profile_pic: null,
          display_name: "Ali",
        },
      },
    ];

    repository.getExplorePosts.mockResolvedValue({
      items: posts,
      hasMore: false,
    });

    repository.getExplorePeople.mockResolvedValue({
      items: people,
      hasMore: false,
    });

    const result = await service.getExplore(
      9,
      userId,
      undefined,
      undefined,
      "all",
    );

    expect(repository.getExplorePosts).toHaveBeenCalledWith(
      9,
      userId,
      undefined,
      undefined,
    );

    expect(repository.getExplorePeople).toHaveBeenCalledWith(
      6,
      userId,
      undefined,
      undefined,
    );

    expect(result).toMatchObject({
      people,
      posts,
      pagination: {
        hasMore: false,
        nextCursor: null,
      },
    });
  });

  it("should return people for people filter", async () => {
    const people = [
      {
        id: 2,
        user_name: "ali",
        followStatus: null,
        profile: {
          profile_pic: null,
          display_name: "Ali",
        },
      },
    ];

    repository.getExplorePeople.mockResolvedValue({
      items: people,
      hasMore: false,
    });

    const result = await service.getExplore(
      9,
      userId,
      undefined,
      undefined,
      "people",
    );

    expect(repository.getExplorePeople).toHaveBeenCalledWith(
      9,
      userId,
      undefined,
      undefined,
    );

    expect(result).toMatchObject({ people });
  });

  it("should return hashtags for hashtags filter", async () => {
    const hashtags = [{ id: 1, name: "nature" }];

    repository.getExploreHashtags.mockResolvedValue({
      items: hashtags,
      hasMore: false,
    });

    const result = await service.getExplore(
      9,
      userId,
      undefined,
      undefined,
      "hashtags",
    );

    expect(repository.getExploreHashtags).toHaveBeenCalledWith(
      9,
      userId,
      undefined,
      undefined,
    );

    expect(result).toMatchObject({ hashtags });
  });

  it("should normalize username search", async () => {
    repository.getExplorePeople.mockResolvedValue({
      items: [],
      hasMore: false,
    });

    await service.getExplore(
      9,
      userId,
      undefined,
      "  @ali  ",
      "people",
    );

    expect(repository.getExplorePeople).toHaveBeenCalledWith(
      9,
      userId,
      undefined,
      "ali",
    );
  });

  it("should normalize hashtag search", async () => {
    repository.getExploreHashtags.mockResolvedValue({
      items: [],
      hasMore: false,
    });

    await service.getExplore(
      9,
      userId,
      undefined,
      "  #nature  ",
      "hashtags",
    );

    expect(repository.getExploreHashtags).toHaveBeenCalledWith(
      9,
      userId,
      undefined,
      "nature",
    );
  });

  it("should normalize search for all filter", async () => {
    repository.getExplorePosts.mockResolvedValue({
      items: [],
      hasMore: false,
    });

    await service.getExplore(
      9,
      userId,
      undefined,
      "  #nature  ",
      "all",
    );

    expect(repository.getExplorePosts).toHaveBeenCalledWith(
      9,
      userId,
      undefined,
      "nature",
    );

    expect(repository.getExplorePeople).toHaveBeenCalledWith(
      6,
      userId,
      undefined,
      "nature",
    );
  });

  it("should treat empty search as undefined", async () => {
    repository.getExplorePosts.mockResolvedValue({
      items: [],
      hasMore: false,
    });

    await service.getExplore(
      9,
      userId,
      undefined,
      "   ",
      "all",
    );

    expect(repository.getExplorePosts).toHaveBeenCalledWith(
      9,
      userId,
      undefined,
      undefined,
    );
  });

  it("should return likeCount and isLiked in posts", async () => {
    const posts = [createPost(1)];

    repository.getExplorePosts.mockResolvedValue({
      items: posts,
      hasMore: false,
    });

    const result = await service.getExplore(
      9,
      userId,
      undefined,
      undefined,
      "all",
    );

    if (!("posts" in result)) {
      throw new Error("Expected posts result");
    }

    expect(result.posts[0]).toMatchObject({
      likeCount: 3,
      isLiked: true,
    });
  });

  it("should generate next cursor when more posts exist", async () => {
    repository.getExplorePosts.mockResolvedValue({
      items: [createPost(1), createPost(2)],
      hasMore: true,
    });

    const result = await service.getExplore(
      1,
      userId,
      undefined,
      undefined,
      "all",
    );

    const cursor = result.pagination.nextCursor;

    expect(cursor).toBeTruthy();

    const decoded = JSON.parse(
      Buffer.from(cursor!, "base64url").toString("utf8"),
    );

    expect(decoded).toMatchObject({
      type: "posts",
      id: 2,
    });

    expect(decoded.createdAt).toBeTruthy();
  });

  it("should decode and use posts cursor", async () => {
    const createdAt = new Date("2026-11-10T10:00:00.000Z");

    const cursor = Buffer.from(
      JSON.stringify({
        type: "posts",
        id: 10,
        createdAt: createdAt.toISOString(),
      }),
    ).toString("base64url");

    repository.getExplorePosts.mockResolvedValue({
      items: [],
      hasMore: false,
    });

    await service.getExplore(
      9,
      userId,
      cursor,
      undefined,
      "all",
    );

    expect(repository.getExplorePosts).toHaveBeenCalledWith(
      9,
      userId,
      {
        type: "posts",
        id: 10,
        createdAt,
      },
      undefined,
    );

    expect(repository.getExplorePeople).not.toHaveBeenCalled();
  });

  it("should decode and use people cursor", async () => {
    const cursor = Buffer.from(
      JSON.stringify({
        type: "people",
        id: 10,
      }),
    ).toString("base64url");

    repository.getExplorePeople.mockResolvedValue({
      items: [],
      hasMore: false,
    });

    await service.getExplore(
      9,
      userId,
      cursor,
      undefined,
      "people",
    );

    expect(repository.getExplorePeople).toHaveBeenCalledWith(
      9,
      userId,
      {
        type: "people",
        id: 10,
      },
      undefined,
    );
  });

  it("should generate next cursor for people", async () => {
    repository.getExplorePeople.mockResolvedValue({
      items: [
        {
          id: 10,
          user_name: "ali",
          followStatus: null,
          profile: null,
        },
      ],
      hasMore: true,
    });

    const result = await service.getExplore(
      1,
      userId,
      undefined,
      undefined,
      "people",
    );

    const decoded = JSON.parse(
      Buffer.from(
        result.pagination.nextCursor!,
        "base64url",
      ).toString("utf8"),
    );

    expect(decoded).toEqual({
      type: "people",
      id: 10,
    });
  });

  it("should decode and use hashtags cursor", async () => {
    const cursor = Buffer.from(
      JSON.stringify({
        type: "hashtags",
        id: 10,
      }),
    ).toString("base64url");

    repository.getExploreHashtags.mockResolvedValue({
      items: [],
      hasMore: false,
    });

    await service.getExplore(
      9,
      userId,
      cursor,
      undefined,
      "hashtags",
    );

    expect(repository.getExploreHashtags).toHaveBeenCalledWith(
      9,
      userId,
      {
        type: "hashtags",
        id: 10,
      },
      undefined,
    );
  });

  it("should generate next cursor for hashtags", async () => {
    repository.getExploreHashtags.mockResolvedValue({
      items: [{ id: 10, name: "nature" }],
      hasMore: true,
    });

    const result = await service.getExplore(
      1,
      userId,
      undefined,
      undefined,
      "hashtags",
    );

    const decoded = JSON.parse(
      Buffer.from(
        result.pagination.nextCursor!,
        "base64url",
      ).toString("utf8"),
    );

    expect(decoded).toEqual({
      type: "hashtags",
      id: 10,
    });
  });

  it("should reject invalid cursor", async () => {
    await expect(
      service.getExplore(
        9,
        userId,
        "invalid",
        undefined,
        "all",
      ),
    ).rejects.toMatchObject({
      message: "Invalid cursor value",
      statusCode: 400,
    });

    expect(repository.getExplorePosts).not.toHaveBeenCalled();
  });

  it("should reject cursor with wrong filter type", async () => {
    const cursor = Buffer.from(
      JSON.stringify({
        type: "people",
        id: 10,
      }),
    ).toString("base64url");

    await expect(
      service.getExplore(
        9,
        userId,
        cursor,
        undefined,
        "all",
      ),
    ).rejects.toMatchObject({
      message: "Invalid cursor value",
      statusCode: 400,
    });
  });

  it("should return hashtag posts", async () => {
    const hashtag = { id: 1, name: "nature" };
    const posts = [createPost(1)];

    repository.getHashtagById.mockResolvedValue(hashtag);
    repository.getHashtagPosts.mockResolvedValue({
      items: posts,
      hasMore: false,
    });

    const result = await service.getHashtagPosts(
      9,
      userId,
      1,
      undefined,
    );

    expect(repository.getHashtagById).toHaveBeenCalledWith(1);

    expect(repository.getHashtagPosts).toHaveBeenCalledWith(
      9,
      userId,
      1,
      undefined,
    );

    expect(result).toMatchObject({
      hashtag,
      posts,
      pagination: {
        hasMore: false,
        nextCursor: null,
      },
    });
  });

  it("should return next cursor for hashtag posts", async () => {
    repository.getHashtagById.mockResolvedValue({
      id: 1,
      name: "nature",
    });

    repository.getHashtagPosts.mockResolvedValue({
      items: [createPost(1), createPost(2)],
      hasMore: true,
    });

    const result = await service.getHashtagPosts(
      1,
      userId,
      1,
      undefined,
    );

    const decoded = JSON.parse(
      Buffer.from(
        result.pagination.nextCursor!,
        "base64url",
      ).toString("utf8"),
    );

    expect(decoded).toMatchObject({
      type: "posts",
      id: 2,
    });
  });

  it("should return 404 when hashtag does not exist", async () => {
    repository.getHashtagById.mockResolvedValue(null);

    await expect(
      service.getHashtagPosts(
        9,
        userId,
        999,
        undefined,
      ),
    ).rejects.toMatchObject({
      message: "Hashtag not found",
      statusCode: 404,
    });

    expect(repository.getHashtagPosts).not.toHaveBeenCalled();
  });
});

describe("Explore Validation", () => {
  it("should accept valid explore query", () => {
    const result = getExplorePostsSchema.safeParse({
      limit: "9",
      filter: "all",
      search: "nature",
    });

    expect(result.success).toBe(true);

    if (result.success) {
      expect(result.data.limit).toBe(9);
    }
  });

  it("should apply default values", () => {
    const result = getExplorePostsSchema.safeParse({});

    expect(result.success).toBe(true);

    if (result.success) {
      expect(result.data.limit).toBe(9);
      expect(result.data.filter).toBe("all");
    }
  });

  it("should reject limit below minimum", () => {
    const result = getExplorePostsSchema.safeParse({
      limit: "0",
    });

    expect(result.success).toBe(false);
  });

  it("should reject limit above maximum", () => {
    const result = getExplorePostsSchema.safeParse({
      limit: "51",
    });

    expect(result.success).toBe(false);
  });

  it("should reject invalid filter", () => {
    const result = getExplorePostsSchema.safeParse({
      filter: "invalid",
    });

    expect(result.success).toBe(false);
  });

  it("should reject search longer than 100 characters", () => {
    const result = getExplorePostsSchema.safeParse({
      search: "a".repeat(101),
    });

    expect(result.success).toBe(false);
  });

  it("should accept valid hashtag posts query", () => {
    const result = getHashtagPostsSchema.safeParse({
      params: {
        hashtagId: "1",
      },
      query: {
        limit: "9",
      },
    });

    expect(result.success).toBe(true);
  });

  it("should reject invalid hashtag id", () => {
    const result = getHashtagPostsSchema.safeParse({
      params: {
        hashtagId: "0",
      },
      query: {},
    });

    expect(result.success).toBe(false);
  });

  it("should accept valid search history data", () => {
    const result = saveSearchHistorySchema.safeParse({
      query: "nature",
      type: "HASHTAGS",
    });

    expect(result.success).toBe(true);
  });

  it("should reject empty search history query", () => {
    const result = saveSearchHistorySchema.safeParse({
      query: "   ",
      type: "ALL",
    });

    expect(result.success).toBe(false);
  });

  it("should reject invalid search history type", () => {
    const result = saveSearchHistorySchema.safeParse({
      query: "nature",
      type: "INVALID",
    });

    expect(result.success).toBe(false);
  });
});

describe("Authentication Middleware", () => {
  beforeEach(() => {
    process.env.JWT_SECRET = JWT_SECRET;
  });

  it("should reject request without token", () => {
    const req = {
      headers: {},
    } as Request;

    const res = {
      status: vi.fn().mockReturnThis(),
      json: vi.fn(),
    } as unknown as Response;

    const next = vi.fn() as NextFunction;

    authMiddleware(req, res, next);

    expect(res.status).toHaveBeenCalledWith(401);
    expect(res.json).toHaveBeenCalledWith({
      message: "Unauthorized",
    });
    expect(next).not.toHaveBeenCalled();
  });

  it("should reject invalid token", () => {
    const req = {
      headers: {
        authorization: "Bearer invalid-token",
      },
    } as Request;

    const res = {
      status: vi.fn().mockReturnThis(),
      json: vi.fn(),
    } as unknown as Response;

    const next = vi.fn() as NextFunction;

    authMiddleware(req, res, next);

    expect(res.status).toHaveBeenCalledWith(401);
    expect(next).not.toHaveBeenCalled();
  });

  it("should accept valid token", () => {
    const token = jwt.sign(
      { userId },
      JWT_SECRET,
      { expiresIn: "1h" },
    );

    const req = {
      headers: {
        authorization: `Bearer ${token}`,
      },
    } as Request & { user?: { userId: number } };

    const res = {
      status: vi.fn().mockReturnThis(),
      json: vi.fn(),
    } as unknown as Response;

    const next = vi.fn() as NextFunction;

    authMiddleware(req, res, next);

    expect(next).toHaveBeenCalledOnce();
    expect(req.user).toEqual({ userId });
  });
});
