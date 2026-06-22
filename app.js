/**
 * HAASG MVP — Holistic Animal Aromatherapy Selection Guide
 * 観察と自己選択を支援するツール（データ保存なし）
 */

// ── 精油カタログ ─────────────────────────────────────────

const OIL_CATALOG = {
  lavender: { id: "lavender", name: "ラベンダー", sub: "Lavender", type: "single" },
  frankincense: { id: "frankincense", name: "フランキンセンス", sub: "Frankincense", type: "single" },
  copaiba: { id: "copaiba", name: "コパイバ", sub: "Copaiba", type: "single" },
  chamomile: { id: "chamomile", name: "ローマンカモミール", sub: "Roman Chamomile", type: "single" },
  myrrh: { id: "myrrh", name: "ミルラ", sub: "Myrrh", type: "single" },
  cardamom: { id: "cardamom", name: "カルダモン", sub: "Cardamom", type: "single" },
  balance: { id: "balance", name: "グランディングブレンド", sub: "Balance（doTERRA）", type: "blend" },
  aromatouch: { id: "aromatouch", name: "マッサージブレンド", sub: "Aromatouch（doTERRA）", type: "blend" },
};

// 候補精油抽出グループ（テーマとは別概念。観察項目から決まる）
const OIL_EXTRACTION_GROUPS = {
  anxiety: "不安・緊張",
  digestion: "消化サポート",
  muscle_joint: "筋肉・関節サポート",
  environment: "安心・環境変化サポート",
  skin_coat: "皮膚・被毛サポート",
  breathing: "呼吸サポート",
  senior: "シニアサポート",
};

// ── 定数データ ──────────────────────────────────────────

const APP_VERSION = "0.1";

const SPECIES = [
  { id: "dog", label: "犬", icon: "🐕" },
  { id: "cat", label: "猫", icon: "🐈" },
  { id: "horse", label: "馬", icon: "🐴" }, // Ver.0.2以降でUI表示予定
];

// Ver.0.1は入門レクチャー付属版のため、UIでは犬・猫のみ表示
const SPECIES_VISIBLE_IDS = APP_VERSION === "0.1"
  ? ["dog", "cat"]
  : SPECIES.map((s) => s.id);

function getVisibleSpecies() {
  return SPECIES.filter((s) => SPECIES_VISIBLE_IDS.includes(s.id));
}

const THEMES = [
  { id: "general", label: "最近なんとなく気になる", icon: "💭", group: "anxiety" },
  { id: "environment", label: "環境に変化があった", icon: "🏠", group: "environment" },
  { id: "behavior", label: "行動に変化がある", icon: "👣", group: "anxiety" },
  { id: "body", label: "身体に変化がある", icon: "🩺", group: "body" },
  { id: "digestion", label: "食事や消化が気になる", icon: "🍽", group: "digestion" },
  { id: "senior", label: "シニア期のサポート", icon: "🌿", group: "body" },
  { id: "balance", label: "心身のバランスを整えたい", icon: "⚖️", group: "anxiety" },
  { id: "other", label: "その他", icon: "📝", group: null },
];

