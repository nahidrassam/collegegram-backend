import { ConversationRepository } from "../repositories/conversation.repository";
import { NewMessage } from "../schemas/message.schema";
import { AppError } from "../utils/AppError";

export class ConversationService {
  constructor(
    private readonly conversationRepository: ConversationRepository,
  ) {}

  async getAllConversations(requesterId: number) {
    return await this.conversationRepository.getAllConverstions(requesterId);
  }

  async getAllMessages(requesterId: number, otherUserId: number) {
    return await this.conversationRepository.getAllMessages(
      requesterId,
      otherUserId,
    );
  }

  async sendMessage(
    requesterId: number,
    otherUserId: number,
    messageData: NewMessage,
    messageImagePath: string | undefined,
  ) {
    if (requesterId === otherUserId) {
      throw new AppError("نمی‌توانی به خودت پیام بدهی", 400);
    }
    if (messageData.type === "IMAGE" && !messageImagePath) {
      throw new AppError("فایل عکس برای پیام تصویری الزامی است", 400);
    }
    if (messageData.reply_to_id != null) {
      const result = await this.conversationRepository.validateReply(
        requesterId,
        otherUserId,
        messageData.reply_to_id,
      );
      if (!result) throw new AppError("نمی‌توانی به این پیام پاسخ بدهی", 400);
    }

    return await this.conversationRepository.sendMessage(
      requesterId,
      otherUserId,
      messageData,
      messageImagePath,
      messageData.reply_to_id,
    );
  }
  async deleteMessage(
    requesterId: number,
    otherUserId: number,
    messageId: number,
  ) {
    return await this.conversationRepository.deleteMessage(
      requesterId,
      otherUserId,
      messageId,
    );
  }

  async deleteConversation(requesterId: number, otherUserId: number) {
    return await this.conversationRepository.deleteConversation(
      requesterId,
      otherUserId,
    );
  }
}
