import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";

export default async function () {
    const root = "sections";
    const sections = []
    const pages = [];
    const dirs = fs.readdirSync(root, { withFileTypes: true })
        .filter((d) => d.isDirectory()).map((d) => d.name).sort();

    for (const slug of dirs) {
        // const url = pathToFileURL(path.resolve(root, slug, "index.js")).href + `?v=${Date.now()}`;
        const url = pathToFileURL(path.resolve(root, slug, "index.js")).href;
        const mod = await import(url);
        sections.push({ slug, ...mod.meta, subsections: mod.subsections ? mod.subsections() : [] });
        pages.push(...mod.pages());
    }
    return { sections, pages };
}
