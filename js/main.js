
function startMode(mode) {
  const messages = {
    cpu: "CPU対戦は現在開発中です。",
    score: "スコアアタックは現在開発中です。",
    collection: "百首図鑑は現在開発中です。"
  };

  alert(messages[mode] || "準備中です。");
}
