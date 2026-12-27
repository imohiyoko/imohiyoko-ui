// 色は palette.css の変数だけ、大きさは rem で書く（AGENTS.md の「決まり」）。
export default {
  extends: ["stylelint-config-standard"],
  rules: {
    "color-no-hex": true,
    "color-named": "never",
    "function-disallowed-list": ["rgb", "rgba", "hsl", "hsla", "hwb", "lab", "lch", "oklab", "oklch", "color"],
    "unit-allowed-list": ["rem", "em", "%", "vw", "vh", "px", "ms", "s", "fr", "deg"],
    "declaration-property-unit-allowed-list": {
      "/^(font-size|padding|margin|gap|width|height|min-|max-|inset|top|left|right|bottom)/": ["rem", "em", "%", "vw", "vh"],
    },
    "selector-class-pattern": "^im-[a-z0-9-]+$",
    "rule-empty-line-before": null,
    "no-descending-specificity": null,
  },
  overrides: [
    {
      files: ["src/tokens/palette.css"],
      rules: { "color-no-hex": null, "color-hex-length": null, "custom-property-empty-line-before": null, "comment-empty-line-before": null },
    },
    {
      // 影の幕だけは地の色に関係なく暗くする
      files: ["src/components/components.css"],
      rules: { "function-disallowed-list": ["rgba", "hsl", "hsla", "hwb", "lab", "lch", "oklab", "oklch", "color"] },
    },
  ],
};
