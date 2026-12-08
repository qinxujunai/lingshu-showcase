import { createMacBook } from "./macbook/macbook.js";

const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
const $ = (s, r = document) => r.querySelector(s);

/* 主题 */
$("#themeBtn").addEventListener("click", () => {
  const root = document.documentElement;
  const dark = root.dataset.theme !== "dark";
  if (dark) root.dataset.theme = "dark"; else delete root.dataset.theme;
  localStorage.setItem("ls.theme", dark ? "dark" : "light");
});

/* 移动端菜单 */
const nav = $("#nav");
const menuBtn = $("#menuBtn");
menuBtn.addEventListener("click", () => {
  const open = nav.classList.toggle("open");
  menuBtn.setAttribute("aria-expanded", String(open));
});
$("#navLinks").addEventListener("click", (e) => {
  if (e.target.closest("a")) { nav.classList.remove("open"); menuBtn.setAttribute("aria-expanded", "false"); }
});

/* 动效 1 · Hero：大脑名轮换 */
const swap = $("#brainSwap");
const brains = ["Claude", "Codex", "Gemini"];
let bi = 0;
if (!reduce) setInterval(() => {
  swap.classList.add("out");
  setTimeout(() => { bi = (bi + 1) % brains.length; swap.textContent = brains[bi]; swap.classList.remove("out"); }, 300);
}, 2400);

/* 动效 2 · 陈述屏逐字点亮（随滚动） */
const lightup = $("[data-lightup]");
const chars = [...lightup.textContent].map((c) => {
  const s = document.createElement("span");
  s.textContent = c;
  return s;
});
lightup.textContent = "";
lightup.append(...chars);

/* 圆桌时间线：随滚动依次点亮 */
const vItems = [...document.querySelectorAll("#vline li")];

/* 动效 3 · 记忆三拍：sticky 滚动切换 */
const track = $("#memoryTrack");
const finder = $("#finder");
const beats = [...document.querySelectorAll(".beat")];
const dots = [...document.querySelectorAll(".beat-dots i")];
const finderBrain = $("#finderBrain");
const beatBrain = ["Claude 正在读", "今天换 Codex 接着用", "你刚刚改过"];
let curBeat = -1;
function setBeat(b) {
  if (b === curBeat) return;
  curBeat = b;
  finder.dataset.beat = String(b);
  beats.forEach((n, i) => n.classList.toggle("on", i === b));
  dots.forEach((n, i) => n.classList.toggle("on", i === b));
  finderBrain.textContent = beatBrain[b];
}

function progress(el, start = 0.85, end = 0.35) {
  const r = el.getBoundingClientRect();
  const vh = innerHeight;
  const p = (vh * start - r.top) / (vh * (start - end) + r.height * 0.5);
  return Math.max(0, Math.min(1, p));
}

let ticking = false;
function onScroll() {
  ticking = false;
  const p1 = reduce ? 1 : progress(lightup, 0.8, 0.3);
  const n = Math.round(p1 * chars.length);
  chars.forEach((c, i) => c.classList.toggle("lit", i < n));

  vItems.forEach((li) => li.classList.toggle("lit", reduce || li.getBoundingClientRect().top < innerHeight * 0.72));

  const r = track.getBoundingClientRect();
  const span = Math.max(1, r.height - innerHeight);
  const pm = Math.max(0, Math.min(0.999, -r.top / span));
  setBeat(Math.floor(pm * 3));
}
addEventListener("scroll", () => { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
addEventListener("resize", onScroll);
onScroll();

/* 工艺 · 真实的迷你 MacBook（与灵枢同一组件），跑一段演示日志 */
const mb = createMacBook({
  storageKey: "lingshu.showcase.mbk",
  label: "灵枢运行终端演示",
  defaultMode: "collapsed",
  idleIsland: "灵枢",
  idleCaption: "一切就绪",
  tags: { BOOT: "yellow", ASK: "blue", COUNCIL: "purple", VAULT: "green", RADAR: "cyan", STUDIO: "pink", DONE: "green" },
  guide: [
    { title: "问", sub: "直问、圆桌、导师，都会带上你的记忆" },
    { title: "记忆", sub: "一个你能读能改的文件夹，换哪个 AI 都认识你" },
    { title: "收集", sub: "贴链接存文字，或看今天的热点" },
    { title: "做成视频", sub: "任何回答，一键变成竖屏短视频" },
  ],
});

const script = [
  [0, { tag: "BOOT", msg: "灵枢已就绪，记忆已载入" }],
  [900, { tag: "VAULT", msg: "读取：我是谁 · 正在发生 · 交接摘要" }, { mood: "scanning", island: "读记忆", caption: "带上你的 4 份记忆", pct: 20 }],
  [2000, { tag: "ASK", msg: "圆桌：未来两年把时间花在哪里，会让未来的自己更加值钱？" }, { mood: "thinking", island: "破题", caption: "① 先质疑问题本身", pct: 35 }],
  [3200, { tag: "COUNCIL", msg: "② 翻账本：长处是讲解与沟通" }, { pct: 50, island: "翻账本", caption: "② 对齐现实约束" }],
  [4300, { tag: "COUNCIL", msg: "③ 点将：纳瓦尔 · 芒格 · 费曼" }, { pct: 65, island: "点将", caption: "③ 挑选该上桌的人" }],
  [5400, { tag: "COUNCIL", msg: "④ 红蓝对辩完成，分歧已标注" }, { pct: 82, island: "对辩", caption: "④ 独立证伪" }],
  [6500, { tag: "DONE", msg: "⑤ 落刀：12 周验证计划已写回账本" }, { mood: "idle", island: "完成", caption: "交接摘要已更新", pct: 100 }],
];
let demoTimers = [];
function runDemo() {
  demoTimers.forEach(clearTimeout);
  demoTimers = [];
  mb.clear();
  script.forEach(([t, line, status]) => {
    demoTimers.push(setTimeout(() => {
      mb.log({ level: "info", ...line });
      if (status) mb.setStatus(status);
      if (line.tag === "DONE") mb.settle(2400);
    }, t));
  });
}
setTimeout(runDemo, 1200);
/* 滚到「诚实地说」时，小屏自己弹出来演示一遍（桌面宽度） */
new IntersectionObserver((es, ob) => {
  if (!es.some((e) => e.isIntersecting)) return;
  ob.disconnect();
  if (innerWidth >= 734 && mb.mode === "collapsed") mb.setMode("mini", false);
  runDemo();
}, { threshold: 0.4 }).observe($("#craft"));
$("#replay").addEventListener("click", () => { runDemo(); mb.setMode?.("mini", false); });
