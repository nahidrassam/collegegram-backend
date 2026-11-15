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
import app from "./app";
import { AppError } from "./utils/AppError";
import PostRouter from "./routes/post.routes";
import BlockRouter from "./routes/block.routes";
import CloseFriendRouter from "./routes/close-friend.routes";
import path from "node:path";

const PORT = Number(process.env.PORT) || 3000;

function createApp(): Express {
  app.use(express.json());
  app.use("/uploads", express.static(path.join(process.cwd(), "uploads")));
  app.use("/api", RegisterRouter);
  app.use("/api", PostRouter);
  app.use("/api", ProfileRouter);
  app.use("/api/block", BlockRouter);
  app.use("/api/close-friends", CloseFriendRouter);
  app.use("/uploads", express.static("uploads"));
  app.get("/test", async (_req, res) => {
    try {
      await prisma.$queryRaw`SELECT 1`;
      res.json({ status: "ok", database: "connected" });
    } catch (err) {
      res.status(500).json({ status: "error", database: "disconnected" });
    }
  });

  // Error handler must be registered after all routes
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
      app.listen(PORT, () =>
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
