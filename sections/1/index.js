import { readJson } from "../../lib.js";
import fs from "node:fs";

export const meta = { title: "1st" };
const dir = "content/1";
const clean = (f) => f.replace(/[?\s]/g, "");

function details(id) {
    const p = `${dir}/setups/${id}.json`;
    return fs.existsSync(p) ? readJson(p) : {};
}

function load() {
    const notation = readJson(`${dir}/notation.json`);
    const setups = {};
    const metadata = readJson(`${dir}/meta.json`).map((item) => {
        const raw = readJson(`${dir}/${item.slug}.json`);
        const entries = Object.entries(raw).map(([key, data]) => {
            const id = notation[clean(data.fumen)];
            if (!id) {
                throw new Error(
                    `No notation for ${item.slug}.json "${key}".`,
                );
            }
            const setup = (setups[id] ??= { id, title: id, fumens: [], uses: [], ...details(id) });
            if (!setup.fumens.some((f) => clean(f) === clean(data.fumen))) {
                setup.fumens.push(data.fumen);
            }
            setup.uses.push({ subsection: item.slug, per: data.per });
            return { ...data, slug: key, title: id, setupId: id };
        });
        return { ...item, entries };
    });
    if (fs.existsSync(`${dir}/setups`)) {
        for (const f of fs.readdirSync(`${dir}/setups`)) {
            if (!setups[f.replace(".json", "")]) console.warn(`setups/${f}: no setup with that id`);
        }
    }
    for (const s of Object.values(setups)) {
      s.uses.sort((a, b) => b.per - a.per);
    }
    return { setups, metadata };
}

export function pages() {
    const { setups, metadata } = load();
    const out = [{
        url: "/1/",
        layout: "1/section.njk",
        title: meta.title,
        data: { metadata },
    }];
    for (const s of Object.values(setups)) {
        out.push({
            url: `/1/setup/${s.id}/`,
            layout: "1/setup.njk",
            title: s.title,
            data: { setup: s },
        });
    }
    return out;
}
