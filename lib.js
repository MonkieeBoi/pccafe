import fs from "node:fs";

export const slugify = s =>
  s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
export const readJson = p => JSON.parse(fs.readFileSync(p, "utf8"));
