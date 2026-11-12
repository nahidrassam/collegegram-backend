
import * as closeFriendRepository from "../repositories/closeFriend.repository";

export async function addCloseFriend(
  ownerId: number,
  friendId: number
) {
  if (ownerId === friendId) {
    throw new Error("You cannot add yourself to close friends.");
  }

  // Check whether the target user follows the owner.
  const follow = await closeFriendRepository.findFollow(
    friendId,
    ownerId
  );

  if (!follow || follow.status !== "ACCEPTED") {
    throw new Error("User must be an accepted follower.");
  }

  // Prevent duplicate relationships.
  const existing = await closeFriendRepository.findCloseFriend(
    ownerId,
    friendId
  );

  if (existing) {
    throw new Error("User is already in your close friends.");
  }

  return closeFriendRepository.createCloseFriend(
    ownerId,
    friendId
  );
}

export async function removeCloseFriend(
  ownerId: number,
  friendId: number
) {
  const existing = await closeFriendRepository.findCloseFriend(
    ownerId,
    friendId
  );

  if (!existing) {
    throw new Error("User is not in your close friends.");
  }

  return closeFriendRepository.deleteCloseFriend(
    ownerId,
    friendId
  );
}
