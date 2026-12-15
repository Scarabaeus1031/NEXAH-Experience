import { createHash } from "node:crypto";
import { execFileSync } from "node:child_process";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const [build, liveFile, liveStyles, numbermagickFile, output] = process.argv.slice(2);
if (!output) {
  throw new Error("Usage: node scripts/compose-forschen-prime-wager.mjs <Astro output> <live Forschen HTML> <live styles directory> <A0 NumberMagick HTML> <candidate output>");
}

const repository = fileURLToPath(new URL("../", import.meta.url));
const git = (directory, args) => execFileSync("git", ["-C", directory, ...args], { encoding: "utf8" }).trim();
const hash = (value) => createHash("sha256").update(value).digest("hex");
const route = "forschen/index.html";
const anchor = "primzahlwette-4774-7447";
const numbermagick = await readFile(numbermagickFile, "utf8");
const live = await readFile(liveFile, "utf8");
const built = await readFile(path.join(build, route), "utf8");
const liveHash = "b66caa7461db6ae5c152cbddcd59e49ef37ea641f027fc55b6ae3f6f5a82300b";
if (hash(live) !== liveHash) throw new Error("The live Forschen baseline changed");

const article = built.match(/<article id="primzahlwette-4774-7447"[^>]*>[\s\S]*?<\/article>/)?.[0];
const insertionPoint = live.match(/<article [^>]+id="forschungsbeitraege-methodenvergleich"[^>]*>/)?.[0];
if (!article || !insertionPoint || live.split(insertionPoint).length !== 2 || live.includes(anchor)) {
  throw new Error("Expected one new prime wager and one live insertion point");
}
if (/127\.0\.0\.1|localhost|\/Users\/|owner-routes|A0_RESEARCH_DESK|Walisch/i.test(article)) {
  throw new Error("The contribution contains an internal binding");
}
const fragment = article + "\n";
const candidate = live.replace(insertionPoint, () => fragment + insertionPoint);
if (candidate.replace(fragment, "") !== live) throw new Error("The candidate changes unrelated live HTML");

const payload = [[route, candidate]];
for (const name of ["cert-4774.gp", "cert-7447.gp", "divisors.json", "verify.py"]) {
  const file = "forschen/4774-7447/" + name;
  const data = await readFile(path.join(build, file));
  const canonical = await readFile(path.join(repository, "public", file));
  if (!data.equals(canonical) || !article.includes(`href="./4774-7447/${name}"`)) {
    throw new Error("Invalid build binding for " + name);
  }
  const prefix = name.match(/^cert-(\d{4})\.gp$/)?.[1];
  if (prefix) {
    const section = numbermagick.split(`id="numbermagick-wager-${prefix}-zertifikat"`)[1];
    const bookCert = section?.match(/<pre[^>]*><code>([\s\S]*?)<\/code><\/pre>/)?.[1];
    if (bookCert?.replaceAll("&amp;", "&").trim() !== data.toString().trim()) {
      throw new Error("Certificate differs from the A0 source for " + prefix);
    }
  }
  payload.push([file, data]);
}

const styles = [
  ["index.BuNPZItD.css", "4a41b90e410632a3913baccf074f2e6763babae3bee4e72470602889a8735af7"],
  ["BaseLayout.Da-n7dE7.css", "efc5f9652edda79662f6dd8a45505406326d713842ffa0a2359358ce408e5983"],
];
let preview = candidate
  .replace("<head>", '<head><meta name="robots" content="noindex, nofollow">')
  .replace(/((?:href|src)=")\/(?!\/)/g, "$1https://nexah.de/");
for (const [file, sha256] of styles) {
  const css = await readFile(path.join(liveStyles, file));
  if (hash(css) !== sha256) throw new Error("Live style asset differs: " + file);
  preview = preview.replace(`https://nexah.de/_astro/${file}`, `./_astro/${file}`);
  const target = path.join(output, "preview/forschen/_astro", file);
  await mkdir(path.dirname(target), { recursive: true });
  await writeFile(target, css);
}

for (const [file, data] of payload) {
  for (const role of ["site", "preview"]) {
    const target = path.join(output, role, file);
    await mkdir(path.dirname(target), { recursive: true });
    await writeFile(target, role === "preview" && file === route ? preview : data);
  }
}
await writeFile(path.join(output, "BASELINE_FORSCHEN.html"), live);

const sourcePaths = [
  "src/components/PrimePrefixWager.astro",
  "src/components/ResearchHighlights.astro",
  "src/pages/forschen/index.astro",
  "scripts/compose-forschen-prime-wager.mjs",
];
const sources = await Promise.all(sourcePaths.map(async (file) => ({
  path: file, sha256: hash(await readFile(path.join(repository, file))),
})));
const manifest = {
  channel: "nexah.de",
  public_url: `https://nexah.de/forschen/#${anchor}`,
  languages: ["de", "en"],
  preview: "OWNER_STAGING",
  publication_state: "LOCAL_CANDIDATE",
  owner_accepted_at: null,
  deployment: { intended_target: "OVH www", candidate_deployed_revision: null, candidate_live_verified: false },
  implementation: {
    repository: "NEXAH-Experience",
    branch: git(repository, ["branch", "--show-current"]),
    base_commit: git(repository, ["rev-parse", "HEAD"]),
    state: "UNCOMMITTED",
    sources,
  },
  science: {
    repository: "NEXAH-Science-Lab",
    identity: "MOD:NUMBER_VIEW_SUITE",
    revision: git(path.dirname(numbermagickFile), ["rev-parse", "HEAD"]),
    owning_path: git(path.dirname(numbermagickFile), ["ls-files", "--full-name", path.basename(numbermagickFile)]),
    sha256: hash(numbermagick),
    anchor: "numbermagick-wager-erste-treffer",
    evidence: "Exact finite proof for both specified starts; 159 and 261 composites before the certified endpoints.",
    claim_ceiling: "Two first-prime results. The 21% bound for general prefixes is conditional on the Riemann hypothesis.",
    rights_privacy: "A0 arithmetic data and verifier only. No correspondence, video transcript or reviewer data.",
  },
  baseline: { route, sha256: liveHash, local_copy: "BASELINE_FORSCHEN.html" },
  preview_sha256: hash(preview),
  payload: payload.map(([file, value]) => ({ path: file, bytes: Buffer.byteLength(value), sha256: hash(value) })),
};
await writeFile(path.join(output, "PUBLIC_EXPORT_MANIFEST.json"), JSON.stringify(manifest, null, 2) + "\n");
console.log(JSON.stringify({ public_url: manifest.public_url, payload: manifest.payload }, null, 2));
