import js from "@eslint/js";
import jsxA11y from "eslint-plugin-jsx-a11y";
import reactHooks from "eslint-plugin-react-hooks";
import globals from "globals";
import tseslint from "typescript-eslint";

// 決まりを破ったら止める。理由は AGENTS.md の「決まり」。
export default tseslint.config(
  { ignores: ["dist", "storybook-static", "test-results", "playwright-report", "src/tokens/display-init.js"] },
  js.configs.recommended,
  ...tseslint.configs.strict,
  jsxA11y.flatConfigs.strict,
  {
    files: ["**/*.{ts,tsx}"],
    languageOptions: { globals: { ...globals.browser, ...globals.node } },
    plugins: { "react-hooks": reactHooks },
    rules: {
      ...reactHooks.configs.recommended.rules,
      // 確認の段の取り消しのボタンなど、APG が勧める最初のフォーカスは部品（React Aria）の autoFocus で置く。生の要素には使わない
      "jsx-a11y/no-autofocus": ["error", { ignoreNonDOM: true }],
      "no-restricted-syntax": [
        "error",
        {
          selector: "JSXAttribute[name.name='dangerouslySetInnerHTML']",
          message: "HTML として入れない。文字は React の子として渡す（XSS を防ぐ）。",
        },
        {
          selector: "JSXAttribute[name.name='data-testid']",
          message: "テストは役割と名前で選ぶ（getByRole）。選べないなら、読み上げでも選べない作り。",
        },
        {
          selector: "MemberExpression[property.name='innerHTML']",
          message: "innerHTML は使わない（XSS を防ぐ）。",
        },
      ],
    },
  },
  {
    files: ["e2e/**/*.ts", "tests/**/*.ts"],
    rules: { "react-hooks/rules-of-hooks": "off", "@typescript-eslint/no-non-null-assertion": "off" },
  },
  {
    files: ["**/*.{js,mjs}"],
    languageOptions: { globals: globals.node },
  },
);