// テーマ → 観察項目 → 候補精油（各項目が精油を直接持つ）
const OBSERVATIONS = {
  body: [
    { id: "lick_scratch", label: "舐める・掻く", oilGroup: "skin_coat", oils: ["lavender", "chamomile", "copaiba"] },
    { id: "coat_skin", label: "毛並み・皮膚", oilGroup: "skin_coat", oils: ["lavender", "chamomile", "copaiba"] },
    { id: "joint_movement", label: "関節・動き", oilGroup: "muscle_joint", oils: ["copaiba", "frankincense", "aromatouch", "balance"] },
    { id: "breathing", label: "呼吸", oilGroup: "breathing", oils: ["frankincense", "lavender", "copaiba"] },
    { id: "senior_change", label: "シニア変化", oilGroup: "senior", oils: ["copaiba", "frankincense", "myrrh", "balance"] },
  ],
  anxiety: [
    { id: "restless", label: "落ち着きがない・興奮気味", oilGroup: "anxiety", oils: ["lavender", "chamomile"] },
    { id: "vocal_tremble", label: "鳴き声・唸り声・震え", oilGroup: "anxiety", oils: ["lavender", "chamomile"] },
    { id: "sensitive", label: "環境や状況への敏感さ", oilGroup: "anxiety", oils: ["copaiba", "balance"] },
    { id: "sleep", label: "休息・睡眠の変化", oilGroup: "anxiety", oils: ["lavender", "balance"] },
    { id: "social", label: "人や他の動物への反応", oilGroup: "anxiety", oils: ["chamomile", "copaiba", "balance"] },
  ],
  digestion: [
    { id: "appetite", label: "食欲の変化", oilGroup: "digestion", oils: ["cardamom", "lavender"] },
    { id: "eating", label: "食べ方・量の変化", oilGroup: "digestion", oils: ["cardamom", "myrrh"] },
    { id: "water_elimination", label: "水・排泄の変化", oilGroup: "digestion", oils: ["myrrh", "lavender"] },
    { id: "after_meal", label: "食後の様子", oilGroup: "digestion", oils: ["cardamom", "lavender", "myrrh"] },
  ],
  environment: [
    { id: "routine", label: "生活リズム・住環境の変化", oilGroup: "environment", oils: ["balance", "lavender"] },
    { id: "new_member", label: "新しい家族（人・動物）", oilGroup: "environment", oils: ["balance", "copaiba"] },
    { id: "event", label: "引っ越し・旅行・来客", oilGroup: "environment", oils: ["lavender", "copaiba"] },
    { id: "space", label: "過ごす場所・寝床の変化", oilGroup: "environment", oils: ["balance", "lavender", "copaiba"] },
  ],
  other: [
    { id: "lick_scratch", label: "舐める・掻く", oilGroup: "skin_coat", oils: ["lavender", "chamomile", "copaiba"] },
    { id: "coat_skin", label: "毛並み・皮膚", oilGroup: "skin_coat", oils: ["lavender", "chamomile", "copaiba"] },
    { id: "joint_movement", label: "関節・動き", oilGroup: "muscle_joint", oils: ["copaiba", "frankincense", "aromatouch", "balance"] },
    { id: "anxious", label: "不安・緊張の様子", oilGroup: "anxiety", oils: ["lavender", "chamomile", "copaiba", "balance"] },
    { id: "digest", label: "食事・消化が気になる", oilGroup: "digestion", oils: ["cardamom", "myrrh", "lavender"] },
    { id: "env", label: "環境の変化の影響", oilGroup: "environment", oils: ["balance", "lavender", "copaiba"] },
  ],
};

const REACTIONS = [
  { id: "approach", label: "近づいた" },
  { id: "interest", label: "興味を示した" },
  { id: "deep_sniff", label: "深く嗅いだ" },
  { id: "repeat_sniff", label: "繰り返し嗅いだ" },
  { id: "calm", label: "落ち着いた" },
  { id: "leave", label: "離れた" },
  { id: "reject", label: "拒否した" },
  { id: "other", label: "その他" },
];

const STEP_LABELS = [
  "動物種",
  "テーマ",
  "観察",
  "精油",
  "記録",
  "メモ",
  "振り返り",
];

const TOTAL_STEPS = 7;

// ── 状態 ────────────────────────────────────────────────

const state = {
  currentStep: 1,
  species: null,
  theme: null,
  observationChecks: [],
  observationMemo: "",
  candidateOils: [],
  currentOilIndex: 0,
  reactions: {},
  insightMemo: "",
};

// ── DOM ─────────────────────────────────────────────────

const progressList = document.getElementById("progressList");
const speciesGrid = document.getElementById("speciesGrid");
const themeGrid = document.getElementById("themeGrid");
const observationQuestions = document.getElementById("observationQuestions");
const observationMemo = document.getElementById("observationMemo");
const oilGroupBadge = document.getElementById("oilGroupBadge");
const oilList = document.getElementById("oilList");
const oilProgress = document.getElementById("oilProgress");
const reactionForm = document.getElementById("reactionForm");
const insightMemo = document.getElementById("insightMemo");
const summary = document.getElementById("summary");
const backBtn = document.getElementById("backBtn");
const nextBtn = document.getElementById("nextBtn");
const restartBtn = document.getElementById("restartBtn");

// ── 精油ロジック ─────────────────────────────────────────

function getThemeGroup() {
  const theme = THEMES.find((t) => t.id === state.theme);
  if (!theme) return null;
  if (theme.id === "other") return null;
  return theme.group;
}

function getObservationKey() {
  const group = getThemeGroup();
  return group || "other";
}

function getExtractedGroupLabels() {
  const checked = getCheckedObservations();
  const seen = new Set();
  const labels = [];

  checked.forEach((obs) => {
    const label = OIL_EXTRACTION_GROUPS[obs.oilGroup];
    if (label && !seen.has(obs.oilGroup)) {
      seen.add(obs.oilGroup);
      labels.push(label);
    }
  });

  return labels;
}

