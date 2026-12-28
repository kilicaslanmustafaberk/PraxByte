import { useCallback, useEffect, useMemo, useState } from "react";
import { cev, yerel } from "../dil";
import { CppServisi } from "./api";
import { hataBasligi, hataya } from "./bicim.ts";
import { paketYardimi } from "./paketYardimi.ts";
import type { CppHata, PaketDurumu } from "./types.ts";

/** Ayarlar'daki C++ paket durumu (0.9.5). Yalnız okur; paket kurmaz, onarmaz ve yönetici izni istemez. */
export function CppPaketi() {
  const servis = useMemo(() => new CppServisi(), []);
  const [d, setD] = useState<PaketDurumu | CppHata | null>(null);
  const denetle = useCallback(() => {
    setD(null);
    servis.durum().then(setD, (e) => setD(hataya(e)));
  }, [servis]);
  useEffect(denetle, [denetle]);
  const sorun = (h: CppHata) => (
    <>
      <p>
        <strong>{hataBasligi(h)}</strong>
      </p>
      <ol>
        {paketYardimi(h.tur).map((x) => (
          <li key={x}>{x}</li>
        ))}
      </ol>
      <details>
        <summary>{cev("Teknik ayrıntı")}</summary>
        <pre>{h.mesaj}</pre>
      </details>
    </>
  );
  return (
    <section className="pb-cpp-paket" aria-label={cev("C++ paketleri")}>
      <h3>{cev("C++ paketleri")}</h3>
      <div aria-live="polite">
        {d === null ? (
          <p>{cev("Paketler denetleniyor…")}</p>
        ) : "tur" in d ? (
          sorun(d)
        ) : (
          <>
            {/* Bu paket isteğe bağlıdır (0135): kurulu değilse örnekler öteki paketle çalışır. */}
            {(!d.hata || !d.kullaniciKodu) && (
              <>
                <h4>{cev("Hazır örneklerin paketi")}</h4>
                {d.hata ? (
                  sorun(d.hata)
                ) : (
                  <p>
                    {cev(
                      "Kurulu ve doğrulandı: LLVM-MinGW {0}, Clang {1}, {2} dosya.",
                      d.surum ?? "?",
                      d.llvm ?? "?",
                      (d.dosya ?? 0).toLocaleString(yerel()),
                    )}
                  </p>
                )}
              </>
            )}
            <h4>{cev("Kendi kodunu çalıştıran paket")}</h4>
            {!d.kullaniciKodu ? (
              <p>
                {cev(
                  "Bu derlemede kapalı. Kendi C++ dosyanı yazıp saklayabilirsin; hazır örnekler çalışır.",
                )}
              </p>
            ) : d.ogrenciHata ? (
              sorun(d.ogrenciHata)
            ) : (
              <p>{cev("Kurulu ve doğrulandı.")}</p>
            )}
          </>
        )}
      </div>
      <button
        type="button"
        className="pb-button"
        disabled={d === null}
        onClick={denetle}
      >
        {cev("Paketleri yeniden denetle")}
      </button>
    </section>
  );
}
