import type { NextFunction, Request, Response } from "express";
import { LikeRepository } from "../repositories/like.repository";
import { LikeService } from "../services/like.service";
import { NotificationsRepository } from "../repositories/notification.repository";
import { NotificationsService } from "../services/notifications.service";

const likeService = new LikeService(
  new LikeRepository(),
  new NotificationsService(new NotificationsRepository()),
);

type LikeablePost = {
  id: number;
  [key: string]: unknown;
};

type ProfileResponseBody = {
  posts?: unknown;
  [key: string]: unknown;
};

export function profileLikeStateMiddleware(
  req: Request,
  res: Response,
  next: NextFunction,
): void {
  const originalJson = res.json.bind(res);

  res.json = ((body: unknown) => {
    if (
      typeof body !== "object" ||
      body === null ||
      !Array.isArray((body as ProfileResponseBody).posts)
    ) {
      return originalJson(body as never);
    }

    const profileBody = body as ProfileResponseBody & { posts: LikeablePost[] };

    void likeService
      .addPostLikeState(profileBody.posts, req.user!.userId)
      .then((posts) => originalJson({ ...profileBody, posts }))
      .catch(next);

    return res;
  }) as Response["json"];

  next();
}
