import { Request, Response, NextFunction } from "express";
import { SearchHistoryRepository } from "../repositories/SearchHistoryRepository";
import { SearchHistoryService } from "../services/SearchHistoryService";

const searchHistoryService = new SearchHistoryService(
  new SearchHistoryRepository()
);

export class SearchHistoryController {
  async getHistory(req: Request, res: Response, next: NextFunction) {
    try {
      const clientId = req.user!.userId;
      const type = req.query.type as "ALL" | "PEOPLE" | "HASHTAGS" | undefined;

      const history = await searchHistoryService.getHistory(clientId, type);

      res.status(200).json({ history });
    } catch (error) {
      next(error);
    }
  }

  async deleteHistoryItem(req: Request, res: Response, next: NextFunction) {
    try {
      const clientId = req.user!.userId;
      const id = Number(req.params.id);

      const result = await searchHistoryService.deleteHistoryItem(clientId, id);

      res.status(200).json({ deleted: result.count > 0 });
    } catch (error) {
      next(error);
    }
  }

  async clearHistory(req: Request, res: Response, next: NextFunction) {
    try {
      const clientId = req.user!.userId;
      const type = req.query.type as "ALL" | "PEOPLE" | "HASHTAGS" | undefined;

      const result = await searchHistoryService.clearHistory(clientId, type);

      res.status(200).json({ deletedCount: result.count });
    } catch (error) {
      next(error);
    }
  }
}

export const searchHistoryController = new SearchHistoryController();