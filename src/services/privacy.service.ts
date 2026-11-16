import { PrivacyRepository } from "../repositories/privacy.repository";

export class PrivacyService {
  constructor(private repository: PrivacyRepository) {}

      async updatePrivacy (userId: number, is_private: boolean) {
       return this.repository.updatePrivacy(userId, is_private)
    }

}