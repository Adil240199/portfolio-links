export interface InstagramUser {
  username: string;
  profileUrl: string;
}

export interface ComparisonResult {
  mutual: InstagramUser[];
  notFollowingBack: InstagramUser[];
  notFollowedBy: InstagramUser[];
}

export type ListKind = "followers" | "following";
