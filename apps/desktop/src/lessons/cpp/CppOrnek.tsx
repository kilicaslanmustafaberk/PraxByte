import { cev } from "../../dil";
import OrnekDene from "../../kodlab/OrnekDene";
import type { Section } from "../types";
import { ornekTuru } from "./ornekTuru.ts";

/** C++ örneğinin altındaki deneme alanı (0137). Kod, girdi ve çıktı kutularını ders görünümü çizer. */
export default function CppOrnek(p: {
  s: Section;
  ad: string;
  onLab?: (() => void) | undefined;
  onDers: (id: string) => void;
}) {
  const tur = ornekTuru(p.s);
  if (tur === "parca")
    return (
      <p className="pb-demo-note">
        {cev(
          "Bu bir kod parçasıdır; main fonksiyonu olmadığı için tek başına çalışmaz.",
        )}
      </p>
    );
  return (
    <OrnekDene
      dil="cpp"
      ad={p.ad}
      kod={`${(p.s.code ?? []).join("\n")}\n`}
      girdi={p.s.input}
      hatali={tur === "derlenmez"}
      onLab={p.onLab}
      onDers={p.onDers}
    />
  );
}
