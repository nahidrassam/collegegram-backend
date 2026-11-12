import { prisma } from "../lib/prisma";

export async function findFollow(
  followerId: number,
  followingId: number
) {
  return prisma.follow.findUnique({
    where: {
      followerId_followingId: {
        followerId,
        followingId,
      },
    },
  });
}

export async function findCloseFriend(
  ownerId: number,
  friendId: number
) {
  return prisma.closeFriend.findUnique({
    where: {
      friendId_ownerId: {
        friendId,
        ownerId,
      },
    },
  });
}

export async function createCloseFriend(
  ownerId: number,
  friendId: number
) {
  return prisma.closeFriend.create({
    data: {
      ownerId,
      friendId,
    },
  });
}

export async function deleteCloseFriend(
  ownerId: number,
  friendId: number
) {
  return prisma.closeFriend.delete({
    where: {
      friendId_ownerId: {
        friendId,
        ownerId,
      },
    },
  });
}
