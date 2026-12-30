import { useState } from "react";
import { Checkbox, CheckboxGroup, Label, Radio, RadioGroup, Text } from "react-aria-components";
import { useMessages } from "../i18n/language";
import {
  getDisplay,
  SCHEMES,
  setScheme,
  setVisionTypes,
  VISION_TYPES,
  visionOf,
  type Scheme,
  type VisionType,
} from "../tokens/display";
import { Tag } from "./Status";

/** 表示設定（明るさ・色の見え方）。選ぶとすぐに画面へ反映する。Dialog の中に置く。 */
export function DisplaySettings() {
  const m = useMessages();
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
        <Label className="im-legend">{m.scheme}</Label>
        {SCHEMES.map((s) => (
          <Radio key={s.value} value={s.value} className="im-choice">
            <span>
              {m.schemes[s.value].label}
              {m.schemes[s.value].note && <span className="im-sub">{m.schemes[s.value].note}</span>}
            </span>
          </Radio>
        ))}
      </RadioGroup>
      <CheckboxGroup className="im-choices" value={now.types} onChange={(v) => chooseTypes(v as VisionType[])}>
        <Label className="im-legend">{m.vision}</Label>
        <Text slot="description" className="im-sub">
          {m.visionHint}
        </Text>
        {VISION_TYPES.map((t) => (
          <Checkbox key={t.value} value={t.value} className="im-choice im-check">
            <span>
              {m.visionTypes[t.value].label}
              <span className="im-sub">{m.visionTypes[t.value].note}</span>
            </span>
          </Checkbox>
        ))}
      </CheckboxGroup>
      <p className="im-sub" role="status">
        {m.currentPalette(m.palettes[now.vision])}
      </p>
      <p className="im-samples">
        <Tag kind="ok">{m.samples.ok}</Tag>
        <Tag kind="warn">{m.samples.warn}</Tag>
        <Tag kind="bad">{m.samples.bad}</Tag>
      </p>
      <Text className="im-sub">{m.samplesHint}</Text>
    </div>
  );
}
