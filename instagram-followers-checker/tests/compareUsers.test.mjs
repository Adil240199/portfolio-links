import assert from "node:assert/strict";
import test from "node:test";

import { compareUsers } from "../dist/compare.js";

test("compares followers and following without relying on username casing", () => {
  const followers = ["alex", "john", "mike"].map((username) => ({
    username,
    profileUrl: `https://www.instagram.com/${username}/`,
  }));
  const following = ["ALEX", "john", "david"].map((username) => ({
    username,
    profileUrl: `https://www.instagram.com/${username}/`,
  }));

  const result = compareUsers(followers, following);

  assert.deepEqual(result.mutual.map(({ username }) => username), ["ALEX", "john"]);
  assert.deepEqual(result.notFollowingBack.map(({ username }) => username), ["david"]);
  assert.deepEqual(result.notFollowedBy.map(({ username }) => username), ["mike"]);
});
