// 配色の検査。suite の internal/web/palette_test.go から移した。
// 見え方 6 種類（複数の型を含む）× 明るさ 2 種類のすべてで、WCAG 2.2 のコントラスト比と、状態の 3 色の見分けやすさを確かめる。
import { readFileSync } from "node:fs";
import { describe, expect, test } from "vitest";

type RGB = [number, number, number]; // 線形の RGB（0〜1）
type Matrix = [RGB, RGB, RGB];

function parseHex(hex: string): RGB {
  const v = Number.parseInt(hex, 16);
  return [16, 8, 0].map((shift) => {
    const x = ((v >> shift) & 0xff) / 255;
    return x <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4;
  }) as RGB;
}

const luminance = (c: RGB) => 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];

/** WCAG 2.2 のコントラスト比。 */
function contrast(a: RGB, b: RGB): number {
  const x = luminance(a);
  const y = luminance(b);
  return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
}

const apply = (m: Matrix, c: RGB): RGB => m.map((r) => r[0] * c[0] + r[1] * c[1] + r[2] * c[2]) as RGB;

// 見え方の再現。p・d・t は Machado, Oliveira, Fernandes (2009) の、差が最も大きい場合の行列。a は明るさだけにする。
const visions: Record<string, Matrix> = {
  standard: [[1, 0, 0], [0, 1, 0], [0, 0, 1]],
  p: [[0.152286, 1.052583, -0.204868], [0.114503, 0.786281, 0.099216], [-0.003882, -0.048116, 1.051998]],
  d: [[0.367322, 0.860646, -0.227968], [0.280085, 0.672501, 0.047413], [-0.01182, 0.04294, 0.968881]],
  t: [[1.255528, -0.076749, -0.178779], [-0.078411, 0.930809, 0.147602], [0.004733, 0.691367, 0.3039]],
  a: [[0.2126, 0.7152, 0.0722], [0.2126, 0.7152, 0.0722], [0.2126, 0.7152, 0.0722]],
};

const mul = (a: Matrix, b: Matrix): Matrix =>
  a.map((row) => [0, 1, 2].map((j) => row[0] * b[0][j]! + row[1] * b[1][j]! + row[2] * b[2][j]!)) as Matrix;

// 型を2つあわせ持つ見え方の再現。2つの行列を重ねる（近似）。
const combined: Record<string, Matrix> = {
  "p+t": mul(visions.p!, visions.t!),
  "d+t": mul(visions.d!, visions.t!),
  "p+d": mul(visions.p!, visions.d!),
};

const toLMS: Matrix = [
  [0.4122214708, 0.5363325363, 0.0514459929],
  [0.2119034982, 0.6806995451, 0.1073969566],
  [0.0883024619, 0.2817188376, 0.6299787005],
];
const toLab: Matrix = [
  [0.2104542553, 0.793617785, -0.0040720468],
  [1.9779984951, -2.428592205, 0.4505937099],
  [0.0259040371, 0.7827717662, -0.808675766],
];

/** その見え方での 2 色の差（OKLab の距離の 100 倍）。 */
function difference(m: Matrix, a: RGB, b: RGB): number {
  const lab = (c: RGB) => {
    const clamped = c.map((x) => Math.min(Math.max(x, 0), 1)) as RGB;
    return apply(toLab, apply(toLMS, clamped).map(Math.cbrt) as RGB);
  };
  const x = lab(apply(m, a));
  const y = lab(apply(m, b));
  return 100 * Math.hypot(x[0] - y[0], x[1] - y[1], x[2] - y[2]);
}

const css = readFileSync(new URL("../src/tokens/palette.css", import.meta.url), "utf8");
const blocks = [...css.matchAll(/\[data-scheme="(\w+)"\]\[data-vision="(\w+)"\] \{([^}]*)\}/g)];

describe("配色", () => {
  test("見え方 6 種類 × 明るさ 2 種類がそろっている", () => {
    const seen = new Set(blocks.map((b) => `${b[1]} ${b[2]}`));
    for (const v of [...Object.keys(visions), "multi"]) for (const s of ["light", "dark"]) expect(seen).toContain(`${s} ${v}`);
  });

  for (const [, scheme, vision, body] of blocks) {
    test(`${scheme}/${vision}`, () => {
      const colors = new Map([...body!.matchAll(/--([a-z-]+): #([0-9a-f]{6});/g)].map((m) => [m[1]!, parseHex(m[2]!)]));
      const get = (name: string) => {
        const c = colors.get(name);
        if (!c) throw new Error(`--${name} がない`);
        return c;
      };
      const errors: string[] = [];
      const atLeast = (want: number, fg: string, ...on: string[]) => {
        for (const bg of on) {
          const got = contrast(get(fg), get(bg));
          if (got < want) errors.push(`--${fg} と --${bg} のコントラスト比が ${got.toFixed(2)}（${want} 以上が必要）`);
        }
      };
      // 文字は 4.5、本文は 7、入力欄の枠と操作中の枠は 3（WCAG 2.2 の 1.4.3・1.4.6・1.4.11）
      atLeast(7, "ink", "bg", "panel", "head", "accent-soft");
      atLeast(4.5, "sub", "bg", "panel", "head", "accent-soft");
      atLeast(4.5, "accent", "bg", "panel", "head", "accent-soft");
      atLeast(4.5, "on-accent", "accent", "accent-strong");
      atLeast(3, "edge", "bg", "panel");
      atLeast(3, "focus", "bg", "panel", "head", "accent-soft");
      const status = ["ok", "warn", "bad"];
      status.forEach((s, i) => {
        atLeast(4.5, s, "bg", "panel", "head", `${s}-soft`);
        for (const other of status.slice(i + 1)) {
          // 標準は、設定をまだ選んでいない人も使うので、ほかの見え方でも確かめる
          // 複数の型は、1つずつの型と、2つを重ねたすべての組み合わせで確かめる
          const as: Record<string, number> =
            vision === "multi"
              ? { standard: 10, p: 10, d: 10, t: 10, a: 10, "p+t": 10, "d+t": 10, "p+d": 10 }
              : { [vision!]: 12 };
          if (vision === "standard") Object.assign(as, { p: 8, d: 8, t: 8 });
          for (const [v, want] of Object.entries(as)) {
            const got = difference(visions[v] ?? combined[v]!, get(s), get(other));
            if (got < want) errors.push(`${v} の見え方で、--${s} と --${other} の差が ${got.toFixed(1)}（${want} 以上が必要）`);
          }
        }
      });
      expect(errors).toEqual([]);
    });
  }
});
