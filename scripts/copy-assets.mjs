// tsc は CSS と display-init.js を出力しないので、dist に写す。
import { cpSync } from "node:fs";

for (const f of ["tokens/palette.css", "tokens/base.css", "tokens/display-init.js", "components/components.css"]) {
  cpSync(`src/${f}`, `dist/${f}`);
}
