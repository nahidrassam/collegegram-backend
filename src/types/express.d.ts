declare global {
  namespace Express {
    interface Locals {
      targetUserId: number;
    }
    interface Request {
      user?: {
        userId: number;
      };
    }
  }
}

export {};
