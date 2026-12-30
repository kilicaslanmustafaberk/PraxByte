import { type KeyboardEvent, useEffect, useRef, useState } from "react";
import { cev } from "../dil";
import { Icon } from "../ui/icons";
import {
  type AgacSatiri,
  agac,
  type Calisma,
  STUDYO_DILLERI,
} from "./proje.ts";

/** Dosya ağacı. Bütün işlemler klavyeyle yapılır: oklar, Enter, F2 ve Delete. */
export function Agac(p: {
  c: Calisma;
  kirli: ReadonlySet<string>;
  onAc: (yol: string) => void;
  onAdlandir: (s: AgacSatiri) => void;
  onSil: (s: AgacSatiri) => void;
}) {
  const [kapali, setKapali] = useState<ReadonlySet<string>>(new Set());
  const satirlar = agac(p.c, kapali);
  const [odak, setOdak] = useState(p.c.etkin);
  const kutu = useRef<HTMLDivElement>(null);
  const odakla = useRef(false);
  const { etkin } = p.c;
  useEffect(() => setOdak(etkin), [etkin]);
  const secili = satirlar.some((s) => s.yol === odak) ? odak : satirlar[0]?.yol;
  useEffect(() => {
    if (!odakla.current) return;
    odakla.current = false;
    kutu.current?.querySelector<HTMLElement>('[tabindex="0"]')?.focus();
  });
  const cevir = (yol: string, kapat?: boolean) => {
    const y = new Set(kapali);
    if (kapat ?? !y.has(yol)) y.add(yol);
    else y.delete(yol);
    setKapali(y);
  };
  const tus = (e: KeyboardEvent, s: AgacSatiri) => {
    if (e.ctrlKey || e.altKey || e.metaKey) return;
    const i = satirlar.indexOf(s);
    const git = (x: AgacSatiri | undefined) => {
      if (!x) return;
      odakla.current = true;
      setOdak(x.yol);
    };
    const klasor = s.tur === "klasor";
    const is: Record<string, () => void> = {
      ArrowDown: () => git(satirlar[i + 1]),
      ArrowUp: () => git(satirlar[i - 1]),
      Home: () => git(satirlar[0]),
      End: () => git(satirlar.at(-1)),
      ArrowRight: () => {
        if (klasor && kapali.has(s.yol)) cevir(s.yol, false);
        else if (klasor && satirlar[i + 1]?.derinlik === s.derinlik + 1)
          git(satirlar[i + 1]);
      },
      ArrowLeft: () => {
        if (klasor && !kapali.has(s.yol)) cevir(s.yol, true);
        else
          git(
            satirlar.find(
              (x) =>
                s.yol.startsWith(`${x.yol}/`) && x.derinlik === s.derinlik - 1,
            ),
          );
      },
      Enter: () => (klasor ? cevir(s.yol) : p.onAc(s.yol)),
      " ": () => (klasor ? cevir(s.yol) : p.onAc(s.yol)),
      F2: () => p.onAdlandir(s),
      Delete: () => p.onSil(s),
    };
    if (!is[e.key]) return;
    e.preventDefault();
    e.stopPropagation();
    is[e.key]?.();
  };
  return (
    <div
      ref={kutu}
      role="tree"
      aria-label={cev("Çalışmanın dosyaları")}
      className="pb-st-agac"
    >
      {satirlar.map((s) => (
        <div
          key={s.yol}
          role="treeitem"
          aria-level={s.derinlik + 1}
          aria-selected={s.yol === etkin}
          {...(s.tur === "klasor"
            ? { "aria-expanded": !kapali.has(s.yol) }
            : {})}
          tabIndex={s.yol === secili ? 0 : -1}
          style={{ paddingInlineStart: 10 + s.derinlik * 14 }}
          title={s.yol}
          onClick={() => {
            setOdak(s.yol);
            if (s.tur === "klasor") cevir(s.yol);
            else p.onAc(s.yol);
          }}
          onKeyDown={(e) => tus(e, s)}
        >
          {s.tur === "klasor" ? (
            <span className="pb-st-ok" data-acik={!kapali.has(s.yol)}>
              <Icon name="next" size={13} />
            </span>
          ) : (
            <Icon
              name={STUDYO_DILLERI[p.c.dil].kod.test(s.yol) ? "code" : "file"}
              size={14}
            />
          )}
          <span className="pb-st-ad">{s.ad}</span>
          {s.yol === p.c.giris && (
            <small title={cev("Çalıştır düğmesi bu dosyayla başlar.")}>
              {cev("giriş")}
            </small>
          )}
          {p.kirli.has(s.yol) && <Kirli />}
        </div>
      ))}
    </div>
  );
}

/** Kaydedilmemiş dosya: renkten bağımsız işaret ve ekran okuyucu metni. */
export function Kirli() {
  return (
    <span className="pb-st-kirli" title={cev("Kaydedilmedi")}>
      <span aria-hidden="true">●</span>
      <span className="pb-sr">{cev("Kaydedilmedi")}</span>
    </span>
  );
}
