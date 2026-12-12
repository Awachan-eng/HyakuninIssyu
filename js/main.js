
const TOTAL_AREAS = 8;
const STAGES_PER_AREA = 8;

let selectedStage = null;
let currentMatch = null;

const opponentNames = [
  "見習い歌人",
  "若き歌人",
  "熟練歌人",
  "百戦錬磨の歌人",
  "名高き歌人",
  "伝説の歌人",
  "宮廷の歌人",
  "百首を極めし歌人"
];

function showScreen(screenId) {
  document.querySelectorAll(".screen").forEach(screen => {
    screen.classList.remove("active");
  });

  document.getElementById(screenId).classList.add("active");

  window.scrollTo({ top: 0, behavior: "smooth" });
}

function openCpuMap() {
  renderAreaList();
  showScreen("cpuMapScreen");
}

function renderAreaList() {
  const areaList = document.getElementById("areaList");
  areaList.innerHTML = "";

  for (let area = 1; area <= TOTAL_AREAS; area++) {
    const areaCard = document.createElement("section");
    areaCard.className = "area-card";

    if (area !== 1) areaCard.classList.add("locked-area");

    const heading = document.createElement("div");
    heading.className = "area-heading";

    const areaName = document.createElement("h3");
    areaName.className = "area-name";
    areaName.textContent = `第${area}面`;

    const status = document.createElement("span");
    status.className = "area-status";
    status.textContent = area === 1 ? "攻略開始可能" : "🔒 未解放";

    heading.appendChild(areaName);
    heading.appendChild(status);

    const stageGrid = document.createElement("div");
    stageGrid.className = "stage-grid";

    for (let stage = 1; stage <= STAGES_PER_AREA; stage++) {
      const button = document.createElement("button");
      const isBoss = stage === 8;
      const isUnlocked = area === 1 && stage === 1;

      button.className = "stage-button";
      if (isBoss) button.classList.add("boss");

      if (isUnlocked) {
        button.classList.add("unlocked");
      } else {
        button.classList.add("locked");
        button.disabled = true;
      }

      const number = document.createElement("span");
      number.className = "stage-number";
      number.textContent = isUnlocked ? String(stage) : "🔒";

      const caption = document.createElement("span");
      caption.className = "stage-caption";
      caption.textContent = isBoss ? "BOSS" : "STAGE";

      button.appendChild(number);
      button.appendChild(caption);

      if (isUnlocked) {
        button.addEventListener("click", () => {
          openStageDetail(area, stage);
        });
      }

      stageGrid.appendChild(button);
    }

    areaCard.appendChild(heading);
    areaCard.appendChild(stageGrid);
    areaList.appendChild(areaCard);
  }

  updateProgress();
}

function updateProgress() {
  const clearCount = 0;
  const percentage = (clearCount / 64) * 100;

  document.getElementById("clearCount").textContent = clearCount;
  document.getElementById("progressBar").style.width = `${percentage}%`;
}

function openStageDetail(area, stage) {
  selectedStage = { area, stage };

  const isBoss = stage === 8;
  const opponent = opponentNames[area - 1];

  document.getElementById("stageTitle").textContent =
    `第${area}面 第${stage}ステージ`;

  document.getElementById("opponentName").textContent =
    isBoss ? `${opponent}・面のボス` : opponent;

  document.getElementById("matchType").textContent =
    isBoss ? "100枚勝負" : "50枚勝負";

  document.getElementById("detailStageNumber").textContent =
    `${area} - ${stage}`;

  document.getElementById("difficultyText").textContent =
    getDifficulty(area, stage);

  document.getElementById("stageNotice").textContent =
    isBoss ? "強敵との100枚勝負です。" : "対戦の準備ができています。";

  showScreen("stageDetailScreen");
}

function getDifficulty(area, stage) {
  if (area === 1 && stage === 1) return "初級";
  if (area <= 2) return "初級";
  if (area <= 4) return "中級";
  if (area <= 6) return "上級";
  return "最上級";
}

// 配列をランダムに並べ替える
function shuffleArray(array) {
  const shuffled = [...array];

  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }

  return shuffled;
}

