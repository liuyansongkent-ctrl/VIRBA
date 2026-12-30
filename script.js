const $ = (s) => document.querySelector(s),
  all = (s) => Array.from(document.querySelectorAll(s));
const pdfURL = "assets/VIRBA.pdf";
function setPDF(el) {
  el.href = pdfURL + (el.hasAttribute("download") ? "" : "#page=" + el.dataset.pdf);
}
// On file://, Chromium opens a local PDF instead of honoring the download attribute.
if (location.protocol === "file:") {
  const pdfLink = document.querySelector("a[data-pdf][download]");
  pdfLink.removeAttribute("download");
  pdfLink.target = "_blank";
  pdfLink.rel = "noopener";
  const label = pdfLink.querySelector("[data-zh]");
  label.textContent = "Open PDF";
  label.dataset.zh = "打开论文 PDF";
  pdfLink.querySelector("[aria-hidden]").textContent = "↗";
}
all("[data-pdf]").forEach(setPDF);
let zh = false,
  current = 0;
const tr = (en, cn) => (zh ? cn : en);
const bilingual = all("[data-zh]").map((el) => [el, el.innerHTML]);
const stats = [
  [
    [
      [50, 35.4],
      [69.7, 50.4],
      [76.2, 61.7],
    ],
    3,
    7,
    "Length-controlled win rate · benchmark results",
    "基准评测 · 长度控制胜率",
    "VIRBA improves on single-view RL by <strong>6.5 percentage points</strong> on clear speech and <strong>11.3 points</strong> on disfluent speech.",
    "相比单视角强化学习，VIRBA 在流利语音上的胜率提高了 <strong>6.5 个百分点</strong>，在不流利语音上提高了 <strong>11.3 个百分点</strong>。",
  ],
  [
    [82.6, 91.7, 96.2],
    2,
    6,
    "Semantic consistency · 0–100",
    "跨语音语义一致性 · 0–100 分",
    "<strong>+4.5 points</strong> over single-view RL. This measures how closely answers agree in meaning across speech variants. They can still agree on a wrong answer.",
    "比单视角强化学习<strong>高 4.5 分</strong>。这项指标衡量不同语音下的回答在语义上有多接近。多个回答也可能一致地答错。",
  ],
  [
    [45.8, 52.7, 62.8],
    5,
    8,
    "SpeechR multiple-choice accuracy",
    "SpeechR 选择题准确率",
    "<strong>+10.1 percentage points</strong> over single-view RL on SpeechR multiple-choice questions. A separate specialist, Step-Audio-R1, scored 70.5%.",
    "在 SpeechR 选择题上，比单视角强化学习<strong>高 10.1 个百分点</strong>。专门的推理模型 Step-Audio-R1 在该项达到 70.5%。",
  ],
  [
    [43.1, 59.0, 68.0],
    14,
    16,
    "Held-out human recordings · length-controlled win rate",
    "留出的真人录音 · 长度控制胜率",
    "<strong>+9.0 percentage points</strong> over single-view RL on human recordings held out from training. This test probes transfer beyond synthetic voices.",
    "在未用于训练的真人录音上，比单视角强化学习<strong>高 9.0 个百分点</strong>。这个测试用来观察效果能否从合成语音迁移到真实语音。",
  ],
];
function results() {
  let [values, table, p, en, cn, info, infoCn] = stats[current];
  all("[data-metric]").forEach((el, i) => el.setAttribute("aria-pressed", i === current));
  let ref = $("#resultRef");
  ref.dataset.pdf = p;
  setPDF(ref);
  ref.textContent = tr("Table " + table + " · p. " + p + " ↗", "表 " + table + " · 第 " + p + " 页 ↗");
  $("#axis").textContent = tr(en, cn);
  const names = [tr("Base model", "基础模型"), tr("Single-view RL", "单视角强化学习"), "VIRBA"];
  if (current === 0) {
    const cell = (x) =>
      '<td><div><span style="width:' + x + '%"></span><b>' + x.toFixed(1) + "%</b></div></td>";
    const rows = values
      .map((pair, i) => '<tr><th scope="row">' + names[i] + "</th>" + pair.map(cell).join("") + "</tr>")
      .join("");
    $("#bars").innerHTML =
      '<table class="pairs" aria-labelledby="axis"><thead><tr><th scope="col">' +
      tr("Model", "模型") +
      '</th><th scope="col">' +
      tr("Clear", "Clear · 流利") +
      '</th><th scope="col">' +
      tr("Disfluent", "Disfluent · 不流利") +
      "</th></tr></thead><tbody>" +
      rows +
      '</tbody></table><div class="note">' +
      tr(
        "Clear and Disfluent correspond to Clean LC and Disfl. LC in Table 3.",
        "Clear 和 Disfluent 对应表 3 的 Clean LC 与 Disfl. LC 两列。",
      ) +
      "</div>";
  } else {
    $("#bars").innerHTML = values
      .map(
        (v, i) =>
          '<div class="barRow"><span>' +
          names[i] +
          '</span><div class="track"><div class="fill" style="width:' +
          v +
          '%"></div></div><b>' +
          v.toFixed(1) +
          (current === 1 ? "" : "%") +
          "</b></div>",
      )
      .join("");
  }
  $("#finding").innerHTML = tr(info, infoCn);
}
// The hero links and the chart buttons use the same metric IDs and results.
all("[data-metric], [data-highlight]").forEach((el) => {
  el.addEventListener("click", () => {
    current = Number(el.dataset.metric ?? el.dataset.highlight);
    results();
  });
});
results();
const takes = all(".take");
const pairButton = $("#playBoth");
let paired = false;
function pairedState(value) {
  paired = value;
  pairButton.textContent = tr(value ? "Stop" : "Play both", value ? "停止" : "连续播放");
  pairButton.setAttribute("aria-pressed", String(paired));
}
const audioName = (i) => (i === 0 ? tr("Clear speech", "流利语音") : tr("Disfluent speech", "不流利语音"));
const clock = (seconds) => Math.floor(seconds / 60) + ":" + String(Math.floor(seconds % 60)).padStart(2, "0");
function renderTake(t, i) {
  const a = t.querySelector("audio"),
    b = t.querySelector("button"),
    slider = t.querySelector("input");
  const dur = Number.isFinite(a.duration) ? a.duration : Number(t.dataset.duration);
  const playing = !a.paused && !a.ended,
    now = a.ended ? 0 : a.currentTime;
  t.classList.toggle("playing", playing);
  const name = audioName(i);
  b.setAttribute("aria-label", tr(playing ? "Pause " : "Play ", playing ? "暂停" : "播放") + name);
  slider.setAttribute("aria-label", tr("Seek in ", "调整播放位置") + name);
  slider.max = dur;
  slider.value = now;
  slider.setAttribute("aria-valuetext", clock(now) + " / " + clock(dur));
  if (i === 1) {
    const marks = all("#quote mark");
    marks.forEach((m, n) =>
      m.classList.toggle(
        "spoken",
        playing && (n === 0 ? now >= 0.12 && now < 0.55 : now >= 1.28 && now < 1.58),
      ),
    );
  }
  t.style.setProperty("--progress", Math.min(100, (now / dur) * 100) + "%");
  t.querySelector(".time").textContent = clock(now > 0 ? now : Math.round(dur));
}
function resetOthers(i) {
  takes.forEach((other, n) => {
    if (n !== i) {
      const a = other.querySelector("audio");
      if (!a.paused) a.pause();
      if (a.currentTime > 0) a.currentTime = 0;
      renderTake(other, n);
    }
  });
}
async function startTrack(a) {
  try {
    await a.play();
  } catch (err) {
    if (err.name !== "AbortError") {
      pairedState(false);
      a.setAttribute("controls", "");
      a.style.cssText = "display:block;width:100%;grid-column:1/-1";
    }
  }
}
pairButton.onclick = () => {
  const next = !paired;
  pairedState(next);
  resetOthers(-1);
  if (next) startTrack(takes[0].querySelector("audio"));
};
takes.forEach((t, i) => {
  const a = t.querySelector("audio"),
    btn = t.querySelector("button"),
    slider = t.querySelector("input");
  let raf;
  function track() {
    renderTake(t, i);
    cancelAnimationFrame(raf);
    if (!a.paused && !a.ended) raf = requestAnimationFrame(track);
  }
  btn.addEventListener("click", () => {
    pairedState(false);
    if (!a.paused) {
      a.pause();
      return;
    }
    resetOthers(i);
    if (a.ended || a.currentTime >= a.duration - 0.025) a.currentTime = 0;
    startTrack(a);
  });
  slider.addEventListener("input", () => {
    pairedState(false);
    resetOthers(i);
    a.currentTime = Math.min(Number(slider.value), Number(slider.max) - 0.005);
    renderTake(t, i);
  });
  a.addEventListener("play", () => {
    resetOthers(i);
    track();
  });
  a.addEventListener("ended", () => {
    if (!paired || !a.ended) return;
    if (i === 0) startTrack(takes[1].querySelector("audio"));
    else pairedState(false);
  });
  ["ended", "pause", "timeupdate", "loadedmetadata", "seeked"].forEach((event) =>
    a.addEventListener(event, () => renderTake(t, i)),
  );
  renderTake(t, i);
});
function copyText() {
  return tr("Copy BibTeX", "复制 BibTeX");
}
$("#language").onclick = () => {
  zh = !zh;
  document.documentElement.lang = zh ? "zh" : "en";
  bilingual.forEach(([el, en]) => (el.innerHTML = tr(en, el.dataset.zh)));
  $("#language").textContent = tr("中文", "EN");
  $("#language").setAttribute("aria-label", tr("切换到中文版", "Switch to English"));
  $("#copy").textContent = copyText();
  results();
  updateBudget();
  drawAblation();
  pairedState(paired);
  takes.forEach(renderTake);
};
let choice = 0;
function updateBudget() {
  const [k, n, r, c, cost] = [
    [2, 4, 56.8, 0.94, 0.5],
    [4, 2, 58.5, 0.953, 0.5],
    [4, 4, 61.7, 0.962, 1],
    [6, 4, 62.0, 0.965, 1.5],
  ][choice];
  all("#layouts button").forEach((el, i) => el.setAttribute("aria-pressed", choice === i));
  $("#matrix").style.gridTemplateColumns = "repeat(" + n + ", 12px)";
  $("#matrix").innerHTML = "<i></i>".repeat(n * k);
  $("#total").textContent = tr(k + " views, " + n * k + " answers", k + " 种语音，共 " + n * k + " 个回答");
  $("#rob").textContent = r.toFixed(1);
  $("#sem").textContent = c.toFixed(3);
  $("#cost").textContent = cost.toFixed(2) + "×";
}
all("#layouts button").forEach(
  (el, i) =>
    (el.onclick = () => {
      choice = i;
      updateBudget();
    }),
);
updateBudget();
const citation = `@inproceedings{liu2026virba,
  title  = {Enhancing Speech Large Language Models through Reinforced Behavior Alignment},
  author = {Liu, Yansong and Liu, Yuan},
  booktitle = {Advances in Neural Information Processing Systems},
  year = {2026}
}`;
$("#copy").onclick = async () => {
  try {
    await navigator.clipboard.writeText(citation);
  } catch (e) {
    const box = document.createElement("textarea");
    box.value = citation;
    document.body.append(box);
    box.select();
    let ok = document.execCommand("copy");
    box.remove();
    if (!ok) {
      prompt(tr("Copy citation", "复制引用"), citation);
      return;
    }
  }
  $("#copy").textContent = tr("Copied ✓", "已复制 ✓");
  setTimeout(() => ($("#copy").textContent = copyText()), 2000);
};
function wirePanel(id, initial, draw) {
  const buttons = all(id + " button");
  let selected = initial;
  function refresh() {
    buttons.forEach((b, i) => b.setAttribute("aria-pressed", i === selected));
    draw(selected);
  }
  buttons.forEach((b, i) =>
    b.addEventListener("click", () => {
      selected = i;
      refresh();
    }),
  );
  refresh();
  return refresh;
}
const abl = [
  [
    66.8,
    58.3,
    "DOWIS LC",
    "DOWIS 长度控制胜率",
    "Cross-view consistency also falls from 0.962 to 0.913.",
    "跨语音语义一致性也从 0.962 降至 0.913。",
  ],
  [
    62.8,
    56.6,
    "SpeechR MC accuracy",
    "SpeechR 选择题准确率",
    "Without explicit correctness checks, accuracy on spoken reasoning questions falls.",
    "移除可验证奖励后，语音推理选择题的准确率下降。",
  ],
  [
    62.8,
    57.8,
    "SpeechR MC accuracy",
    "SpeechR 选择题准确率",
    "Removing the adaptive reasoning signal hurts multiple-choice reasoning.",
    "去掉按需推理奖励后，选择题推理的准确率下降。",
  ],
  [
    61.7,
    47.5,
    "Disfluent speech LC",
    "不流利语音长度控制胜率",
    "Training without the robust speech views produces the largest drop on disfluent speech among these five variants.",
    "在这五种变体中，去掉扰动语音对不流利语音胜率的影响最大。",
  ],
  [
    66.8,
    56.1,
    "DOWIS LC",
    "DOWIS 长度控制胜率",
    "This run replaces CA-GRPO with a pairwise update using only the highest- and lowest-scoring answers.",
    "将 CA-GRPO 换成仅使用最高分和最低分回答的成对更新后，DOWIS 胜率下降。",
  ],
];
const drawAblation = wirePanel("#ablations", 4, (i) => {
  const [full, variant, en, cn, info, infoCN] = abl[i];
  const row = (label, n) =>
    '<div class="barRow"><span>' +
    label +
    '</span><div class="track"><div class="fill" style="width:' +
    n +
    '%"></div></div><b>' +
    n.toFixed(1) +
    "%</b></div>";
  $("#comparison").innerHTML =
    '<div class="tech">' +
    tr(en, cn) +
    '</div><div class="data">' +
    row(tr("Full VIRBA", "完整 VIRBA"), full) +
    row(tr("Variant", "变体"), variant) +
    "</div><p><strong>−" +
    (full - variant).toFixed(1) +
    tr(" percentage points", " 个百分点") +
    "</strong> &nbsp;" +
    tr(info, infoCN) +
    "</p>";
});
function art() {
  const { sin, cos, exp, sqrt, max, min, PI, pow } = Math;
  const bell = (x, mu, w) => exp(-((x - mu) ** 2) / (w * w));
  const smooth = (x) => {
    let t = max(0, min(x, 1));
    return t * t * (3 - 2 * t);
  };
  const fix = (x) => x.toFixed(1);
  function echo(view, w, h) {
    let path = "";
    for (let ix = 0; ix < w; ix += 3) {
      const x = ix / w,
        k = view + 1;
      const a =
        (0.47 + 0.32 * sin(ix * 17.32 + view) + 0.16 * cos(ix * 8 + k)) *
        (0.56 * bell(x, 0.11, 0.048) +
          0.81 * bell(x, 0.22 + 0.07 * sin(k), 0.05) +
          0.55 * bell(x, 0.39, 0.06) +
          1.1 * bell(x, 0.59 + 0.07 * cos(k), 0.06) +
          0.64 * bell(x, 0.81, 0.075) +
          0.46 * bell(x, 0.91, 0.03));
      const l = 0.5 + h * (a + (k === 3 ? 0.15 : 0.002)) * 0.44;
      path += "M" + ix + " " + fix(h / 2 - l) + "v" + fix(l * 2);
    }
    return '<path d="' + path + '" stroke-width="1.65" stroke="#244ce3" stroke-linecap="round"/>';
  }
  all(".view svg").forEach((el, i) => (el.innerHTML = echo(i, 180, 30)));
  let svg =
    '<defs><pattern id="grid" width="15" height="15" patternUnits="userSpaceOnUse"><circle cx="6" cy="6" r=".82" fill="#6681bf" opacity=".26"/></pattern><radialGradient id="fade"><stop offset="55%" stop-color="white"/><stop offset="100%" stop-color="white" stop-opacity=".01"/></radialGradient><mask id="edge"><ellipse cx="330" cy="206" rx="407" ry="278" fill="url(#fade)"/></mask></defs><path d="M0 0H660V412H0Z" mask="url(#edge)" fill="url(#grid)"/>';
  const ys = [62, 158, 254, 350],
    colors = ["#1940ce", "#3153ef", "#4a71fe", "#1e43dc"];
  for (let v = 0; v < 4; v++) {
    const y = ys[v],
      k = v + 1;
    svg += '<g fill="none" stroke="' + colors[v] + '">';
    svg += '<path d="M26 ' + y + 'H285" stroke-dasharray="2 5" opacity=".34"/>';
    for (let j = 0; j < 39; j++) {
      const u = j / 38,
        f = u - 0.5;
      let path = "";
      for (let i = 0; i <= 252; i++) {
        const t = i / 252,
          x = 28 + t * 571;
        let p = smooth((t - 0.28) / 0.53);
        const center = y * (1 - p) + 206 * p;
        const amp1 = bell(t, 0.17 + 0.028 * cos(v * 3), 0.084) * (29 + 9 * cos(k * 0.7));
        const amp2 = bell(t, 0.335 + 0.037 * sin(v * 2), 0.118) * (37 + 7 * sin(k));
        const amp3 = bell(t, 0.54, 0.164) * 53;
        const mid =
          amp1 * sin(t * 32 + v * 1.1 + u * 3.9) +
          amp2 * sin(t * 23 + 3 * v - u * 3.15) +
          amp3 * sin(t * 13 + v * 1.92 + u * 2.66);
        const end = bell(t, 0.818, 0.113) * sin(29 * t + u * 2.45 + v * 0.115) * 45;
        const ripple = sin(38 * t + v * 3 - u * 2.1) * 9 * bell(t, 0.48, 0.24);
        let py =
          center +
          mid * (1 - smooth((t - 0.59) / 0.28)) +
          end +
          ripple +
          f * (0.7 + bell(t, 0.45, 0.27) * 23 + bell(t, 0.84, 0.094) * 19);
        path += (i === 0 ? "M" : "L") + fix(x) + " " + fix(py);
      }
      svg +=
        '<path d="' +
        path +
        '" stroke-width="' +
        (j % 6 === 0 ? 1.12 : 0.86) +
        '" opacity="' +
        (0.39 + 0.28 * cos(u * 4 + v) ** 2) +
        '"/>';
    }
    svg += '</g><circle cx="27" cy="' + y + '" r="3.4" fill="#244ce3"/>';
  }
  svg +=
    '<path d="M599 206h32" stroke="#244ce3" stroke-width="1.4"/><circle cx="631" cy="206" r="10" stroke="#244ce3" fill="#fafaf7" stroke-width="1.5"/><circle cx="631" cy="206" r="5.5" fill="#244ce3"/>';
  $("#art").innerHTML = svg;
}
art();
