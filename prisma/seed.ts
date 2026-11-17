
import bcrypt from "bcrypt";
import { prisma } from "../src/lib/prisma";

async function main() {
  const hash = await bcrypt.hash("Test#1234", 10);

  // 1. Create or update test users
  async function upsertUser(user: {
    email: string;
    user_name: string;
    password: string;
    is_verify: boolean;
    otp_code: string | null;
  }) {
    return prisma.client.upsert({
      where: { email: user.email },
      update: {
        user_name: user.user_name,
        password: user.password,
        is_verify: user.is_verify,
        otp_code: user.otp_code,
      },
      create: user,
    });
  }

  const ali = await upsertUser({
    email: "ali@test.com",
    user_name: "ali",
    password: hash,
    is_verify: true,
    otp_code: "123456",
  });

  const sara = await upsertUser({
    email: "sara@test.com",
    user_name: "sara",
    password: hash,
    is_verify: false,
    otp_code: "654321",
  });

  const reza = await upsertUser({
    email: "reza@test.com",
    user_name: "reza",
    password: hash,
    is_verify: true,
    otp_code: "111111",
  });

  const feedUser = await upsertUser({
    email: "feeduser20261106@example.com",
    user_name: "feeduser20261106",
    password: await bcrypt.hash("Test@1234", 10),
    is_verify: true,
    otp_code: null,
  });

  const emptyUser = await upsertUser({
    email: "emptyfeed2026@example.com",
    user_name: "emptyfeed2026",
    password: await bcrypt.hash("Test@1234", 10),
    is_verify: true,
    otp_code: null,
  });

  // 2. Create profiles if they do not exist
  await prisma.profile.upsert({
    where: { client_id: feedUser.id },
    update: {},
    create: {
      client_id: feedUser.id,
      display_name: "Feed Test User",
      bio: "Testing social features",
    },
  });

  // 3. Create test posts without deleting existing posts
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

  const createdPosts = [];

  for (const item of testPosts) {
    let post = await prisma.post.findFirst({
      where: {
        user_id: feedUser.id,
        caption: item.caption,
      },
    });

    if (!post) {
      post = await prisma.post.create({
        data: {
          user_id: feedUser.id,
          caption: item.caption,
          media: {
            create: {
              image_url: item.image,
              position: 0,
            },
          },
        },
      });
    } else {
      await prisma.postMedia.upsert({
        where: {
          post_id_position: {
            post_id: post.id,
            position: 0,
          },
        },
        update: {
          image_url: item.image,
        },
        create: {
          post_id: post.id,
          image_url: item.image,
          position: 0,
        },
      });
    }

    createdPosts.push(post);
  }

  // 4. Create a like
  const firstPost = createdPosts[0];

  await prisma.like.upsert({
    where: {
      user_id_post_id: {
        user_id: ali.id,
        post_id: firstPost.id,
      },
    },
    update: {},
    create: {
      user_id: ali.id,
      post_id: firstPost.id,
    },
  });

  // 5. Create a comment if it does not exist
  let comment = await prisma.comment.findFirst({
    where: {
      user_id: sara.id,
      post_id: firstPost.id,
      content: "This is a test comment",
      parent_id: null,
    },
  });

  if (!comment) {
    comment = await prisma.comment.create({
      data: {
        user_id: sara.id,
        post_id: firstPost.id,
        content: "This is a test comment",
      },
    });
  }

  // 6. Save a post
  await prisma.savedPost.upsert({
    where: {
      user_id_post_id: {
        user_id: reza.id,
        post_id: firstPost.id,
      },
    },
    update: {},
    create: {
      user_id: reza.id,
      post_id: firstPost.id,
    },
  });

  // 7. Create a test story if it does not exist
  let story = await prisma.story.findFirst({
    where: {
      user_id: feedUser.id,
      type: "TEXT",
      text: "Hello! This is a test story.",
    },
  });

  if (!story) {
    story = await prisma.story.create({
      data: {
        user_id: feedUser.id,
        type: "TEXT",
        text: "Hello! This is a test story.",
        expires_at: new Date(Date.now() + 24 * 60 * 60 * 1000),
      },
    });
  }

  // 8. Record a story view
  await prisma.storyView.upsert({
    where: {
      user_id_story_id: {
        user_id: sara.id,
        story_id: story.id,
      },
    },
    update: {},
    create: {
      user_id: sara.id,
      story_id: story.id,
    },
  });

  // 9. Create notifications if they do not exist
  const existingLikeNotification =
    await prisma.notification.findFirst({
      where: {
        recipient_id: feedUser.id,
        actor_id: ali.id,
        type: "LIKE",
        post_id: firstPost.id,
      },
    });

  if (!existingLikeNotification) {
    await prisma.notification.create({
      data: {
        recipient_id: feedUser.id,
        actor_id: ali.id,
        type: "LIKE",
        post_id: firstPost.id,
      },
    });
  }

  const existingCommentNotification =
    await prisma.notification.findFirst({
      where: {
        recipient_id: feedUser.id,
        actor_id: sara.id,
        type: "COMMENT",
        comment_id: comment.id,
      },
    });

  if (!existingCommentNotification) {
    await prisma.notification.create({
      data: {
        recipient_id: feedUser.id,
        actor_id: sara.id,
        type: "COMMENT",
        post_id: firstPost.id,
        comment_id: comment.id,
      },
    });
  }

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
