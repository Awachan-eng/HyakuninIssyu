
const TOTAL_AREAS = 8;
const STAGES_PER_AREA = 8;

let selectedStage = null;

// 面ごとのCPU名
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

// 画面切り替え
function showScreen(screenId) {
  document.querySelectorAll(".screen").forEach(screen => {
    screen.classList.remove("active");
  });

  document.getElementById(screenId).classList.add("active");

  window.scrollTo({
    top: 0,
    behavior: "smooth"
  });
}

// CPU対戦の面選択画面を開く
function openCpuMap() {
  renderAreaList();
  showScreen("cpuMapScreen");
}

// 面・ステージ一覧を作成
function renderAreaList() {
  const areaList = document.getElementById("areaList");
  areaList.innerHTML = "";

  for (let area = 1; area <= TOTAL_AREAS; area++) {
    const areaCard = document.createElement("section");
    areaCard.className = "area-card";

    if (area !== 1) {
      areaCard.classList.add("locked-area");
    }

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

      if (isBoss) {
        button.classList.add("boss");
      }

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

// 攻略状況の表示
function updateProgress() {
  // 現時点ではクリア済みステージはありません
  const clearCount = 0;
  const percentage = (clearCount / 64) * 100;

  document.getElementById("clearCount").textContent = clearCount;
  document.getElementById("progressBar").style.width = `${percentage}%`;
}

// ステージ詳細を表示
function openStageDetail(area, stage) {
  selectedStage = {
    area,
    stage
  };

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
    isBoss
      ? "強敵との100枚勝負です。"
      : "対戦の準備ができています。";

  showScreen("stageDetailScreen");
}

// 難易度表示
function getDifficulty(area, stage) {
  if (area === 1 && stage === 1) {
    return "初級";
  }

  if (area <= 2) {
    return "初級";
  }

  if (area <= 4) {
    return "中級";
  }

  if (area <= 6) {
    return "上級";
  }

  return "最上級";
}

// 対戦準備画面
function startBattle() {
  if (!selectedStage) {
    return;
  }

  const { area, stage } = selectedStage;
  const isBoss = stage === 8;
  const cardCount = isBoss ? 100 : 50;
  const fieldCount = isBoss ? 50 : 25;

  document.getElementById("readyStageTitle").textContent =
    `第${area}面 第${stage}ステージ`;

  document.getElementById("readyOpponent").textContent =
    isBoss
      ? `${opponentNames[area - 1]}・面のボス`
      : opponentNames[area - 1];

  document.getElementById("readyCardCount").textContent =
    `${cardCount}枚`;

  document.getElementById("readyFieldCount").textContent =
    `${fieldCount}枚`;

  showScreen("battleReadyScreen");
}

// 開発中のモードを表示
function showComingSoon(modeName) {
  document.getElementById("comingSoonTitle").textContent = modeName;
  showScreen("comingSoonScreen");
}
