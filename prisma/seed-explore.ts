
import { prisma } from "../src/lib/prisma";

const posts = [
  {
    userId: 2,
    caption: "Exploring colors, shapes and new ideas.",
    images: ["/uploads/posts/test-post-1.png"],
    hashtags: ["design", "art", "inspiration"],
  },
  {
    userId: 3,
    caption: "A little moment with my cat.",
    images: ["/uploads/posts/test-post-7.jpg"],
    hashtags: ["cat"],
  },
  {
    userId: 2,
    caption: "A quiet afternoon with a cup of coffee.",
    images: ["/uploads/posts/test-post-2.png"],
    hashtags: ["coffee", "lifestyle"],
  },
  {
    userId: 4,
    caption: "A curious little friend.",
    images: ["/uploads/posts/test-post-8.jpg"],
    hashtags: ["cat"],
  },
  {
    userId: 3,
    caption: "Architecture is frozen music.",
    images: ["/uploads/posts/test-post-3.png"],
    hashtags: ["architecture", "art"],
  },
  {
    userId: 5,
    caption: "A sleepy afternoon.",
    images: ["/uploads/posts/test-post-9.jpg"],
    hashtags: ["cat"],
  },
  {
    userId: 3,
    caption: "Finding beauty in ordinary moments.",
    images: ["/uploads/posts/test-post-4.png"],
    hashtags: ["photography", "minimalism"],
  },
  {
    userId: 2,
    caption: "A tiny house companion.",
    images: ["/uploads/posts/test-post-10.jpg"],
    hashtags: ["cat"],
  },
  {
    userId: 4,
    caption: "Nature always finds a way to surprise us.",
    images: ["/uploads/posts/test-post-5.png"],
    hashtags: ["nature", "photography"],
  },
  {
    userId: 5,
    caption: "Meet my fluffy friend.",
    images: ["/uploads/posts/test-post-11.jpg"],
    hashtags: ["cat"],
  },
  {
    userId: 3,
    caption: "A little inspiration for today.",
    images: ["/uploads/posts/test-post-6.png"],
    hashtags: ["inspiration", "creative"],
  },
  {
    userId: 3,
    caption: "A little bundle of joy.",
    images: ["/uploads/posts/test-post-12.jpg"],
    hashtags: ["cat"],
  },
];

async function main() {
  const userIds = [2, 3, 4, 5];
  const captions = posts.map((post) => post.caption);

  await prisma.post.deleteMany({
    where: {
      user_id: { in: userIds },
      caption: { in: captions },
    },
  });

  for (const item of posts) {
    const post = await prisma.post.create({
      data: {
        user_id: item.userId,
        caption: item.caption,
        media: {
          create: item.images.map((image, index) => ({
            image_url: image,
            position: index,
          })),
        },
      },
    });

    for (const name of item.hashtags) {
      const hashtag = await prisma.hashtag.upsert({
        where: { name },
        update: {},
        create: { name },
      });

      await prisma.postHashtag.create({
        data: {
          post_id: post.id,
          hashtag_id: hashtag.id,
        },
      });
    }
  }

  console.log(`${posts.length} Explore test posts created.`);
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
