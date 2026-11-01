import express from "express";
import request from "supertest";
import { describe, it, expect, vi, beforeEach } from "vitest";

const mocks = vi.hoisted(() => ({
  findUserByEmail: vi.fn(),
  saveOtp: vi.fn(),
  findOtpByEmail: vi.fn(),
  clearOtp: vi.fn(),
  sendEmail: vi.fn(),
  generateToken: vi.fn(),
  savedCode: null as string | null,
}));

vi.mock("../repositories/OtpRepository", () => ({
  OtpRepository: class {
    findUserByEmail = mocks.findUserByEmail;
    saveOtp = mocks.saveOtp;
    findOtpByEmail = mocks.findOtpByEmail;
    clearOtp = mocks.clearOtp;
  },
}));

vi.mock("../services/EmailService", () => ({
  EmailService: class {
    sendEmail = mocks.sendEmail;
  },
}));

vi.mock("../services/TokenService", () => ({
  TokenService: class {
    generateToken = mocks.generateToken;
  },
}));

import otpRoutes from "../routes/OtpRoutes";

const app = express();
app.use(express.json());
app.use("/auth", otpRoutes);

describe("OTP Integration", () => {
  beforeEach(() => {
    vi.clearAllMocks();

    mocks.savedCode = null;

    mocks.findUserByEmail.mockResolvedValue({ id: 1 });

    mocks.saveOtp.mockImplementation(async (_email, code) => {
      mocks.savedCode = code;
    });

    mocks.findOtpByEmail.mockImplementation(async () => ({
      otp_code: mocks.savedCode,
    }));

    mocks.sendEmail.mockResolvedValue(undefined);
    mocks.clearOtp.mockResolvedValue({});
    mocks.generateToken.mockReturnValue("fake-jwt-token");
  });

  // LOGIN OTP

  it("should send OTP and verify it successfully", async () => {
    const sendResponse = await request(app)
      .post("/auth/send-otp")
      .send({ email: "test@example.com" });

    expect(sendResponse.status).toBe(200);
    expect(mocks.savedCode).toMatch(/^\d{6}$/);
    expect(mocks.sendEmail).toHaveBeenCalled();

    const verifyResponse = await request(app)
      .post("/auth/verify-otp")
      .send({
        email: "test@example.com",
        code: mocks.savedCode,
      });

    expect(verifyResponse.status).toBe(200);
    expect(verifyResponse.body.token).toBe("fake-jwt-token");
    expect(mocks.clearOtp).toHaveBeenCalledWith("test@example.com");
  });

  it("should reject an incorrect OTP", async () => {
    await request(app)
      .post("/auth/send-otp")
      .send({ email: "test@example.com" });

    const response = await request(app)
      .post("/auth/verify-otp")
      .send({
        email: "test@example.com",
        code: "000000",
      });

    expect(response.status).toBe(400);
    expect(response.body.message).toBe("Invalid code");
    expect(mocks.generateToken).not.toHaveBeenCalled();
  });

  // PASSWORD RESET

  it("should send reset OTP successfully", async () => {
    const response = await request(app)
      .post("/auth/reset-request")
      .send({ email: "test@example.com" });

    expect(response.status).toBe(200);
    expect(mocks.savedCode).toMatch(/^\d{6}$/);
    expect(mocks.sendEmail).toHaveBeenCalled();
    expect(mocks.saveOtp).toHaveBeenCalledWith(
      "test@example.com",
      mocks.savedCode
    );
  });

  it("should reject reset request if user does not exist", async () => {
    mocks.findUserByEmail.mockResolvedValue(null);

    const response = await request(app)
      .post("/auth/reset-request")
      .send({ email: "unknown@example.com" });

    expect(response.status).toBe(401);
    expect(mocks.saveOtp).not.toHaveBeenCalled();
    expect(mocks.sendEmail).not.toHaveBeenCalled();
  });
});