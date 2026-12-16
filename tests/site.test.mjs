import assert from "node:assert/strict";
import { execFile } from "node:child_process";
import { access, readFile } from "node:fs/promises";
import { join } from "node:path";
import { test } from "node:test";
import { promisify } from "node:util";

const read = (path) => readFile(new URL(`../${path}`, import.meta.url), "utf8");
const execute = promisify(execFile);

test("the public experience exposes the complete first orientation routes", async () => {
  for (const route of ["index", "visitor-guide", "library", "about", "atlas", "orientation", "departure", "contact", "accessibility", "privacy", "imprint"]) {
    const page = await read(`src/pages/${route}.astro`);
    assert.ok(page.includes("BaseLayout"), `${route} must use the shared experience layout`);
  }
});

test("the shared public header exposes the four visitor routes without exposing A0 desks", async () => {
  const header = await read("src/components/SciencePublicHeader.astro");
  const layout = await read("src/layouts/BaseLayout.astro");
  const home = await read("src/pages/index.astro");
  assert.match(header, /aria-label="NEXAH Hauptnavigation"/);
  for (const label of ["Orientieren", "Forschen", "Lesen & erkunden", "Anwenden & erleben"]) {
    assert.match(header, new RegExp(`de: "${label.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}"`));
  }
  assert.match(header, /href: "\/forschen\/"/);
  assert.match(layout, /headerVariant = "science"/);
  assert.match(home, /Öffentliche Wege/);
  assert.doesNotMatch(header, /Science Desk|Builder Desk|Mission Control · Strategie/);
});

test("the public directory highlights selected instruments without declaring flagships", async () => {
  const header = await read("src/components/SciencePublicHeader.astro");
  assert.match(header, /Ausgewählte Instrumente/);
  assert.match(header, /Selected instruments/);
  for (const route of ["\/#primecube", "\/#beta-return", "\/library\/#mathfield-book", "\/laboratory\/roedelheim-observatory\/observer-lens\/"]) {
    assert.match(header, new RegExp(`href: "${route}"`));
  }
  assert.doesNotMatch(header, /Flagships/);
});

test("the public header and every public review entrance expose a visible contact route", async () => {
  const header = await read("src/components/SciencePublicHeader.astro");
  const sccReview = await read("src/pages/scc-003-r1/index.astro");
  const predictionReview = await read("src/pages/review/nexah-prediction-protocol-01/index.astro");
  assert.match(header, /class="science-public-contact" href="\/contact\/" aria-label="Kontakt \/ Contact"/);
  for (const review of [sccReview, predictionReview]) {
    assert.match(review, /review-contact-button/);
    assert.match(review, /href="\/contact\/"/);
  }
});

