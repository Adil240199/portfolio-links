import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { spawn, spawnSync } from "node:child_process";
import { extname, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL(".", import.meta.url));
const watch = process.argv.includes("--watch");
const port = Number(process.env.PORT ?? 3000);
const tsc = resolve(root, "node_modules/typescript/bin/tsc");

if (watch) {
  const initialBuild = spawnSync(process.execPath, [tsc, "-p", "tsconfig.json"], {
    cwd: root,
    stdio: "inherit",
  });
  if (initialBuild.status !== 0) process.exit(initialBuild.status ?? 1);

  const compiler = spawn(
    process.execPath,
    [tsc, "-p", "tsconfig.json", "--watch", "--preserveWatchOutput"],
    { cwd: root, stdio: "inherit" },
  );
  process.on("SIGINT", () => {
    compiler.kill("SIGINT");
    process.exit(0);
  });
  process.on("SIGTERM", () => {
    compiler.kill("SIGTERM");
    process.exit(0);
  });
}

const contentTypes = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
};

createServer(async (request, response) => {
  let pathname;
  try {
    pathname = decodeURIComponent(new URL(request.url ?? "/", "http://localhost").pathname);
  } catch {
    response.writeHead(400).end("Bad request");
    return;
  }

  if (pathname !== "/" && pathname !== "/styles.css" && !pathname.startsWith("/dist/")) {
    response.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
    response.end("Not found");
    return;
  }

  const relativePath = pathname === "/" ? "index.html" : pathname.slice(1);
  const filePath = resolve(root, relativePath);
  if (filePath !== root && !filePath.startsWith(`${root}${sep}`)) {
    response.writeHead(403).end("Forbidden");
    return;
  }

  try {
    const content = await readFile(filePath);
    response.writeHead(200, {
      "Content-Type": contentTypes[extname(filePath)] ?? "application/octet-stream",
      "X-Content-Type-Options": "nosniff",
    });
    response.end(content);
  } catch {
    response.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
    response.end("Not found");
  }
}).listen(port, "127.0.0.1", () => {
  console.log(`Follower Checker is available at http://127.0.0.1:${port}`);
});
