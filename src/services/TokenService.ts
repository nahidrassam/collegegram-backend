import jwt from "jsonwebtoken";

export class TokenService {
  generateToken(userId: number): string {
    const secret = process.env.JWT_SECRET;
    if (!secret) {
      throw new Error("JWT secret is undefiend");
    }
    return jwt.sign(
      { sub: userId },
      secret,
      { expiresIn: "24h"}
    );

  }
}