function getExtractedGroupsDisplay() {
  const labels = getExtractedGroupLabels();
  return labels.length ? labels.join("、") : "—";
}

function getCheckedObservations() {
  const key = getObservationKey();
  const items = OBSERVATIONS[key] || [];
  return items.filter((obs) => state.observationChecks.includes(obs.id));
}

function computeCandidateOils() {
  const checked = getCheckedObservations();
  if (checked.length === 0) return [];

  const oilSet = new Set();
  const ordered = [];

  checked.forEach((obs) => {
    obs.oils.forEach((oilId) => {
      if (!oilSet.has(oilId)) {
        oilSet.add(oilId);
        ordered.push(oilId);
      }
    });
  });

  return ordered.map((id) => OIL_CATALOG[id]).filter(Boolean);
}

// ── 初期化 ──────────────────────────────────────────────

function init() {
  renderProgress();
  renderSpecies();
  renderThemes();
  updateUI();
}

// ── レンダリング ────────────────────────────────────────

function renderProgress() {
  progressList.innerHTML = STEP_LABELS.map((label, i) => {
    const step = i + 1;
    let cls = "progress__item";
    if (step === state.currentStep) cls += " progress__item--active";
    else if (step < state.currentStep) cls += " progress__item--done";
    return `<li class="${cls}"><span class="progress__dot"></span><span>${label}</span></li>`;
  }).join("");
}

function renderSpecies() {
  speciesGrid.innerHTML = getVisibleSpecies().map((s) => `
    <div class="card ${state.species === s.id ? "card--selected" : ""}" data-species="${s.id}" role="button" tabindex="0">
      <span class="card__icon">${s.icon}</span>
      <span class="card__label">${s.label}</span>
    </div>
  `).join("");

  speciesGrid.querySelectorAll(".card").forEach((card) => {
    const select = () => {
      state.species = card.dataset.species;
      renderSpecies();
      updateNavButtons();
    };
    card.addEventListener("click", select);
    card.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") { e.preventDefault(); select(); }
    });
  });
}

function renderThemes() {
  themeGrid.innerHTML = THEMES.map((t) => `
    <div class="card card--list ${state.theme === t.id ? "card--selected" : ""}" data-theme="${t.id}" role="button" tabindex="0">
      <span class="card__icon">${t.icon}</span>
      <span class="card__label">${t.label}</span>
    </div>
  `).join("");

  themeGrid.querySelectorAll(".card").forEach((card) => {
    const select = () => {
      state.theme = card.dataset.theme;
      state.observationChecks = [];
      renderThemes();
      updateNavButtons();
    };
    card.addEventListener("click", select);
    card.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") { e.preventDefault(); select(); }
    });
  });
}

function renderObservationQuestions() {
  const key = getObservationKey();
  const items = OBSERVATIONS[key];

  const checkboxes = items.map((obs) => {
    const checked = state.observationChecks.includes(obs.id) ? "checked" : "";
    return `
      <label class="observation-check">
        <input type="checkbox" data-obs="${obs.id}" ${checked}>
        <span class="observation-check__label">${obs.label}</span>
      </label>
    `;
  }).join("");

  observationQuestions.innerHTML = `
    <div class="observation-checks">${checkboxes}</div>
  `;

  observationQuestions.querySelectorAll('input[type="checkbox"]').forEach((cb) => {
    cb.addEventListener("change", () => {
      const obsId = cb.dataset.obs;
      if (cb.checked) {
        if (!state.observationChecks.includes(obsId)) {
          state.observationChecks.push(obsId);
        }
      } else {
        state.observationChecks = state.observationChecks.filter((id) => id !== obsId);
      }
      updateNavButtons();
    });
  });
}

function renderOils() {
  const oils = state.candidateOils;
  oilGroupBadge.textContent = `候補グループ：${getExtractedGroupsDisplay()}`;

  if (oils.length === 0) {
    oilList.innerHTML = `<p class="empty-message">候補精油がありません。観察ステップに戻って項目を選び直してください。</p>`;
    return;
  }

  oilList.innerHTML = oils.map((oil, i) => `
    <div class="oil-card">
      <div class="oil-card__num">${i + 1}</div>
      <div>
        <div class="oil-card__name">${oil.name}</div>
        <div class="oil-card__sub">${oil.sub}</div>
      </div>
    </div>
  `).join("");
}

