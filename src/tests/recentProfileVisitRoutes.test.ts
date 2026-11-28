
import {
  afterEach,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from "vitest";
import express, {
  type Request,
  type Response,
  type NextFunction,
} from "express";
import request from "supertest";
import jwt from "jsonwebtoken";
import { AppError } from "../utils/AppError";

const { saveVisit, getRecentUsers } = vi.hoisted(() => ({
  saveVisit: vi.fn(),
  getRecentUsers: vi.fn(),
}));

vi.mock("../lib/prisma", () => ({
  prisma: {},
}));

vi.mock("../repositories/RecentProfileVisitRepository", () => ({
  RecentProfileVisitRepository: class {
    saveVisit = saveVisit;
    getRecentUsers = getRecentUsers;
  },
}));

import ExploreRouter from "../routes/explore.routes";

const JWT_SECRET = "recent-profile-test-secret";
const viewerId = 1;

describe("Recent Profile Visit Routes", () => {
  let app: express.Express;

  const createToken = (userId: number) =>
    jwt.sign({ userId }, JWT_SECRET, { expiresIn: "1h" });

  beforeEach(() => {
    process.env.JWT_SECRET = JWT_SECRET;

    saveVisit.mockResolvedValue({});
    getRecentUsers.mockResolvedValue([]);

    app = express();

    app.use(express.json());
    app.use("/api/explore", ExploreRouter);

    app.use((
      err: unknown,
      _req: Request,
      res: Response,
      _next: NextFunction,
    ) => {
      if (err instanceof AppError) {
        return res.status(err.statusCode).json({
          message: err.message,
        });
      }

      return res.status(500).json({
        message: "Internal server error",
      });
    });
  });

  afterEach(() => {
    vi.clearAllMocks();
  });

  it("should save a profile visit", async () => {
    const response = await request(app)
      .post("/api/explore/recent-users/2")
      .set("Authorization", `Bearer ${createToken(viewerId)}`);

    expect(response.status).toBe(200);
    expect(response.body).toEqual({
      success: true,
      message: "Profile visit saved successfully",
    });

    expect(saveVisit).toHaveBeenCalledWith(viewerId, 2);
  });

  it("should reject saving own profile visit", async () => {
    const response = await request(app)
      .post("/api/explore/recent-users/1")
      .set("Authorization", `Bearer ${createToken(viewerId)}`);

    expect(response.status).toBe(400);
    expect(response.body).toEqual({
      message: "You cannot visit your own profile",
    });

    expect(saveVisit).not.toHaveBeenCalled();
  });

  it("should reject invalid profile id", async () => {
    const response = await request(app)
      .post("/api/explore/recent-users/abc")
      .set("Authorization", `Bearer ${createToken(viewerId)}`);

    expect(response.status).toBe(400);
    expect(saveVisit).not.toHaveBeenCalled();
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
    ];

    getRecentUsers.mockResolvedValue(users);

    const response = await request(app)
      .get("/api/explore/recent-users")
      .set("Authorization", `Bearer ${createToken(viewerId)}`);

    expect(response.status).toBe(200);
    expect(response.body).toEqual({ users });
    expect(getRecentUsers).toHaveBeenCalledWith(viewerId);
  });

  it("should reject request without token", async () => {
    const response = await request(app)
      .get("/api/explore/recent-users");

    expect(response.status).toBe(401);
    expect(response.body).toEqual({
      message: "Unauthorized",
    });

    expect(getRecentUsers).not.toHaveBeenCalled();
  });

  it("should reject invalid token", async () => {
    const response = await request(app)
      .get("/api/explore/recent-users")
      .set("Authorization", "Bearer invalid-token");

    expect(response.status).toBe(401);
    expect(getRecentUsers).not.toHaveBeenCalled();
  });
});
