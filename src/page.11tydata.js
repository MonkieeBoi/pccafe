import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";

const root = "src/_includes";
const fm = {};
const keys = new Set();

function scan(dir) {
    for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
        const p = path.join(dir, e.name);
        if (e.isDirectory()) scan(p);
        else if (e.name.endsWith(".njk")) {
            const { layout, ...rest } = matter(fs.readFileSync(p, "utf8")).data;
            fm[path.relative(root, p).split(path.sep).join("/")] = rest;
            Object.keys(rest).forEach((k) => keys.add(k));
        }
    }
}
scan(root);

const computed = {
    layout: (d) => d.view.layout,
    title: (d) => d.view.title,
};
for (const k of keys) computed[k] = (d) => d.view[k] ?? fm[d.view.layout]?.[k];

export default { eleventyComputed: computed };
