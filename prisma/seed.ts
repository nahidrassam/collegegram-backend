import bcrypt from "bcrypt";
import { prisma } from "../src/lib/prisma";

async function main() {
  const hash = await bcrypt.hash("Test#1234", 10);

  const users = [
    {
      email: "ali@test.com",
      user_name: "ali",
      otp_code: "123456",
      is_verify: true,
    },
    {
      email: "sara@test.com",
      user_name: "sara",
      otp_code: "654321",
      is_verify: false,
    },
    {
      email: "reza@test.com",
      user_name: "reza",
      otp_code: "111111",
      is_verify: true,
    },
  ];

  for (const user of users) {
    await prisma.client.upsert({
      where: { email: user.email },
      update: { ...user, password: hash },
      create: { ...user, password: hash },
    });
  }

  const feedUser = await prisma.client.upsert({
    where: { email: "feeduser20261106@example.com" },
    update: {
      user_name: "feeduser20261106",
      password: await bcrypt.hash("Test@1234", 10),
      is_verify: true,
      otp_code: null,
    },
    create: {
      email: "feeduser20261106@example.com",
      user_name: "feeduser20261106",
      password: await bcrypt.hash("Test@1234", 10),
      is_verify: true,
      otp_code: null,
    },
  });

  const emptyUser = await prisma.client.upsert({
    where: { email: "emptyfeed2026@example.com" },
    update: {
      user_name: "emptyfeed2026",
      password: await bcrypt.hash("Test@1234", 10),
      is_verify: true,
      otp_code: null,
    },
    create: {
      email: "emptyfeed2026@example.com",
      user_name: "emptyfeed2026",
      password: await bcrypt.hash("Test@1234", 10),
      is_verify: true,
      otp_code: null,
    },
  });

  // Test posts
  const testPosts = [
    {
      caption: "My first test post",
      image: "/uploads/posts/test-post-1.png",
    },
    {
      caption: "My second test post",
      image: "/uploads/posts/test-post-2.png",
    },
    {
      caption: "My third test post",
      image: "/uploads/posts/test-post-3.png",
    },
    {
      caption: "My fourth test post",
      image: "/uploads/posts/test-post-4.png",
    },
    {
      caption: "My fifth test post",
      image: "/uploads/posts/test-post-5.png",
    },
    {
      caption: "My sixth test post",
      image: "/uploads/posts/test-post-6.png",
    },
  ];

  // Remove previous test posts
  await prisma.post.deleteMany({
    where: {
      user_id: feedUser.id,
    },
  });

  // Create six separate posts
  for (const [index, item] of testPosts.entries()) {
    await prisma.post.create({
      data: {
        user_id: feedUser.id,
        caption: item.caption,
        is_close_friends: false,
        comments_disabled: false,
        media: {
          create: {
            image_url: item.image,
            position: 0,
          },
        },
      },
    });
  }

  await prisma.post.deleteMany({
    where: {
      user_id: emptyUser.id,
    },
  });

  console.log("Seed completed successfully");
}

main()
  .catch((error) => {
    console.error("Seed failed:", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
