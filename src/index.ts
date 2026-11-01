import express, { type Express } from "express";
import { prisma } from "./lib/prisma";
import authRouter from "../src/routes/auth.routes"
import app from "./app";
const PORT = Number(process.env.PORT) || 3000;

function createApp(): Express {
  app.use(express.json());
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

      return app;
};

createApp();
