import type { ComparisonResult, InstagramUser } from "./types.js";

export function compareUsers(
  followers: readonly InstagramUser[],
  following: readonly InstagramUser[],
): ComparisonResult {
  const followerNames = new Set(followers.map(({ username }) => username.toLowerCase()));
  const followingNames = new Set(following.map(({ username }) => username.toLowerCase()));

  const mutual: InstagramUser[] = [];
  const notFollowingBack: InstagramUser[] = [];
  const notFollowedBy: InstagramUser[] = [];

  for (const user of following) {
    (followerNames.has(user.username.toLowerCase()) ? mutual : notFollowingBack).push(user);
  }

  for (const user of followers) {
    if (!followingNames.has(user.username.toLowerCase())) notFollowedBy.push(user);
  }

  return { mutual, notFollowingBack, notFollowedBy };
}
