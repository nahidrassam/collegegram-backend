import express, {
  type Express,
  type NextFunction,
  type Request,
  type Response,
} from "express";
import { ZodError } from "zod";
import { prisma } from "./lib/prisma";
import RegisterRouter from "./routes/register.routes";
import ProfileRouter from "./routes/profile.routes";
import FollowRouter from "./routes/follow.routes";
import folloManageRouter from "./routes/follow-management.routes";
import app from "./app";
import { AppError } from "./utils/AppError";
import PostRouter from "./routes/post.routes";
import BlockRouter from "./routes/block.routes";
import CloseFriendRouter from "./routes/close-friend.routes";
import HomeRouter from "./routes/home.routes";
import path from "node:path";
import PrivacyRouter from "./routes/privacy.routes";
import ExploreRouter from "./routes/explore.routes";
import NotificationsRouter from "./routes/notifications.routes";
import LikeRouter from "./routes/like.routes";
import CommentRouter from "./routes/comment.routes";
import SaveRouter from "./routes/save.routes";
import StoryRouter from "./routes/story.routes";
import SharePostRouter from "./routes/share-post.routes";
import ConversationRouter from "./routes/conversation.routes";
import { createServer } from "node:http";
import { attachChatSocket } from "./lib/chatSocket";

const PORT = Number(process.env.PORT) || 3000;

function createApp(): Express {
  app.use(express.json());
  app.use("/uploads", express.static(path.join(process.cwd(), "uploads")));
  app.use("/api", RegisterRouter);
  app.use("/api", PostRouter);
  app.use("/api", LikeRouter);
  app.use("/api", CommentRouter);
  app.use("/api", SaveRouter);
  app.use("/api", ProfileRouter);
  app.use("/api/block", BlockRouter);
  app.use("/api/close-friends", CloseFriendRouter);
  app.use("/api", FollowRouter);
  app.use("/api", PrivacyRouter);
  app.use("/api", HomeRouter);
  app.use("/api", folloManageRouter);
  app.use("/api/explore", ExploreRouter);
  app.use("/api/notifications", NotificationsRouter);
  app.use("/api", StoryRouter);
  app.use("/api", SharePostRouter);
  app.use("/api", ConversationRouter);

  app.get("/test", async (_req, res) => {
    try {
      await prisma.$queryRaw`SELECT 1`;
      res.json({ status: "ok", database: "connected" });
    } catch (err) {
      res.status(500).json({ status: "error", database: "disconnected" });
    }
  });

  app.use((err: unknown, _req: Request, res: Response, _next: NextFunction) => {
    if (err instanceof AppError)
      return res.status(err.statusCode).json({ message: err.message });
    if (err instanceof ZodError)
      return res
        .status(400)
        .json({ message: "Invalid input", issues: err.issues });

    console.error(err);
    res.status(500).json({ message: "Internal server error" });
  });

  prisma
    .$connect()
    .then(() => {
      console.log(`Connected to MySQL database "${process.env.DB_DATABASE}"`);
      const server = createServer(app);
      attachChatSocket(server);
      server.listen(PORT, () =>
        console.log(`Server running on http://localhost:${PORT}`),
      );
    })
    .catch((err) => {
      console.error("Database connection failed:", err);
      process.exit(1);
    });

  return app;
}

createApp();
