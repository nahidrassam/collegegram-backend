import { Request, Response, NextFunction } from "express";
import { NotificationsService } from "../services/notifications.service";
import { notificationIdParamSchema } from "../schemas/notification.schema";

export class NotificationsController {
  constructor(private readonly notifService: NotificationsService) {}

  getNotifications = async (
    req: Request,
    res: Response,
    next: NextFunction,
  ) => {
    try {
      const result = await this.notifService.getNotifications(req.user!.userId);

      return res.status(200).json({ success: true, result });
    } catch (error) {
      next(error);
    }
  };

  markAllAsRead = async (
    req: Request,
    res: Response,
    next: NextFunction,
  ) => {
    try {
      const { count } = await this.notifService.markAllAsRead(req.user!.userId);

      return res.status(200).json({
        success: true,
        message: "All notifications marked as read",
        result: { count },
      });
    } catch (error) {
      next(error);
    }
  };

  markAsRead = async (
    req: Request,
    res: Response,
    next: NextFunction,
  ) => {
    try {
      const { notificationId } = notificationIdParamSchema.parse(req.params);

      await this.notifService.markAsRead(req.user!.userId, notificationId);

      return res.status(200).json({
        success: true,
        message: "Notification marked as read",
      });
    } catch (error) {
      next(error);
    }
  };
}
