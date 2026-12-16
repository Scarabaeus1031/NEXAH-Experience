(() => {
  const globe = document.querySelector("#sacred-globe");
  const svg = globe.querySelector("svg");
  const view = document.querySelector("#globe-view");
  const echo = document.querySelector("[data-globe-echo]");
  const echoNote = document.querySelector("[data-globe-echo-note]");
  const caption = globe.querySelector("figcaption");
  const title = svg.querySelector("title");

  const degrees = Math.PI / 180;
  const radius = 150;
  const presets = {
    roedelheim: {lat: 50.127, lon: 8.613},
    erith: {lat: -18.34, lon: 115.07},
    ningaloo: {lat: -22.4, lon: 113.5},
    thomas: {lat: 18.34, lon: -64.93},
    pacific: {lat: 12, lon: -156},
    south: {lat: -90, lon: 135},
    england: {lat: 51.3, lon: -1.9},
  };
  const ranged = (count, value) => Array.from({length: count}, (_, index) => value(index));
  const grid = [
    ...ranged(5, i => ranged(181, j => [2 * j - 180, 30 * i - 60])),
    ...ranged(12, i => ranged(91, j => [30 * i - 180, 2 * j - 90])),
  ];
  const labels = document.documentElement.lang === "de"
    ? { africa: "Afrika", spain: "Spanien", australia: "Australien", antarctica: "Antarktis" }
    : { africa: "Africa", spain: "Spain", australia: "Australia", antarctica: "Antarctica" };

  function coastBetween([startLon, startLat], [endLon, endLat]) {
    for (const line of coastline) {
      const first = line.findIndex(([lon, lat]) => lon === startLon && lat === startLat);
      if (first < 0) continue;
      const last = line.findIndex(([lon, lat], index) => index > first && lon === endLon && lat === endLat);
      if (last >= 0) return line.slice(first, last + 1);
    }
    return [];
  }
  const farCoasts = [
    coastBetween([-16.257, 19.097], [32.192, 31.26]),
    coastBetween([32.423, 29.851], [-16.257, 19.097]),
    coastBetween([3.039, 41.892], [-1.901, 43.423]),
  ];

  let center = presets[view.value];
  let drag;
  let queued = false;
  const wrap = lon => ((lon + 180) % 360 + 360) % 360 - 180;
  const zoom = () => view.value === "england" ? 3200 : radius;

  function project([lon, lat], scale) {
    const latitude = lat * degrees;
    const origin = center.lat * degrees;
    const offset = (lon - center.lon) * degrees;
    const east = Math.cos(latitude) * Math.sin(offset);
    const north = Math.cos(origin) * Math.sin(latitude) - Math.sin(origin) * Math.cos(latitude) * Math.cos(offset);
    const depth = Math.sin(origin) * Math.sin(latitude) + Math.cos(origin) * Math.cos(latitude) * Math.cos(offset);
    return {x: 180 + east * scale, y: 166 - north * scale, depth};
  }

  function drawPath(lines, scale, reverse = false) {
    return lines.map(line => {
      let started = false;
      return line.map(point => {
        const {x, y, depth} = project(point, scale);
        if (reverse ? depth >= 0 : depth < 0) {
          started = false;
          return "";
        }
        const command = started ? "L" : "M";
        started = true;
        return command + x.toFixed(2) + " " + y.toFixed(2);
      }).join("");
    }).join("");
  }

  function label(name, lon, lat, mode = "place") {
    const {x, y, depth} = project([lon, lat], radius);
    if (mode === "echo" ? depth > -0.15 : depth < 0.18) return "";
    const pin = mode === "pin" ? `<circle class="globe-pin" cx="${x}" cy="${y}" r="4" fill="#ad533a" stroke="white"/>` : "";
    return pin + `<text class="globe-${mode}-label" x="${x}" y="${y - (pin ? 10 : 0)}" font-size="10" text-anchor="middle">${name}</text>`;
  }

  function render() {
    queued = false;
    const scale = zoom();
    const isRegional = scale !== radius;
    const shores = isRegional && center.lat >= 48 && center.lat <= 55 && center.lon >= -7 && center.lon <= 4
      ? englandCoastline : coastline;
    const echoVisible = echo.checked && !isRegional;
    const plates = view.value === "pacific"
      ? `<path class="globe-plates" fill="none" stroke="#817a75" stroke-width=".55" d="${drawPath(pb2002Tectonics.other, scale)}"/>
         <path class="globe-subduction" fill="none" stroke="#af3e2d" stroke-width="1.25" d="${drawPath(pb2002Tectonics.pacific, scale)}"/>`
      : "";
    const echoOutline = echoVisible
      ? `<path class="globe-echo" fill="none" stroke="#8d5d69" stroke-dasharray="4 3" d="${drawPath(farCoasts, scale, true)}"/>${label(labels.africa, 5, 11, "echo")}${label(labels.spain, -3.7, 40.4, "echo")}`
      : "";
    const places = isRegional ? "" : [
      view.value === "roedelheim" ? label("Rödelheim", 8.613, 50.127, "pin") : "",
      label(labels.australia, 134, -27),
      label(labels.antarctica, 46, -78),
      label("St. Thomas", -64.93, 18.34, "pin"),
      view.value === "ningaloo" ? label("Ningaloo", 113.5, -22.4, "pin") : label("Erith", 115.07, -18.34, "pin"),
    ].join("");
    svg.querySelector("[data-globe-layers]").innerHTML = `
      <path class="globe-grid" fill="none" stroke="#d7cebe" stroke-width=".65" d="${drawPath(grid, scale)}"/>${echoOutline}
      <path class="globe-coast" fill="none" stroke="#365a53" stroke-width="1.05" d="${drawPath(shores, scale)}"/>${plates}${places}`;
    const option = view.selectedOptions[0];
    title.textContent = option.textContent;
    caption.textContent = option.dataset.caption;
    echo.disabled = isRegional;
    echoNote.hidden = !echoVisible;
  }

  function turn(start, lon, lat) {
    center = {lon: wrap(start.lon + lon), lat: Math.max(-90, Math.min(90, start.lat + lat))};
    if (!queued) {
      queued = true;
      requestAnimationFrame(render);
    }
  }

  view.addEventListener("change", () => {
    center = presets[view.value];
    render();
  });
  svg.addEventListener("pointerdown", (event) => {
    if (event.button !== 0 || !event.isPrimary) return;
    drag = {id: event.pointerId, x: event.clientX, y: event.clientY, center};
    svg.setPointerCapture(event.pointerId);
  });
  svg.addEventListener("pointermove", (event) => {
    if (drag?.id !== event.pointerId) return;
    const scale = 165 * radius / (svg.getBoundingClientRect().width * zoom());
    turn(drag.center, (drag.x - event.clientX) * scale, (event.clientY - drag.y) * scale);
  });
  svg.addEventListener("lostpointercapture", () => { drag = undefined; });
  svg.addEventListener("keydown", (event) => {
    const direction = {ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1]}[event.key];
    if (!direction) return;
    event.preventDefault();
    const step = 10 * radius / zoom();
    turn(center, direction[0] * step, direction[1] * step);
  });
  echo.addEventListener("change", render);
  document.querySelector("[data-globe-turn]").addEventListener("click", () => {
    const from = center;
    view.value = "opposite";
    turn(from, 180, -2 * from.lat);
  });
  render();
})();