function renderReactionForm() {
  const oils = state.candidateOils;
  const idx = state.currentOilIndex;

  if (oils.length === 0) {
    reactionForm.innerHTML = `<p class="empty-message">記録する候補精油がありません。</p>`;
    oilProgress.innerHTML = "";
    return;
  }

  const oil = oils[idx];
  const saved = state.reactions[oil.id] || { checks: [], other: "" };

  oilProgress.innerHTML = `
    <div class="oil-progress__bar">
      <div class="oil-progress__fill" style="width: ${((idx + 1) / oils.length) * 100}%"></div>
    </div>
    <p class="oil-progress__text">${idx + 1} / ${oils.length} — ${oil.name}</p>
  `;

  const checkboxes = REACTIONS.map((r) => {
    const checked = saved.checks.includes(r.id) ? "checked" : "";
    return `
      <label class="checkbox-item">
        <input type="checkbox" data-reaction="${r.id}" ${checked}>
        ${r.label}
      </label>
    `;
  }).join("");

  reactionForm.innerHTML = `
    <div class="reaction-form">
      <div class="reaction-form__title">${oil.name}</div>
      <div class="reaction-form__sub">${oil.sub}</div>
      <p class="reaction-form__guide">この精油を提示したときの動物の反応を記録してください。</p>
      <div class="checkbox-grid">${checkboxes}</div>
      <div class="reaction-form__other">
        <input type="text" id="reactionOther" placeholder="その他の反応があれば記入" value="${saved.other}">
      </div>
    </div>
  `;

  reactionForm.querySelectorAll('input[type="checkbox"]').forEach((cb) => {
    cb.addEventListener("change", () => {
      const reactionId = cb.dataset.reaction;
      if (!state.reactions[oil.id]) state.reactions[oil.id] = { checks: [], other: "" };
      if (cb.checked) {
        if (!state.reactions[oil.id].checks.includes(reactionId)) {
          state.reactions[oil.id].checks.push(reactionId);
        }
      } else {
        state.reactions[oil.id].checks = state.reactions[oil.id].checks.filter((r) => r !== reactionId);
      }
    });
  });

  const otherInput = document.getElementById("reactionOther");
  otherInput.addEventListener("input", () => {
    if (!state.reactions[oil.id]) state.reactions[oil.id] = { checks: [], other: "" };
    state.reactions[oil.id].other = otherInput.value;
  });
}

function renderSummary() {
  const speciesLabel = SPECIES.find((s) => s.id === state.species)?.label || "—";
  const themeLabel = THEMES.find((t) => t.id === state.theme)?.label || "—";
  const checkedLabels = getCheckedObservations().map((o) => o.label);
  const oils = state.candidateOils;

  const reactionHtml = oils.map((oil) => {
    const saved = state.reactions[oil.id];
    if (!saved || (saved.checks.length === 0 && !saved.other)) {
      return `<li><strong>${oil.name}</strong>：<span class="summary__empty">記録なし</span></li>`;
    }
    const tags = saved.checks.map((id) => {
      const label = REACTIONS.find((r) => r.id === id)?.label || id;
      return `<span class="tag">${label}</span>`;
    }).join("");
    const otherText = saved.other ? `<span class="tag">${saved.other}</span>` : "";
    return `<li><strong>${oil.name}</strong><div class="summary__reaction-tags">${tags}${otherText}</div></li>`;
  }).join("");

  const obsHtml = checkedLabels.length
    ? `<ul class="summary__obs-list">${checkedLabels.map((l) => `<li>${l}</li>`).join("")}</ul>`
    : '<span class="summary__empty">—</span>';

  const oilsHtml = oils.length
    ? oils.map((o) => o.name).join("、")
    : '<span class="summary__empty">—</span>';

  summary.innerHTML = `
    <div class="summary__section">
      <div class="summary__label">動物種</div>
      <div class="summary__value">${speciesLabel}</div>
    </div>
    <div class="summary__section">
      <div class="summary__label">テーマ</div>
      <div class="summary__value">${themeLabel}</div>
    </div>
    <div class="summary__section">
      <div class="summary__label">候補グループ</div>
      <div class="summary__value">${getExtractedGroupsDisplay()}</div>
    </div>
    <div class="summary__section">
      <div class="summary__label">観察（チェック項目）</div>
      <div class="summary__value">${obsHtml}</div>
    </div>
    <div class="summary__section">
      <div class="summary__label">候補精油</div>
      <div class="summary__value">${oilsHtml}</div>
    </div>
    <div class="summary__disclaimer">
      <p>※この結果は観察内容から抽出された参考例です。実際の選択は、動物の反応や自己選択を観察しながら行ってください。</p>
      <p>※個々の状態や背景によって、より適した精油や選択肢がある場合があります。詳しくはベーシック講座で学びます。</p>
      <p>※動物への使用を検討する場合は、品質管理や成分情報が明確な精油を選ぶことが大切です。市販品の中には動物への使用に適さないものもあります。製品選びに迷う場合はお気軽にお問い合わせください。</p>
    </div>
    <div class="summary__section">
      <div class="summary__label">観察メモ</div>
      <div class="summary__value">${state.observationMemo || '<span class="summary__empty">—</span>'}</div>
    </div>
    <div class="summary__section">
      <div class="summary__label">自己選択の記録</div>
      <ul class="summary__reactions">${reactionHtml || '<li class="summary__empty">—</li>'}</ul>
    </div>
    <div class="summary__section">
      <div class="summary__label">気づきメモ</div>
      <div class="summary__value">${state.insightMemo || '<span class="summary__empty">—</span>'}</div>
    </div>
  `;
}

