import { NextFunction, Request, Response } from "express-serve-static-core";
import { ConversationService } from "../services/conversation.service";
import { removeFile } from "../utils/removeFile";
import { z } from "zod";

export class ConversationController {
  constructor(private readonly conversationService: ConversationService) {}

  markMessagesRead = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { throughMessageId } = z.object({
        throughMessageId: z.number().int().positive().safe(),
      }).parse(req.body);
      const result = await this.conversationService.markMessagesRead(
        req.user!.userId, Number(req.params.userId), throughMessageId,
      );
      return res.json({ success: true, count: result.count });
    } catch (error) {
      next(error);
    }
  };

  getAllConversations = async (
    req: Request,
    res: Response,
    next: NextFunction,
  ) => {
    try {
      const conversations = await this.conversationService.getAllConversations(
        req.user!.userId,
      );
      return res
        .status(200)
        .json({ success: true, message: "all conversations", conversations });
    } catch (error) {
      next(error);
    }
  };

  getAllMessages = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const alllMessages = await this.conversationService.getAllMessages(
        req.user!.userId,
        Number(req.params.userId),
      );
      return res
        .status(200)
        .json({ success: true, message: "all messages", alllMessages });
    } catch (error) {
      next(error);
    }
  };

  sendMessage = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const messageImageUrl = req.file
        ? `/uploads/messages/${req.file.filename}`
        : undefined;

      const messages = await this.conversationService.sendMessage(
        req.user!.userId,
        Number(req.params.userId),
        req.body,
        messageImageUrl,
      );
      return res
        .status(200)
        .json({ success: true, message: "send a messages", messages });
    } catch (error) {
      await removeFile(req.file?.path);
      next(error);
    }
  };
  deleteMessage = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const deletedMessage = await this.conversationService.deleteMessage(
        req.user!.userId,
        Number(req.params.userId),
        Number(req.body.messageId),
      );
      if (!deletedMessage) {
        return res.status(404).json({
          success: false,
          message: "Message not found",
        });
      }
      return res.status(200).json({ success: true, message: "delete message" });
    } catch (error) {
      next(error);
    }
  };
  deleteConversation = async (
    req: Request,
    res: Response,
    next: NextFunction,
  ) => {
    try {
      const deletedConversation =
        await this.conversationService.deleteConversation(
          req.user!.userId,
          Number(req.params.userId),
        );

      if (!deletedConversation) {
        return res.status(404).json({
          success: false,
          message: "Conversation not found",
        });
      }

      return res.status(200).json({
        success: true,
        message: "Conversation deleted",
      });
    } catch (error) {
      next(error);
    }
  };
}
