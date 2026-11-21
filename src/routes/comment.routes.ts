import { Router } from "express";
import { CommentController } from "../controllers/comment.controller";
import { authMiddleware } from "../middlewares/auth-validation.middleware";
import { CommentRepository } from "../repositories/comment.repository";
import { CommentService } from "../services/comment.service";
import { NotificationsRepository } from "../repositories/notification.repository";
import { NotificationsService } from "../services/notifications.service";

const router = Router();
const commentRepository = new CommentRepository();
const commentService = new CommentService(
  commentRepository,
  new NotificationsService(new NotificationsRepository()),
);
const commentController = new CommentController(commentService);

router.get("/posts/:postId/comments", authMiddleware, commentController.listComments.bind(commentController));
router.post("/posts/:postId/comments", authMiddleware, commentController.createComment.bind(commentController));
router.get("/comments/:commentId/replies", authMiddleware, commentController.listReplies.bind(commentController));
router.post("/comments/:commentId/replies", authMiddleware, commentController.createReply.bind(commentController));
router.delete("/comments/:commentId", authMiddleware, commentController.deleteComment.bind(commentController));
router.put("/comments/:commentId/like", authMiddleware, commentController.likeComment.bind(commentController));
router.delete("/comments/:commentId/like", authMiddleware, commentController.unlikeComment.bind(commentController));

export default router;
