import { useState } from "react";
import { Label, Radio, RadioGroup, Text } from "react-aria-components";
import { getDisplay, setDisplay, SCHEMES, VISIONS, type Scheme, type Vision } from "../tokens/display";
import { Tag } from "./Status";

/** 表示設定（明るさ・色の見え方）。選ぶとすぐに画面へ反映する。Dialog の中に置く。 */
export function DisplaySettings() {
  const [now, setNow] = useState(getDisplay);
  const chooseScheme = (scheme: Scheme) => {
    setDisplay("scheme", scheme);
    setNow((prev) => ({ ...prev, scheme }));
  };
  const chooseVision = (vision: Vision) => {
    setDisplay("vision", vision);
    setNow((prev) => ({ ...prev, vision }));
  };
  return (
    <div className="im-display">
      <RadioGroup className="im-choices" value={now.scheme} onChange={(v) => chooseScheme(v as Scheme)}>
        <Label className="im-legend">明るさ</Label>
        {SCHEMES.map((s) => (
          <Radio key={s.value} value={s.value} className="im-choice">
            <span>
              {s.label}
              {s.note && <span className="im-sub">{s.note}</span>}
            </span>
          </Radio>
        ))}
      </RadioGroup>
      <RadioGroup className="im-choices" value={now.vision} onChange={(v) => chooseVision(v as Vision)}>
        <Label className="im-legend">色の見え方</Label>
        {VISIONS.map((v) => (
          <Radio key={v.value} value={v.value} className="im-choice">
            <span>
              {v.label}
              <span className="im-sub">{v.note}</span>
            </span>
          </Radio>
        ))}
      </RadioGroup>
      <p className="im-samples">
        <Tag kind="ok">完了</Tag>
        <Tag kind="warn">期限が近い</Tag>
        <Tag kind="bad">期限切れ</Tag>
      </p>
      <Text className="im-sub">3つの札がいちばん見分けやすいものを選んでください。設定はこの端末に残ります。</Text>
    </div>
  );
}
