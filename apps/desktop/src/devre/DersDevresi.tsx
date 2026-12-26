import { useState } from "react";
import { cev } from "../dil";
import { Icon } from "../ui/icons";
import { Ayar, BulguListesi } from "./Ayar";
import { bulgular, parcaAdi } from "./bulgular";
import { PARCALAR } from "./parcalar";
import { parcaDurumu, Sema } from "./Sema";
import { sahne } from "./sahneler";
import { devreTasi } from "./tasi";
import type { Bacaklar, Devre } from "./tip";
import { useDevreCozumu } from "./useDevre";

const YOK: Bacaklar = {};
/** Dersin içindeki canlı devre: değerler değişir, anahtara basılır; kablolama laboratuvardadır (0.9.7). */
export default function DersDevresi(p: {
  sahneId: string;
  kod?: string | undefined;
  /** Yalnız seri monitöre yazan örnek: şema gösterilmez. */
  sade?: boolean;
  onLab?: (() => void) | undefined;
  onDers: (id: string) => void;
}) {
  const s = sahne(p.sahneId);
  const [devre, setDevre] = useState<Devre>(
    () => s?.devre ?? { parcalar: [], kablolar: [] },
  );
  const [acik, setAcik] = useState(true);
  const programli = !!s?.kod;
  const { cozum } = useDevreCozumu(devre, acik && !programli, YOK);
  if (!s) return null;
  const degistir = (id: string, y: { basili?: boolean; deger?: number }) =>
    setDevre((d) => ({
      ...d,
      parcalar: d.parcalar.map((x) => (x.id === id ? { ...x, ...y } : x)),
    }));
  const lab = p.onLab && (
    <button
      type="button"
      className="pb-button"
      onClick={() => {
        devreTasi({ sahne: s.id, ...(p.kod ? { kod: p.kod } : {}) });
        p.onLab?.();
      }}
    >
      <Icon name="lab" size={15} />
      {programli ? cev("Laboratuvarda çalıştır") : cev("Laboratuvarda kablola")}
    </button>
  );
  return (
    <figure className="pb-dv-ders">
      {!p.sade && (
        <Sema
          ad={cev("Devre: {0}", s.ad)}
          devre={devre}
          cozum={cozum}
          onBasili={(id, basili) => degistir(id, { basili })}
        />
      )}
      <figcaption>
        {!programli && (
          <>
            <div className="pb-dv-ayarlar">
              {devre.parcalar.map(
                (x) =>
                  PARCALAR[x.tur].deger && (
                    <Ayar
                      key={x.id}
                      p={x}
                      onDeger={(deger) => degistir(x.id, { deger })}
                    />
                  ),
              )}
            </div>
            <p className="pb-dv-olcu" aria-live="polite">
              {cozum
                ? devre.parcalar
                    .filter((x) => x.tur === "led" || x.tur === "direnc")
                    .map((x) => `${parcaAdi(x)}: ${parcaDurumu(x, cozum)}`)
                    .join(". ")
                : cev("Devre kapalı.")}
            </p>
            {cozum && (
              <BulguListesi
                l={bulgular(devre, cozum).filter((b) => b.tur !== "bilgi")}
              />
            )}
          </>
        )}
        <div className="pb-js-dugmeler">
          {!programli && (
            <button
              type="button"
              className="pb-button"
              onClick={() => setAcik(!acik)}
            >
              <Icon name={acik ? "stop" : "play"} size={15} />
              {acik ? cev("Devreyi kapat") : cev("Devreyi çalıştır")}
            </button>
          )}
          {lab}
          <small>
            {programli
              ? cev(
                  "Program laboratuvarda gerçekten derlenir ve bu devrede çalışır.",
                )
              : cev(
                  "Değerler benzetimin hesabıdır, gerçek bir ölçüm değildir.",
                )}
          </small>
        </div>
      </figcaption>
    </figure>
  );
}
