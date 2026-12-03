import fs from "node:fs";
import { readJson, slugify } from "../../lib.js";

export const meta = { title: "2nd" };
const dir = "content/2";

function load() {
    const listed = fs.existsSync(`${dir}/meta.json`)
        ? readJson(`${dir}/meta.json`)
        : [];
    const bySlug = Object.fromEntries(listed.map((m) => [m.slug, m]));
    const files = fs.readdirSync(dir)
        .filter((f) => f.endsWith(".json") && f !== "meta.json")
        .map((f) => f.replace(".json", ""))
        .sort();
    const order = [
        ...listed.map((m) => m.slug).filter((s) => files.includes(s)),
        ...files.filter((s) => !bySlug[s]),
    ];

    return order.map((slug) => {
        const entries = Object.entries(readJson(`${dir}/${slug}.json`)).map((
            [key, data],
        ) => ({
            ...data,
            slug: slugify(key),
            subsection: slug,
        }));
        return { title: slug, ...bySlug[slug], slug, entries };
    });
}

export function subsections() {
    return load().map(({ slug, title, category }) => ({
        slug,
        title,
        category,
    }));
}

export function pages() {
    const subs = load();
    const groups = [];
    for (const s of subs) {
        const name = s.category ?? "Duplicates";
        let g = groups.find((g) => g.name === name);
        if (!g) groups.push(g = { name, subs: [] });
        g.subs.push(s);
    }
    const out = [{
        url: "/2/",
        layout: "2/section.njk",
        title: meta.title,
        data: { subs, groups },
    }];
    for (const sub of subs) {
        out.push({
            url: `/2/${sub.slug}/`,
            layout: "2/subsection.njk",
            title: sub.title,
            data: { sub, entries: sub.entries },
        });
    }
    return out;
}
