
import { prisma } from "../src/lib/prisma";

const posts = [
  {
    userId: 2,
    caption: "Exploring colors, shapes and new ideas.",
    images: [1, 2, 3],
    hashtags: ["design", "art", "inspiration"],
  },
  {
    userId: 2,
    caption: "A quiet afternoon with a cup of coffee.",
    images: [4],
    hashtags: ["coffee", "lifestyle"],
  },
  {
    userId: 2,
    caption: "Some details from my latest project.",
    images: [5, 6],
    hashtags: ["creative", "design"],
  },
  {
    userId: 3,
    caption: "Architecture is frozen music.",
    images: [2, 4],
    hashtags: ["architecture", "art"],
  },
  {
    userId: 3,
    caption: "Finding beauty in ordinary moments.",
    images: [3],
    hashtags: ["photography", "minimalism"],
  },
  {
    userId: 3,
    caption: "A little inspiration for today.",
    images: [1, 5, 6],
    hashtags: ["inspiration", "creative"],
  },
  {
    userId: 4,
    caption: "Nature always finds a way to surprise us.",
    images: [6, 3],
    hashtags: ["nature", "photography"],
  },
  {
    userId: 4,
    caption: "Collected moments from the weekend.",
    images: [4],
    hashtags: ["travel", "lifestyle"],
  },
  {
    userId: 4,
    caption: "Working on something new.",
    images: [2, 5],
    hashtags: ["design", "creative"],
  },
  {
    userId: 5,
    caption: "Less noise, more meaningful details.",
    images: [5],
    hashtags: ["minimalism", "design"],
  },
  {
    userId: 5,
    caption: "The world looks different through a camera.",
    images: [1, 3, 4],
    hashtags: ["photography", "art"],
  },
  {
    userId: 5,
    caption: "A collection of little things I love.",
    images: [2, 6],
    hashtags: ["lifestyle", "inspiration"],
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
            image_url: `/uploads/posts/test-post-${image}.png`,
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