// ── ナビゲーション ──────────────────────────────────────

function canProceed() {
  switch (state.currentStep) {
    case 1: return state.species !== null;
    case 2: return state.theme !== null;
    case 3: return state.observationChecks.length > 0 && computeCandidateOils().length > 0;
    case 4: return state.candidateOils.length > 0;
    case 5: return true;
    default: return true;
  }
}

function getNextButtonLabel() {
  if (state.currentStep === 5) {
    const last = state.currentOilIndex >= state.candidateOils.length - 1;
    return last ? "記録を完了" : "次の精油へ";
  }
  if (state.currentStep === 6) return "振り返りへ";
  if (state.currentStep === TOTAL_STEPS) return "完了";
  return "次へ";
}

function updateNavButtons() {
  backBtn.disabled = state.currentStep === 1 && state.currentOilIndex === 0;

  if (state.currentStep === 5 && state.currentOilIndex > 0) {
    backBtn.disabled = false;
  }

  nextBtn.textContent = getNextButtonLabel();
  nextBtn.disabled = !canProceed();
  nextBtn.style.display = state.currentStep === TOTAL_STEPS ? "none" : "";
}

function showStep(step) {
  for (let i = 1; i <= TOTAL_STEPS; i++) {
    const el = document.getElementById(`step${i}`);
    el.classList.toggle("step--hidden", i !== step);
  }

  if (step === 3) renderObservationQuestions();
  if (step === 4) renderOils();
  if (step === 5) renderReactionForm();
  if (step === 7) renderSummary();

  renderProgress();
  updateNavButtons();
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function updateUI() {
  showStep(state.currentStep);
}

function goNext() {
  if (!canProceed()) return;

  if (state.currentStep === 3) {
    state.observationMemo = observationMemo.value;
    state.candidateOils = computeCandidateOils();
    state.currentOilIndex = 0;
  }

  if (state.currentStep === 5) {
    if (state.currentOilIndex < state.candidateOils.length - 1) {
      state.currentOilIndex++;
      renderReactionForm();
      updateNavButtons();
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }
  }

  if (state.currentStep === 6) {
    state.insightMemo = insightMemo.value;
  }

  if (state.currentStep < TOTAL_STEPS) {
    state.currentStep++;
    if (state.currentStep === 5) state.currentOilIndex = 0;
    updateUI();
  }
}

function goBack() {
  if (state.currentStep === 5 && state.currentOilIndex > 0) {
    state.currentOilIndex--;
    renderReactionForm();
    updateNavButtons();
    window.scrollTo({ top: 0, behavior: "smooth" });
    return;
  }

  if (state.currentStep > 1) {
    if (state.currentStep === 4) {
      state.observationMemo = observationMemo.value;
    }
    if (state.currentStep === 6) {
      state.insightMemo = insightMemo.value;
    }
    if (state.currentStep === 5) {
      state.currentOilIndex = state.candidateOils.length - 1;
    }
    state.currentStep--;
    updateUI();
  }
}

function restart() {
  state.currentStep = 1;
  state.species = null;
  state.theme = null;
  state.observationChecks = [];
  state.observationMemo = "";
  state.candidateOils = [];
  state.currentOilIndex = 0;
  state.reactions = {};
  state.insightMemo = "";

  observationMemo.value = "";
  insightMemo.value = "";

  renderSpecies();
  renderThemes();
  updateUI();
}

// ── イベント ────────────────────────────────────────────

backBtn.addEventListener("click", goBack);
nextBtn.addEventListener("click", goNext);
restartBtn.addEventListener("click", restart);

init();