test("the Library presents MathField as one living book with three source-bound Numbermagick highlights", async () => {
  const library = await read("src/pages/library.astro");
  const feature = await read("src/components/library/MathfieldBookFeature.astro");
  const header = await read("src/components/SciencePublicHeader.astro");

  assert.match(library, /MathfieldBookFeature/);
  assert.match(library, /<MathfieldBookFeature \/>[\s\S]*library-language-note/);
  assert.match(library, /id="mathfield-book"/);
  assert.match(library, /id="interaktive-buecher"[\s\S]*id="edition-09"[\s\S]*id="mathfield-book"/);
  assert.match(feature, /id="mathfield-book-examples"/);
  assert.match(feature, /A0_MATHEMATICAL_JOINTS\.html#register-cut-aperture/);
  assert.doesNotMatch(feature, /A0_NUMBERMAGICK_GRID_RESEARCH\.html/);
  assert.equal((feature.match(/code: "0[123]"/g) ?? []).length, 3);
  assert.match(feature, /Im MathField weiterlesen/);
  for (const stage of ["Träger", "Ansichtsregel", "Frame \/ Apertur", "Zugehörigkeit", "Kreuzungen", "Exakter Return"]) {
    assert.match(feature, new RegExp(stage));
  }
  assert.match(feature, /MathField · lebendes Mathematikbuch/);
  assert.doesNotMatch(feature, /living mathematics book|The same source|Continue in MathField/);
  assert.match(feature, /SOURCE_BOUND_ENGINEERING_VIEW/);
  assert.match(feature, /134\/134 PASS/);
  assert.match(feature, /keine Behauptung eines neuen mathematischen Satzes/);
  assert.match(header, /MathField · Mathematikbuch/);
});

test("public navigation pins one candidate revision and reports its route to the A0 Owner frame", async () => {
  const routing = await read("src/data/public-route.ts");
  const header = await read("src/components/SciencePublicHeader.astro");
  const layout = await read("src/layouts/BaseLayout.astro");
  const bridge = await read("public/a0-public-bridge.js");

  assert.match(routing, /PUBLIC_ROUTE_REVISION = "nexah-science-r11-20261029"/);
  assert.match(header, /withPublicRevision\(section\.href\)/);
  assert.match(header, /withPublicRevision\(link\.href\)/);
  assert.match(layout, /type: "nexah:owner-route"/);
  assert.match(bridge, /routeRevision = "nexah-science-r11-20261029"/);
  assert.match(bridge, /querySelectorAll\("a\[data-public-href\]"\)/);
  assert.doesNotMatch(header, /A0_TOURS\.html#explanation-path/);
  assert.doesNotMatch(bridge, /A0_TOURS\.html#explanation-path/);
  assert.doesNotMatch(header, /href=["']\/A0_TOURS\.html/);
  assert.match(header, /href:\s*["']\/laboratory\/roedelheim-observatory\//);
  assert.match(header, /href:\s*["']\/explore\/journeys\//);
  assert.match(bridge, /type: "nexah:owner-route"/);
});

test("the public ecosystem map remains available without defining the Home experience", async () => {
  const home = await read("src/pages/index.astro");
  const guide = await read("src/pages/visitor-guide.astro");
  const map = await read("src/components/about/EcosystemMap.astro");
  const identity = await read("src/data/nexah-identity.ts");
  const review = await read("docs/reviews/ECOSYSTEM_MAP_INTEGRATION.md");

  assert.doesNotMatch(home, /import EcosystemMap|<EcosystemMap/);
  assert.doesNotMatch(home, /Ecosystem Map|visitor-guide\/#map-title/);
  assert.match(guide, /EcosystemMap/);
  assert.match(guide, /Orientation Ecosystem/);
  for (const concept of [
    "nexah.de",
    "NEXAH Repository",
    "ORION",
    "NEXAHEDRON",
    "Public and intellectual home",
    "Research and framework",
    "Certified deterministic core",
    "Human-facing reference implementation",
  ]) assert.match(identity, new RegExp(concept));
  assert.match(map, /nexahIdentity\.publicPlaces/);
  assert.match(map, /You are here/);
  assert.match(map, /Shared foundations/);
  assert.doesNotMatch(map, /Future Applications|SDK|fetch\s*\(/);
  assert.match(review, /orientation surface rather than a static illustration/);
  assert.match(review, /Repository Map continues to answer a different question/);
});

test("the public identity keeps NEXAH above its programmes, disciplines, projects and collections", async () => {
  const layout = await read("src/layouts/BaseLayout.astro");
  const home = await read("src/pages/index.astro");
  const about = await read("src/pages/about.astro");
  const identity = await read("src/data/nexah-identity.ts");
  const architecture = await read("src/data/research-architecture.ts");
  const threshold = await read("src/threshold/knowledge.mjs");

  for (const source of [layout, threshold]) {
    assert.match(source, /Orientation Ecosystem/);
  }
  assert.match(home, /A view into the NEXAH Cosmos/);
  assert.match(home, /eine überzeugende Darstellung nicht mit der ganzen Situation zu verwechseln/);
  assert.match(home, /Was ist NEXAH\?/);
  assert.match(home, /Quelle, Auswahl, Veränderung, Evidenz, Unsicherheit/);
  assert.match(about, /A convincing representation is not the whole situation/);
  assert.match(about, /Bedeutung, Urteil und Verantwortung bleiben beim Menschen/);
  assert.match(architecture, /Six responsibilities\. No shared authority\./);
  assert.match(about, /Human View, Science and Builder remain distinct/);
  assert.match(about, /What carries the research/);
  assert.match(about, /Five supports\. No hidden total theory/);
  assert.match(identity, /researchFoundation/);
  for (const support of ["Bounded formal objects", "Source-bound instruments", "Negative returns", "Typed joints", "Human Return and review"]) {
    assert.match(identity, new RegExp(support));
  }
  assert.doesNotMatch(about, /NEXAH is orientation cartography/i);
  assert.doesNotMatch(about, /Orientation is an established discipline/i);
  assert.doesNotMatch(layout, /NEXAH — Orientation Cartography/);
  assert.doesNotMatch(threshold, /NEXAH is an orientation space/);
});

test("About introduces the Human mission before design and research", async () => {
  const about = await read("src/pages/about.astro");
  const aboutGerman = await read("src/data/about-copy.de.ts");
  const identity = await read("src/data/nexah-identity.ts");
  const ecosystemEndpoint = await read("src/pages/ai/ecosystem.json.ts");
  const ecosystemSchema = await read("src/pages/ai/ecosystem.schema.json.ts");

  assert.match(about, /The world does not lack information/);
  assert.match(about, /It lacks orientation/);
  assert.match(about, /Orientierung ist die situierte Fähigkeit zu verstehen/);
  for (const dimension of ["Position", "Perspective", "Relation", "Possible direction"]) {
    assert.match(about, new RegExp(`"${dimension}"`));
  }
  for (const term of ["Observe", "Select", "Cut", "Record", "Compare", "Return"]) {
    assert.match(about, new RegExp(`>${term}<`));
  }
  assert.match(about, /nexahIdentity\.publicViews/);
  assert.match(about, /aboutCopyDe\.publicViews/);
  assert.match(identity, /id: "human-view"/);
  assert.match(identity, /id: "science-view"/);
  assert.match(identity, /id: "builder-view"/);
  assert.match(identity, /href: "\/laboratory\/"/);
  assert.match(identity, /href: "\/how-nexah-works\/"/);
  assert.match(about, /NEXAH hilft Menschen, eine überzeugende Darstellung nicht mit der ganzen Situation zu verwechseln/);
  assert.match(about, /Ein Human-governed Orientierungssystem zwischen Kultur, Wissenschaft, Design und Technologie/);
  assert.match(about, /Built to be inspected, challenged and revised/);
  assert.match(about, /Initiiert von Thomas K\. R\. Hofmann · entwickelt als unabhängiges, Human-governed Projekt/);
  assert.match(about, /Capability should serve life/);
  assert.match(about, /The complete ecosystem/);
  assert.match(about, /Canonical sources/);
  assert.match(about, /For AI and search systems/);
  assert.match(about, /nexahIdentity\.hierarchy/);
  assert.match(about, /nexahIdentity\.authoritySources/);
  assert.match(aboutGerman, /NEXAH ist ein Human-governed Forschungs- und Orientierungssystem/);
  assert.match(aboutGerman, /Die Human View erzeugt keine wissenschaftliche/);
  assert.match(identity, /NEXAH is a Human-governed research and orientation ecosystem/);
  assert.match(identity, /NEXAH Science Lab/);
  assert.match(identity, /A0 is not identical with NEXAH or NEXAH Science/);
  assert.match(identity, /SCC-003/);
  assert.match(identity, /A0-BL-020/);
  assert.match(identity, /It is not named SCC-004/);
  assert.match(ecosystemEndpoint, /ecosystem\.schema\.json/);
  assert.match(ecosystemSchema, /NEXAH ecosystem identity projection/);
  assert.match(about, /about-position-thesis__landscape/);
  assert.match(about, /href="https:\/\/nexahedron\.com"[\s\S]*href="\/library\/"[\s\S]*href="\/laboratory\/"[\s\S]*href="\/contact\/"/);
  assert.doesNotMatch(about, /Scientific foundation|Scientific Constitution|Research Record|orientation-atlas-vol-i/);
  assert.doesNotMatch(about, /OrientationScienceEntry|Manifesto Principles|The NEXAH Movement|researchArchitectureView|invitedPractices/);
  assert.doesNotMatch(about, /Search<\/h3>|Encyclopedia<\/h3>|EcosystemMap/);
});

test("the public family uses one compact NEXAH navigation with a public directory", async () => {
  const header = await read("src/components/SciencePublicHeader.astro");

  for (const label of ["Orientieren", "Forschen", "Lesen & erkunden", "Anwenden & erleben"]) {
    assert.match(header, new RegExp(`de: "${label}"`));
  }
  assert.match(header, /NEXAH <span>· Orientation<\/span>/);
  assert.match(header, /aria-label="NEXAH Hauptnavigation"/);
  assert.match(header, /lang-copy--de">Navigation<\/span>/);
  for (const title of ["Orientieren", "Forschen", "Lesen & erkunden", "Anwenden & erleben"]) {
    assert.match(header, new RegExp(`title: "${title.replaceAll("&", "&")}"`));
  }
  assert.match(header, /Interne A0-, Desk- und Mission-Control-Bereiche bleiben getrennt/);
  assert.match(header, /Forschen · Überblick/);

  for (const page of ["src/pages/about.astro", "src/pages/library.astro", "src/pages/laboratory/index.astro", "src/pages/atlas-of-atlases/index.astro"]) {
    assert.match(await read(page), /headerVariant="science"/);
  }

  assert.match(await read("src/pages/library.astro"), /ecosystem-section-hero--library/);
  assert.match(await read("src/pages/atlas-of-atlases\/index.astro"), /ecosystem-section-hero--atlas/);
});

test("the public frontdoor offers a quiet persistent German and English reading", async () => {
  const layout = await read("src/layouts/BaseLayout.astro");
  const control = await read("src/components/LanguageControl.astro");
  const header = await read("src/components/SciencePublicHeader.astro");
  const home = await read("src/pages/index.astro");

  assert.match(layout, /nexah\.public\.language/);
  assert.match(layout, /navigator\.language/);
  assert.match(control, /Originalsprache: Deutsch/);
  assert.match(control, /Original language: German/);
  assert.match(control, /data-language-choice="de"/);
  assert.match(control, /data-language-choice="en"/);
  assert.match(header, /<LanguageControl \/>/);
  assert.match(home, /Orientation begins where a view reveals its boundary/);
  assert.match(home, /The website shows the way\. The sources carry the claims/);
});

test("every current public ecosystem destination is explicit and navigable", async () => {
  const map = await read("src/components/about/EcosystemMap.astro");
  const identity = await read("src/data/nexah-identity.ts");
  const repositoryData = await read("src/data/laboratory/repository-map.ts");

  for (const destination of [
    'href: "/"',
    'href: "https://github.com/Scarabaeus1031/NEXAH"',
    'href: "https://github.com/Scarabaeus1031/NEXAH-ORION"',
    'href: "https://nexahedron.com"',
  ]) assert.match(identity, new RegExp(destination.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")));

  assert.match(map, /nexahIdentity\.publicPlaces/);
  assert.match(map, /target=\{chapter\.external \? "_blank"/);
  assert.match(map, /ecosystem-chapter--current/);
  assert.match(repositoryData, /https:\/\/github\.com\/Scarabaeus1031\/NEXAH/);
  assert.doesNotMatch(map, /Future direction|Orientation Studio/);
});

test("the Laboratory is a shallow editorial bridge to the Repository", async () => {
  const pages = await Promise.all([
    read("src/pages/laboratory/index.astro"),
    read("src/pages/laboratory/process.astro"),
    read("src/pages/laboratory/repository.astro"),
    read("src/pages/laboratory/current-work.astro"),
  ]);
  const combined = pages.join("\n");
  const repositoryMap = await read("src/data/laboratory/repository-map.ts");
  const laboratoryData = await read("src/data/laboratory/index.ts");
  const identity = await read("src/data/nexah-identity.ts");

  for (const page of pages) assert.match(page, /BaseLayout/);
  assert.match(pages[0], /Follow the research process/);
  assert.match(pages[1], /Publication is a transition/);
  assert.match(pages[2], /repositoryGuide\.repositoryUrl/);
  assert.match(repositoryMap, /https:\/\/github\.com\/Scarabaeus1031\/NEXAH/);
  assert.match(pages[2], /id="scientific-baselines"/);
  assert.match(pages[2], /scientificBaselines/);
  assert.match(laboratoryData, /It is not a proof of a theory/);
  assert.match(laboratoryData, /NEXAH Science Lab — RC1/);
  assert.match(laboratoryData, /v1\.0\.0-rc1/);
  assert.match(laboratoryData, /635dbe6d677170cd855db7e82b522565fac7ebca/);
  assert.match(laboratoryData, /github\.com\/Scarabaeus1031\/NEXAH-Science-Lab/);
  assert.match(identity, /Science Lab/);
  assert.match(identity, /Research questions, methods, evidence, results, negative findings and open review gates/);
  assert.match(identity, /href: "\/laboratory\/"/);
  assert.match(pages[3], /not a schedule or status dashboard/);
  assert.doesNotMatch(combined, /fetch\s*\(|orientationAdapter|LyraOrientationExecutor|TransformationEngine/);
});

test("the Laboratory boundary and navigation are explicit", async () => {
  const header = await read("src/components/SiteHeader.astro");
  const footer = await read("src/components/SiteFooter.astro");
  const navigation = await read("src/components/laboratory/LaboratoryNav.astro");
  const landing = await read("src/pages/laboratory/index.astro");
  const document = await read("docs/LABORATORY.md");

  assert.match(header, /label: "Laboratory", href: "\/laboratory\/"/);
  assert.match(footer, /href="\/laboratory\/"/);
  assert.ok(navigation.indexOf('["Research process", "/laboratory/process/"]') < navigation.indexOf('["Laboratory", "/laboratory/"]'));
  assert.match(landing, /NEXAH Science · Public research status/);
  assert.doesNotMatch(landing, /Structure Freeze|0 active/);
  assert.match(landing, /SCC-003/);
  assert.match(document, /The Laboratory summarizes, contextualizes and links/);
  assert.match(document, /Repository remains authoritative/);
  assert.match(document, /Do not add activity feeds, issue trackers, dashboards/);
});

test("SCC-003-R1 is presented as one bounded open-review projection", async () => {
  const page = await read("src/pages/scc-003-r1/index.astro");
  const foldAddendum = await read("public/review-assets/scc-003-r1/PENTAGON_TILE_REVIEW_ADDENDUM.md");
  const proof = await read("src/pages/scc-003-r1/proof.astro");
  const verifier = await read("public/review-assets/scc-003-r1/proof/scc003-proof-verifier.mjs");
  const certificate = JSON.parse(await read("public/review-assets/scc-003-r1/proof/scc003-proof-certificate.json"));
  const layout = await read("src/layouts/BaseLayout.astro");
  const reviewLayout = await read("src/layouts/SccReviewLayout.astro");
  const builder = await read("scripts/build-scc003-review-assets.py");

  assert.match(page, /Five Pascal Carriers/);
  assert.match(page, /AI can test a construction/);
  assert.match(page, /It cannot return a judgement/);
  assert.match(page, /no novelty or priority claim/i);
  assert.match(page, /SCC-003 \/ A0OE:PASCAL_PENTAGON_D5_TEST/);
  assert.match(page, /SccReviewLayout/);
  assert.match(reviewLayout, /canonicalOrigin="https:\/\/nexah\.de"/);
  assert.match(reviewLayout, /robots="noindex, nofollow"/);
  assert.match(reviewLayout, /hideHeader=\{true\}/);
  assert.match(reviewLayout, /Direct review link · not in site navigation/);
  assert.doesNotMatch(reviewLayout, /SciencePublicHeader|SiteHeader/);
  assert.match(page, /Owner-authorized public review/);
  assert.doesNotMatch(page, /Open public Science context|Open Generation Corner|Open Science Flagship notebook/);
  assert.match(page, /Supplementary visual notebook/);
  assert.match(page, /Exploratory context only · not part of claims C1–C6/);
  assert.match(page, /Run proof capsule/);
  assert.match(page, /scc003-proof-verifier\.mjs\?rev=scc003-r1-public-20261112/);
  assert.match(page, /Twenty-eight addresses\.<br \/><em>One held tile\.<\/em>/);
  assert.match(page, /1 \+ 2 \+ … \+ 7 = <strong>28<\/strong>/);
  assert.match(page, /4 × 7 = <strong>28<\/strong>/);
  assert.match(page, /29<\/strong> remains external/);
  assert.match(page, /Proof effect[\s\S]*<strong>none<\/strong>/);
  assert.match(page, /without implying carrier identity or adding a vertex to the 106-node quotient/);
  assert.match(page, /generation-study\/#pascal-tesa-title/);
  assert.match(foldAddendum, /Effect on claims C1–C6: `NONE`/);
  assert.match(foldAddendum, /display-review question, not a seventh SCC-003/);
  assert.match(proof, /Reconstruct[\s\S]*before you trust/);
  assert.match(proof, /imports neither the Python generator nor its exported result tables/i);
  assert.match(proof, /What this establishes/);
  assert.match(proof, /does not establish worldwide novelty/);
  assert.match(verifier, /faceCycleAutomorphisms/);
  assert.match(verifier, /dihedral_relation_mrm_equals_r_inverse/);
  assert.equal(certificate.identity, "SCC-003 / A0OE:PASCAL_PENTAGON_D5_TEST");
  assert.equal(certificate.expected.closed_nodes, 106);
  assert.equal(certificate.expected.directed_edges, 180);
  assert.equal(certificate.state, "LOCAL_OWNER_STAGING_NOT_PUBLISHED");
  assert.match(layout, /canonicalOrigin/);
  assert.match(layout, /robots = "index, follow"/);
  assert.match(builder, /EXPECTED_MANIFEST_SHA256/);
  assert.match(builder, /OWNER_AUTHORIZED_PUBLIC_REVIEW/);
});

test("the SCC-003 proof capsule explains reconstruction as a three-stage triptych", async () => {
  const proof = await read("src/pages/scc-003-r1/proof.astro");
  assert.match(proof, /Five carriers\.<br \/>One closure\.<br \/>One quotient\./);
  assert.match(proof, /5 × 28 raw positions/);
  assert.match(proof, /112 → 106/);
  assert.match(proof, /106 vertices · 180 edges/);
  assert.match(proof, /Reading aid only/);
});

test("the SCC-003 complex fold binds the owner stations to the two cube centres", async () => {
  const demonstrator = await read("public/review-assets/scc-003-r1/demonstrators/complex-fold-18x23.html");
  assert.match(demonstrator, /id="dual-rail-21-24-31-34-41"/);
  assert.match(demonstrator, /21 → 24 → 31 → 34 → 41/);
  assert.match(demonstrator, /steps\.join\(','\)===\'3,7,3,7\'/);
  assert.match(demonstrator, /23³\+24³\+25³=41616=204²/);
  assert.match(demonstrator, /33³\+34³\+35³=118116/);
  assert.match(demonstrator, /41616=36×34²=\(6×34\)²=204²/);
  assert.match(demonstrator, /36×51 = 34×54 = 1836/);
  assert.match(demonstrator, /1836=17×108=17×12×3²/);
  assert.match(demonstrator, /18\|36<\/code> plate/);
  assert.match(demonstrator, /18\+36=54/);
  assert.match(demonstrator, /18°→36°→54°→72°→90°→108°/);
  assert.match(demonstrator, /Innenwinkel des regelmäßigen Pentagons/);
  assert.match(demonstrator, /1836===17\*108&&108===12\*3\*\*2/);
  assert.match(demonstrator, /19×91=1729/);
  assert.match(demonstrator, /id="typed-return-ledger"/);
  assert.match(demonstrator, /3\+7=4\+6=10/);
  assert.match(demonstrator, /3×7=21/);
  assert.match(demonstrator, /4×6=24/);
  assert.match(demonstrator, /10³×10⁷ = 10⁴×10⁶ = 10¹⁰/);
  assert.match(demonstrator, /c-PLANE/);
  assert.match(demonstrator, /z-PLANE/);
  assert.match(demonstrator, /id="a0-moving-gap-k-crosswalk"/);
  assert.match(demonstrator, /99=9×11/);
  assert.match(demonstrator, /97×101=9797=99²−4/);
  assert.match(demonstrator, /6k=6000 ↔ 90°/);
  assert.match(demonstrator, /4×6k=24k ↔ 360°/);
  assert.match(demonstrator, /k_J · SCALE/);
  assert.match(demonstrator, /k_gate · INDEX/);
  assert.match(demonstrator, /k_trail · COPY/);
  assert.match(demonstrator, /k_Pascal · SLOT/);
  assert.match(demonstrator, /Internal provenance: A0 Bench · folded-axis 99-gate window/);
  assert.match(demonstrator, /Internal provenance: A0 Field Notes · J calibration circle/);
  assert.doesNotMatch(demonstrator, /30%20SCIENCE|127\.0\.0\.1|file:\/\//);
  assert.match(demonstrator, /PASS · REUSED SOURCES/);
  assert.match(demonstrator, /id="euler-41-fold-test"/);
  assert.match(demonstrator, /5⁻¹≡33 \(mod 41\)/);
  assert.match(demonstrator, /1,18,37,10,16,1/);
  assert.match(demonstrator, /MAEKAWA/);
  assert.match(demonstrator, /KAWASAKI/);
  assert.match(demonstrator, /r_out\(i\)=410·\(1\+0\.15·cos\(2πi\/13\)\)/);
  assert.match(demonstrator, /id="fold-topology-gate"/);
  assert.match(demonstrator, /G₁₈,₂₃ · 18 AXES × 23 STATIONS/);
  assert.match(demonstrator, /G₂₀,₂₃ · 18° CARRIER × 23 STATIONS/);
  assert.match(demonstrator, /buildToroidalGrid\(18\)/);
  assert.match(demonstrator, /buildToroidalGrid\(360\/18\)/);
  assert.match(demonstrator, /M===3&&V===1/);
  assert.match(demonstrator, /BOTH PASS · IDENTITY HOLD/);
  assert.match(demonstrator, /Maekawa und Kawasaki entscheiden daher nicht/);
  assert.match(demonstrator, /kein physischer Faltbarkeits-, Protein-, Tensegrity- oder Naturalgorithmus-Beweis/);
  assert.match(demonstrator, /Keine neue Family, Navigator-Identität, Source-Graph-Relation/);
  assert.match(demonstrator, /id="root432-keystone-capsule"/);
  assert.match(demonstrator, /432=2⁴·3³/);
  assert.match(demonstrator, /1080²=432·2700/);
  assert.match(demonstrator, /2501=41·61/);
  assert.match(demonstrator, /432→528→639→741→852/);
  assert.match(demonstrator, /Δ=\(96,111,102,111\)/);
  assert.match(demonstrator, /id="capsuleHolderView"/);
  assert.match(demonstrator, /T\(Y\) · HOLDER · 432/);
  assert.match(demonstrator, /III\(z\) · 852/);
  assert.match(demonstrator, /7537 \/ 753\(7\) · HELD ADDRESS/);
  assert.match(demonstrator, /id="capsuleCrtView"/);
  assert.match(demonstrator, /537 = 20·26\+17 · 7537 = 20·376\+17/);
  assert.match(demonstrator, /SHARED RESIDUE ≠ COMMON FACTOR \/ GENERATOR/);
  assert.match(demonstrator, /VISUAL 3 · CRT/);
  assert.match(demonstrator, /id="capsuleMetalView"/);
  assert.match(demonstrator, /137 · 237 · 537 · 737 · 937 ≡ 17 \(mod 20\)/);
  assert.match(demonstrator, /VISUAL 4 · r17/);
  assert.match(demonstrator, /SILVER \/ GOLD \/ BRONZE = DISPLAY ROLES ONLY/);
  assert.match(demonstrator, /NO CHEMISTRY · NO MATERIAL RESONANCE/);
  assert.match(demonstrator, /id="capsuleFoldAddressView"/);
  assert.match(demonstrator, /VISUAL 5 · FOLD/);
  assert.match(demonstrator, /528=48·11/);
  assert.match(demonstrator, /537=11·48\+9=20·26\+17/);
  assert.match(demonstrator, /CRT\(9 mod 11, 17 mod 20\) = 97 mod 220 = P₂₅/);
  assert.match(demonstrator, /97=4·23\+5<\/code> projiziert[\s\S]*?<code>\(g,j\)=\(17,5\)<\/code>/);
  assert.match(demonstrator, /GATE 17 · θ=306°/);
  assert.match(demonstrator, /STATION 5 · r=5\/23/);
  assert.match(demonstrator, /97↔99↔101 · UNIQUE XI ±2 PRIME HINGE/);
  assert.match(demonstrator, /101×4=404 · 413\+1=414 · Δ=10/);
  assert.match(demonstrator, /404\+414=818=2×409=2×P₈₀ · WITNESS ONLY/);
  assert.match(demonstrator, /Unter den XI-Zentren/);
  assert.match(demonstrator, /537\+23=560=7·80/);
  assert.match(demonstrator, /404\+414=818=2·409=2·P₈₀/);
  assert.match(demonstrator, /keinen gemeinsamen Generator/);
  assert.match(demonstrator, /Berg\/Tal, Kawasaki, Maekawa, starre Faltbarkeit, Layer Order und Kollision bleiben offen/);
  assert.match(demonstrator, /WHITE · DISPLAY ONLY/);
  assert.match(demonstrator, /Keine QCD-, Color-Charge-, Teilchen- oder Übergangsbehauptung/);
  assert.match(demonstrator, /\(432\+852\)\/2=642≠639/);
  assert.match(demonstrator, /EXACT \/ CONSTRUCTED \/ HELD/);
  assert.match(demonstrator, /kein Atom-, Sonnen-, Frequenz- oder Resonanzmodell/);
});

test("the SCC-003 qualification gates keep local, physical, and external status separate", async () => {
  const demonstrator = await read("public/review-assets/scc-003-r1/demonstrators/complex-fold-18x23.html", "utf8");
  const topology = JSON.parse(await read("public/review-assets/scc-003-r1/qualification/gate-1-topology-receipt.json", "utf8"));
  const material = await read("public/review-assets/scc-003-r1/qualification/gate-2-material-load-protocol.md", "utf8");
  const review = await read("public/review-assets/scc-003-r1/qualification/gate-3-qualified-review-packet.md", "utf8");
  assert.match(demonstrator, /id="scc003-qualification-gates"/);
  assert.match(demonstrator, /LOCAL PASS · GLOBAL OPEN/);
  assert.match(demonstrator, /PROTOCOL READY · NOT RUN/);
  assert.match(demonstrator, /AWAITING EXTERNAL REVIEW/);
  assert.match(demonstrator, /qualification\/gate-1-topology-receipt\.json/);
  assert.equal(topology.status, "LOCAL_NECESSARY_CONDITIONS_PASS_GLOBAL_MECHANISM_OPEN");
  assert.deepEqual(topology.candidates.map(({vertices, edges, quad_faces, euler_characteristic}) => [vertices, edges, quad_faces, euler_characteristic]), [[414, 828, 414, 0], [460, 920, 460, 0]]);
  assert.match(material, /PROTOCOL_READY \/ NOT_RUN/);
  assert.match(material, /No threshold may be chosen after viewing results/);
  assert.match(review, /AWAITING_EXTERNAL_REVIEW/);
  assert.match(review, /Silence is not approval/);
});

test("the SCC-003 C100 return keeps the five-state aperture typed and exact", async () => {
  const demonstrator = await read("public/review-assets/scc-003-r1/demonstrators/complex-fold-18x23.html", "utf8");
  assert.match(demonstrator, /id="return-aperture-five-state"/);
  assert.match(demonstrator, /−3\/4, −3\/8, 0, \+3\/8, \+3\/4 ↔ −2, −1, 0, \+1, \+2/);
  assert.match(demonstrator, /a\+ρ=788\/875≈0\.901/);
  assert.match(demonstrator, /a−ρ=38\/875≈0\.043/);
  assert.match(demonstrator, /0\.470\+0\.02=0\.490/);
  assert.match(demonstrator, /3\|8→38=2×19/);
  assert.match(demonstrator, /3\|4→34=2×17/);
  assert.match(demonstrator, /id="typed-seam-binding-return"/);
  assert.match(demonstrator, /q:X→Q/);
  assert.match(demonstrator, /\|X\|=140/);
  assert.match(demonstrator, /\|Q\|=106/);
  assert.match(demonstrator, /60\/60 inverse transitions/);
  assert.match(demonstrator, /Exact source Return: <code>\(q,ρ\)<\/code>/);
});

test("the SCC-003 generation study stays separate from the frozen proof", async () => {
  const study = await read("src/pages/scc-003-r1/generation-study/index.astro");
  assert.match(study, /NEXAH Science Flagship · Visual Research Notebook/);
  assert.match(study, /Visual notebook/);
  assert.match(study, /Science console/);
  assert.match(study, /Proof Capsule/);
  assert.match(study, /Five Pascal carriers below/);
  assert.match(study, /Three below\. Six above\. One red point\./);
  assert.match(study, /Double the pyramid around G\./);
  assert.match(study, /The zero\.<br \/>The null\.<br \/>The opening\./);
  assert.match(study, /ZERO_VALUE ≠ NULL_STATE ≠ ZERO_DIGIT ≠ APERTURE/);
  assert.match(study, /2501 · FIXED/);
  assert.match(study, /R\(n\)=5002−n · R\(2501\)=2501/);
  assert.match(study, /10⁸ = 100\|000\|000 = 1\|0000\|0000/);
  assert.match(study, /20008 · STILL THREE/);
  assert.match(study, /It does not extend the SCC-003 proof/);
  assert.match(study, /PUBLIC REVIEW NOTEBOOK \/ BOUNDED CLAIM SET/);
  assert.match(study, /1031 \+ 1033 = 2 × 1032/);
  assert.match(study, /2³ · 3 · 43, exactly/);
  assert.match(study, /The shell\.<br \/>The point\.<br \/>The hatch\./);
  assert.match(study, /P<\/i> is a point label, not “prime”/);
  assert.match(study, /height = √3 · side/);
  assert.match(study, /π\/3/);
  assert.match(study, /Shell\.<br \/>Sails\.<br \/>Nautilus hatch\./);
  assert.match(study, /ART WORK X · cultural narration/);
  assert.match(study, /Banksy’s red-balloon motif and the frame\/shredder story/);
  assert.match(study, /reproduces neither an artwork nor a mechanism/);
  assert.match(study, /3 SHELLS · 1 ENTRANCE · VISUAL ANALOGY/);
  assert.match(study, /CUT ≠ END · REMAINDER → TRANSFORMED RETURN/);
  assert.match(study, /The stop\.<br \/>The flash\.<br \/>The rain\./);
  assert.match(study, /S → T → O → P · FOUR DISPLAY PHASES · NOT A FORMAL OPERATOR/);
  assert.match(study, /F · FLASH/);
  assert.match(study, /SS · STORM \/ SETTLE/);
  assert.match(study, /They are not interchangeable symbols/);
  assert.match(study, /genie in the bottle/);
  assert.match(study, /The rain\.<br \/>The reign\.<br \/>The reverse\./);
  assert.match(study, /reverse\(LRRL\) = LRRL/);
  assert.match(study, /INSIDE → OUTSIDE → INSIDE′/);
  assert.match(study, /the prime marks a returned interior after passage, not automatic identity with the initial state/);
  assert.match(study, /RAIN ≠ REIGN · HOMOPHONE ONLY/);
  assert.match(study, /Rolls‑Royce/);
  assert.match(study, /No logo, brand form, endorsement, provenance, mechanism or mathematical authority is imported/);
  assert.match(study, /data-medal-face-button="rain"[^>]+aria-pressed="true"/);
  assert.match(study, /updateMedal/);
  assert.match(study, /Measure\.<br \/>Oscillation\.<br \/>Release\./);
  assert.match(study, /measure-oscillation-release-v1\.png/);
  assert.match(study, /compass separates puncture from graphite trace/);
  assert.match(study, /rocking <i>T<\/i> view a one-second interval/);
  assert.match(study, /not a reconstruction of Euler’s figure/);
  assert.match(study, /without replacing the surrounding exact SVG instruments/);
  assert.match(study, /TYPED HALF-PLANE JOINT · LOCAL DISPLAY VIEW/);
  assert.match(study, /SOURCE: P\[A\/B\] ≠ P\[R\/T\]/);
  assert.match(study, /DISPLAY: πdisplay\(P\[A\/B\]\) = πdisplay\(P\[R\/T\]\) = p/);
  assert.match(study, /The slash inside <code>A\/B<\/code> and <code>R\/T<\/code> separates typed owner roles; it is not division/);
  assert.match(study, /ONE UPPER HALF · COUNTERVIEW/);
  assert.match(study, /OPEN GLYPH/);
  assert.match(study, /NOT DEFINED/);
  assert.match(study, /The seal\.<br \/>The fold\.<br \/>The point\./);
  assert.match(study, /SM KISS · MISSING CORNER/);
  assert.match(study, /q\(45°\) = √i = \(1 \+ i\) \/ √2/);
  assert.match(study, /principal complex square root/);
  assert.match(study, /not a quaternion identity/i);
  assert.match(study, /updateSealGate/);
  assert.match(study, /The clock\.<br \/>The pins\.<br \/>The ghost\./);
  assert.match(study, /17 ≡ 29 ≡ 5 \(mod 12\)/);
  assert.match(study, /19 ≡ 7 \(mod 12\)/);
  assert.match(study, /same angle ≠ same integer/);
  assert.match(study, /29 − 17 = 12 · ONE FULL TURN · TWO DEPTHS/);
  assert.match(study, /updateDodeca/);
  assert.match(study, /The swing\.<br \/>The kiss\.<br \/>The offset\./);
  assert.match(study, /θ\(τ\) = 45° cos τ/);
  assert.match(study, /θ<sub>δ<\/sub>\(τ\) = 45° cos\(τ \+ 12°\)/);
  assert.match(study, /display repeats, time does not reverse/);
  assert.match(study, /K · SUN–MOON KISS/);
  assert.match(study, /4 QUARTERS · 12 STATIONS · 60 SUBDIVISIONS/);
  assert.match(study, /Calendar quarters, seasons and civil-time changes remain separate mappings/);
  assert.match(study, /No Earth–Moon rate, calendar reform, leap-day rule or physical release law is inferred/);
  assert.match(study, /updateSwing/);
  assert.match(study, /The shoulders\.<br \/>The hips\.<br \/>The return\./);
  assert.match(study, /12↔6 · fixed display diameter/);
  assert.match(study, /13↔7 · right scapula to left hip/);
  assert.match(study, /11↔5 · left scapula to right hip/);
  assert.match(study, /7 · Phantom Tine · local view role/);
  assert.match(study, /ψ\(θ\) = \(cos θ\/2, sin θ\/2\) · 720° Return/);
  assert.match(study, /−720° → −270° · declared view corridor/);
  assert.match(study, /4:3:2 · choreography cue, not derived ratio/);
  assert.match(study, /IOTA · fixed event · not rotated/);
  assert.match(study, /YUGO · normalized display vector/);
  assert.match(study, /G<sub>B<\/sub>\(p\) · bounded barycenter witness/);
  assert.match(study, /ROUTE MEMORY · NOT A TOPOLOGICAL KNOT/);
  assert.match(study, /WHITE PEARL · G_B/);
  assert.match(study, /data-body-pearl/);
  assert.match(study, /data-body-yugo-vector/);
  assert.match(study, /data-body-return-route/);
  assert.match(study, /Three brows\. One octave closure\./);
  assert.match(study, /DO→RE · FA→SOL · LA→SI/);
  assert.match(study, /RE→MI · SOL→LA/);
  assert.match(study, /MI→FA · SI→DO′/);
  assert.match(study, /180° \+ 105° \+ 75° = 360°/);
  assert.match(study, /\(9\/8\)³ · \(10\/9\)² · \(16\/15\)² = 2/);
  assert.match(study, /A0_SPIN_TO_BLOOM_MEASUREMENT\.html#v12XyGraphTranslator/);
  assert.match(study, /view translator · no engine claim/);
  assert.match(study, /This was a round trip\./);
  assert.match(study, /Dürer plate/);
  assert.match(study, /Khajuraho plate/);
  assert.match(study, /p₆ = 13/);
  assert.match(study, /P2\/P3 \+ H7/);
  assert.match(study, /P \/ BALLOON \+X → C’YA/);
  assert.match(study, /plate position.*choreography step.*prime index.*distinct labels/s);
  assert.match(study, /Red ears\. One held record\./);
  assert.match(study, /FESN:4774/);
  assert.match(study, /47\|74 → 74\|47/);
  assert.match(study, /7447 <em>VIEW<\/em>/);
  assert.match(study, /four 90° view turns restore/);
  assert.match(study, /one seam record, two display handles/);
  assert.match(study, /no second identity, number relation, product, TESA source or body is asserted/);
  assert.match(study, /Five frames\. Two hex faces\. One shutter\./);
  assert.match(study, /data-record-frame="t1"/);
  assert.match(study, /data-record-frame="t5"/);
  assert.match(study, /XiX \/ 55/);
  assert.match(study, /τ = 0\.5 · held seam/);
  assert.match(study, /55 \/ 110 = 0\.5/);
  assert.match(study, /55 × 11 = 605/);
  assert.match(study, /605.*passes the 11-gate but is not a palindrome/s);
  assert.match(study, /6 × 2 = 12.*surface states/s);
  assert.match(study, /XiX, BigTube, BOOM and OP–TIK remain local Owner score labels/);
  assert.match(study, /Three routes carry the lamella shutter\./);
  assert.match(study, /3 ROUTES · 6 TRIANGLES · 3×7 LAMELLAE · 8 INTERVALS/);
  assert.match(study, /120° · BÜGEL/);
  assert.match(study, /L · 16–17–19/);
  assert.match(study, /clean reconstruction of the counts and labels visible in the Owner-supplied reference image/);
  assert.match(study, /The axis holds\. The crystal turns\. The tine releases\./);
  assert.match(study, /7 · PHANTOM TINE/);
  assert.match(study, /t3→t4 local opening toward Return/);
  assert.match(study, /visible route clearance; no energy quantity/);
  assert.match(study, /Phantom Tine, Free Flow and Entladung describe the opening of a display route/);
  assert.match(study, /Wandering C/);
  assert.match(study, /C\(t1\)…C\(t5\) · one moving view marker/);
  assert.match(study, /PctN · 50%/);
  assert.match(study, /0 · 25 · 50 · 75 · 100% normalized frame position/);
  assert.match(study, /HE \/ LE.*local Owner station labels · semantics held/s);
  assert.match(study, /does not identify C with carbon, define a periodic-table carrier or import the historical/);
  assert.match(study, /HELE\.<br \/>A light balloon returns\./);
  assert.match(study, /He<\/span><strong>2<\/strong><small>HELIUM · NOBLE GAS/);
  assert.match(study, /Ne<\/span><strong>10<\/strong><small>NEON · NOBLE GAS/);
  assert.match(study, /AEON → NEON/);
  assert.match(study, /Alpha opens the reading; Omega closes this local chamber—not the story/);
  assert.match(study, /RED<\/b><small>FRONT · HELD/);
  assert.match(study, /PINK<\/b><small>HINGE · OPENING/);
  assert.match(study, /GREEN<\/b><small>RETURN · CLEAR/);
  assert.match(study, /Pink is a transition state—not a mixture of red and green/);
  assert.match(study, /VALVE CLOSED · ONE LOCAL RETURN · STORY CONTINUES/);
  assert.match(study, /OWNER VIEW FROZEN · LOCAL STAGING · DOCUMENTARY PROJECTION ONLY/);
  assert.match(study, /sequential display grammar, not additive or subtractive colour mixing/);
  assert.match(study, /chapter transition, not a physical mechanism or the end of the story/);
  assert.match(study, /no chemical transformation, element genealogy, periodic-table operator or cosmology/);
  assert.match(study, /A0_NEON_TRAP_DOOR.*NBV_NEON.*no evidence or authority transfers/s);
  assert.match(study, /29 R\|BBS · Brustbein \/ Kinn owner gloss · provisional/);
  assert.match(study, /P1…P10/);
  assert.match(study, /DIRAC BELT = DOUBLE-COVER CUE ONLY/);
  assert.match(study, /13→7 ≠ 13\.7/);
  assert.match(study, /data-body-route="LR"/);
  assert.match(study, /data-body-route="RL"/);
  assert.match(study, /updateBodyKinematics/);
  assert.match(study, /The beat\.<br \/>The split\.<br \/>The planes\./);
  assert.match(study, /2,500 min × 2 bpm = 5,000 beats/);
  assert.match(study, /Those exact totals encode only 2–4 beats per minute/);
  assert.match(study, /N<\/i><sub>n<\/sub> = 2<sup>n<\/sup> only under synchronous, loss-free division/);
  assert.match(study, /C-PLANE · PARAMETER c/);
  assert.match(study, /Z-PLANE · ORBIT zₙ/);
  assert.match(study, /N-PLANE · INDEX \/ EVENT LEDGER/);
  assert.match(study, /NO BIOLOGY–FRACTAL IDENTITY/);
  assert.match(study, /updateRhythmPlanes/);
  assert.match(study, /The doubling\.<br \/>The stamp\.<br \/>The pyramid\./);
  assert.match(study, /B<\/i><sub>n<\/sub> = 2501·2<sup>n<\/sup>/);
  assert.match(study, /2501 → 5002 → 10004 → 20008/);
  assert.match(study, /25 × 1001 = 25025/);
  assert.match(study, /1234 × 10001 = 12341234/);
  assert.match(study, /11111² = 123454321/);
  assert.match(study, /BIOLOGICAL COPY IS METAPHOR ONLY/);
  assert.match(study, /The mirror step\.<br \/>C held\./);
  assert.match(study, /a<sub>0<\/sub> = 202 · a<sub>k\+1<\/sub> = 2a<sub>k<\/sub>/);
  assert.match(study, /202 to 404, 808, 1616, 3232, 6464 and 12928/);
  assert.match(study, /404<\/b> selected gate\/address · not a mathematical gap/);
  assert.match(study, /18 ↔ 81<\/b> digit reversal only · no two-year law/);
  assert.match(study, /ONE RECURRENCE · THREE REFUSED IDENTITIES · NO NEW NCS MECHANISM/);
  assert.match(study, /reuses the A0 Grid Atlas <code>dyadicGhost<\/code> carrier/);
  assert.match(study, /Seven Pascal rows\.<br \/>The folded Pentagon tile\./);
  assert.match(study, /4×7 · 28 addresses/);
  assert.match(study, /29<\/b> external marker → folded view controller/);
  assert.match(study, /count correspondence ≠ carrier identity/);
  assert.match(study, /EXTERNAL MARKER · NOT Q106 NODE · NO NEW SEAM/);
  assert.match(study, /transport rectangular TESA adjacency into SCC‑003/);
  assert.match(study, /The sun\.<br \/>The star\.<br \/>The horizon\./);
  assert.match(study, /6 × 2 = 12 surface states/);
  assert.match(study, /12 × 2 = 24 display states/);
  assert.match(study, /11h ↔ 12h ↔ 13h ≡ 1h/);
  assert.match(study, /C—G—D IS A DISPLAY CLOSURE/);
  assert.match(study, /updateShutter/);
  assert.match(study, /updateHorizon/);
  assert.match(study, /Source\.<br \/>Quotient\.<br \/>Residual\.<br \/>Return\./);
  assert.match(study, /<i>X<\/i> = &#123;\(f,n,k\) : f∈ℤ₅, 0≤k≤n≤6&#125;/);
  assert.match(study, /<i>T<sub>f<\/sub>\(n,k\)<\/i> = \(f,n,k\), f=0,…,4/);
  assert.match(study, /\(f,n,n\) ∼ \(f\+1,n,0\), indices mod 5/);
  assert.match(study, /5 × 28 = 140 LABELLED SOURCE INCIDENCES/);
  assert.match(study, /28→49→70→91→112/);
  assert.match(study, /Quotient alone loses source incidence/);
  assert.match(study, /106 \/ 140/);
  assert.match(study, /140 \/ 140/);
  assert.match(study, /8 → 7\.535714 mean bits/);
  assert.match(study, /SOURCE → BENCH → DEMONSTRATOR → RETURN/);
  assert.match(study, /A0_BL_025_TYPED_SEAM_CHANNEL_UTILITY/);
  assert.match(study, /data-joint-tick/);
  assert.match(study, /for \(let carrier = 0; carrier < 5; carrier \+= 1\)/);
  assert.match(study, /Eight-position navigation · finite view contract/);
  assert.match(study, /<i>O<\/i><sub>8<\/sub> = ℤ\/8ℤ/);
  assert.match(study, /\|<i>A<\/i>\| = 7/);
  assert.match(study, /8 PLACES · 7 ACTIVE · 1 HELD/);
  assert.match(study, /P ↔ T · TWO DIRECTIONS/);
  assert.match(study, /F\?/);
  assert.match(study, /red-balloon-science-flagship\.json/);
  assert.match(study, /updateJointTicker/);
  assert.match(study, /updateJointStage/);
  assert.match(study, /verifyJointScience/);
  assert.match(study, /scc003-proof-verifier\.mjs/);
  assert.doesNotMatch(study, /wobbl/i);
  assert.match(study, /data-joint-stage-button="source"[^>]+aria-pressed="true"/);
  assert.match(study, /The balloon\.<br \/>The fan\.<br \/>The shadow\./);
  assert.match(study, /11 × \(8 \+ 1\) = 88 \+ 11 = 99 RIVETS/);
  assert.match(study, /7 × 6 = 42 · F-GROUPS RETURN LENS OVER PENTAGON/);
  assert.match(study, /D\/E\/F/);
  assert.match(study, /for \(let strand = 0; strand < 11; strand \+= 1\)/);
  assert.match(study, /address <= 8/);
  assert.match(study, /Move <i>P<\/i> across the shell/);
  assert.match(study, /not the ORION LYRA translator/);
  assert.match(study, /updateShadowFrame/);
  assert.match(study, /data-shadow-inner-arc/);
  assert.match(study, /small inner arc <i>I\(R\)<\/i>/);
  assert.match(study, /not a derived inverse or SCC operator/);
  assert.match(study, /P · four orientations/);
  assert.match(study, /D <i>→<\/i> I<span>\\<\/span>R/);
  assert.match(study, /A split glyph and fan reading only · not the ORION LYRA translator/);
  assert.match(study, /P₁₀ = 29/);
  assert.match(study, /10\^PENTA = 10⁵ = 100000/);
  assert.match(study, /OPEN MASK FIELD · OWNER MNEMONIC/);
  assert.match(study, /BEA · TRIX/);
  assert.match(study, /ANA · AnnA · æ/);
  assert.match(study, /AM · I · PM · VM/);
  assert.match(study, /p · d · q · b/);
  assert.match(study, /<b>T<\/b> marks the return cue/);
  assert.match(study, /BE · RT<\/b> · <b>BE · RND/);
  assert.match(study, /RDMH · TRIX/);
  assert.match(study, /Return coda · visual research freeze/);
  assert.match(study, /The balloon returns\./);
  assert.match(study, /The place is the same\. The state is not\. Memory carries the return\./);
  assert.match(study, /an image that remembers its passage/);
  assert.match(study, /Scarabaeus central · orthogonal address lens/);
  assert.match(study, /1029 \+ 4 = 1033/);
  assert.match(study, /1033 ↔ 3301/);
  assert.match(study, /r₃ 0 · r₅ 0/);
  assert.match(study, /does not derive the primes, identify Q° with a number, or extend the SCC-003 claim set/);
  assert.match(study, /does not identify <i>G<\/i> with 1032/);
});

test("the Laboratory resolves its featured reading through the existing Catalog identity", async () => {
  const catalog = JSON.parse(await read("src/data/generated/publication-catalog.json"));
  const library = await read("src/data/library/books.ts");
  const reader = JSON.parse(await read("src/data/reader-sources.json"));
  const laboratoryData = await read("src/data/laboratory/index.ts");
  const landing = await read("src/pages/laboratory/index.astro");
  const record = catalog.records.find((item) => item.catalogKey === "arena:5386766");

  assert.equal(record.title, "THE CARTOGRAPHY LABORATORY");
  assert.equal(record.sourceUrl, "https://www.are.na/nexah-scarabaeus1031/the-cartography-laboratory");
  assert.match(library, /catalogKey: "arena:5386766"[\s\S]*slug: "cartography-laboratory"/);
  assert.ok(reader["cartography-laboratory"]);
  assert.match(laboratoryData, /"arena:5386766"/);
  assert.match(landing, /featuredLaboratoryPublication/);
  assert.match(landing, /Reading Selection available/);
  assert.match(landing, /Original Publication remains authoritative on Are\.na/);
  assert.doesNotMatch(landing, /https:\/\/www\.are\.na/);
});

test("the Repository Map is a small safe projection of public territories", async () => {
  const source = await read("src/data/laboratory/repository-map.ts");
  const page = await read("src/pages/laboratory/repository.astro");
  const ids = [...source.matchAll(/\n\s+id: "([^"]+)"/g)].map((match) => match[1]);
  const paths = [...source.matchAll(/\n\s+path: "([^"]+)"/g)].map((match) => match[1]);

  assert.equal(ids.length, 8);
  assert.equal(new Set(ids).size, ids.length);
  assert.equal(new Set(paths).size, paths.length);
  assert.match(source, /https:\/\/github\.com\/Scarabaeus1031\/NEXAH/);
  assert.match(source, /README\.md/);
  assert.match(source, /REPOSITORY_MAP\.md/);
  assert.doesNotMatch(paths.join("\n"), /(^|\/)(\.git|\.workspace|node_modules|vendor|outputs|archive|__pycache__)(\/|$)/i);
  assert.match(page, /Browse the Repository/);
  assert.match(page, /Read the Project README/);
  assert.match(page, /RepositoryMap/);

  if (process.env.NEXAH_REPOSITORY_PATH) {
    for (const path of paths) await access(join(process.env.NEXAH_REPOSITORY_PATH, path));
  }
});

test("the orientation journey renders the generated adapter without runtime transport", async () => {
  const page = await read("src/pages/orientation.astro");
  assert.match(page, /orientationAdapter/);
  assert.match(page, /This reflection is yours/);
  assert.match(page, /Continue into the field/);
  assert.match(page, /cartography-laboratory/);
  assert.doesNotMatch(page, /fetch\s*\(/);
  assert.match(page, /textarea/);
  assert.match(page, /data-question-form/);
  assert.match(page, /translation-boundary/);
  await assert.rejects(read("src/data/orientation.ts"));
});

test("the Home page is a calm public foyer for the NEXAH houses and routes", async () => {
  const page = await read("src/pages/index.astro");
  assert.match(page, /A view into the NEXAH Cosmos/);
  assert.match(page, /eine überzeugende Darstellung nicht mit der ganzen Situation zu verwechseln/);
  assert.match(page, /Human-governed Orientierungssystem/);
  assert.match(page, /Bedeutung, Urteil und Verantwortung bleiben beim Menschen/);
  for (const route of ["Orientieren", "Forschen", "Lesen & erkunden", "Anwenden & erleben"]) {
    assert.ok(page.includes(`de: "${route}"`), `${route} must remain a public route`);
  }
  for (const movement of ["Beobachten", "Auswählen", "Schnitt zeigen", "Quelle halten", "Vergleichen", "Residuum bewahren", "Zurückkehren"]) {
    assert.ok(page.includes(`"${movement}"`), `${movement} must remain in the compact public practice`);
  }
  assert.match(page, /<strong>Navigation \+<\/strong>/);
  assert.match(page, /Interne Desks, Mission Control/);
  assert.match(page, /Science-Inhalte werden source-bound/);
  assert.doesNotMatch(page, /Ein Werk · klare Häuser|Bestehende Räume|Was bereits trägt/);
  assert.doesNotMatch(page, /A0 Desk|Builder Desk|Science Desk öffnen/);
  assert.doesNotMatch(page, /<form|<input|<textarea|threshold-examples|LYRA|QuestionCard|message history|chat-message|chat-thread/i);
});

test("The Atlas of Atlases is a first-class static website route", async () => {
  const data = await read("src/data/atlas-of-atlases.ts");
  const landing = await read("src/pages/atlas-of-atlases/index.astro");
  const section = await read("src/pages/atlas-of-atlases/[section].astro");

  assert.match(landing, /THE ATLAS OF ATLASES/);
  assert.match(landing, /Six Atlas Volumes/);
  assert.match(landing, /Canonical Reading Route/);
  assert.match(section, /getStaticPaths/);
  assert.match(section, /atlasSections\.map/);
  assert.match(section, /width="800"/);
  assert.match(section, /height="1200"/);
  assert.match(section, /publicationByRouteSlug\.get\("the-atlas-of-atlases"\)/);
  assert.match(section, /Open Original Publication/);
  assert.match(section, /target="_blank"/);
  assert.match(section, /Previous/);
  assert.match(section, /Next/);
  assert.equal((data.match(/volume: true/g) ?? []).length, 6);
  assert.equal((data.match(/plate\("/g) ?? []).length, 59);
});

test("the Atlases remain available through the restored public navigation", async () => {
  const home = await read("src/pages/index.astro");
  const library = await read("src/pages/library.astro");
  const header = await read("src/components/SiteHeader.astro");
  const footer = await read("src/components/SiteFooter.astro");
  const atlas = await read("src/pages/atlas.astro");

  assert.doesNotMatch(home, /atlasCover|home-atlas-depth|Explore the Atlas of Atlases/);
  assert.doesNotMatch(home, /OrientationScienceEntry context="home"|home-atlas-feature/);
  assert.doesNotMatch(library, /library-atlas-feature|library-atlas-volumes/);
  assert.match(library, /library-human-feature/);
  assert.match(library, /Five Books · One Human Journey/);
  assert.match(header, /label: "Start Here", href: "\/atlas\/"/);
  assert.match(header, /label: "Atlas of Atlases", href: "\/atlas-of-atlases\/"/);
  assert.doesNotMatch(footer, /href="\/atlas-of-atlases\/"|Ecosystem Map/);
  assert.match(footer, /href="\/library\/visitors-guide\/">Visitor's Guide/);
  assert.match(atlas, /Start Here · The Living Labyrinth/);
  assert.match(atlas, /Three A0 elevators/);
  assert.match(atlas, /Understand the method/);
  assert.match(atlas, /Enter one case/);
  assert.match(atlas, /Follow the evidence/);
  assert.match(atlas, /class="atlas-depth"/);
  assert.doesNotMatch(atlas, /Film · 2:48|readerByBookSlug/);
  assert.match(atlas, /href: "\/atlas-of-atlases\/"/);
});

test("the permanent navigation preserves the current nexah.de routes inside the A0 public projection", async () => {
  const header = await read("src/components/SiteHeader.astro");
  const brand = await read("src/components/Brand.astro");
  assert.match(brand, /href="\/"/);
  assert.match(brand, /aria-current=\{isHome \? "page"/);
  assert.match(brand, /Public orientation field/);
  assert.doesNotMatch(header, /label: "Home"|label: "Visitor Guide"/);
  const labels = ["Start Here", "Library", "Laboratory", "Atlas of Atlases", "About"];
  for (const label of labels) assert.match(header, new RegExp(`label: "${label}"`));
  for (let index = 1; index < labels.length; index += 1) {
    assert.ok(header.indexOf(`label: "${labels[index - 1]}"`) < header.indexOf(`label: "${labels[index]}"`));
  }
  assert.doesNotMatch(header, /label: "A0"/);
  assert.match(header, /target=\{external \? "_blank"/);
});

test("local NEXAH routes always return to the persistent A0 Owner frame", async () => {
  const layout = await read("src/layouts/BaseLayout.astro");
  assert.match(layout, /window\.self !== window\.top/);
  assert.match(layout, /\["4321", "4322", "4325", "4326"\]\.includes\(location\.port\)/);
  assert.match(layout, /searchParams\.set\("projection", "nexah-science"\)/);
  assert.match(layout, /searchParams\.set\("nexah-origin", location\.origin\)/);
  assert.match(layout, /searchParams\.set\("nexah-path", `\$\{location\.pathname\}\$\{location\.search\}\$\{location\.hash\}`\)/);
  assert.match(layout, /location\.replace\(ownerFrame\.href\)/);
});

test("A0 is presented as a source-bound NEXAH page without duplicating its source", async () => {
  const page = await read("src/pages/a0.astro");
  const layout = await read("src/layouts/BaseLayout.astro");
  const composer = await read("scripts/compose-a0-public");
  const bridgeScript = await read("public/a0-public-bridge.js");
  const bridgeStyles = await read("public/a0-public-bridge.css");

  assert.match(page, /title="A0 — The NEXAH Reference Object"/);
  assert.match(page, /http:\/\/127\.0\.0\.1:3001\/a0-human\/start\/index\.html\?projection=nexah-a0#a0-home/);
  assert.match(page, /https:\/\/nexahedron\.com\/a0-human\/start\/index\.html\?projection=nexah-a0#a0-home/);
  assert.match(page, /hideSessionQuestion=\{true\}/);
  assert.match(page, /<iframe/);
  assert.doesNotMatch(page, /Ein Foto zeigt nicht den ganzen Raum/);
  assert.match(layout, /!hideSessionQuestion && <SessionQuestion \/>/);
  assert.match(composer, /\.a0-public-export\.json/);
  assert.match(composer, /A0_SCIENCE\.html/);
  assert.doesNotMatch(composer, /cp .*A0_SCIENCE\.html.*forschen\/index\.html/);
  assert.match(composer, /bilingual \/forschen\/ entrance/);
  assert.match(composer, /01_FROM_LINE_TO_READOUT/);
  assert.match(composer, /a0-public-bridge\.css/);
  assert.match(composer, /a0-public-bridge\.js/);
  assert.match(composer, /\[\[ "\$\{name\}" == "index\.html" \]\] && continue/);
  for (const label of ["Orientieren", "Forschen", "Lesen & erkunden", "Anwenden & erleben"]) {
    assert.match(bridgeScript, new RegExp(label.replace("&", "&")));
  }
  assert.match(bridgeStyles, /> \.top,\s*\.a0-public-composed > \.a0-public-top \{ display: none !important; \}/);
  assert.match(bridgeStyles, /\.a0-public-bridge-skip/);
  assert.match(bridgeStyles, /\.a0-public-bridge__primary \{ display: none; \}/);
  assert.match(bridgeScript, /skip\.textContent = "Zum Inhalt"/);
  assert.match(bridgeStyles, /\.hero h1/);
});

test("the Observer Lens is a source-bound instrument with three public entrances", async () => {
  const home = await read("src/pages/index.astro");
  const observatory = await read("src/pages/laboratory/roedelheim-observatory.astro");
  const journeys = await read("src/pages/explore/[door].astro");
  const lens = await read("src/pages/laboratory/roedelheim-observatory/observer-lens/index.astro");
  const bridgeScript = await read("public/a0-public-bridge.js");
  const bridgeStyles = await read("public/a0-public-bridge.css");
  const route = "/laboratory/roedelheim-observatory/observer-lens/";

  assert.match(home, /Eine Praxis, die man betreten kann/);
  assert.match(home, /A practice you can enter/);
  assert.match(home, new RegExp(route));
  assert.match(observatory, new RegExp(route));
  assert.match(observatory, /not a calibrated optics experiment or a new theory of light/);
  assert.match(journeys, /door\.id === "journeys"/);
  assert.match(journeys, new RegExp(route));
  assert.match(lens, /A0_NEWTON_GOETHE_OBSERVER_LENS\.html/);
  assert.match(lens, /source\.searchParams\.set\("projection", "nexah-observer-lens"\)/);
  assert.match(lens, /source\.searchParams\.set\("lang", language === "en" \? "en" : "de"\)/);
  assert.match(lens, /allow="autoplay"/);
  assert.match(bridgeScript, /window\.parent !== window/);
  assert.match(bridgeStyles, /\.a0-public-embedded > \.a0-public-bridge/);
});

test("the bilingual research entrance leads from the visual example to calculation and review", async () => {
  const page = await read("src/pages/forschen/index.astro");
  const header = await read("src/components/SciencePublicHeader.astro");
  const composer = await read("scripts/compose-a0-public");
  const reachability = await read("scripts/check-a0-public-reachability.mjs");

  for (const destination of [
    "/A0_SCIENTIFIC_POSITION_REPORT.html#currentness-20261019",
    "/A0_MATHEMATICAL_JOINTS.html#register-cut-aperture",
    "/NEXAH_C_CONNECT.html#scientific-review",
  ]) {
    const escaped = destination.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    assert.match(page, new RegExp(escaped));
    assert.match(header, new RegExp(escaped));
  }

  const highlights = await read("src/components/ResearchHighlights.astro");
  assert.match(page, /href: "#forschungsbeitraege"/);
  assert.match(highlights, /id="forschungsbeitraege"/);
  assert.match(page, /href="\/papers\/\?lang=de"/);
  assert.match(page, /href="\/papers\/\?lang=en"/);
  assert.match(page, /<PrimebeneDepthCard \/>[\s\S]*<ResearchHighlights>[\s\S]*id="papers"[\s\S]*id="review"/);
  assert.match(highlights, /id="sehen"[\s\S]*id="forschungsbeitraege"[\s\S]*<CosineFoldContribution \/>[\s\S]*<C4ResearchContribution \/>[\s\S]*<PrimePrefixWager \/>/);
  assert.match(header, /\/A0_SCIENCE\.html#contributions/);

  assert.doesNotMatch(composer, /cp .*A0_SCIENCE\.html.*forschen\/index\.html/);
  assert.doesNotMatch(reachability, /path === "A0_SCIENCE\.html"/);
  assert.match(page, /Was die Forschung trägt/);
  assert.match(page, /Family Method/);
  assert.match(page, /R2–R3 · internal/);
});

test("the existing orientation remains discoverable without internal Home language", async () => {
  const navigation = await read("src/data/navigation/doors.ts");
  const explore = await read("src/pages/explore/index.astro");
  assert.match(navigation, /title: "See one orientation"/);
  assert.match(navigation, /href: "\/threshold\/\?question=I%20want%20to%20understand/);
  assert.match(explore, /beginning\.id === "study-the-system" \? undefined : true/);
});

test("the orientation pause is transparent and does not simulate processing", async () => {
  const page = await read("src/pages/orientation.astro");
  assert.match(page, /Your question has reached the boundary\./);
  assert.match(page, /See what is available/);
  assert.doesNotMatch(page, /window\.setTimeout|processing-list|data-processing-continue disabled/);
});

test("the generated interaction is a complete frozen ORION report", async () => {
  const generated = JSON.parse(await read("src/data/generated/orion-interaction.json"));
  assert.equal(
    generated.request.utterance,
    "I want to understand how this observation reaches the calendar.",
  );
  assert.deepEqual(generated.translation.intents, ["Navigate", "Explain"]);
  assert.equal(generated.translation.source_representation, "Observation");
  assert.equal(generated.translation.target.representation_type, "Calendar Projection");
  assert.equal(generated.report.status, "blocked");
  assert.equal(generated.report.produced_representation, null);
  assert.ok(generated.report.plan.path.length > 0);
  assert.equal(generated.explanation.status, generated.report.status);
  assert.equal(generated.orion_source_sha256.length, 64);
});

test("ORION generation is deterministic", async () => {
  const before = await read("src/data/generated/orion-interaction.json");
  await execute("./scripts/generate-orion-interaction", [], {
    cwd: new URL("..", import.meta.url),
  });
  const after = await read("src/data/generated/orion-interaction.json");
  assert.equal(after, before);
});

test("the design system supports reduced motion", async () => {
  const motion = await read("src/styles/motion.css");
  assert.match(motion, /prefers-reduced-motion:\s*reduce/);
});

test("the design documents preserve human authority", async () => {
  const language = await read("docs/DESIGN_LANGUAGE.md");
  const principles = await read("docs/DESIGN_PRINCIPLES.md");
  assert.match(language, /The Human always decides/);
  assert.match(principles, /Reflection belongs to the Human/);
});

test("the editorial Library contains only the recorded Sprint 03 publications", async () => {
  const source = await read("src/data/library/books.ts");
  const slugs = [...source.matchAll(/\n\s+slug: "([^"]+)"/g)].map((match) => match[1]);

  assert.deepEqual(slugs, [
    "visitors-guide",
    "language-book",
    "wonder-operator",
    "operators-handbook",
    "orientation-design",
    "cartography-laboratory",
    "cartography-perspectives",
  ]);
  assert.equal(new Set(slugs).size, slugs.length);
  assert.doesNotMatch(source, /Geometria Nova|The Language Atlas|demonstration fixture/i);
});

test("every Library publication has a local cover derivative", async () => {
  for (const cover of [
    "visitors-guide.jpg",
    "language-book.jpg",
    "wonder-operator.jpg",
    "operators-handbook.jpg",
    "orientation-design.jpg",
    "cartography-laboratory.jpg",
    "cartography-perspectives.jpg",
  ]) {
    await access(new URL(`../public/images/library/${cover}`, import.meta.url));
  }
});

test("Library presentation remains independent from ORION and LYRA", async () => {
  const sources = await Promise.all([
    read("src/pages/library.astro"),
    read("src/pages/library/[slug].astro"),
    read("src/layouts/BookLayout.astro"),
    read("src/components/library/BookCard.astro"),
    read("src/components/library/EditorialMetadata.astro"),
    read("src/data/library/books.ts"),
  ]);
  const combined = sources.join("\n");

  assert.doesNotMatch(combined, /orientationAdapter|LyraOrientationExecutor|from\s+["'][^"']*orion/i);
  assert.doesNotMatch(sources[0], /role="search"|library-search|demonstration fixtures/i);
  assert.match(sources[1], /getStaticPaths/);
});

test("the Library presents one primary reading path before optional journeys and the complete Catalog", async () => {
  const page = await read("src/pages/library.astro");
  assert.match(page, /What would you like to read\?/);
  assert.match(page, /Was möchten Sie lesen\?/);
  assert.match(page, /The Art of Orientation, Edition 0\.9, gibt es auf Deutsch und Englisch/);
  assert.match(page, /The Art of Orientation, Edition 0\.9, is available in German and English/);
  assert.match(page, /Start here · Primary reading/);
  assert.match(page, /primaryReading = visitorGuide/);
  assert.match(page, /Begin reading/);
  assert.match(page, /Five Books · One Human Journey/);
  assert.match(page, /publicationByRouteSlug\.get\("visitors-guide"\)/);
  assert.match(page, /Your first orientation through NEXAH\./);
  assert.match(page, /Publication Catalog/);
  assert.match(page, /Connected public fields/);
  assert.match(page, /https:\/\/www\.are\.na\/nexah-scarabaeus1031/);
  assert.match(page, /https:\/\/nexah\.substack\.com\//);
  assert.match(page, /https:\/\/www\.behance\.net\/Scarabaeus1033/);
  assert.match(page, /separate from the 61 recorded Library works/);
  assert.match(page, /library-disclosure--journey/);
  assert.match(page, /library-disclosure--catalog/);
  assert.doesNotMatch(page, /Other Ways to Enter|library-door-nav|library-alternative-entrances|library-entrance/);
  assert.ok(page.indexOf('class="container library-human-feature"') < page.indexOf('class="library-human-journey"'));
  assert.ok(page.indexOf('class="library-human-journey"') < page.indexOf('id="publication-catalog"'));
});

test("the editorial Library boundary is documented", async () => {
  const editorial = await read("docs/EDITORIAL_LIBRARY.md");
  assert.match(editorial, /The Library exists beside ORION/);
  assert.match(editorial, /Editorial proximity is not evidence/);
  assert.match(editorial, /may never be inferred/);
});

test("the Experience consumes a complete read-only Publication Catalog projection", async () => {
  const projection = JSON.parse(await read("src/data/generated/publication-catalog.json"));
  const keys = projection.records.map((record) => record.catalogKey);

  assert.equal(projection.projectionType, "read_only_publication_catalog");
  assert.equal(projection.source.status, "noncanonical_read_only_overlay");
  assert.equal(projection.source.works, 61);
  assert.equal(projection.records.length, 61);
  assert.equal(new Set(keys).size, 61);
  for (const record of projection.records) {
    assert.match(record.catalogKey, /^arena:\d+$/);
    assert.ok(record.title);
    assert.ok(record.sourceUrl);
    assert.ok(record.cover.src);
    assert.ok(record.blockCount > 0);
  }
});

test("the Navigation Catalog exposes six overlapping editorial doors", async () => {
  const source = await read("src/data/navigation/doors.ts");
  const card = await read("src/components/navigation/DoorCard.astro");
  const projection = JSON.parse(await read("src/data/generated/publication-catalog.json"));
  const placementKeys = [...source.matchAll(/^\s+"(arena:\d+)": \[/gm)].map((match) => match[1]);

  for (const id of ["foundations", "language", "laboratory", "atlas", "mathematics", "journeys"]) {
    assert.match(source, new RegExp(`id: "${id}"`));
  }
  assert.match(card, /`\/explore\/\$\{door\.id\}\//);
  assert.equal(placementKeys.length, 61);
  assert.equal(new Set(placementKeys).size, 61);
  assert.deepEqual(new Set(placementKeys), new Set(projection.records.map((record) => record.catalogKey)));
  assert.match(source, /"arena:5201307": \["atlas", "laboratory", "language"\]/);
});

test("Home, Explore and Library preserve orientation instead of creating a second catalog", async () => {
  const home = await read("src/pages/index.astro");
  const explore = await read("src/pages/explore/index.astro");
  const door = await read("src/pages/explore/[door].astro");
  const library = await read("src/pages/library.astro");
  const publication = await read("src/pages/library/[slug].astro");

  assert.match(home, /class="cosmos-route-grid"/);
  assert.match(home, /href: "\/forschen\/"/);
  const homeSequence = [
    'class="cosmos-threshold"',
    'id="what-is-nexah"',
    '<PrimecubeSignature />',
    'class="cosmos-practice section--line"',
    'class="cosmos-routes section--line"',
    'class="cosmos-boundary"',
  ];
  for (let index = 1; index < homeSequence.length; index += 1) {
    assert.ok(home.indexOf(homeSequence[index - 1]) < home.indexOf(homeSequence[index]));
  }
  assert.match(home, /Öffentliche Projektion/);
  assert.match(home, /Die Website zeigt den Weg/);
  assert.doesNotMatch(home, /<EcosystemMap|Browse everything/);
  assert.doesNotMatch(home, /Six ways to begin|home-projection|home-atlas-depth/);
  assert.match(explore, /remainingDoors\.map/);
  assert.match(explore, /OrientationScienceEntry/);
  assert.match(explore, /editorial doors, not categories/i);
  assert.match(door, /getStaticPaths/);
  assert.match(door, /Three deliberate starting points/);
  assert.match(library, /publications\.map/);
  assert.match(library, /no inferred ranking/i);
  assert.match(publication, /CatalogPublicationLayout/);
  assert.match(publication, /BookLayout/);
  assert.doesNotMatch([home, explore, door, library, publication].join("\n"), /orientationAdapter|LyraOrientationExecutor|TransformationEngine/);
});

test("the homepage presents one interactive Primecube signature before the non-interactive practice sequence", async () => {
  const home = await read("src/pages/index.astro");
  const signature = await read("src/components/PrimecubeSignature.astro");

  assert.match(home, /import PrimecubeSignature/);
  assert.equal((home.match(/<PrimecubeSignature\s*\/>/g) ?? []).length, 1);
  assert.ok(home.indexOf("<PrimecubeSignature />") < home.indexOf('class="cosmos-practice section--line"'));
  assert.match(home, /cosmos-practice__steps::before/);
  assert.match(home, /cosmos-practice__steps li::before/);
  assert.match(signature, /Standard-Adressregel · Base 11/);
  assert.match(signature, /n = 1 \+ x \+ 11y \+ 121z/);
  assert.match(signature, /is-coordinate-guide/);
  assert.match(signature, /data-primecube-view="matrix"/);
  assert.match(signature, /data-primecube-view="cube"/);
  assert.match(signature, /data-primecube-view="fold"/);
  assert.match(signature, /RECORD PC1111:N0661/);
  assert.match(signature, /No prime generator and no intrinsic cubic prime geometry/);
});

test("the homepage follows the Primecube with one claim-bounded three-view feedback story", async () => {
  const home = await read("src/pages/index.astro");
  const triptych = await read("src/components/BetaReturnTriptych.astro");

  assert.match(home, /import BetaReturnTriptych/);
  assert.equal((home.match(/<BetaReturnTriptych\s*\/>/g) ?? []).length, 1);
  assert.ok(home.indexOf("<PrimecubeSignature />") < home.indexOf("<BetaReturnTriptych />"));
  assert.ok(home.indexOf("<BetaReturnTriptych />") < home.indexOf('class="cosmos-practice section--line"'));
  for (const direction of ["BACKWARD", "REFERENCE", "FORWARD"]) assert.match(triptych, new RegExp(direction));
  assert.match(triptych, /zₙ₊₁ = zₙ² \+ c \+ β\(zₙ − zₙ₋₁\)/);
  assert.match(triptych, /keine neue Naturgleichung/);
  assert.match(triptych, /not a new Mandelbrot or Julia theory/);
  assert.match(triptych, /data-beta-mode="julia"/);
  assert.match(triptych, /data-beta-mode="mandelbrot"/);
  assert.doesNotMatch(triptych, /A0_BETA_RETURN_MANDELBROT_JULIA_DEMONSTRATOR/);
});

test("Reader availability remains explicit and cannot be fabricated", async () => {
  const catalog = await read("src/data/catalog.ts");
  const genericLayout = await read("src/layouts/CatalogPublicationLayout.astro");
  const localBooks = await read("src/data/library/books.ts");
  const localKeys = [...localBooks.matchAll(/catalogKey: "(arena:\d+)"/g)].map((match) => match[1]);

  assert.equal(localKeys.length, 7);
  assert.equal(new Set(localKeys).size, 7);
  assert.match(catalog, /localBook\?\.slug/);
  assert.match(genericLayout, /Reading Space/);
  assert.match(genericLayout, /Not available here/);
  assert.match(genericLayout, /local publication record, not a Reading Space/);
  assert.doesNotMatch(genericLayout, /\/read\//);
});

test("the Living Atlas stores relationships as explicit inspectable records", async () => {
  const relations = await read("src/data/atlas/relations.ts");
  const ids = [...relations.matchAll(/id: "(R\d{3})"/g)].map((match) => match[1]);

  assert.equal(ids.length, 138);
  assert.equal(new Set(ids).size, ids.length);
  assert.equal(ids[0], "R001");
  assert.equal(ids.at(-1), "R138");
  assert.match(relations, /kind: "book-concept"/);
  assert.match(relations, /kind: "concept-operator"/);
  assert.match(relations, /kind: "operator-theme"/);
  assert.match(relations, /kind: "related-publication"/);
});

test("Atlas registries own metadata independently from relationships", async () => {
  const books = await read("src/data/library/books.ts");
  const registries = await Promise.all([
    read("src/data/atlas/concepts.ts"),
    read("src/data/atlas/operators.ts"),
    read("src/data/atlas/themes.ts"),
    read("src/data/atlas/visuals.ts"),
  ]);

  assert.doesNotMatch(books, /\bthemes:\s*\[/);
  assert.doesNotMatch(books, /\brelated:\s*\[/);
  for (const registry of registries) assert.doesNotMatch(registry, /book-concept|concept-operator|operator-theme/);
});

test("concept, operator and theme pages are generated from their registries", async () => {
  for (const page of [
    "src/pages/atlas/concepts/[slug].astro",
    "src/pages/atlas/operators/[slug].astro",
    "src/pages/atlas/themes/[slug].astro",
  ]) {
    const source = await read(page);
    assert.match(source, /getStaticPaths/);
    assert.match(source, /AtlasEntityLayout/);
  }
});

test("the Living Atlas has no reasoning or search dependency", async () => {
  const sources = await Promise.all([
    read("src/pages/atlas.astro"),
    read("src/layouts/AtlasEntityLayout.astro"),
    read("src/data/atlas/index.ts"),
    read("src/data/atlas/relations.ts"),
  ]);
  const combined = sources.join("\n");

  assert.doesNotMatch(combined, /orientationAdapter|LyraOrientationExecutor|FakeBackend|fetch\s*\(|role="search"/);
  assert.match(sources[0], /No similarity engine constructed this route/);
  assert.match(sources[0], /What would you like to understand\?/);
  assert.match(sources[0], /No recommendation engine is involved/);
  assert.match(sources[0], /Continue into the Living Atlas/);
  assert.match(sources[0], /atlas-exploration-disclosure/);
  assert.doesNotMatch(sources[0], /Enter through a collection|Publications in the landscape/);
  assert.ok(sources[0].indexOf('id="concepts"') < sources[0].indexOf('id="operators"'));
  assert.ok(sources[0].indexOf('id="operators"') < sources[0].indexOf('id="themes"'));
});

test("the Living Atlas authority boundary is documented", async () => {
  const atlas = await read("docs/LIVING_ATLAS.md");
  assert.match(atlas, /The Atlas reveals a landscape\. It does not generate one/);
  assert.match(atlas, /They are not entries in ORION's executable Operator\s+Registry/);
  assert.match(atlas, /It may not:[\s\S]*infer a relationship/);
});

test("Sprint 05 defines one explicit uninterrupted journey", async () => {
  const source = await read("src/data/journey.ts");
  const refs = [...source.matchAll(/currentRef: "([^"]+)"/g)].map((match) => match[1]);
  const destinations = [...source.matchAll(/nextHref: "([^"]+)"/g)].map((match) => match[1]);

  assert.deepEqual(refs, [
    "book:cartography-laboratory",
    "concept:observation",
    "operator:observe",
    "theme:attention",
    "book:wonder-operator",
  ]);
  assert.deepEqual(destinations, [
    "/atlas/concepts/observation/#first-orientation",
    "/atlas/operators/observe/#first-orientation",
    "/atlas/themes/attention/#first-orientation",
    "/library/wonder-operator/#first-orientation",
    "/departure/",
  ]);
});

test("the curated journey is presentation-only and leaves ownership intact", async () => {
  const sources = await Promise.all([
    read("src/data/journey.ts"),
    read("src/components/journey/JourneyContinuation.astro"),
    read("src/pages/departure.astro"),
  ]);
  const combined = sources.join("\n");

  assert.doesNotMatch(combined, /orientationAdapter|LyraOrientationExecutor|TransformationEngine|fetch\s*\(/);
  assert.match(sources[2], /The question can remain open/);
  assert.match(sources[2], /kept only in this browser tab/);
});

test("Library and Atlas layouts expose the same restrained continuation", async () => {
  const bookLayout = await read("src/layouts/BookLayout.astro");
  const atlasLayout = await read("src/layouts/AtlasEntityLayout.astro");
  for (const source of [bookLayout, atlasLayout]) {
    assert.match(source, /JourneyContinuation/);
    assert.match(source, /getFirstOrientationContinuation/);
  }
});

test("the first journey philosophy and exit are documented", async () => {
  const journey = await read("docs/FIRST_ORIENTATION_JOURNEY.md");
  assert.match(journey, /Leaving is a valid final interaction/);
  assert.match(journey, /The Experience owns sequence, pacing and presentation/);
  assert.match(journey, /No runtime, AI, search, account, personalization/);
});

test("Sprint 06 preserves one real question as transparent tab-local session state", async () => {
  const session = await read("src/components/journey/SessionQuestion.astro");
  const layout = await read("src/layouts/BaseLayout.astro");

  assert.match(session, /sessionStorage/);
  assert.match(session, /nexah\.orientation\.question/);
  assert.match(session, /data-session-question-text/);
  assert.match(session, /data-carry-question/);
  assert.match(session, /data-end-session/);
  assert.match(layout, /SessionQuestion/);
  assert.doesNotMatch(session, /localStorage|fetch\s*\(/);
});

test("unsupported wording stops before ORION without editorial recommendation", async () => {
  const page = await read("src/pages/orientation.astro");

  assert.match(page, /Did not plan a route/);
  assert.match(page, /No TransformationReport exists for this wording/);
  assert.match(page, /No publication is being recommended/);
  assert.match(page, /No relationship was inferred from your question/);
  assert.match(page, /isCanonicalQuestion/);
  assert.match(page, /return question === canonicalQuestion/);
  assert.doesNotMatch(page, /includes\(|similarity|embedding/i);
});

test("the Orientation Interface documents lifecycle, clarification and authority", async () => {
  const document = await read("docs/ORIENTATION_INTERFACE.md");

  assert.match(document, /The visitor owns the wording/);
  assert.match(document, /sessionStorage/);
  assert.match(document, /Clarification is not a conversation/);
  assert.match(document, /ORION[^\n]*either produced the existing deterministic report or was\s+not invoked/);
  assert.match(document, /no LLM, provider, runtime service, API, embeddings/);
});

test("every enhanced Library publication has a complete deterministic local Reading Space selection", async () => {
  const manifest = JSON.parse(await read("src/data/reader-sources.json"));
  const dimensions = JSON.parse(await read("src/data/reader-dimensions.json"));
  const bookSource = await read("src/data/library/books.ts");
  const bookSlugs = [...bookSource.matchAll(/\n\s+slug: "([^"]+)"/g)].map((match) => match[1]);

  assert.deepEqual(Object.keys(manifest), bookSlugs);
  assert.deepEqual(Object.keys(dimensions), bookSlugs);
  assert.equal(Object.values(manifest).reduce((count, publication) => count + publication.pages.length, 0), 79);

  for (const [slug, publication] of Object.entries(manifest)) {
    assert.ok(publication.sourceFolder);
    assert.equal(new Set(publication.pages.map((page) => page.sourceFile)).size, publication.pages.length);
    assert.equal(dimensions[slug].length, publication.pages.length);
    for (const [index, page] of publication.pages.entries()) {
      assert.ok(page.chapter);
      assert.ok(page.title);
      assert.ok(page.sourceFile);
      const id = String(index + 1).padStart(2, "0");
      await access(new URL(`../public/images/reader/${slug}/${id}.webp`, import.meta.url));
      assert.ok(dimensions[slug][index][0] > 0);
      assert.ok(dimensions[slug][index][1] > 0);
    }
  }
});

test("the Library exposes all seven existing Readers without creating duplicate publication identities", async () => {
  const library = await read("src/pages/library.astro");
  const books = await read("src/data/library/books.ts");
  const readerSlugs = [...books.matchAll(/\n\s+slug: "([^"]+)"/g)].map((match) => match[1]);

  assert.equal(readerSlugs.length, 7);
  assert.match(library, /import \{ books as readerBooks \}/);
  assert.match(library, /id="reader-rooms"/);
  assert.match(library, /Seven Reader Rooms · 79 selected pages/);
  assert.match(library, /not additional publications/);
  assert.match(library, /`\/library\/\$\{book\.slug\}\/read\/`/);
  assert.match(library, /`\/library\/\$\{book\.slug\}\/`/);
});

test("the Library foregrounds Orientation books through existing series and explicit reading perspectives", async () => {
  const library = await read("src/pages/library.astro");

  assert.match(library, /id="orientation-books"/);
  assert.match(library, /publication\.series === "Orientation Architecture"/);
  assert.match(library, /publication\.series === "Field Atlas Series"/);
  assert.match(library, /requirePublication\("orientation-science"\)/);
  assert.match(library, /Foundation · Recorded series/);
  assert.match(library, /Science View · Research paths/);
  assert.match(library, /Human View · Curated journey/);
  assert.match(library, /creates no new category or publication identity/);
  assert.match(library, /id="human-journey"/);
});

test("the Reader exposes page flow, chapters, image viewing and a calm return", async () => {
  const entrance = await read("src/pages/library/[slug]/read/index.astro");
  const page = await read("src/pages/library/[slug]/read/[page].astro");
  const layout = await read("src/layouts/ReaderLayout.astro");

  assert.match(entrance, /getStaticPaths/);
  assert.match(entrance, /Begin reading/);
  assert.match(entrance, /table of contents/);
  assert.match(page, /getStaticPaths/);
  assert.match(page, /ReaderLayout/);
  assert.match(layout, /reader-progress/);
  assert.match(layout, /Previous/);
  assert.match(layout, /Next/);
  assert.match(layout, /<dialog/);
  assert.match(layout, /ArrowLeft/);
  assert.match(layout, /ArrowRight/);
  assert.match(layout, /reader-spread-control--previous/);
  assert.match(layout, /reader-spread-control--next/);
  assert.match(layout, /reader-zoom/);
  assert.match(layout, /reader-dialog__page--previous/);
  assert.match(layout, /reader-dialog__page--next/);
  assert.match(layout, /width=\{page\.width\}/);
  assert.match(layout, /height=\{page\.height\}/);
  assert.match(layout, /Return to the Library/);
  assert.match(layout, /Selected page/);
  assert.match(layout, /Open original publication/);
});

test("publication availability and source terminology remain explicit", async () => {
  const enhanced = await read("src/layouts/BookLayout.astro");
  const catalog = await read("src/layouts/CatalogPublicationLayout.astro");
  const entrance = await read("src/pages/library/[slug]/read/index.astro");
  const metadata = await read("src/components/library/EditorialMetadata.astro");

  assert.match(enhanced, /Enter Reading Space/);
  assert.match(enhanced, /curated selection/);
  assert.match(catalog, /Publication record/);
  assert.match(catalog, /Open original publication/);
  assert.match(entrance, /selected pages from/);
  assert.match(metadata, /Reading selection/);
  assert.match(metadata, /Available on Are\.na/);
});

test("the Reader displays existing ownership records without acquiring their authority", async () => {
  const sources = await Promise.all([
    read("src/data/reader.ts"),
    read("src/layouts/ReaderLayout.astro"),
    read("src/pages/library/[slug]/read/index.astro"),
    read("src/pages/library/[slug]/read/[page].astro"),
  ]);
  const combined = sources.join("\n");

  assert.doesNotMatch(combined, /orientationAdapter|LyraOrientationExecutor|TransformationEngine|fetch\s*\(/);
  assert.match(sources[1], /getConnectedEntities/);
  assert.match(sources[1], /The Reader displays them but does not create them/);
  assert.doesNotMatch(sources[0], /concept:|operator:|theme:/);
});

test("the Reading Space boundary and reproducible source provenance are documented", async () => {
  const document = await read("docs/READING_SPACE.md");

  assert.match(document, /The Reader is a presentation boundary/);
  assert.match(document, /seven existing publications and 79 recorded\s+visual pages/);
  assert.match(document, /No publication prose is generated/);
  assert.match(document, /NEXAH_PUBLICATIONS_PATH/);
  assert.match(document, /The Library says what the publication is/);
  assert.match(document, /ORION remains entirely outside this path/);
});

test("responsive launch rules preserve one place without hidden mobile navigation", async () => {
  const tokens = await read("src/styles/tokens.css");
  const styles = await read("src/styles/global.css");
  const review = await read("docs/reviews/EXPERIENCE_REVIEW_06_RESPONSIVE_LAUNCH_READINESS.md");

  assert.match(tokens, /--gold: #e8b747/);
  assert.match(tokens, /--ink-faint: #68737c/);
  assert.match(styles, /\.mobile-nav nav a \{[^}]*min-height: 2\.75rem/s);
  assert.match(await read("src/pages/library.astro"), /library-disclosure--catalog/);
  assert.match(styles, /\.laboratory-nav \{[^}]*grid-template-columns: repeat\(2, minmax\(0, 1fr\)\)[^}]*overflow: visible/s);
  assert.match(styles, /\.method-steps \{[^}]*grid-template-columns: 1fr[^}]*overflow: visible/s);
  assert.match(styles, /\.home-projection-grid \{[^}]*grid-template-columns: 1fr[^}]*border-bottom: 0/s);
  assert.match(styles, /\.home-hero__relation-trace--three, \.home-hero__relation-trace--four \{ display: none; \}/);
  assert.match(styles, /\.home-hero__comparison-point \{ display: none; \}/);
  assert.match(styles, /\.home-projection-beams \{ display: none; \}/);
  assert.match(styles, /\.home-atlas-depth__inner \{[^}]*grid-template-columns: 1fr[^}]*gap: var\(--space-5\)/s);
  assert.match(styles, /\.atlas-registry__intro \{[^}]*grid-template-columns: auto 1fr[^}]*align-items: start/s);
  assert.match(styles, /\.atlas-entry-grid, \.atlas-entry-grid--operators \{[^}]*grid-template-columns: 1fr/s);
  assert.match(styles, /\.atlas-route ol \{[^}]*grid-template-columns: 1fr[^}]*overflow: visible/s);
  assert.match(styles, /\.footer-base small \{[^}]*font-size: \.62rem[^}]*line-height: 1\.4/s);
  assert.match(review, /introduces no feature, page, animation or interaction/i);
  assert.match(review, /4\.71:1/);
  assert.match(review, /4\.52:1/);
  assert.match(review, /Public deployment and release operations remain separate/);
});

test("public launch metadata and legal navigation remain complete and inspectable", async () => {
  const layout = await read("src/layouts/BaseLayout.astro");
  const footer = await read("src/components/SiteFooter.astro");
  const imprint = await read("src/pages/imprint.astro");
  const privacy = await read("src/pages/privacy.astro");
  const contact = await read("src/pages/contact.astro");
  const config = await read("astro.config.mjs");
  const robots = await read("public/robots.txt");
  const htaccess = await read("public/.htaccess");
  const packageSource = await read("package.json");
  const report = await read("docs/reviews/EXPERIENCE_REVIEW_07_PUBLIC_LAUNCH.md");
  const llmsEndpoint = await read("src/pages/llms.txt.ts");
  const markdownEndpoint = await read("src/pages/ai/nexah.md.ts");
  const jsonEndpoint = await read("src/pages/ai/ecosystem.json.ts");

  assert.match(layout, /rel="canonical"/);
  assert.match(layout, /property="og:title"/);
  assert.match(layout, /property="og:description"/);
  assert.match(layout, /property="og:url"/);
  assert.match(layout, /rel="icon"/);
  assert.match(layout, /rel="describedby" href="\/llms\.txt"/);
  assert.match(layout, /type="text\/markdown" href="\/ai\/nexah\.md"/);
  assert.match(layout, /application\/ld\+json/);
  assert.match(llmsEndpoint, /renderLlmsTxt/);
  assert.match(markdownEndpoint, /renderNexahMarkdown/);
  assert.match(jsonEndpoint, /nexahIdentity/);
  assert.match(config, /site: "https:\/\/nexah\.de"/);
  assert.match(config, /sitemap\(\)/);
  assert.match(robots, /Allow: \//);
  assert.match(robots, /sitemap-index\.xml/);
  assert.match(htaccess, /AddType application\/javascript \.mjs/);
  await access(new URL("../public/favicon.png", import.meta.url));

  for (const href of ["/contact/", "/privacy/", "/imprint/"]) assert.match(footer, new RegExp(href));
  assert.match(imprint, /Haptikdesign GmbH/);
  assert.match(imprint, /Thomas Hofmann/);
  assert.match(imprint, /HRB 87166/);
  assert.match(imprint, /contact@nexah\.de/);
  assert.doesNotMatch(imprint, /Umsatzsteuer-Identifikationsnummer|Wirtschafts-Identifikationsnummer/);
  assert.match(contact, /mailto:contact@nexah\.de/);
  assert.match(privacy, /Server-Logs/);
  assert.match(privacy, /Ansprechpartner für Datenschutz: Thomas Hofmann/);
  assert.doesNotMatch(privacy, /Hostinganbieter, Serverstandort/);
  assert.match(privacy, /Sitzungsspeicher/);
  assert.match(privacy, /images\.are\.na/);
  assert.match(privacy, /keine Webanalyse/);
  assert.match(privacy, /keine personalisierte Empfehlung/);
  assert.match(privacy, /kein automatisiertes Entscheidungsverfahren/);
  assert.match(packageSource, /check:links/);
  assert.match(report, /Remaining Required Information/);
  assert.match(report, /No commit and no deployment/);
});
