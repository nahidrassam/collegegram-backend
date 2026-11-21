import bcrypt from "bcrypt";
import { prisma } from "../src/lib/prisma";

// Safe, repeatable development data based on the current local dataset.
// Every account is isolated under a test_ username and a reserved .test email.
const password = "Test#1234";

const usersData = [
  { key: "mrsnana", displayName: "نام نمایشی", isPrivate: true },
  { key: "feeduser20261106", displayName: "Feed Test User", isPrivate: true },
  { key: "emptyfeed2026", displayName: "Empty Feed User", isPrivate: false },
  { key: "heisenberg", displayName: "MrHeisenberg", isPrivate: true },
  { key: "jessipinkman", displayName: "Jesse P", isPrivate: true },
  { key: "mikerm", displayName: "Mike", isPrivate: true },
  { key: "schreiderofficer", displayName: "Shreider Officer", isPrivate: false },
  { key: "jimmemcg", displayName: "Saul Goodman", isPrivate: true },
  { key: "skyler", displayName: "Sky", isPrivate: false },
  { key: "gustavofring", displayName: "Gus", isPrivate: false },
] as const;

const postData = [
  ["feeduser20261106", "My first test post", false, []],
  ["feeduser20261106", "My second test post", false, []],
  ["feeduser20261106", "My third test post", false, []],
  ["feeduser20261106", "My fourth test post", false, []],
  ["feeduser20261106", "My fifth test post", false, []],
  ["feeduser20261106", "My sixth test post", false, []],
  ["heisenberg", "آموزش شیمی از مبتدی تا پیشرفته", false, []],
  ["heisenberg", "با همکار خوبم", false, []],
  ["heisenberg", "بعد یه روز کاری سخت", false, []],
  ["jessipinkman", "با خانوم", false, []],
  ["jessipinkman", "از تولید به مصرف", false, []],
  ["jessipinkman", "در بسته بندی بهداشتی", false, []],
  ["mikerm", "پشتیبانی مرسوله های برادران پولوس از درب کارخانه تا درب مغازه", false, []],
  ["mikerm", "با ارمنتراوت نگران راهزن های جاده ای نباش", false, []],
  ["mikerm", "عزیزان همیشه من لطف دارن", false, []],
  ["mikerm", "جلسه ی ۲+۱", false, []],
  ["schreiderofficer", "بیمارم ولی بیکار نه", false, ["breakingbad"]],
  ["jimmemcg", "یه دادگاه سخت", false, ["bettercallsaul"]],
  ["jimmemcg", "ریکاوری بعد از یه روز کاری سخت", true, ["bettercallsaul"]],
  ["skyler", "مهمونی عالی", false, ["breakingbad"]],
  ["skyler", "تد عزیزم...از الان تا همیشه با تو", true, ["breakingbad"]],
  ["gustavofring", "نظارت مستقیم بر خط تولید", false, ["breakingbad"]],
  ["gustavofring", "با بچه های زحمتکش پولوس هرمانوس", false, ["breakingbad"]],
  ["gustavofring", "بچه ها رو با پک های نوروزی راهی کردیم. انشالله بعد ۱۳ در خدمتتون هستیم", false, ["breakingbad"]],
  ["gustavofring", "لایو جنجالی امشب رو از دست ندید", false, ["breakingbad"]],
  ["gustavofring", "عرضه کننده عمده ی متافتامین با فرمول تخصصی", true, ["breakingbad"]],
] as const;

const commentsData = [
  { key: "comment1", author: "heisenberg", post: 10, content: "پر روزی باشی رفیق", parent: null },
  { key: "comment2", author: "heisenberg", post: 9, content: "پایدار باشید", parent: null },
  { key: "comment3", author: "jessipinkman", post: 8, content: "عزیزمی", parent: null },
  { key: "comment4", author: "heisenberg", post: 8, content: "ستونی داداش", parent: "comment3" },
  { key: "comment5", author: "jessipinkman", post: 8, content: "چش مایی", parent: "comment4" },
  { key: "comment6", author: "jessipinkman", post: 7, content: "استاد خاک پاتم", parent: null },
] as const;

