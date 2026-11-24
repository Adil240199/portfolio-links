export function compareUsers(followers, following) {
    const followerNames = new Set(followers.map(({ username }) => username.toLowerCase()));
    const followingNames = new Set(following.map(({ username }) => username.toLowerCase()));
    const mutual = [];
    const notFollowingBack = [];
    const notFollowedBy = [];
    for (const user of following) {
        (followerNames.has(user.username.toLowerCase()) ? mutual : notFollowingBack).push(user);
    }
    for (const user of followers) {
        if (!followingNames.has(user.username.toLowerCase()))
            notFollowedBy.push(user);
    }
    return { mutual, notFollowingBack, notFollowedBy };
}
