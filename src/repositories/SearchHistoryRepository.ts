
import { prisma } from "../lib/prisma";

export class SearchHistoryRepository {
  async getHistory(clientId: number, type?: "ALL" | "PEOPLE" | "HASHTAGS") {
    return prisma.searchHistory.findMany({
      where: {
        client_id: clientId,
        ...(type ? { type } : {}),
      },
      orderBy: {
        updated_at: "desc",
      },
    });
  }

  async deleteHistoryItem(clientId: number, id: number) {
    return prisma.searchHistory.deleteMany({
      where: {
        id,
        client_id: clientId,
      },
    });
  }

  async clearHistory(clientId: number, type?: "ALL" | "PEOPLE" | "HASHTAGS") {
    return prisma.searchHistory.deleteMany({
      where: {
        client_id: clientId,
        ...(type ? { type } : {}),
      },
    });
  }

  async saveSearch(clientId: number, query: string, type: "ALL" | "PEOPLE" | "HASHTAGS") {
    return prisma.searchHistory.upsert({
      where: {
        client_id_type_query: {
          client_id: clientId,
          type,
          query,
        },
      },
      create: {
        client_id: clientId,
        query,
        type,
      },
      update: {
        updated_at: new Date(),
      },
    });
  }
}
