import { SearchHistoryRepository } from "../repositories/SearchHistoryRepository";

type SearchType = "ALL" | "PEOPLE" | "HASHTAGS";

export class SearchHistoryService {
  constructor(
    private readonly searchHistoryRepo: SearchHistoryRepository
  ) {}

  async getHistory(clientId: number, type?: SearchType) {
    return this.searchHistoryRepo.getHistory(clientId, type);
  }

  async deleteHistoryItem(clientId: number, id: number) {
    return this.searchHistoryRepo.deleteHistoryItem(clientId, id);
  }

  async clearHistory(clientId: number, type?: SearchType) {
    return this.searchHistoryRepo.clearHistory(clientId, type);
  }

  async saveSearch(clientId: number, query: string, type: SearchType) {
    const normalizedQuery = query.trim();

    if (!normalizedQuery) {
      return null;
    }

    return this.searchHistoryRepo.saveSearch(
      clientId,
      normalizedQuery,
      type
    );
  }
}