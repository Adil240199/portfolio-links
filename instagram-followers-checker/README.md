# Instagram Followers Checker

Small, private browser tool for comparing Instagram follower and following exports. Files are read and processed locally; nothing is uploaded.

## Requirements

- Node.js 20 or newer
- npm

## Run locally

```sh
npm install
npm run dev
```

Open http://localhost:3000. The development server serves the static app and recompiles TypeScript when source files change.

## Build and serve

```sh
npm run build
npm start
```

The production output is `index.html`, `styles.css`, and compiled files in `dist/`. The small `server.mjs` uses Node's built-in HTTP module. Deploy the static files to any static host if a custom server is not needed.

## GitHub Pages in `portfolio-links`

This is a static project. GitHub Pages does not compile TypeScript for a branch-based deployment, so run `npm run build` after changing files in `src/` and commit the generated `dist/` JavaScript with the project. The page uses relative URLs and can be opened at:

`https://adil240199.github.io/portfolio-links/instagram-followers-checker/`

The repository must publish its `gh-pages` branch from the repository root, as it does for the other mini-projects. No separate build workflow is required.

## Use

1. Export your Instagram data and locate the followers and following HTML files.
2. Add each file using its upload card, or drop it onto the card.
3. Compare the lists and search accounts that do not follow you back.

Each file can be up to 10 MB. Processing stays in the browser.

## Dependencies

TypeScript is the only npm dependency. The UI uses browser APIs and plain CSS; local serving uses Node built-ins. Comparison logic uses Node's built-in test runner:

```sh
npm test
```
