import type { Request, Response, NextFunction } from "express";
import { getHomeFeedSchema } from "../schemas/home.schema";
export function validateHomeFeed(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  const result = getHomeFeedSchema.safeParse(req.query);
  if (result.success) {
    res.locals.homeFeedQuery = result.data;
    next();
  } else {
    return res.status(400).json({
      success: false,
      message: "Invalid feed",
    });
  }
}
