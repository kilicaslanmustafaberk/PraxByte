import { useEffect, useState } from "react";
import { cev } from "../../dil";
import OrnekDene from "../../kodlab/OrnekDene";
import { Icon } from "../../ui/icons";
import { RenkliSatir } from "../RenkliSatir";
import type { Section } from "../types";
import { izleriYukle, type PyIzi } from "./iz.ts";
import "./python.css";

/** Python örneği: kod, önceden gerçek Python ile kaydedilmiş adımlar ve ekran çıktısı. “Çalıştır” ise kodu o anda çalıştırır. */
export default function PyOrnek({
  s,
  ad,
  onLab,
  onDers,
}: {
  s: Section;
  ad: string;
  onLab?: (() => void) | undefined;
  onDers: (id: string) => void;
}) {
  const [iz, setIz] = useState<PyIzi | null>(null);
  const [no, setNo] = useState<number | null>(null);
  const kimlik = s.py?.iz ?? "";
  useEffect(() => {
    let canli = true;
    izleriYukle().then(
      (l) => canli && setIz(l[kimlik] ?? null),
      () => canli && setIz(null),
    );
    return () => {
      canli = false;
    };
  }, [kimlik]);
  const kod = s.code ?? [];
  const son = (iz?.adimlar.length ?? 0) - 1;
  // Başlangıçta programın bitmiş hâli görünür; öğrenci isterse baştan izler.
  const i = no ?? son;
  const a = iz?.adimlar[i];
  const bitti = i >= son;
  const cikti = iz
    ? iz.cikti.slice(0, bitti ? undefined : a?.o)
    : (s.output ?? []).join("\n");
  const yigin = a?.y ?? [];
  const degisken = yigin.some(([, l]) => l.length);
  return (
    <div className="pb-py">
      <pre className="pb-io pb-py-kod">
        {kod.map((satir, n) => (
          <span
            // biome-ignore lint/suspicious/noArrayIndexKey: satırlar sabit sırada
            key={n}
            data-simdi={(no !== null && a?.s === n + 1) || undefined}
          >
            <i aria-hidden="true">{n + 1}</i>
            <RenkliSatir satir={satir} dil="py" />
            {"\n"}
          </span>
        ))}
      </pre>
      {son > 0 && (
        <div className="pb-py-kumanda">
          {no === null ? (
            <button
              type="button"
              className="pb-button"
              onClick={() => setNo(0)}
            >
              <Icon name="play" size={15} />
              {cev("Adım adım izle")}
            </button>
          ) : (
            <>
              <button
                type="button"
                className="pb-button"
                aria-disabled={i <= 0}
                onClick={() => setNo(Math.max(0, i - 1))}
              >
                <Icon name="back" size={15} />
                {cev("Önceki adım")}
              </button>
              <button
                type="button"
                className="pb-button"
                aria-disabled={bitti}
                onClick={() => setNo(Math.min(son, i + 1))}
              >
                {cev("Sonraki adım")}
                <Icon name="forward" size={15} />
              </button>
              <button
                type="button"
                className="pb-metin-dugme"
                onClick={() => setNo(bitti ? 0 : son)}
              >
                {bitti ? cev("Baştan izle") : cev("Sona git")}
              </button>
              <span role="status">
                {a?.d !== undefined
                  ? cev(
                      "Adım {0} / {1}: fonksiyon {2} döndürüyor",
                      i + 1,
                      son + 1,
                      a.d,
                    )
                  : a?.s
                    ? cev(
                        "Adım {0} / {1}: sırada {2}. satır var",
                        i + 1,
                        son + 1,
                        a.s,
                      )
                    : cev("Adım {0} / {1}: program bitti", i + 1, son + 1)}
              </span>
            </>
          )}
        </div>
      )}
      <div className="pb-py-alt">
        {no !== null && (
          <section aria-label={cev("Değişkenler")}>
            <b>{cev("Değişkenler")}</b>
            {degisken ? (
              yigin.map(([ad, l], n) => (
                // biome-ignore lint/suspicious/noArrayIndexKey: çağrı sırası anlamlıdır
                <div key={n} className="pb-py-cerceve">
                  {yigin.length > 1 && (
                    <small>{ad ? `${ad}()` : cev("Ana program")}</small>
                  )}
                  <dl>
                    {l.map(([k, v]) => (
                      <div key={k}>
                        <dt>{k}</dt>
                        <dd>{v}</dd>
                      </div>
                    ))}
                  </dl>
                </div>
              ))
            ) : (
              <p>{cev("Henüz değişken yok.")}</p>
            )}
          </section>
        )}
        <section aria-label={cev("Ekran çıktısı")}>
          <b>{cev("Ekran çıktısı")}</b>
          <pre className="pb-io">{cikti || " "}</pre>
          {bitti && iz?.hata && (
            <pre className="pb-io pb-py-hata">{iz.hata}</pre>
          )}
        </section>
      </div>
      <OrnekDene
        dil="python"
        ad={ad}
        kod={`${kod.join("\n")}\n`}
        girdi={s.input}
        onLab={onLab}
        onDers={onDers}
      />
      {s.py?.not && <p className="pb-demo-note">{s.py.not}</p>}
    </div>
  );
}
