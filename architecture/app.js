let current, index, timer;
let group;
for (const [i, f] of flows.entries()) {
  if (group !== f.group) {
    group = f.group;
    const label = document.createElement("small");
    label.textContent = group.toUpperCase();
    $("menu").append(label);
  }
  const b = document.createElement("button");
  b.innerHTML = "<b>" + String(i + 1).padStart(2, "0") + "</b>" + f.title;
  b.onclick = () => {
    if (location.hash === "#" + f.id) select();
    else location.hash = f.id;
  };
  $("menu").append(b);
}
function select() {
  pause();
  current = flows.find((f) => "#" + f.id === location.hash);
  $("cluster").hidden = !!current;
  $("sequences").hidden = !current;
  $("topology").setAttribute("aria-current", String(!current));
  $("traces").setAttribute("aria-current", String(!!current));
  if (!current) {
    const key = location.hash.slice(9);
    inspectNode(Object.hasOwn(resources, key) ? key : "overview");
    if (innerWidth <= 990 && key && location.hash.startsWith("#cluster-"))
      document.getElementById("inspect").scrollIntoView({ block: "nearest" });
    return;
  }
  $("title").previousElementSibling.textContent = [
    "projects",
    "skills",
    "create-projects",
    "create-contact",
    "inbox-contact",
  ].includes(current.id)
    ? "INTENDED FLOW · PATH MISMATCH"
    : "UML SEQUENCE";
  $("title").textContent = current.title;
  $("menu")
    .querySelectorAll("button")
    .forEach((b, i) => {
      b.setAttribute("aria-current", flows[i] === current);
      if (flows[i] === current && $("menu").scrollWidth > $("menu").clientWidth)
        $("menu").scrollLeft = b.offsetLeft - 35;
    });
  const svg = $("diagram");
  const n = current.actors.length;
  const height = 114 + current.steps.length * 56;
  const x = (i) => 108 + (i * 684) / (n - 1);
  svg.setAttribute("viewBox", "0 0 900 " + height);
  svg.setAttribute("aria-label", current.title + " sequence");
  svg.innerHTML =
    current.actors
      .map(([name, tech], i) => {
        const c = colors[i];
        const active = current.steps.flatMap(([a, b], j) =>
          a === i || b === i ? [111 + j * 56] : [],
        );
        return `<g transform="translate(${x(i)} 0)">
      <path d="M0 72V${height - 10}" stroke="#5c6078" stroke-dasharray="5 6"/>
      <rect x="-5" y="${active[0] - 6}" width="10" height="${active.at(-1) - active[0] + 12}" fill="#232332" stroke="${c}"/>
      <rect x="-92" y="14" width="184" height="58" rx="9" fill="#171825" stroke="${c}" stroke-opacity=".55"/>
      <text text-anchor="middle" y="39" fill="${c}" font-size="17" font-weight="bold">${name}</text>
      <text text-anchor="middle" y="58" fill="#bcc0d4" font-size="12">${tech}</text></g>`;
      })
      .join("") +
    current.steps
      .map(([a, b, label, , , warn], i) => {
        const dir = b > a ? 1 : -1;
        const start = x(a) + dir * 6,
          end = x(b) - dir * 6,
          mid = (start + end) / 2;
        const c = warn ? "#ff9a77" : dir === 1 ? colors[0] : colors[1];
        return `<g class="step" role="button" tabindex="0" aria-label="Step ${i + 1} ${label}" transform="translate(0 ${111 + i * 56})" color="${c}">
      <rect class="hit" x="12" y="-29" width="876" height="48" rx="8" fill="currentColor" fill-opacity="0"/>
      <circle cx="36" cy="-4" r="13" fill="#1c1e2b" stroke="currentColor"/>
      <text x="36" y="1" fill="currentColor" text-anchor="middle">${i + 1}</text>
      <path d="M${start} 4H${end}" stroke="currentColor" stroke-width="2" stroke-dasharray="${dir === 1 ? "none" : "6 5"}"/>
      <path d="M${end - dir * 10} -2L${end} 4l${-dir * 10} 6" stroke="currentColor" stroke-width="2" fill="${dir === 1 ? "currentColor" : "none"}"/>
      <text x="${mid}" y="-6" fill="currentColor" text-anchor="middle">${label}</text></g>`;
      })
      .join("");
  svg.querySelectorAll(".step").forEach((g, i) => {
    g.onclick = () => {
      pause();
      show(i);
    };
    g.onkeydown = (e) => {
      if (["Enter", " "].includes(e.key)) {
        e.preventDefault();
        g.onclick();
      }
    };
  });
  show(0);
}
function show(i) {
  index = i;
  const [a, b, label, detail, path, warn] = current.steps[i];
  const steps = $("diagram").querySelectorAll(".step");
  steps.forEach((g, j) => {
    g.setAttribute("aria-pressed", i === j);
    g.style.opacity = i === j ? 1 : 0.72;
    g.firstElementChild.setAttribute("fill-opacity", i === j ? 0.1 : 0);
  });
  const scroller = $("diagram").parentElement;
  scroller.scrollLeft =
    (scroller.scrollWidth *
      (108 + ((a + b) * 342) / (current.actors.length - 1))) /
      900 -
    scroller.clientWidth / 2;
  $("message").textContent =
    current.actors[a][0] + " → " + current.actors[b][0] + " · " + label;
  $("message").style.color = warn ? "#ff9a77" : "#f2f4fa";
  $("detail").textContent = detail;
  $("source").href = repo + path;
  $("count").textContent = "Step " + (i + 1) + " / " + steps.length;
  $("back").disabled = i === 0;
  $("next").disabled = i === steps.length - 1;
  if ($("next").disabled) pause();
}
function pause() {
  clearInterval(timer);
  timer = null;
  $("play").textContent = "▶ Play";
}
$("play").onclick = () => {
  if (timer) return pause();
  if ($("next").disabled) show(0);
  $("play").textContent = "Ⅱ Pause";
  timer = setInterval(() => show(index + 1), 3200);
};
$("back").onclick = () => {
  pause();
  show(index - 1);
};
$("next").onclick = () => {
  pause();
  show(index + 1);
};
window.addEventListener("keydown", (e) => {
  if (!current || e.altKey || e.metaKey || e.ctrlKey) return;
  if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
    e.preventDefault();
    $(e.key === "ArrowLeft" ? "back" : "next").click();
  }
});
window.addEventListener("hashchange", select);
select();
