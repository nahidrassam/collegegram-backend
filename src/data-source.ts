import "reflect-metadata";
import "dotenv/config";
import { DataSource } from "typeorm";
import { Client } from "./entities/Client";

export const AppDataSource = new DataSource({
  type: "mysql",
  host: process.env.DB_HOST,
  port: Number(process.env.DB_PORT) || 3306,
  username: process.env.DB_USERNAME,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_DATABASE,


  entities: [Client],
  migrations: [__dirname + "/migrations/*.{ts,js}"],

  synchronize: false,
  logging: process.env.NODE_ENV === "development",

  charset: "utf8mb4",
  timezone: "Z",

  extra: { connectionLimit: 10 },
});
