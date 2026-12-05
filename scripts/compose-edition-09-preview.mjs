import { createHash } from "node:crypto";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { englishEdition } from "./edition-09-english.mjs";
import { englishInstruments } from "./edition-09-instruments.mjs";

const [editionPath, outputDirectory] = process.argv.slice(2);
if (!editionPath || !outputDirectory) {
  throw new Error("Usage: node scripts/compose-edition-09-preview.mjs <accepted A0 book HTML> <preview build directory>");
}

const sha256 = (value) => createHash("sha256").update(value).digest("hex");
const source = await readFile(editionPath, "utf8");
const acceptedSource = "0bbb7bab79ddc2b3a005e725d41ff2cb08a61c9e4bc031fd2b1b7f59c54d7a88";
if (sha256(source) !== acceptedSource) {
  throw new Error("Edition 0.9 source differs from the accepted A0 reading map.");
}

const route = "/library/the-art-of-orientation/";
for (const [page, anchor] of [["library", "edition-lesekarte"], ["forschen", "edition-forschung"]]) {
  const entrance = await readFile(path.join(outputDirectory, page, "index.html"), "utf8");
  for (const languagePath of ["", "en/"]) {
    if (!entrance.includes(`href="${route}${languagePath}#${anchor}"`)) {
      throw new Error(`The built ${page} route is missing its Edition 0.9 link for ${languagePath ? "English" : "German"}.`);
    }
  }
}

const book = source
  .replace('<title>NEXAH — The Art of Orientation</title>', '<title>NEXAH — The Art of Orientation</title><meta name="robots" content="noindex, nofollow">')
  .replace(/ <a href="\.\.\/A0_RESEARCH_DESK\.html[^"]*">[^<]*<\/a>/g, "")
  .replace(/\s*<a class="pf-scc-source"[^>]*>[^<]*<\/a>/g, "")
  .replace(/\s*<a href="\.\.\/A0_NEXAH_APERTURE_JOURNEY\.html[^"]*">[^<]*<\/a>/g, "")
  .replace(/<a href="\.\.\/A0_SCIENCE\.html#a0-wummer-replay">[^<]*<\/a>/g, '<p>Das Wummer-Replay ist hier nicht eingebunden.</p>')
  .replace('href="../A0_SCIENCE.html#a0-reader-pi-bridge"', 'href="/forschen/#primecube-pi-bruecke"')
  .replace(/\s*<div class="v3-register-a0-links">\s*<a href="\.\.\/A0_SCIENCE\.html#a0-winkelrad-rueckkehr">[^<]*<\/a>\s*<\/div>/g, "")
  .replace('href="../A0_RETURN_WITHOUT_IDENTITY_PAPER.html#cases"', 'href="https://nexah.de/A0_RETURN_WITHOUT_IDENTITY_PAPER.html#cases"')
  .replace('<h2 id="edition-lesekarte-title">Drei Wege durch das Buch</h2>', '<h2 id="edition-lesekarte-title">Drei Wege durch das Buch</h2><p><a href="/library/#edition-09">Zurück zur Library</a></p>')
  .replace('>Den Fall in Paper C lesen</a></p>', '>Den Fall in Paper C lesen</a> · <a href="/forschen/#highlight-paper-c">Zurück zu Paper C unter „Forschen“</a></p>');

if (/(?:127\.0\.0\.1|localhost|\/Users\/|(?:href|src)="\.\.\/|A0_RESEARCH_DESK|A0_BUILDER|MISSION_CONTROL|owner-routes\/)/i.test(book)) {
  throw new Error("The generated Edition 0.9 preview contains a private destination.");
}
for (const required of ['name="robots" content="noindex, nofollow"', 'id="edition-lesekarte"', 'id="edition-forschung"', 'href="/library/#edition-09"', 'href="/forschen/#highlight-paper-c"']) {
  if (!book.includes(required)) throw new Error(`Missing book preview marker: ${required}`);
}

const readerStyle = `<style id="edition-09-website-reader-style">
  body[data-edition-view="book"] {
    --book-serif: Georgia, "Times New Roman", serif;
    --book-paper: #f3efe6;
    --book-ink: #101922;
    --book-muted: #495760;
    --book-rule: #294756;
    background: #06131e;
  }
  #edition-lesekarte .edition-reading-paths a {
    border-color: #42606d;
    background: #0a1d2a;
    color: #fffdf8;
  }
  #edition-lesekarte .edition-reading-paths a strong { color: #f1c96a; }
  #edition-lesekarte .edition-reading-paths a small { text-transform: none; letter-spacing: normal; }
  .edition-language-switch { display: flex; gap: .55rem; margin-inline-start: .5rem; }
  .edition-language-switch a { color: #f3efe6; padding: .25rem; }
  .edition-language-switch [aria-current="page"] { color: #f1c96a; }
  @media print {
    #edition-lesekarte .edition-reading-paths a { background: white; color: #101922; }
    #edition-lesekarte .edition-reading-paths a strong { color: #101922; }
  }
</style>`;

function frameEdition(html, language) {
  const isEnglish = language === "en";
  const mathfieldLink = isEnglish ? "Compare the full turn in MathField (German)" : "Die volle Runde im MathField vergleichen";
  const mathfieldNote = isEnglish
    ? "On the helix, the direction repeats and the deck changes. In MathField, the sine value repeats after a full turn while a second value changes."
    : "Auf der Helix kehrt die Richtung wieder und das Deck wechselt. Im MathField kehrt nach einer vollen Runde der Sinuswert wieder, während sich ein zweiter Wert ändert.";
  const deckStatus = /<p id="v3-status" role="status">[^<]+<\/p>/;
  if (!deckStatus.test(html)) throw new Error("Missing deck status for the MathField link.");
  const switcher = `<span class="edition-language-switch" role="group" aria-label="${isEnglish ? "Language" : "Sprache"}">
    <a href="${route}#edition-lesekarte" lang="de" aria-label="Deutsch"${isEnglish ? "" : ' aria-current="page"'}>DE</a>
    <a href="${route}en/#edition-lesekarte" lang="en" aria-label="English"${isEnglish ? ' aria-current="page"' : ""}>EN</a>
  </span>`;
  const followSection = `<script>document.querySelector(".edition-language-switch").addEventListener("click", (event) => {
    const link = event.target.closest("a");
    if (link && location.hash) link.hash = location.hash;
  });</script>`;
  return html
    .replace("</head>", readerStyle + "</head>")
    .replace('<div class="edition-view-links"', switcher + followSection + '<div class="edition-view-links"')
    .replace(deckStatus, (status) => `${status}
    <p class="muted" id="v3-mathfield-comparison">${mathfieldNote} <a href="/A0_MATHEMATICAL_JOINTS.html#return-layer-audit">${mathfieldLink}</a></p>`)
    .replace('href="/library/#edition-09"', `href="/library/?lang=${language}#edition-09"`)
    .replace('href="/forschen/#highlight-paper-c"', `href="/forschen/?lang=${language}#highlight-paper-c"`);
}

for (const [language, languagePath, html] of [["de", "", book], ["en", "en/", englishInstruments(englishEdition(book))]]) {
  const framed = frameEdition(html, language);
  const destination = path.join(outputDirectory, route.slice(1), languagePath, "index.html");
  await mkdir(path.dirname(destination), { recursive: true });
  await writeFile(destination, framed, "utf8");
  console.log(JSON.stringify({ language, destination, sourceSha256: acceptedSource, previewSha256: sha256(framed) }));
}
