
declare global {
  namespace Express {
    interface Locals {
      targetUserId: number;
      exploreQuery: {
        limit: number;
        cursor?: string;
        search?: string;
        filter: "all" | "people" | "hashtags";
      };
    }

    interface Request {
      user?: {
        userId: number;
      };
    }
  }
}

export {};
