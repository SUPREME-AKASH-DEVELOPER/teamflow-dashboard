// Runs after `vite build`. Writes real HTML for every page, each with its own title, description and
// address, so search engines, link previews and slow phones get content before any JavaScript runs.
// dist/shell.html is the empty shell for addresses that do not exist (see vercel.json).
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { createServer } from "vite";

const esc = (s) => s.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");
// Pages may read saved data while rendering; there is none at build time.
const store = { getItem: () => null, setItem() {}, removeItem() {} };
Object.defineProperty(globalThis, "localStorage", { value: store, configurable: true });

const vite = await createServer({ server: { middlewareMode: true, hmr: false, ws: false }, appType: "custom", logLevel: "error" });
try {
  const { render, PAGES, SITE } = await vite.ssrLoadModule("/src/entry-server.tsx");
  const shell = await readFile("dist/index.html", "utf8");
  const slot = '<div id="root"></div>';
  if (!shell.includes(slot)) throw new Error("dist/index.html has no empty #root to fill");
  await writeFile("dist/shell.html", shell.replace(/\s*<link rel="canonical"[^>]*>/, "").replace("<head>", '<head>\n    <meta name="robots" content="noindex" />'));
  const paths = Object.keys(PAGES);
  for (const path of paths) {
    const { title, description, hidden } = PAGES[path];
    const url = SITE + path;
    let html = shell
      .replace(/<title>[^<]*<\/title>/, () => `<title>${esc(title)}</title>`)
      .replace(/(<meta (?:name|property)="(?:og:)?description" content=")[^"]*/g, (_, a) => a + esc(description))
      .replace(/(<meta property="og:title" content=")[^"]*/, (_, a) => a + esc(title))
      .replace(/(<meta property="og:url" content=")[^"]*/, (_, a) => a + url)
      .replace(/(<link rel="canonical" href=")[^"]*/, (_, a) => a + url)
      .replace(slot, () => `<div id="root">${render(path)}</div>`);
    if (hidden) html = html.replace("<head>", '<head>\n    <meta name="robots" content="noindex" />');
    if (path !== "/") html = html.replace(/\s*<script type="application\/ld\+json">[\s\S]*?<\/script>/, "");
    const dir = path === "/" ? "dist" : `dist${path}`;
    await mkdir(dir, { recursive: true });
    await writeFile(`${dir}/index.html`, html);
  }
  console.log(`prerendered ${paths.length} pages`);
} finally {
  await vite.close();
}
