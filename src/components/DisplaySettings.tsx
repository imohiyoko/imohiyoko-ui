import { useState } from "react";
import { Checkbox, CheckboxGroup, Label, Radio, RadioGroup, Text } from "react-aria-components";
import {
  getDisplay,
  SCHEMES,
  setScheme,
  setVisionTypes,
  VISION_LABELS,
  VISION_TYPES,
  visionOf,
  type Scheme,
  type VisionType,
} from "../tokens/display";
import { Tag } from "./Status";

/** 表示設定（明るさ・色の見え方）。選ぶとすぐに画面へ反映する。Dialog の中に置く。 */
export function DisplaySettings() {
  const [now, setNow] = useState(getDisplay);
  const chooseScheme = (scheme: Scheme) => {
    setScheme(scheme);
    setNow((prev) => ({ ...prev, scheme }));
  };
  const chooseTypes = (types: VisionType[]) => {
    setVisionTypes(types);
    setNow((prev) => ({ ...prev, types, vision: visionOf(types) }));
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
      <CheckboxGroup className="im-choices" value={now.types} onChange={(v) => chooseTypes(v as VisionType[])}>
        <Label className="im-legend">色の見え方</Label>
        <Text slot="description" className="im-sub">
          当てはまるものをすべて選んでください。当てはまらなければ、選ばなくてかまいません。
        </Text>
        {VISION_TYPES.map((t) => (
          <Checkbox key={t.value} value={t.value} className="im-choice im-check">
            <span>
              {t.label}
              <span className="im-sub">{t.note}</span>
            </span>
          </Checkbox>
        ))}
      </CheckboxGroup>
      <p className="im-sub" role="status">
        いまの配色：{VISION_LABELS[now.vision]}
      </p>
      <p className="im-samples">
        <Tag kind="ok">完了</Tag>
        <Tag kind="warn">期限が近い</Tag>
        <Tag kind="bad">期限切れ</Tag>
      </p>
      <Text className="im-sub">3つの札がいちばん見分けやすいものを選んでください。設定はこの端末に残ります。</Text>
    </div>
  );
}
