import { useEffect, useRef, useState } from "react";
import { cev } from "../dil";
import { karistir, type TahminSorusu } from "../sorular/tip";
import { Icon } from "../ui/icons";
import type { Uygulama } from "../uygulamalar/tip";
import { YUKLE } from "../uygulamalar/yukle";
import type { LessonMeta } from "./catalog";
import type { Egitim } from "./egitimler";
import { Secim } from "./Filtreler";
import {
  type Durak,
  type SeviyeTuru,
  seviyeDuraklari,
  seviyeSonucu,
  siradakiSoru,
  soruSayisi,
  uygunCalismalar,
  type Yanit,
} from "./seviye.ts";
import {
  Secenekler,
  SORULAR,
  SoruKodu,
  SoruTablolari,
  soruDili,
} from "./soruParcalari";
import { saatDakika } from "./sureMetni";

/** Kısa ve isteğe bağlı seviye soruları; sonunda bir başlangıç dersi önerir. Kayıt tutmaz, ders kilitlemez. */
export function SeviyeBul(props: {
  egitim: Egitim;
  onDers: (l: LessonMeta) => void;
  onUygulama: (id: string) => void;
}) {
  const { egitim: e } = props;
  const dil = soruDili(e.id);
  const [d, setD] = useState<Durak[] | null>(null);
  const [deneme, setDeneme] = useState(0);
  const [yanitlar, setYanitlar] = useState<Yanit[]>([]);
  const [tur, setTur] = useState<SeviyeTuru>("hizli");
  const [modul, setModul] = useState(0);
  const [sureler, setSureler] = useState<Record<string, number>>({});
  const [secili, setSecili] = useState("");
  const [calismalar, setCalismalar] = useState<Uygulama[]>([]);
  const [hata, setHata] = useState(false);
  const baslik = useRef<HTMLHeadingElement>(null);
  const basla = async () => {
    setHata(false);
    try {
      const l: TahminSorusu[] = (await SORULAR[dil]()).TAHMINLER;
      setDeneme(Math.floor(Math.random() * 1000));
      setYanitlar([]);
      setSecili("");
      setD(seviyeDuraklari(tur, e.moduller, l, modul));
      import("./sure.json").then(
        (x) => setSureler(x.default),
        () => undefined,
      );
      // Çalışmalar yalnız sonuçta önerilir; yüklenemezse sonuç onlarsız gösterilir.
      YUKLE[e.id]?.().then(
        (x) => setCalismalar(x.UYGULAMALAR),
        () => undefined,
      );
    } catch {
      setHata(true);
    }
  };
  const no = yanitlar.length;
  // Soru değişince odak kaybolmasın; ekran okuyucu yeni başlığı okur.
  // biome-ignore lint/correctness/useExhaustiveDependencies: her yeni soruda odak başlığa döner
  useEffect(() => {
    if (d) baslik.current?.focus();
  }, [d, no]);

  if (!d)
    return (
      <section className="pb-yuzey pb-seviye" aria-labelledby="pb-seviye">
        <div>
          <h2 id="pb-seviye">{cev("Nereden başlayacağını bilmiyor musun?")}</h2>
          <p>
            {cev(
              "Birkaç soruyla sana uygun bir başlangıç dersi önerilir. Hiçbir ders kilitlenmez, ilerlemen değişmez.",
            )}
          </p>
          <div className="pb-filtreler">
            <Secim
              ad={cev("Nasıl bir test?")}
              deger={tur}
              secenekler={[
                ["hizli", cev("Hızlı: en çok 8 soru")],
                ["ayrintili", cev("Ayrıntılı: her konudan bir soru")],
                ["konu", cev("Tek konu: en çok 6 soru")],
              ]}
              degistir={(v) => setTur(v as SeviyeTuru)}
            />
            {tur === "konu" && (
              <Secim
                ad={cev("Konu")}
                deger={String(modul)}
                secenekler={e.moduller.map((m, i): [string, string] => [
                  String(i),
                  m.ad,
                ])}
                degistir={(v) => setModul(Number(v))}
              />
            )}
          </div>
          {hata && (
            <p role="alert">{cev("Sorular yüklenemedi. Yeniden dene.")}</p>
          )}
        </div>
        <button type="button" className="pb-button" onClick={basla}>
          {cev("Seviyeni bul")}
        </button>
      </section>
    );

  const kapat = (
    <button
      type="button"
      className="pb-metin-dugme"
      onClick={() => {
        setD(null);
        setYanitlar([]);
      }}
    >
      {cev("Kapat")}
    </button>
  );
  const siradaki = siradakiSoru(tur, d, yanitlar, deneme);
  if (!no && !siradaki)
    return (
      <section className="pb-yuzey pb-seviye-soru" aria-labelledby="pb-seviye">
        <h2 id="pb-seviye" ref={baslik} tabIndex={-1}>
          {cev("Bu konuda henüz seviye sorusu yok")}
        </h2>
        <div className="pb-actions">{kapat}</div>
      </section>
    );
  if (!siradaki) {
    const s = seviyeSonucu(tur, e.moduller, yanitlar);
    const ders = s.baslangic;
    const uygun = uygunCalismalar(calismalar, e.dersler, ders);
    const dogru = yanitlar.filter((y) => y.ok).length;
    const dakika = (
      tur === "konu"
        ? s.tekrar.map((x) => x.ders)
        : s.eksik.flatMap((m) => m.dersler)
    ).reduce((t, l) => t + (sureler[l.id] ?? 0), 0);
    return (
      <section className="pb-yuzey pb-seviye-soru" aria-labelledby="pb-seviye">
        <h2 id="pb-seviye" ref={baslik} tabIndex={-1}>
          {ders
            ? cev("Şuradan başlayabilirsin: {0}", ders.title)
            : cev("Bütün soruları bildin")}
        </h2>
        <p>
          {cev("{0} sorudan {1} tanesini bildin.", no, dogru)}{" "}
          {tur === "konu"
            ? cev(
                "Tek konudan birkaç soru sorulduğu için bu sonuç yalnız o konu hakkında bir fikir verir.",
              )
            : cev(
                "Her konudan yalnız bir soru geldi. Bu kesin bir seviye değil, başlangıç için bir öneridir.",
              )}
        </p>
        {dakika > 0 && (
          <p>
            {cev(
              "Eksik görünen derslerin tahmini çalışma süresi: {0}. Hız kişiden kişiye değişir.",
              saatDakika(dakika),
            )}
          </p>
        )}
        <dl className="pb-seviye-sonuc">
          {s.bildigi.length > 0 && (
            <div>
              <dt>{cev("Bildiğin konular")}</dt>
              {s.bildigi.map((x) => (
                <dd key={x.kod}>{x.ad}</dd>
              ))}
            </div>
          )}
          {s.eksik.length > 0 && (
            <div>
              <dt>{cev("Eksik kalan konular")}</dt>
              {s.eksik.map((x) => (
                <dd key={x.kod}>{x.ad}</dd>
              ))}
            </div>
          )}
          {s.tekrar.length > 0 && (
            <div>
              <dt>{cev("Tekrar edeceğin dersler")}</dt>
              {s.tekrar.map(({ ders: l, once }) => (
                <dd key={l.id}>
                  <button
                    type="button"
                    className="pb-metin-dugme"
                    onClick={() => props.onDers(l)}
                  >
                    {l.title}
                  </button>
                  {once && (
                    <small> {cev("Zor gelirse önce: {0}", once.title)}</small>
                  )}
                </dd>
              ))}
            </div>
          )}
          {uygun.length > 0 && (
            <div>
              <dt>{cev("Şimdi yapabileceğin çalışmalar")}</dt>
              {uygun.map((u) => (
                <dd key={u.id}>
                  <button
                    type="button"
                    className="pb-metin-dugme"
                    onClick={() => props.onUygulama(u.id)}
                  >
                    {u.ad}
                  </button>{" "}
                  <small>{u.sure}</small>
                </dd>
              ))}
            </div>
          )}
        </dl>
        {s.denenmeyen.length > 0 && tur !== "konu" && (
          <details className="pb-seviye-not">
            <summary>
              {cev("Denenmeyen konular ({0})", s.denenmeyen.length)}
            </summary>
            <p>{s.denenmeyen.map((m) => m.ad).join(", ")}</p>
          </details>
        )}
        <div className="pb-actions">
          {ders && (
            <button
              type="button"
              className="pb-button pb-button-primary"
              onClick={() => props.onDers(ders)}
            >
              {cev("Dersi aç")}
              <Icon name="forward" size={16} />
            </button>
          )}
          <button type="button" className="pb-button" onClick={basla}>
            {cev("Başka sorularla yeniden dene")}
          </button>
          {kapat}
        </div>
      </section>
    );
  }
  const q = siradaki.soru;
  const yanitla = (ok: boolean) => {
    setYanitlar([...yanitlar, { ...siradaki, ok }]);
    setSecili("");
  };
  return (
    <section className="pb-yuzey pb-seviye-soru" aria-labelledby="pb-seviye">
      <h2 id="pb-seviye" ref={baslik} tabIndex={-1}>
        {cev(
          "Soru {0} / en çok {1}: {2}",
          no + 1,
          soruSayisi(tur, d),
          e.moduller[siradaki.modul]?.ad ?? "",
        )}
      </h2>
      <SoruKodu key={q.id} kod={q.kod} dil={dil} ad={q.soru} devre={q.devre} />
      {dil === "tsql" && <SoruTablolari kod={q.kod} />}
      <Secenekler
        key={`s-${q.id}`}
        grup="seviye"
        ad={q.soru}
        secenekler={karistir(q.secenekler, q.id)}
        secili={secili}
        degistir={setSecili}
        kod
      />
      <div className="pb-actions">
        <button
          type="button"
          className="pb-button pb-button-primary"
          aria-disabled={!secili}
          onClick={() => secili && yanitla(secili === q.secenekler[0])}
        >
          {cev("Yanıtla")}
        </button>
        <button
          type="button"
          className="pb-button"
          onClick={() => yanitla(false)}
        >
          {cev("Bilmiyorum")}
        </button>
        {kapat}
      </div>
    </section>
  );
}
