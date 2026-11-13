import type { Request, Response, NextFunction, RequestHandler } from "express";
import { loginSchema, signupSchema } from "../schemas/auth.schema";
import jwt from "jsonwebtoken";
import { profileSchema } from "../schemas/profile.schema";
import { privacySchema } from "../schemas/privacy.schema";
import { userIdParamSchema } from "../schemas/follow-manage.schema";


export function validateSignupInput(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  const result = signupSchema.safeParse(req.body);
  if (result.success) {
    req.body = result.data;
    next();
  } else {
    res.status(400).json({
      success: false,
      message: "Invalid input",
    });
  }
}

export function validateLoginInput(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  const result = loginSchema.safeParse(req.body);
  if (result.success) {
    req.body = result.data;
    next();
  } else {
    res.status(400).json({
      success: false,
      message: "Invalid or missing credentials",
    });
  }
}

export function authMiddleware(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  const authHeader = req.headers.authorization;
  if (!authHeader?.startsWith(`Bearer `))
    return res.status(401).json({ message: "Unauthorized" });

  const token = authHeader.split(" ")[1];
  if (!token) return res.status(401).json({ message: "Unauthorized" });

  const secret = process.env.JWT_SECRET;
  if (!secret) {
    throw new Error("JWT_SECRET is not defined");
  }
  try {
    const result = jwt.verify(token, secret);

    if (typeof result === `string`) {
      return res.status(401).json({ message: "Invalide token" });
    }
    if (typeof result.userId !== `number`)
      return res.status(401).json({ message: "Invalide token payload" });

    req.user = { userId: result.userId };
    next();
  } catch {
    return res.status(401).json({ message: "Invalide token" });
  }
}
export function validatProfileData(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  const validatedProfile = profileSchema.safeParse(req.body);
  if (validatedProfile.success) {
    req.body = validatedProfile.data;
    next();
  } else
    res.status(400).json({
      success: false,
      message: validatedProfile.error.issues,
    });
}


export function validateUserIdParam(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  const result = userIdParamSchema.safeParse(req.params);
  if (!result.success) {
    return res.status(400).json({ success: false, message: "Invalid user id" });
  }
  res.locals.targetUserId = result.data.userId;
  next();
}

export function validatePrivacyInput(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  const result = privacySchema.safeParse(req.body);

  if (result.success) {
    req.body = result.data;
    next();
  } else {
    res.status(400).json({
      success: false,
      message: "Invalid input",
    });
  }
}
