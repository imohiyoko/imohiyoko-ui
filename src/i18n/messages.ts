// 部品が自分で出す言葉。画面ごとの言葉（見出し・列の名前など）は、使う側が部品に渡す。
// 足すときは Messages・ja・en の 3 つに足す（足りなければ型の検査で止まる）。

import type { StatusKind } from "../components/Icon";
import type { Scheme, Vision, VisionType } from "../tokens/display";

export interface Messages {
  /** AppShell */
  skipToContent: string;
  services: string;
  menu: string;
  displaySettings: string;
  close: string;
  logout: string;

  /** CompanySwitcher */
  switchCompany: string;
  switchCompanyFailed: string;

  /** DataTable */
  empty: string;
  loadMore: string;

  /** Select・FormDialog・ConfirmDialog */
  choose: string;
  save: string;
  cancel: string;
  /** 必須の入力欄の名前。 */
  requiredLabel: (label: string) => string;
  decimalHint: string;

  /** Notice・ErrorNotice */
  retry: string;
  forbiddenTitle: string;
  notFoundTitle: string;
  errorTitle: string;

  /** API の失敗（errorText・ApiError） */
  networkError: string;
  badRequest: string;
  /** 400 で、どの項目かが分かるとき。 */
  badField: (field: string) => string;
  forbidden: string;
  notFound: string;
  conflict: string;
  tooManyRequests: string;

  /** DisplaySettings */
  scheme: string;
  schemes: Record<Scheme, { label: string; note?: string }>;
  vision: string;
  visionHint: string;
  visionTypes: Record<VisionType, { label: string; note: string }>;
  /** 今の配色を伝える文。palette は palettes の言葉。 */
  currentPalette: (palette: string) => string;
  palettes: Record<Vision, string>;
  samples: Record<StatusKind, string>;
  samplesHint: string;
}

export const ja: Messages = {
  skipToContent: "本文へ移る",
  services: "サービス",
  menu: "メニュー",
  displaySettings: "表示設定",
  close: "閉じる",
  logout: "ログアウト",

  switchCompany: "会社を切り替える",
  switchCompanyFailed: "会社を切り替えられませんでした。もう一度お試しください。",

  empty: "まだありません",
  loadMore: "もっと見る",

  choose: "選んでください",
  save: "保存する",
  cancel: "やめる",
  requiredLabel: (label) => `${label}（必須）`,
  decimalHint: "半角の数字（小数は 6 桁まで）",

  retry: "もう一度読み込む",
  forbiddenTitle: "この画面を見る権限がありません",
  notFoundTitle: "見つかりませんでした",
  errorTitle: "表示できませんでした",

  networkError: "通信に失敗しました。時間をおいてお試しください。",
  badRequest: "入力の内容を確かめてください。",
  badField: (field) => `「${field}」の内容を確かめてください。`,
  forbidden: "この操作をする権限がありません。会社の管理者に確認してください。",
  notFound: "見つかりませんでした。消された可能性があります。",
  conflict: "ほかの人が先に変更しました。画面を読み込み直してから、もう一度お試しください。",
  tooManyRequests: "操作が続いています。少し待ってからお試しください。",

  scheme: "明るさ",
  schemes: {
    auto: { label: "自動", note: "端末の設定に合わせます" },
    light: { label: "ライト" },
    dark: { label: "ダーク" },
  },
  vision: "色の見え方",
  visionHint: "当てはまるものをすべて選んでください。当てはまらなければ、選ばなくてかまいません。",
  visionTypes: {
    p: { label: "赤が暗く見える", note: "P型（1型）" },
    d: { label: "赤と緑が近く見える", note: "D型（2型）" },
    t: { label: "青と黄が近く見える", note: "T型（3型）" },
    a: { label: "色を使わない", note: "A型（1色覚）やまぶしさが苦手な人向け。明るさの差で分けます" },
  },
  currentPalette: (palette) => `いまの配色：${palette}`,
  palettes: {
    standard: "標準の配色（多くの人に見分けやすい）",
    p: "P型向けの配色（赤を使わず、青・黄・朱で分けます）",
    d: "D型向けの配色（青・黄・朱で分けます）",
    t: "T型向けの配色（青緑と赤で分けます）",
    a: "色を使わない配色（明るさの差で分けます）",
    multi: "複数の型向けの配色（どの組み合わせでも、明るさの差で分けます）",
  },
  samples: { ok: "完了", warn: "期限が近い", bad: "期限切れ" },
  samplesHint: "3つの札がいちばん見分けやすいものを選んでください。設定はこの端末に残ります。",
};

export const en: Messages = {
  skipToContent: "Skip to content",
  services: "Services",
  menu: "Menu",
  displaySettings: "Display settings",
  close: "Close",
  logout: "Log out",

  switchCompany: "Switch company",
  switchCompanyFailed: "Couldn’t switch company. Please try again.",

  empty: "Nothing here yet",
  loadMore: "Show more",

  choose: "Select an option",
  save: "Save",
  cancel: "Cancel",
  requiredLabel: (label) => `${label} (required)`,
  decimalHint: "Digits only, up to 6 decimal places",

  retry: "Reload",
  forbiddenTitle: "You don’t have permission to view this page",
  notFoundTitle: "Not found",
  errorTitle: "Couldn’t display this page",

  networkError: "Connection failed. Please try again later.",
  badRequest: "Please check what you entered.",
  badField: (field) => `Please check “${field}”.`,
  forbidden: "You don’t have permission to do this. Please contact your company administrator.",
  notFound: "Not found. It may have been deleted.",
  conflict: "Someone else changed this first. Reload the page and try again.",
  tooManyRequests: "Too many requests. Please wait a moment and try again.",

  scheme: "Brightness",
  schemes: {
    auto: { label: "Automatic", note: "Follows your device settings" },
    light: { label: "Light" },
    dark: { label: "Dark" },
  },
  vision: "Color vision",
  visionHint: "Select all that apply. If none apply, leave them unselected.",
  visionTypes: {
    p: { label: "Red looks dark", note: "Protan (type 1)" },
    d: { label: "Red and green look similar", note: "Deutan (type 2)" },
    t: { label: "Blue and yellow look similar", note: "Tritan (type 3)" },
    a: {
      label: "Don’t use color",
      note: "For achromatopsia or sensitivity to glare. Uses differences in brightness instead",
    },
  },
  currentPalette: (palette) => `Current colors: ${palette}`,
  palettes: {
    standard: "Standard (easy to tell apart for most people)",
    p: "For protan vision (blue, yellow and vermilion, without red)",
    d: "For deutan vision (blue, yellow and vermilion)",
    t: "For tritan vision (teal and red)",
    a: "Without color (differences in brightness)",
    multi: "For several types (differences in brightness that work for any combination)",
  },
  samples: { ok: "Done", warn: "Due soon", bad: "Overdue" },
  samplesHint: "Choose the setting that makes these three labels easiest to tell apart. It is saved on this device.",
};
