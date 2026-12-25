"use strict";
const $ = (s) => document.querySelector(s),
  all = (s) => [...document.querySelectorAll(s)];
function el(tag, value, cls) {
  const e = document.createElement(tag);
  e.textContent = value ?? "";
  if (cls) e.className = cls;
  return e;
}
function terrain() {
  const c = $("#terrain");
  if (!c) return;
  const w = c.clientWidth,
    h = c.clientHeight,
    d = Math.min(devicePixelRatio, 2),
    ctx = c.getContext("2d");
  c.width = w * d;
  c.height = h * d;
  ctx.scale(d, d);
  const light = document.documentElement.dataset.theme === "light";
  ctx.strokeStyle = ctx.fillStyle = light ? "#00876a" : "#45edcc";
  const scale = Math.min(w / 1250, 1.4);
  for (let j = 0; j < 54; j++) {
    let t = j / 53;
    ctx.beginPath();
    for (let x = 0; x <= w + 4; x += 4) {
      let u = x / w,
        y =
          h -
          25 -
          50 * scale +
          135 * t -
          (0.48 + scale * 0.52) *
            (42 * Math.sin(7 * u + 4 * t + 2) +
              21 * Math.sin(14 * u - 3 * t) +
              140 * Math.exp(-((u - 0.88 - 0.22 * t) ** 2) / 0.042) +
              68 * Math.exp(-((u - 0.44 + 0.17 * t) ** 2) / 0.014));
      ctx.lineTo(x, y);
      if (j % 11 === 0 && x % 292 === 44) {
        ctx.globalAlpha = 0.66;
        ctx.fillRect(x - 1, y - 1, 2, 2);
      }
    }
    ctx.globalAlpha = (light ? 0.24 : 0.44) * (1 - t * 0.84);
    ctx.lineWidth = 0.72;
    ctx.stroke();
  }
  for (let i = 0; i < 85; i++) {
    let x = w * ((i * 0.618) % 1),
      y = h * ((i * i * 0.367) % 1);
    if ((w < 801 || x < w * 0.45) && y < h * 0.76) continue;
    ctx.globalAlpha = 0.15 + (0.4 * (i % 6)) / 6;
    if (i % 5 === 0) {
      ctx.fillRect(x - 3, y, 7, 1);
      ctx.fillRect(x, y - 3, 1, 7);
    } else ctx.fillRect(x, y, 1.6, 1.6);
  }
}
if ($("#terrain")) new ResizeObserver(terrain).observe($(".hero"));
$("#theme").onclick = () => {
  const root = document.documentElement;
  root.dataset.theme = root.dataset.theme === "light" ? "dark" : "light";
  try {
    localStorage.theme = root.dataset.theme;
  } catch {}
  terrain();
};
const menu = $("#menu"),
  nav = $("#nav"),
  dialog = $("dialog"),
  input = $("dialog input"),
  results = $("#results");
