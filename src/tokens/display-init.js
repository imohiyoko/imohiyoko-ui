// 表示の設定（明るさ・見え方）を、最初の描画より前に反映する。遅れて色が変わらないように、<head> で同期に読む。
// 設定は、この端末のブラウザに残す。
(() => {
  const KEYS = { scheme: ["auto", "light", "dark"], vision: ["standard", "p", "d", "t", "a"] }; // 先頭が既定
  const dark = matchMedia("(prefers-color-scheme: dark)");
  const chosen = {};

  function load() {
    for (const [key, values] of Object.entries(KEYS)) {
      let v = null;
      try { v = localStorage.getItem("display." + key); } catch { /* 保存を禁じたブラウザでは既定で動かす */ }
      chosen[key] = values.includes(v) ? v : values[0];
    }
  }
  function apply() {
    const root = document.documentElement;
    root.dataset.scheme = chosen.scheme === "auto" ? (dark.matches ? "dark" : "light") : chosen.scheme;
    root.dataset.vision = chosen.vision;
  }
  load();
  apply();
  dark.addEventListener("change", apply);
  addEventListener("storage", () => { load(); apply(); }); // ほかのタブで変えた設定

  globalThis.display = {
    get: () => ({ ...chosen }),
    set(key, value) {
      if (!KEYS[key]?.includes(value)) return;
      chosen[key] = value;
      try { localStorage.setItem("display." + key, value); } catch { /* この画面を閉じるまでは効く */ }
      apply();
    },
  };
})();
