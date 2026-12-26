import { kodParcalari } from "../lessons/kodRengi";
import { webParcalari } from "./webRengi";

export function WebKodu(p: { kod: string; dil: "html" | "css" | "js" }) {
  const parcalar =
    p.dil === "js"
      ? p.kod
          .split("\n")
          .flatMap((s, i) => [
            ...(i ? [{ t: "\n" }] : []),
            ...kodParcalari(s, "js"),
          ])
      : webParcalari(p.kod, p.dil);
  return (
    <pre className="pb-code pb-web-kod">
      <code>
        {parcalar.map((x, i) => (
          // biome-ignore lint/suspicious/noArrayIndexKey: parçalar sabit sırada
          <span key={i} data-sozcuk={"tur" in x ? x.tur : undefined}>
            {x.t}
          </span>
        ))}
      </code>
    </pre>
  );
}
