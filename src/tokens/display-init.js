// 表示の設定（明るさ・色の見え方）を、最初の描画より前に反映する。遅れて色が変わらないように、<head> で同期に読む。
// 設定は、この端末のブラウザに残す。
// 色の見え方は、当てはまる型（p・d・t・a）をいくつでも選べる。配色はそこから決める：
//   a（色を使わない）を含む → a、p・d・t のうち2つ以上 → multi、1つ → その型、なし → standard
(() => {
  const SCHEMES = ["auto", "light", "dark"]; // 先頭が既定
  const TYPES = ["p", "d", "t", "a"];
  const dark = matchMedia("(prefers-color-scheme: dark)");
  const chosen = { scheme: "auto", types: [] };

  function read(key) {
    try { return localStorage.getItem("display." + key); } catch { return null; } // 保存を禁じたブラウザでは既定で動かす
  }
  function load() {
    const scheme = read("scheme");
    chosen.scheme = SCHEMES.includes(scheme) ? scheme : SCHEMES[0];
    const types = read("types");
    if (types !== null) {
      chosen.types = TYPES.filter((t) => types.split(",").includes(t));
    } else {
      const old = read("vision"); // 1つだけ選べた頃の設定
      chosen.types = TYPES.includes(old) ? [old] : [];
    }
  }
  function vision(types) {
    if (types.includes("a")) return "a";
    const colors = types.filter((t) => t !== "a");
    if (colors.length >= 2) return "multi";
    return colors[0] || "standard";
  }
  function apply() {
    const root = document.documentElement;
    root.dataset.scheme = chosen.scheme === "auto" ? (dark.matches ? "dark" : "light") : chosen.scheme;
    root.dataset.vision = vision(chosen.types);
  }
  function save(key, value) {
    try { localStorage.setItem("display." + key, value); } catch { /* この画面を閉じるまでは効く */ }
  }
  load();
  apply();
  dark.addEventListener("change", apply);
  addEventListener("storage", () => { load(); apply(); }); // ほかのタブで変えた設定

  globalThis.display = {
    get: () => ({ scheme: chosen.scheme, types: [...chosen.types], vision: vision(chosen.types) }),
    setScheme(value) {
      if (!SCHEMES.includes(value)) return;
      chosen.scheme = value;
      save("scheme", value);
      apply();
    },
    setTypes(values) {
      chosen.types = TYPES.filter((t) => values.includes(t));
      save("types", chosen.types.join(","));
      apply();
    },
  };
})();
