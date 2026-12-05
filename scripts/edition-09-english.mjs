// English reading copy for the 13 chapters in the accepted Edition 0.9 source.
const chapters = [
  ["Where am I standing?", "Every view has a point of reference.", "A frame of reference determines how positions and directions are described.", "What do I see, and where am I looking from?", "Observer Lens", "Change the viewing direction. The object stays the same."],
  ["Does looking the same mean being identical?", "Similar views can come from different sources.", "Whether two sources can be distinguished depends on the features you observe.", "Look again before calling two things the same.", "LOOK AGAIN", "Compare two views and their sources."],
  ["What connects two points?", "Relations turn individual elements into a structure.", "Graphs describe vertices and edges. A drawing is one representation of them.", "A relationship can connect distinct things.", "MathField", "Change the layout of a graph."],
  ["What survives a change of perspective?", "One source can have several views.", "A projection can discard information while an address still identifies the source.", "A faithful view can leave out information.", "Primecube", "Look at the same address from two directions."],
  ["How does a whole take shape?", "Five Pascal faces are joined along their sides.", "SCC-003 at depth six has 106 vertices, 180 directed edges and D₅ symmetry. The supplement reports 16 vertex orbits, 21 edge orbits and 32 orbits of maximal directed paths. Priority and independent review remain open.", "A whole takes shape through specific connections.", "SCC-003", "Rotate the diagram of the five-face structure."],
  ["What is preserved?", "A transformation changes a representation.", "The Pascal–Quaternion map has an exact inverse and a C₃-compatible action on its declared domain.", "Change and continuity can occur together.", "MathField", "Watch a cycle of coordinates."],
  ["When does something recur?", "One rhythm can repeat while another continues.", "Residues modulo 7 and 19 determine an address modulo 133. Recovering the absolute step also requires the cycle number.", "A repeating reading can accompany continuing motion.", "ONE PULSE / Tesla Wheels", "Move the two counters shown together."],
  ["What happens in between?", "A prime at the target is only one condition for a prime gap.", "G(p)=d exactly when p+d is prime and every integer strictly between p and p+d is composite. From 31,397 to 31,469 the gap is 72. At 40,637 the next prime is already 40,639, despite the same sieve pattern for +72. The indicator formulation is established mathematics.", "What you overlook can determine the result.", "Paper E / Gap Fold Lab", "Compare the two documented cases."],
  ["Are you back where you started?", "A spiral staircase returns you to the same direction on a different level.", "113, 234 and 355 share the zero-based phase (n−1) mod 121 = 112. The deck number identifies the address. Checking it against a separately recorded expected source confirms the return.", "An unambiguous answer can still point to the wrong source.", "Public π Bridge", "Choose a deck and check it against expected address 113."],
  ["How do we know?", "A convincing representation and a proof answer different questions.", "NEXAH and standard cospan/pushout each reconstructed all 10,000 cases in the reported comparison. The NEXAH record was 2.04 times as large on average. A general advantage remains unestablished.", "Negative results help define a claim’s limits.", "Science Desk", "Distinguish observations, evidence and open questions."],
  ["How can a result be experienced?", "An instrument lets you make your own investigation.", "An inspectable instrument shows its source, operator, view and return path. Its usefulness for readers still needs testing.", "Try changing something yourself.", "THE MACHINA / Workbench", "Change one parameter and observe the view."],
  ["How do we connect areas of knowledge?", "Human, Science and Builder offer different ways in.", "A0 investigates finite structures and their representations. A common K map across the models remains open.", "Orientation connects understanding with personal experience.", "Living Blueprint", "Choose your next route."],
  ["What will you do with what you have learned?", "Orientation remains a human task.", "Independent review, transfer to other cases and usefulness for readers remain open.", "Choose which question to pursue next.", "NEXAHEDRON", "Reflection · Return · Rest"],
];

const scenes = new Map([
  [0, {
    intro: "Stand by a window and look at the tree across the street. Take a step sideways and look again.",
    same: "The street and the tree remain where they are.",
    change: "You are looking from a different position. The frame now hides a different part of the street.",
    alt: "The same street through a window. From the second viewpoint the frame partly hides the tree.",
    math: "Q° marks your viewpoint. Two lines run from it to the ends of the same sheet edge. The angle between them is your viewing angle. Moving Q° can change the angle while the edge keeps its length.",
    note: "As with the diamond, a quantity can stay fixed while the view changes. When you turn the sheet over, the gold pinhole stays in the same place in the paper. The compass trace appears mirrored on the back.",
  }],
  [4, {
    summary: "Pentagon flower and Pascal seam",
    intro: "Place a sheet upright in front of you. Fold it lengthwise down the middle, then unfold it. Fold the upper corners in and look at which edges meet at the centre crease. Fold the new sloping edges in once more. Fold the plane together along the centre crease and fold a wing down on each side.",
    same: "The centre crease stays in the same place on the sheet.",
    change: "Two edges that were apart now meet.",
    alt: "On the left, a sheet with two corners folded inward. On the right, the finished paper plane seen from above.",
    math: "Five triangles in the pentagon flower meet at Q° in the centre. Four seams are closed. The open seam still shows six pairs of boundary points.",
    note: "Closing the seam counts each pair as one shared vertex. The vertex count changes from <strong>112 → 106</strong>.",
  }],
  [8, {
    intro: "Picture a spiral staircase. Note the direction you are facing on the first step, then climb one full turn.",
    same: "You face the same direction as at the start.",
    change: "You are standing higher.",
    alt: "A spiral staircase with two marked steps one above the other. The upper step is one full turn from the start.",
    math: "A full turn is 360°. On the +1 helix the point rises by exactly one deck. Its direction returns in the top view. The side view shows the change in height.",
    note: "In the Primecube, adding 121 reaches the same grid position on the next deck. Subtract 1 from each of 113, 234 and 355 and divide by 121: all three leave remainder 112.",
  }],
]);