function toggle(show) {
  nav.classList.toggle("open", show);
  menu.setAttribute("aria-expanded", show);
}
menu.onclick = () => toggle(!nav.classList.contains("open"));
const catalog = [
  [
    "What is 6GL? · Sixth-generation programming",
    "6gl/",
    "6th generation language plain english bonus",
  ],
  [
    "Download Deelum · Windows, macOS, Linux",
    "downloads/",
    "install deb rpm arm64 arch portable",
  ],
  ["Docs · Getting started", "docs/#start", "hello world studio run"],
  ["Variables and values", "docs/#variables"],
  ["Logic and conditions", "docs/#logic", "if else"],
  ["Custom phrases", "docs/#phrases"],
  ["Review and lock", "docs/#review", "translate"],
  ["Effects and permissions", "docs/#effects", "files"],
  ["Pack a standalone app", "docs/#pack", "executable"],
  ["Diagnostics", "docs/#diagnostics", "errors"],
  ["Updates", "docs/#updates"],
  ["Command reference", "docs/#reference", "cli terminal"],
  ["Examples · Browser demo", "examples/#sandbox"],
  ["Award a bonus", "examples/#bonus"],
  ["Rank orders", "examples/#data", "pipeline sort"],
  ["Desktop calculator", "examples/#calculator", "gui"],
  ["Changelog", "changelog/", "release version"],
  ["Home · Code editor", "", "score"],
];
function filter() {
  results.replaceChildren();
  for (const row of catalog) {
    if (
      !input.value
        .trim()
        .toLowerCase()
        .split(/\s+/)
        .every((q) => row.join(" ").toLowerCase().includes(q))
    )
      continue;
    const link = el("a", row[0]);
    link.href = "/" + row[1];
    link.onclick = () => dialog.close();
    results.append(link);
  }
  if (!results.children.length)
    results.append(el("p", "No matches. Try “pack” or “install”."));
}
$("#search").onclick = () => {
  input.value = "";
  filter();
  dialog.showModal();
  input.focus();
};
input.oninput = filter;
$("dialog form").onsubmit = (e) => {
  e.preventDefault();
  results.firstElementChild?.click();
};
$("dialog button").type = "button";
$("dialog button").onclick = (e) => {
  e.preventDefault();
  dialog.close();
};
dialog.onclick = (e) => {
  if (e.target === dialog) dialog.close();
};
if (!/Mac/.test(navigator.platform)) $("kbd").textContent = "Ctrl K";
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") toggle(false);
  if (dialog.open) {
    const links = all("#results a");
    if (/^Arrow(Down|Up)$/.test(e.key) && links.length) {
      e.preventDefault();
      const i = links.indexOf(document.activeElement);
      (e.key === "ArrowDown"
        ? links[i + 1] || input
        : i < 0
          ? links.at(-1)
          : links[i - 1] || input
      ).focus();
    }
  } else if (
    ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") ||
    (e.key === "/" && !e.target.matches("input,textarea"))
  ) {
    e.preventDefault();
    $("#search").click();
  }
});
let timer;
document.addEventListener("click", async (e) => {
  if (!menu.contains(e.target)) toggle(false);
  const b = e.target.closest(".copy,[data-copy]");
  if (!b) return;
  const value =
    b.dataset.copy ??
    b.closest(".snippet")?.querySelector("code").textContent ??
    $("#source").value;
  try {
    await navigator.clipboard.writeText(value);
    $("#toast").textContent = b.dataset.copy ? "SHA-256 copied" : "Code copied";
    clearTimeout(timer);
    timer = setTimeout(() => ($("#toast").textContent = ""), 1800);
  } catch {
    prompt("Copy this text", value);
  }
});
const toc = all("aside div a");
function spy() {
  const current =
    toc.filter((a) => $(a.hash).getBoundingClientRect().top < 155).pop() ||
    toc[0];
  toc.forEach((a) => a.classList.toggle("active", a === current));
}
if (toc.length) {
  spy();
  addEventListener("scroll", spy, { passive: true });
}

