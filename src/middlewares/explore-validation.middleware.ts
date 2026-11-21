import type { Request, Response, NextFunction } from "express";
import {
  getExplorePostsSchema,
  getHashtagPostsSchema,
} from "../schemas/explore.schema";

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

export function validateHashtagPosts(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  const result = getHashtagPostsSchema.safeParse({
    params: req.params,
    query: req.query,
  });

  if (result.success) {
    res.locals.hashtagQuery = {
      ...result.data.query,
      hashtagId: result.data.params.hashtagId,
    };
    next();
  } else {
    return res.status(400).json({
      success: false,
      message: "Invalid hashtag query",
    });
  }
}