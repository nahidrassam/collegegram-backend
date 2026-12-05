import { Router } from "express";
import {
  authMiddleware,
  validateUserIdParam,
} from "../middlewares/auth-validation.middleware";
import { ConversationController } from "../controllers/conversation.controller";
import { ConversationRepository } from "../repositories/conversation.repository";
import { ConversationService } from "../services/conversation.service";
import { validateSendMessage } from "../middlewares/conversation-validation.middleware";
import { messageImageUpload } from "../middlewares/upload.middleware";

const router = Router();
const conversationRepository = new ConversationRepository();
const conversationService = new ConversationService(conversationRepository);
const conversationController = new ConversationController(conversationService);

router.patch(
  "/users/:userId/conversation/read",
  authMiddleware,
  validateUserIdParam,
  conversationController.markMessagesRead,
);

router.get(
  "/users/conversations",
  authMiddleware,
  conversationController.getAllConversations,
);

router.get(
  "/users/:userId/conversation",
  authMiddleware,
  validateUserIdParam,
  conversationController.getAllMessages,
);

router.post(
  "/user/:userId/message",
  authMiddleware,
  validateUserIdParam,
  messageImageUpload.single("image"),
  validateSendMessage,
  conversationController.sendMessage,
);

router.delete(
  "/user/:userId/message",
  authMiddleware,
  validateUserIdParam,
  conversationController.deleteMessage,
);

router.delete(
  "/user/:userId/allMessage",
  authMiddleware,
  validateUserIdParam,
  conversationController.deleteConversation,
);

export default router;
