const INSTAGRAM_HOSTS = new Set(["instagram.com", "www.instagram.com"]);
const NON_PROFILE_PATHS = new Set([
    "accounts", "about", "developer", "direct", "explore", "legal", "p",
    "privacy", "reel", "reels", "stories", "web", "challenge",
]);
function usernameFromUrl(href) {
    try {
        const url = new URL(href);
        if (!INSTAGRAM_HOSTS.has(url.hostname.toLowerCase()))
            return null;
        const segments = url.pathname.split("/").filter(Boolean);
        if (segments[0]?.toLowerCase() === "_u")
            segments.shift();
        const username = segments[0];
        if (!username || NON_PROFILE_PATHS.has(username.toLowerCase()))
            return null;
        if (!/^[a-zA-Z0-9._]{1,30}$/.test(username))
            return null;
        return username;
    }
    catch {
        return null;
    }
}
export function parseInstagramHtml(html) {
    const parsed = new DOMParser().parseFromString(html, "text/html");
    const users = new Map();
    for (const anchor of parsed.querySelectorAll("a[href]")) {
        const username = usernameFromUrl(anchor.href);
        if (!username)
            continue;
        const key = username.toLowerCase();
        if (!users.has(key)) {
            users.set(key, {
                username,
                profileUrl: `https://www.instagram.com/${encodeURIComponent(username)}/`,
            });
        }
    }
    return [...users.values()];
}
