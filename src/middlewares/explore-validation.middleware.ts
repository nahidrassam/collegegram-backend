
import type { Request, Response, NextFunction } from "express";
import { getExplorePostsSchema } from "../schemas/explore.schema";

export function validateExplorePosts(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  const result = getExplorePostsSchema.safeParse(req.query);

  if (result.success) {
    res.locals.exploreQuery = result.data;
    next();
  } else {
    return res.status(400).json({
      success: false,
      message: "Invalid explore query",
    });
  }
}
