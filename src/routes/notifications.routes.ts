import { Router } from "express";
import { NotificationsController } from "../controllers/notifications.controller";
import { NotificationsService } from "../services/notifications.service";
import { NotificationsRepository } from "../repositories/notification.repository";
import { authMiddleware } from "../middlewares/auth-validation.middleware";

const notificationsRepository = new NotificationsRepository();
const notificationsService = new NotificationsService(notificationsRepository);
const notificationsController = new NotificationsController(notificationsService);

const router = Router();

router.use(authMiddleware);

router.get("/", notificationsController.getNotifications);
router.patch("/read-all", notificationsController.markAllAsRead);
router.patch("/:notificationId/read", notificationsController.markAsRead);

export default router;
