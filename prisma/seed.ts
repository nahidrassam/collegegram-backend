import bcrypt from "bcrypt";
import { prisma } from "../src/lib/prisma";

async function main() {
  const hash = await bcrypt.hash("Test#1234", 10);

  const users = [
    { email: "ali@test.com",  user_name: "ali",  otp_code: "123456", is_verify: true },
    { email: "sara@test.com", user_name: "sara", otp_code: "654321", is_verify: false },
    { email: "reza@test.com", user_name: "reza", otp_code: "111111", is_verify: true },
  ];

  for (const u of users) {
    await prisma.client.upsert({
      where: { email: u.email },
      update: { ...u, password: hash },
      create: { ...u, password: hash },
    });
  }
}

main()
  .then(() => console.log("Seed done"))
  .catch((e) => { console.error(e); process.exit(1); })
  .finally(() => prisma.$disconnect());
