import { useEffect, useId, useState } from "react";
import { CKonsol } from "../clab/CKonsol";
import { useCKosu } from "../clab/useCKosu";
import { cev } from "../dil";
import { PyKonsol } from "../pylab/PyKonsol";
import { usePyKosu } from "../pylab/usePyKosu";
import { Icon } from "../ui/icons";
import type { KodIstegi } from "./KodLab";
import { type KodDili, kodLabaTasi } from "./tasi";
import "../jslab/jslab.css";
import "./kodlab.css";

const YOK = () => {};
function PyCalis(p: { istek: KodIstegi; onDers: (id: string) => void }) {
  const kosu = usePyKosu();
  const { baslat } = kosu;
  const { istek } = p;
  useEffect(() => baslat(istek), [baslat, istek]);
  return (
    <>
      <PyKonsol kosu={kosu} onDers={p.onDers} />
      {kosu.calisiyor && (
        <button type="button" className="pb-button" onClick={kosu.durdur}>
          {cev("Durdur")}
        </button>
      )}
    </>
  );
}
function CCalis(p: { istek: KodIstegi; onDers: (id: string) => void }) {
  const kosu = useCKosu();
  const { baslat, acik } = kosu;
  const { istek } = p;
  useEffect(() => {
    if (acik === true) void baslat(istek);
  }, [baslat, istek, acik]);
  return (
    <>
      <CKonsol kosu={kosu} onSatir={YOK} onDers={p.onDers} />
      {kosu.calisiyor && (
        <button type="button" className="pb-button" onClick={kosu.durdur}>
          {cev("Durdur")}
        </button>
      )}
    </>
  );
}

/** Ders örneğinin altındaki düğmeler: olduğu yerde değiştir, gerçekten çalıştır, laboratuvara taşı (0.9.7). */
export default function OrnekDene(p: {
  dil: KodDili;
  ad: string;
  kod: string;
  girdi?: string[] | undefined;
  onLab?: (() => void) | undefined;
  onDers: (id: string) => void;
}) {
  const [kod, setKod] = useState<string | null>(null);
  const [istek, setIstek] = useState<KodIstegi | null>(null);
  const id = useId();
  const girdi = p.girdi ?? [];
  const calistir = () =>
    setIstek({
      kod: kod ?? p.kod,
      ad: p.dil === "c" ? "ornek.c" : "ornek.py",
      girdi,
      moduller: {},
      dosyalar: {},
      izle: false,
    });
  const Calis = p.dil === "c" ? CCalis : PyCalis;
  return (
    <div className="pb-ornek-dene">
      {kod !== null && (
        <>
          <label htmlFor={id}>{cev("Örnek kodu")}</label>
          <textarea
            id={id}
            className="pb-js-duzenle"
            value={kod}
            spellCheck={false}
            rows={Math.min(24, kod.split("\n").length + 1)}
            onChange={(e) => setKod(e.target.value)}
            onKeyDown={(e) => {
              if (e.key !== "Enter" || !e.ctrlKey) return;
              e.preventDefault();
              calistir();
            }}
          />
        </>
      )}
      <div className="pb-js-dugmeler">
        <button
          type="button"
          className="pb-button pb-button-primary"
          onClick={calistir}
        >
          <Icon name="play" size={15} />
          {cev("Çalıştır")}
        </button>
        <button
          type="button"
          className="pb-button"
          onClick={() => {
            setKod(kod === null ? p.kod.replace(/\n$/, "") : null);
            setIstek(null);
          }}
        >
          {kod === null ? cev("Kodu değiştir") : cev("Asıl koda dön")}
        </button>
        {p.onLab && (
          <button
            type="button"
            className="pb-button"
            onClick={() => {
              kodLabaTasi(p.dil, {
                ad: p.ad,
                kod: kod ?? p.kod,
                girdi: girdi.join("\n"),
              });
              p.onLab?.();
            }}
          >
            {cev("Laboratuvarda aç")}
          </button>
        )}
      </div>
      {istek && <Calis istek={istek} onDers={p.onDers} />}
    </div>
  );
}
