import { readJson } from "../../lib.js";

export const meta = { title: "1st" };
const dir = "content/1";
const clean = (f) => f.replace(/[?\s]/g, "");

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
            const setup =
                (setups[id] ??= { id, title: id, fumens: [], uses: [] });
            if (!setup.fumens.some((f) => clean(f) === clean(data.fumen))) {
                setup.fumens.push(data.fumen);
            }
            setup.uses.push({ subsection: item.slug, per: data.per });
            return { ...data, slug: key, title: id, setupId: id };
        });
        return { ...item, entries };
    });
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