const copy = new Map([
  ["Im Buch weiterlesen", "Continue reading"],
  ["Zur Lesekarte", "Open the reading map"],
  ["Zurück zur Lesekarte", "Back to the reading map"],
  ["Zurück zur Library", "Back to the Library"],
  ["Drei Wege durch das Buch", "Three ways through the book"],
  ['aria-label="Lesekarte"', 'aria-label="Reading map"'],
  ["<strong>Erleben</strong>", "<strong>Experience</strong>"],
  ["<strong>Entdecken</strong>", "<strong>Discover</strong>"],
  ["<strong>Forschen</strong>", "<strong>Research</strong>"],
  ["Mit Kapitel 1 beginnen und die Versuche im Buch ausprobieren.", "Start at Chapter 1 and try the book’s experiments."],
  ["In der Ausstellung durch die Bilder und Räume des Buchs gehen.", "Explore the images and rooms in the book’s exhibition."],
  ["Am Beispiel von Paper C prüfen, was für einen eindeutigen Rückweg fehlt.", "Use the example from Paper C to find out what an exact return requires."],
  ["100 Wege → 56 Endklassen", "100 histories → 56 terminal classes"],
  ["In einer endlichen Pascal-Konstruktion können mehrere Wege in derselben Endklasse landen. Die Endklasse lässt sich dann bestimmen, während der ursprüngliche Weg offenbleibt. Bei bekannter Endklasse und einer festgelegten Reihenfolge der Wege genügen hier im ungünstigsten Fall zwei zusätzliche Bits. Der unabhängige Fachreview steht aus.", "In a finite Pascal construction, several histories can lead to the same terminal class. Knowing the class can still leave the original history undetermined. Given the class and a fixed ordering of its histories, two additional bits suffice in the worst case. Independent review is pending."],
  ["Den Fall in Paper C lesen", "Read the case in Paper C"],
  ["Zurück zu Paper C unter „Forschen“", "Back to Paper C on the Research page"],
  ["Eine Reise durch Mathematik, Wahrnehmung und Gestaltung. Nicht mehr Antworten produzieren, sondern besser verstehen.", "A journey through mathematics, perception and design, guided by questions you can explore for yourself."],
  ["Zum Inhalt ↓", "Contents ↓"],
  ["<h2>Inhalt</h2>", "<h2>Contents</h2>"],
  ["Ein Buch, drei Perspektiven. Lies linear oder wähle deine eigene Route.", "One book, three perspectives. Read from the beginning or choose a route."],
  ['>Buch</a>', '>Book</a>'],
  ['>Demonstrator</a>', '>Demonstrators</a>'],
  ['>Zum Buch</button>', '>Back to the book</button>'],
  ['>Menü</button>', '>Menu</button>'],
  ['aria-label="Kapitel wählen"', 'aria-label="Choose a chapter"'],
  ["NEXAH · Zum Einstieg", "NEXAH · Back to the opening"],
  ["Dreh das Karo. Was bleibt gleich, was ändert sich?", "Turn the diamond. What stays the same, and what changes?"],
  ['Kapitel ${num(i)}', 'Chapter ${num(i)}'],
  ["Weiter zu Kapitel ", "Continue to Chapter "],
  ["Bleibt gleich", "Stays the same"],
  ["Ändert sich", "Changes"],
  ["Die Mathematik dahinter", "The mathematics behind it"],
  ["Beim Drehen des Karos siehst du, wie viel davon in allen vier Kreisfeldern liegt. Mit der Apertur verstellst du den Radius aller vier Kreise zugleich. Bei Apertur 70 haben sie nur den Mittelpunkt gemeinsam. Öffnest du die Apertur weiter, wächst um ihn die Fläche, die alle vier Kreise bedecken.", "Turn the diamond to see how much of it lies within all four circles. Aperture changes all four radii together. At aperture 70 the circles share only the centre point. Open it further and the area they share grows around that point."],
]);

export function englishEdition(html) {
  const chapterData = /const C=(\[\[.*?\]\]);const L=/;
  const match = html.match(chapterData);
  if (!match) throw new Error("Missing Edition 0.9 chapter data.");
  const sourceChapters = JSON.parse(match[1]);
  if (sourceChapters.length !== chapters.length) throw new Error("Incomplete chapter translation.");
  const englishChapters = sourceChapters.map(([title], index) => [title, title, ...chapters[index]]);
  let english = html
    .replace('<html lang="de">', '<html lang="en">')
    .replace(chapterData, () => `const C=${JSON.stringify(englishChapters)};const L=`)
    .replace('<p class="muted" lang="en">${c[0]}</p>', '');
  for (const [chapter, fields] of scenes) {
    const pattern = new RegExp(`(chapter: ${chapter},[\\s\\S]*?)(?=\\n    },)`);
    const stanza = english.match(pattern)?.[0];
    if (!stanza) throw new Error(`Missing reading scene ${chapter}.`);
    let translated = stanza;
    for (const [field, value] of Object.entries(fields)) {
      const fieldPattern = new RegExp(`(\\b${field}: )'[^']*'`);
      if (!fieldPattern.test(translated)) throw new Error(`Missing reading scene field ${field}.`);
      translated = translated.replace(fieldPattern, (_, prefix) => prefix + JSON.stringify(value));
    }
    english = english.replace(stanza, translated);
  }
  for (const [german, translation] of copy) english = english.replaceAll(german, translation);
  return english;
}
