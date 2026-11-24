import { compareUsers } from "./compare.js";
import { parseInstagramHtml } from "./parser.js";
const MAX_FILE_SIZE = 10 * 1024 * 1024;
const state = {
    followers: { file: null, users: [] },
    following: { file: null, users: [] },
};
const loadVersion = { followers: 0, following: 0 };
let result = null;
function requiredElement(selector) {
    const element = document.querySelector(selector);
    if (!element)
        throw new Error(`Required page element is missing: ${selector}`);
    return element;
}
const compareButton = requiredElement(".compare-button");
const compareHint = requiredElement(".compare-hint");
const resultsSection = requiredElement(".results");
const searchInput = requiredElement(".search-input");
const userList = requiredElement(".user-list");
function updateCompareButton() {
    const ready = state.followers.users.length > 0 && state.following.users.length > 0;
    compareButton.disabled = !ready;
    compareHint.textContent = ready
        ? "Both files are ready to compare."
        : "Choose both HTML files to get started.";
}
function formatFileSize(bytes) {
    if (bytes < 1024)
        return `${bytes} B`;
    if (bytes < 1024 * 1024)
        return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}
function showError(card, message) {
    const target = card.querySelector(".file-error");
    if (!target)
        return;
    target.textContent = message;
    target.hidden = false;
}
function clearResults() {
    result = null;
    resultsSection.hidden = true;
    searchInput.value = "";
}
function renderUploadCard(kind) {
    const card = requiredElement(`[data-upload-card="${kind}"]`);
    const file = state[kind].file;
    const targetPrompt = card.querySelector(".upload-prompt");
    const targetSuccess = card.querySelector(".upload-success");
    if (!targetPrompt || !targetSuccess)
        return;
    targetPrompt.hidden = Boolean(file);
    targetSuccess.hidden = !file;
    if (file) {
        const filename = card.querySelector(".selected-name");
        const size = card.querySelector(".selected-size");
        const count = card.querySelector(".parsed-count");
        if (filename)
            filename.textContent = file.name;
        if (size)
            size.textContent = formatFileSize(file.size);
        if (count)
            count.textContent = `${state[kind].users.length.toLocaleString()} profiles found`;
    }
    const error = card.querySelector(".file-error");
    if (error) {
        error.hidden = true;
        error.textContent = "";
    }
    const input = card.querySelector(".file-input");
    if (input)
        input.value = "";
}
async function handleFile(kind, file) {
    const card = requiredElement(`[data-upload-card="${kind}"]`);
    const version = ++loadVersion[kind];
    const extension = file.name.slice(file.name.lastIndexOf(".")).toLowerCase();
    state[kind] = { file: null, users: [] };
    clearResults();
    renderUploadCard(kind);
    if (![".html", ".htm"].includes(extension)) {
        showError(card, "Please select an HTML file.");
        updateCompareButton();
        return;
    }
    if (file.size > MAX_FILE_SIZE) {
        showError(card, "File size must be less than 10 MB.");
        updateCompareButton();
        return;
    }
    try {
        const users = parseInstagramHtml(await file.text());
        if (version !== loadVersion[kind])
            return;
        if (users.length === 0) {
            showError(card, "No Instagram profiles were found in this file.");
            updateCompareButton();
            return;
        }
        state[kind] = { file, users };
        renderUploadCard(kind);
        updateCompareButton();
    }
    catch {
        if (version !== loadVersion[kind])
            return;
        showError(card, "Could not read the file. Please try another HTML file.");
        updateCompareButton();
    }
}
function makeEmptyState(title, description) {
    const panel = document.createElement("div");
    panel.className = "empty-state";
    const heading = document.createElement("strong");
    heading.textContent = title;
    const detail = document.createElement("p");
    detail.textContent = description;
    panel.append(heading, detail);
    return panel;
}
function renderUsers(users) {
    const query = searchInput.value.trim().toLowerCase();
    const filtered = query
        ? users.filter(({ username }) => username.toLowerCase().includes(query))
        : users;
    userList.replaceChildren();
    if (users.length === 0) {
        userList.append(makeEmptyState("Everyone follows you back", "There are no accounts in this list."));
        return;
    }
    if (filtered.length === 0) {
        userList.append(makeEmptyState("No matching usernames", `Try a different search for “${searchInput.value.trim()}”.`));
        return;
    }
    for (const user of filtered) {
        const row = document.createElement("div");
        row.className = "user-row";
        const identity = document.createElement("div");
        identity.className = "user-name";
        const avatar = document.createElement("span");
        avatar.className = "user-avatar";
        avatar.setAttribute("aria-hidden", "true");
        avatar.textContent = user.username.charAt(0).toUpperCase();
        const name = document.createElement("span");
        name.className = "user-handle";
        name.textContent = `@${user.username}`;
        identity.append(avatar, name);
        const link = document.createElement("a");
        link.className = "profile-link";
        link.href = user.profileUrl;
        link.target = "_blank";
        link.rel = "noopener noreferrer";
        link.setAttribute("aria-label", `Open @${user.username} on Instagram in a new tab`);
        link.append(document.createTextNode("Open profile "));
        const arrow = document.createElement("span");
        arrow.setAttribute("aria-hidden", "true");
        arrow.textContent = "↗";
        link.append(arrow);
        row.append(identity, link);
        userList.append(row);
    }
}
function showComparison() {
    result = compareUsers(state.followers.users, state.following.users);
    const counts = {
        mutual: result.mutual.length,
        notFollowingBack: result.notFollowingBack.length,
        notFollowedBy: result.notFollowedBy.length,
    };
    for (const [name, count] of Object.entries(counts)) {
        const target = document.querySelector(`[data-count="${name}"]`);
        if (target)
            target.textContent = count.toLocaleString();
    }
    resultsSection.hidden = false;
    renderUsers(result.notFollowingBack);
    resultsSection.scrollIntoView({ behavior: "smooth", block: "start" });
}
for (const kind of ["followers", "following"]) {
    const card = requiredElement(`[data-upload-card="${kind}"]`);
    const input = card.querySelector(".file-input");
    const chooseButton = card.querySelector(".choose-file");
    const removeButton = card.querySelector(".remove-file");
    if (!input || !chooseButton || !removeButton)
        continue;
    chooseButton.addEventListener("click", () => input.click());
    input.addEventListener("change", () => {
        const file = input.files?.[0];
        input.value = "";
        if (file)
            void handleFile(kind, file);
    });
    removeButton.addEventListener("click", () => {
        loadVersion[kind] += 1;
        state[kind] = { file: null, users: [] };
        renderUploadCard(kind);
        clearResults();
        updateCompareButton();
    });
    card.addEventListener("dragover", (event) => event.preventDefault());
    card.addEventListener("dragenter", (event) => {
        event.preventDefault();
        card.classList.add("is-dragging");
    });
    card.addEventListener("dragleave", (event) => {
        if (event.relatedTarget instanceof Node && card.contains(event.relatedTarget))
            return;
        card.classList.remove("is-dragging");
    });
    card.addEventListener("drop", (event) => {
        event.preventDefault();
        card.classList.remove("is-dragging");
        const file = event.dataTransfer?.files[0];
        if (file)
            void handleFile(kind, file);
    });
}
compareButton.addEventListener("click", showComparison);
searchInput.addEventListener("input", () => {
    if (result)
        renderUsers(result.notFollowingBack);
});
updateCompareButton();
