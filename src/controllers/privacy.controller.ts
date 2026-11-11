import { NextFunction, Request, Response } from "express";
import { PrivacyService } from "../services/privacy.service";

export class PrivacyController {
  constructor(private service : PrivacyService) {}

  updatePrivacy = async ( req: Request, res : Response, next: NextFunction,) => {
    try { const userId = req.user!.userId;
          const { is_private } = req.body;
          const result = await this.service.updatePrivacy(userId, is_private);

          return res.status(200).json({
            success: true,
            message: "Privacy updated successfully",
            data: result,
          });
        } 
    catch (error) {
      next(error);
    }
  }

};