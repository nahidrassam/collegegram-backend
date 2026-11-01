import express, { type Express, type NextFunction, type Request, type Response } from "express";
import { ZodError } from "zod";
import { prisma } from "./lib/prisma";
<<<<<<< HEAD
import authRouter from "../src/routes/auth.routes"
import app from "./app";
=======
import { AppError } from "./utils/AppError";

import otpRoutes from "./routes/OtpRoutes";
import resetPassRouter from "./routes/reset-pass.routes";

>>>>>>> 3731f8c5581fe25dd8482b2f8b1394f7c51efb92
const PORT = Number(process.env.PORT) || 3000;

function createApp(): Express {
  app.use(express.json());
<<<<<<< HEAD
  app.use("/api/auth", authRouter);
  
  app.get("/test", async (_req, res) => {
      try {
          await prisma.$queryRaw`SELECT 1`;
          res.json({ status: "ok", database: "connected" });
        } catch (err) {
            res.status(500).json({ status: "error", database: "disconnected" });
        }
    });
    
    prisma.$connect()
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
=======
>>>>>>> 3731f8c5581fe25dd8482b2f8b1394f7c51efb92

  app.use("/auth", otpRoutes);
  app.use("/api", resetPassRouter);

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
    if (err instanceof AppError) return res.status(err.statusCode).json({ message: err.message });
    if (err instanceof ZodError) return res.status(400).json({ message: "Invalid input", issues: err.issues });

    res.status(500).json({ message: "Internal server error" });
  });

  prisma.$connect()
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