// 対戦画面を開始する
function startBattle() {
  if (!selectedStage) return;

  // 百首データの読み込み確認
  if (!Array.isArray(window.poems) || window.poems.length !== 100) {
    alert("百人一首のデータを正しく読み込めませんでした。");
    return;
  }

  const { area, stage } = selectedStage;
  const isBoss = stage === 8;

  const totalCards = isBoss ? 100 : 50;
  const initialField = isBoss ? 50 : 25;

  // 使用する歌をランダムに選択
  const selectedPoems = shuffleArray(window.poems).slice(0, totalCards);

  currentMatch = {
    area,
    stage,
    totalCards,
    initialField,
    playerScore: 0,
    cpuScore: 0,
    playerCombo: 0,
    cpuCombo: 0,
    takenCount: 0,
    mistakeCount: 0,

    // 最初に盤面へ置く札
    fieldPoems: selectedPoems.slice(0, initialField),

    // 盤面に補充するための残り札
    reservePoems: selectedPoems.slice(initialField)
  };

  document.getElementById("battleStageTitle").textContent =
    `第${area}面 第${stage}ステージ`;

  document.getElementById("playerScore").textContent = "0";
  document.getElementById("cpuScore").textContent = "0";
  document.getElementById("playerCombo").textContent = "0";
  document.getElementById("cpuCombo").textContent = "0";

  document.getElementById("remainingCount").textContent =
    totalCards;

  document.getElementById("takenCount").textContent = "0";
  document.getElementById("mistakeCount").textContent = "0";

  document.getElementById("fieldCount").textContent =
    `${initialField}枚`;

  document.getElementById("readingText").textContent =
    "読み上げ機能は次の工程で追加します。";

  document.getElementById("readingSubText").textContent =
    "盤面に並んだ下の句を確認できます。";

  document.getElementById("readButton").disabled = true;
  document.getElementById("readButtonText").textContent =
    "読み上げ機能準備中";

  document.getElementById("penaltyMessage").textContent = "";

  renderPoemCards();
  showScreen("battleScreen");
}

// 盤面に実際の百人一首を表示する
function renderPoemCards() {
  const field = document.getElementById("cardField");
  field.innerHTML = "";

  if (!currentMatch) return;

  currentMatch.fieldPoems.forEach(poem => {
    const card = document.createElement("div");

    card.className = "poem-card";
    card.textContent = poem.lower;
    card.dataset.poemId = poem.id;
    card.setAttribute(
      "aria-label",
      `${poem.id}番 ${poem.lower}`
    );

    field.appendChild(card);
  });

  document.getElementById("fieldCount").textContent =
    `${currentMatch.fieldPoems.length}枚`;
}

// 読み上げ機能は次の工程で実装
function readCurrentPoem() {
  document.getElementById("readingText").textContent =
    "読み上げ機能は準備中です。";
}

// 対戦中断の確認
function confirmExitBattle() {
  const shouldExit = confirm(
    "対戦を中断してステージ選択に戻りますか？"
  );

  if (shouldExit) {
    currentMatch = null;
    openCpuMap();
  }
}

// 対戦結果画面の表示処理
function showBattleResult() {
  if (!currentMatch) return;

  document.getElementById("resultPlayerScore").textContent =
    currentMatch.playerScore;

  document.getElementById("resultCpuScore").textContent =
    currentMatch.cpuScore;

  document.getElementById("resultTaken").textContent =
    `${currentMatch.takenCount}枚`;

  document.getElementById("resultMistakes").textContent =
    `${currentMatch.mistakeCount}回`;

  let message = "引き分け";

  if (currentMatch.playerScore > currentMatch.cpuScore) {
    message = "勝利";
  } else if (currentMatch.playerScore < currentMatch.cpuScore) {
    message = "敗北";
  }

  document.getElementById("resultTitle").textContent = message;
  document.getElementById("resultMessage").textContent = message;

  showScreen("resultScreen");
}

function showComingSoon(modeName) {
  document.getElementById("comingSoonTitle").textContent = modeName;
  showScreen("comingSoonScreen");
}
