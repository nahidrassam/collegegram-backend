import type { Request, Response, NextFunction } from "express";
import { sendMessageSchema } from "../schemas/message.schema";
import { removeFile } from "../utils/removeFile";

export async function validateSendMessage(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  const result = sendMessageSchema.safeParse(req.body);

  if (!result.success) {
    await removeFile(req.file?.path);

    return res.status(400).json({
      success: false,
      message: "Invalid message",
      issues: result.error.issues,
    });
  }

  if (result.data.type === "IMAGE" && !req.file) {
    return res.status(400).json({
      success: false,
      message: "Image file is required for IMAGE messages",
    });
  }

  if (result.data.type !== "IMAGE" && req.file) {
    await removeFile(req.file.path);

    return res.status(400).json({
      success: false,
      message: "Image file is only allowed for IMAGE messages",
    });
  }

  req.body = result.data;
  next();
}
