
import type { Request, Response, NextFunction } from "express";
import {
  getExplorePostsSchema,
  getHashtagPostsSchema,
  saveSearchHistorySchema,
  recentProfileVisitUserSchema,
} from "../schemas/explore.schema";

export function validateExplorePosts(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  const result = getExplorePostsSchema.safeParse(req.query);

  if (result.success) {
    res.locals.exploreQuery = result.data;
    return next();
  }

  return res.status(400).json({
    success: false,
    message: "Invalid explore query",
  });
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
    return next();
  }

  return res.status(400).json({
    success: false,
    message: "Invalid hashtag query",
  });
}

export function validateSaveSearchHistory(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  const result = saveSearchHistorySchema.safeParse(req.body);

  if (result.success) {
    res.locals.searchHistory = result.data;
    return next();
  }

  return res.status(400).json({
    success: false,
    message: "Invalid search history data",
  });
}

export function validateRecentProfileVisitUser(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  const result = recentProfileVisitUserSchema.safeParse(req.params);

  if (result.success) {
    res.locals.profileUserId = result.data.userId;
    return next();
  }

  return res.status(400).json({
    success: false,
    message: "Invalid profile user id",
  });
}
