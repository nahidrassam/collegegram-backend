
import { Request, Response, NextFunction } from "express";
import { SearchHistoryRepository } from "../repositories/SearchHistoryRepository";
import { SearchHistoryService } from "../services/SearchHistoryService";

const searchHistoryService = new SearchHistoryService(
  new SearchHistoryRepository(),
);

export class SearchHistoryController {
  async getHistory(req: Request, res: Response, next: NextFunction) {
    try {
      const clientId = req.user!.userId;
      const type = req.query.type as
        | "ALL"
        | "PEOPLE"
        | "HASHTAGS"
        | undefined;

      const history = await searchHistoryService.getHistory(clientId, type);

      return res.status(200).json({ history });
    } catch (error) {
      return next(error);
    }
  }

  async saveSearch(req: Request, res: Response, next: NextFunction) {
    try {
      const clientId = req.user!.userId;
      const { query, type } = res.locals.searchHistory;

      await searchHistoryService.saveSearch(clientId, query, type);

      return res.status(200).json({
        success: true,
        message: "Search saved successfully",
      });
    } catch (error) {
      return next(error);
    }
  }

  async deleteHistoryItem(req: Request, res: Response, next: NextFunction) {
    try {
      const clientId = req.user!.userId;
      const id = Number(req.params.id);

      const result = await searchHistoryService.deleteHistoryItem(clientId, id);

      return res.status(200).json({ deleted: result.count > 0 });
    } catch (error) {
      return next(error);
    }
  }

  async clearHistory(req: Request, res: Response, next: NextFunction) {
    try {
      const clientId = req.user!.userId;
      const type = req.query.type as
        | "ALL"
        | "PEOPLE"
        | "HASHTAGS"
        | undefined;

      const result = await searchHistoryService.clearHistory(clientId, type);

      return res.status(200).json({ deletedCount: result.count });
    } catch (error) {
      return next(error);
    }
  }
}

export const searchHistoryController = new SearchHistoryController();