const src = $("#source");
if (src) {
  const hi = $("#highlight"),
    nums = $(".nums"),
    answer = $("#answer"),
    state = $("#state"),
    initial = src.value;
  src.maxLength = 6000;
  function sync() {
    hi.scrollTop = nums.scrollTop = src.scrollTop;
    hi.scrollLeft = src.scrollLeft;
  }
  function paint() {
    nums.textContent = src.value
      .split("\n")
      .map((_, i) => i + 1)
      .join("\n");
    hi.replaceChildren();
    for (const t of src.value.match(/#[^\n]*|[a-z_]\w*|-?\d+|\s+|./gi) || []) {
      hi.append(
        el(
          "span",
          t,
          t.startsWith("#")
            ? "comment"
            : /^-?\d/.test(t)
              ? "num"
              : /^(remember|add|subtract|from|as|to|double|display)$/i.test(t)
                ? "kw"
                : /^\w/.test(t)
                  ? "var"
                  : "",
        ),
      );
    }
    hi.append("\n");
    sync();
  }
  src.onscroll = sync;
  src.oninput = () => {
    paint();
    answer.textContent = "";
    state.style.color = "";
    state.textContent = "Ready";
  };
  function run() {
    const vars = new Map(),
      out = [];
    let line = 0;
    function read(k) {
      if (!vars.has(k))
        throw Error(
          k +
            " is undefined. My crystal ball is offline. Try “remember " +
            k +
            " as 0”.",
        );
      return vars.get(k);
    }
    function save(k, n) {
      if (!Number.isSafeInteger(n))
        throw Error("Keep the integers within ±9007199254740991.");
      vars.set(k, n);
    }
    try {
      for (let s of src.value.split("\n")) {
        line++;
        s = s.split("#")[0].trim().replace(/\.$/, "").trim();
        if (!s) continue;
        let m;
        if ((m = s.match(/^remember\s+([a-z_]\w*)\s+as\s+(-?\d+)$/i)))
          save(m[1], Number(m[2]));
        else if (
          (m = s.match(
            /^(?:add\s+(-?\d+)\s+to|subtract\s+(-?\d+)\s+from)\s+([a-z_]\w*)$/i,
          ))
        )
          save(
            m[3],
            read(m[3]) + (m[1] === undefined ? -Number(m[2]) : Number(m[1])),
          );
        else if ((m = s.match(/^double\s+([a-z_]\w*)$/i)))
          save(m[1], read(m[1]) * 2);
        else if ((m = s.match(/^display\s+([a-z_]\w*)$/i)))
          out.push(read(m[1]));
        else
          throw Error(
            "This demo supports remember, add, subtract, double and display. See Examples for syntax.",
          );
      }
      answer.textContent = out.join("\n") || "No output";
      state.style.color = "";
      state.textContent = "✓ Success";
    } catch (e) {
      state.style.color = "var(--amber)";
      state.textContent = "Line " + line;
      answer.textContent = e.message;
    }
    answer.scrollTop = 0;
    if (!matchMedia("(prefers-reduced-motion: reduce)").matches)
      answer.animate([{ opacity: 0.2 }, { opacity: 1 }], 250);
  }
  $("#run").onclick = run;
  src.onkeydown = (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key === "Enter") {
      e.preventDefault();
      run();
    }
  };
  $("#reset").onclick = () => {
    src.value = initial;
    src.scrollTop = src.scrollLeft = 0;
    paint();
    run();
  };
  paint();
  run();
}

const base = "https://github.com/deelum-lang/deelum/releases/";
let release = snapshot,
  os = /win/i.test(navigator.platform)
    ? "Windows"
    : /mac/i.test(navigator.platform)
      ? "macOS"
      : "Linux";
