import {
  SaveRepository,
  type PostSaveState,
} from "../repositories/save.repository";
import { AppError } from "../utils/AppError";

export class SaveService {
  constructor(private readonly saveRepository: SaveRepository) {}

  async savePost(userId: number, postId: number): Promise<PostSaveState> {
    await this.ensurePostExists(postId);
    return this.saveRepository.savePost(userId, postId);
  }

  async unsavePost(userId: number, postId: number): Promise<PostSaveState> {
    await this.ensurePostExists(postId);
    return this.saveRepository.unsavePost(userId, postId);
  }

  async getSavedPosts(userId: number, page: number, limit: number) {
    if (
      Number.isInteger(page) &&
      Number.isInteger(limit) &&
      page > 0 &&
      limit > 0 &&
      limit <= 50
    ) {
      const skip = (page - 1) * limit;
      return this.saveRepository.getSavedPosts(userId, skip, limit);
    }

    throw new AppError("Invalid page or limit values", 400);
  }

  private async ensurePostExists(postId: number): Promise<void> {
    const exists = await this.saveRepository.postExists(postId);
    if (!exists) {
      throw new AppError("Post not found", 404);
    }
  }
}