const followsData = [
  ["mrsnana", "feeduser20261106", "ACCEPTED"],
  ["feeduser20261106", "mrsnana", "ACCEPTED"],
  ["heisenberg", "jessipinkman", "ACCEPTED"],
  ["heisenberg", "mikerm", "ACCEPTED"],
  ["heisenberg", "schreiderofficer", "ACCEPTED"],
  ["heisenberg", "gustavofring", "ACCEPTED"],
  ["jessipinkman", "heisenberg", "ACCEPTED"],
  ["mikerm", "heisenberg", "ACCEPTED"],
  ["schreiderofficer", "heisenberg", "ACCEPTED"],
  ["schreiderofficer", "skyler", "ACCEPTED"],
  ["schreiderofficer", "gustavofring", "ACCEPTED"],
] as const;

async function main() {
  const passwordHash = await bcrypt.hash(password, 10);
  const users = new Map<string, { id: number }>();

  for (const user of usersData) {
    const username = `test_${user.key}`;
    const email = `${username}@example.test`;
    const account = await prisma.client.upsert({
      where: { email },
      update: { user_name: username, password: passwordHash, is_verify: true, otp_code: null, is_private: user.isPrivate },
      create: { email, user_name: username, password: passwordHash, is_verify: true, otp_code: null, is_private: user.isPrivate },
      select: { id: true },
    });
    users.set(user.key, account);
    await prisma.profile.upsert({
      where: { client_id: account.id },
      update: { display_name: user.displayName, bio: "Test profile seeded for development" },
      create: { client_id: account.id, display_name: user.displayName, bio: "Test profile seeded for development" },
    });
  }

  const posts: Array<{ id: number }> = [];
  for (const [index, [ownerKey, caption, isCloseFriends, hashtags]] of postData.entries()) {
    const owner = users.get(ownerKey)!;
    let post = await prisma.post.findFirst({
      where: { user_id: owner.id, caption },
      select: { id: true },
    });
    if (!post) {
      post = await prisma.post.create({
        data: {
          user_id: owner.id,
          caption,
          is_close_friends: isCloseFriends,
          comments_disabled: false,
        },
        select: { id: true },
      });
    }
    posts[index] = post;

    const imageNumber = (index % 12) + 1;
    const imageName = imageNumber <= 6
      ? `test-post-${imageNumber}.png`
      : `test-post-${imageNumber}.jpg`;
    await prisma.postMedia.upsert({
      where: { post_id_position: { post_id: post.id, position: 0 } },
      update: { image_url: `/uploads/posts/${imageName}` },
      create: { post_id: post.id, image_url: `/uploads/posts/${imageName}`, position: 0 },
    });

    for (const hashtagName of hashtags) {
      const hashtag = await prisma.hashtag.upsert({
        where: { name: hashtagName },
        update: {},
        create: { name: hashtagName },
        select: { id: true },
      });
      await prisma.postHashtag.upsert({
        where: { post_id_hashtag_id: { post_id: post.id, hashtag_id: hashtag.id } },
        update: {},
        create: { post_id: post.id, hashtag_id: hashtag.id },
      });
    }
  }

  for (const [followerKey, followingKey, status] of followsData) {
    await prisma.follow.upsert({
      where: { followerId_followingId: { followerId: users.get(followerKey)!.id, followingId: users.get(followingKey)!.id } },
      update: { status },
      create: { followerId: users.get(followerKey)!.id, followingId: users.get(followingKey)!.id, status },
    });
  }

  await prisma.closeFriend.upsert({
    where: { ownerId_friendId: { ownerId: users.get("heisenberg")!.id, friendId: users.get("mikerm")!.id } },
    update: {},
    create: { ownerId: users.get("heisenberg")!.id, friendId: users.get("mikerm")!.id },
  });
  await prisma.block.upsert({
    where: { blockerId_blockedId: { blockerId: users.get("heisenberg")!.id, blockedId: users.get("skyler")!.id } },
    update: {},
    create: { blockerId: users.get("heisenberg")!.id, blockedId: users.get("skyler")!.id },
  });

  const comments = new Map<string, { id: number }>();
  for (const item of commentsData) {
    const parentId = item.parent ? comments.get(item.parent)!.id : null;
    const authorId = users.get(item.author)!.id;
    const postId = posts[item.post]!.id;
    let comment = await prisma.comment.findFirst({
      where: { user_id: authorId, post_id: postId, parent_id: parentId, content: item.content },
      select: { id: true },
    });
    if (!comment) {
      comment = await prisma.comment.create({
        data: { user_id: authorId, post_id: postId, parent_id: parentId, content: item.content },
        select: { id: true },
      });
    }
    comments.set(item.key, comment);
  }

  const likesData = [
    ["heisenberg", 9], ["heisenberg", 10], ["heisenberg", 11], ["heisenberg", 25],
    ["jessipinkman", 6], ["jessipinkman", 7], ["jessipinkman", 8],
    ["schreiderofficer", 23], ["schreiderofficer", 24],
  ] as const;
  for (const [actorKey, postIndex] of likesData) {
    await prisma.like.upsert({
      where: { user_id_post_id: { user_id: users.get(actorKey)!.id, post_id: posts[postIndex]!.id } },
      update: {},
      create: { user_id: users.get(actorKey)!.id, post_id: posts[postIndex]!.id },
    });
  }

  const storyRows = [
    { key: "story1", text: "بعد یه تولید سخت", image: "/uploads/posts/test-post-7.jpg" },
    { key: "story2", text: "یک روز تازه در آزمایشگاه", image: "/uploads/posts/test-post-8.jpg" },
  ];
  const stories = new Map<string, { id: number }>();
  for (const [index, story] of storyRows.entries()) {
    let row = await prisma.story.findFirst({
      where: { user_id: users.get("heisenberg")!.id, type: "IMAGE", text: story.text, is_close_friends: true },
      select: { id: true },
    });
    if (!row) {
      row = await prisma.story.create({
        data: {
          user_id: users.get("heisenberg")!.id,
          type: "IMAGE",
          text: story.text,
          media_url: story.image,
          is_close_friends: true,
          expires_at: new Date(Date.now() + 24 * 60 * 60 * 1000),
        },
        select: { id: true },
      });
    } else {
      await prisma.story.update({ where: { id: row.id }, data: { media_url: story.image, expires_at: new Date(Date.now() + 24 * 60 * 60 * 1000) } });
    }
    stories.set(story.key, row);
    if (index === 0) {
      await prisma.storyView.upsert({
        where: { user_id_story_id: { user_id: users.get("mikerm")!.id, story_id: row.id } },
        update: {},
        create: { user_id: users.get("mikerm")!.id, story_id: row.id },
      });
    }
  }

  const notificationData = [
    { recipient: "heisenberg", actor: "jessipinkman", type: "LIKE" as const, post: 8 },
    { recipient: "heisenberg", actor: "jessipinkman", type: "LIKE" as const, post: 7 },
    { recipient: "heisenberg", actor: "jessipinkman", type: "COMMENT" as const, post: 6, comment: "comment6" },
    { recipient: "jessipinkman", actor: "heisenberg", type: "FOLLOW" as const },
    { recipient: "heisenberg", actor: "mikerm", type: "FOLLOW" as const },
  ];
  for (const item of notificationData) {
    const recipientId = users.get(item.recipient)!.id;
    const actorId = users.get(item.actor)!.id;
    const postId = item.post === undefined ? null : posts[item.post]!.id;
    const commentId = item.comment ? comments.get(item.comment)!.id : null;
    const existing = await prisma.notification.findFirst({
      where: { recipient_id: recipientId, actor_id: actorId, type: item.type, post_id: postId, comment_id: commentId },
      select: { id: true },
    });
    if (!existing) {
      await prisma.notification.create({
        data: { recipient_id: recipientId, actor_id: actorId, type: item.type, post_id: postId, comment_id: commentId },
      });
    }
  }

  console.log(`Seed completed: ${users.size} test users, ${posts.length} posts, ${comments.size} comments/replies, ${stories.size} stories.`);
}

main()
  .catch((error) => {
    console.error("Seed failed:", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