const types = [
  ["Windows", "Windows installer", /windows.*setup\.exe$/i],
  ["macOS", "Disk image", /macos.*\.dmg$/i],
  ["Linux", "Debian and Ubuntu", /\.deb$/],
  ["Linux", "Fedora and RPM distributions", /\.rpm$/],
  ["Linux", "Arch Linux", /\.pkg\.tar\.zst$/],
  ...["Windows", "macOS", "Linux"].map((o) => [
    o,
    "Portable executable",
    new RegExp("^deelum-" + o + "-(arm64|x64)(\\.exe)?$", "i"),
  ]),
];
function render() {
  all("[data-ver]").forEach((e) => (e.textContent = release.tag_name));
  if (!$("#packages")) return;
  all("[data-os]").forEach((b) => {
    b.setAttribute("aria-pressed", b.dataset.os === os);
    b.onclick = () => {
      os = b.dataset.os;
      render();
    };
  });
  const list = $("#packages");
  list.replaceChildren();
  const safe = release.assets.filter((a) =>
    a.browser_download_url.startsWith(base + "download/"),
  );
  const sums = safe.find((a) => a.name === "SHA256SUMS");
  $("#checks").hidden = !sums;
  if (sums) $("#checks").href = sums.browser_download_url;
  list.append(
    el(
      "p",
      {
        Windows:
          "Use Setup on 64-bit Intel or AMD PCs. For a portable copy, run the standalone .exe in PowerShell.",
        macOS:
          "Choose arm64 for Apple silicon or x64 for Intel. Open the disk image and drag Deelum to Applications.",
        Linux:
          "Run uname -m to check your CPU. For x86_64 choose amd64 or x64. For aarch64 choose arm64. Open the matching package with your distribution’s package manager.",
      }[os],
    ),
  );
  for (const [platform, title, re] of types) {
    if (platform !== os) continue;
    const files = safe.filter((a) => re.test(a.name));
    if (!files.length) continue;
    list.append(el("h3", title));
    for (const a of files) {
      const row = el("div", "", "asset"),
        link = el("a", "↓  " + a.name);
      link.href = a.browser_download_url;
      row.append(link, el("small", (a.size / 1048576).toFixed(1) + " MiB"));
      if (/^sha256:[\da-f]{64}$/i.test(a.digest)) {
        const btn = el("button", "Copy SHA-256");
        btn.dataset.copy = a.digest.slice(7);
        row.append(btn);
      }
      list.append(row);
    }
  }
  if (!list.querySelector("a"))
    list.append(
      el("p", "Check the GitHub release below for packages for this platform."),
    );
  $("#install").textContent =
    os === "Linux"
      ? "For the portable binary, grant execute permission with chmod +x followed by its filename. Run it with ./ followed by the filename."
      : "";
}
render();
async function refresh() {
  const history = $("#history"),
    path = history ? "?per_page=25" : "/latest",
    key = "deelum:releases" + path;
  let data;
  try {
    const cache = JSON.parse(sessionStorage.getItem(key));
    if (cache && Date.now() - cache.time < 300000) data = cache.data;
  } catch {}
  if (!data) {
    const res = await fetch(
      "https://api.github.com/repos/deelum-lang/deelum/releases" + path,
      { signal: AbortSignal.timeout(5000) },
    );
    if (!res.ok) return;
    data = await res.json();
    try {
      sessionStorage.setItem(key, JSON.stringify({ time: Date.now(), data }));
    } catch {}
  }
  if (history) {
    for (const r of data.slice().reverse()) {
      if (
        r.prerelease ||
        r.draft ||
        !r.html_url.startsWith(base + "tag/") ||
        r.published_at <= snapshot.published_at
      )
        continue;
      const section = el("section"),
        link = el("a", "View on GitHub ↗", "textlink");
      link.href = r.html_url;
      section.append(
        el("small", r.published_at.slice(0, 10)),
        el("h2", "Deelum " + r.tag_name),
        el("p", r.name),
        link,
      );
      history.prepend(section);
    }
  } else if (
    data.html_url.startsWith(base + "tag/") &&
    data.published_at >= snapshot.published_at &&
    data.assets.some((a) => types.some((t) => t[2].test(a.name)))
  ) {
    release = data;
    render();
  }
}
if ($("#history, [data-ver]"))
  refresh().catch(() => {
    /* The embedded release stays available. */
  });

const bonus = $('#bonus[type="range"]');
if (bonus) {
  const updateScore = () => {
    const value = bonus.valueAsNumber,
      total = 18 + value;
    $("#points").textContent = value;
    $("#written").textContent = "award score a bonus of " + value;
    $("#expanded").textContent = "add " + value + " to score";
    $("#outcome").textContent =
      "18 + " +
      value +
      " = " +
      total +
      " · " +
      (total >= 25 ? "Promoted" : "Keep playing");
  };
  bonus.addEventListener("input", updateScore);
  updateScore();
}
