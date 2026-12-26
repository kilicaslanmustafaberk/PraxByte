import { useState } from "react";
import { cev } from "../dil";
import { EGITIMLER } from "../lessons/egitimler";
import { kayitDeposu } from "../profile/ogrenciKaydi";
import type { EgitimBolumu } from "../session";
import {
  cokluPlan,
  type EgitimGirdisi,
  OZEL_EN_AZ,
  OZEL_EN_COK,
  type PlanAdimi,
  type PlanGirdisi,
  planKur,
  SURELER,
  secenekler,
  sureDuzelt,
} from "./plan.ts";
import { Satir } from "./Satir";

const SURE_ADI: Record<number, string> = {
  15: cev("15 dakika"),
  30: cev("30 dakika"),
  60: cev("1 saat"),
  120: cev("2 saat"),
};

const yer = (profil: string) => `plan-kayit-${profil}`;
/** Son seçilen süre ve eğitimler; plan her açılışta güncel kayda göre yeniden kurulur. */
function secimOku(profil: string): {
  sure: number | null;
  egitimler: string[];
} {
  try {
    const v = JSON.parse(kayitDeposu.getItem(yer(profil)) ?? "{}");
    return {
      sure: Number.isFinite(v.sure) && v.sure ? sureDuzelt(v.sure) : null,
      egitimler: EGITIMLER.map((e) => e.id).filter(
        (e) => Array.isArray(v.egitimler) && v.egitimler.includes(e),
      ),
    };
  } catch {
    return { sure: null, egitimler: [] };
  }
}
const egitimAdi = (id: string) => EGITIMLER.find((e) => e.id === id)?.ad ?? id;

/** Öğrenci vaktini ve isterse eğitimlerini seçer; uygulama kaydına göre sıralı bir çalışma önerir. Süre tutulmaz. */
export function CalismaPlani(props: {
  profil: string;
  /** Eğitim seçilmediğinde son çalışılan eğitime göre. */
  genel: PlanGirdisi;
  egitimGirdisi: (egitim: string) => EgitimGirdisi;
  onDers: (id: string) => void;
  onBolum: (b: EgitimBolumu, dil?: string) => void;
  onUygulama: (egitim: string, id: string) => void;
  onProje: (id: string) => void;
}) {
  const [secim, setSecim] = useState(() => secimOku(props.profil));
  const { sure, egitimler } = secim;
  /** Öğrencinin bu plana yaptığı değişiklikler: adımın sırası → atlandı ya da yerine gelen iş. */
  const [degisen, setDegisen] = useState<Record<number, "atla" | PlanAdimi>>(
    {},
  );
  const sec = (s: typeof secim) => {
    setSecim(s);
    setDegisen({});
    try {
      kayitDeposu.setItem(yer(props.profil), JSON.stringify(s));
    } catch {
      // Yazılamazsa seçim yalnız bu ekranda durur.
    }
  };
  const girdiler = egitimler.map(props.egitimGirdisi);
  const { adimlar, sigmayan } = !sure
    ? { adimlar: [], sigmayan: [] }
    : girdiler.length
      ? cokluPlan(sure, girdiler)
      : { adimlar: planKur(sure, props.genel), sigmayan: [] };
  const plan = adimlar.map((a, i) => {
    const d = degisen[i];
    return d && d !== "atla" ? d : a;
  });
  const kalan = plan.reduce(
    (t, a, i) => t + (degisen[i] === "atla" ? 0 : a.dakika),
    0,
  );
  const satir = (a: PlanAdimi, i: number) => {
    const dakika = cev("{0} dk", a.dakika);
    const yer = a.egitim_ ? `${egitimAdi(a.egitim_)} · ${dakika}` : dakika;
    if (a.tur === "mola")
      return (
        <li key={i} className="pb-plan-mola">
          <span>{cev("Mola ver")}</span>
          <small>{yer}</small>
        </li>
      );
    const [simge, ad, ac] = (
      {
        yanlis: () =>
          [
            "reset",
            cev("Yanlış yaptığın soruları yeniden çöz"),
            () => props.onBolum("yanlislar", a.egitim_),
          ] as const,
        soru: () =>
          [
            "check",
            cev("Karışık sorularla kendini dene"),
            () => props.onBolum("pratik", a.egitim_),
          ] as const,
        vakti: () =>
          [
            "reset",
            cev("Vakti gelen soruları çöz"),
            () => props.onBolum("sorular", a.egitim_),
          ] as const,
        onkosul: () =>
          a.tur === "onkosul" &&
          ([
            "book",
            cev("Önce atladığın dersi çalış: {0}", a.ders.title),
            () => props.onDers(a.ders.id),
          ] as const),
        devam: () =>
          a.tur === "devam" &&
          ([
            "layout",
            cev("Kaldığın işi sürdür: {0}", a.ad),
            () =>
              a.egitim ? props.onUygulama(a.egitim, a.id) : props.onProje(a.id),
          ] as const),
        tekrar: () =>
          a.tur === "tekrar" &&
          ([
            "book",
            cev("Tekrar et: {0}", a.ders.title),
            () => props.onDers(a.ders.id),
          ] as const),
        ders: () =>
          a.tur === "ders" &&
          ([
            "book",
            cev("Dersi çalış: {0}", a.ders.title),
            () => props.onDers(a.ders.id),
          ] as const),
        sonraki: () =>
          a.tur === "sonraki" &&
          ([
            "book",
            cev("Sonraki derse geç: {0}", a.ders.title),
            () => props.onDers(a.ders.id),
          ] as const),
        uygulama: () =>
          a.tur === "uygulama" &&
          ([
            "lab",
            cev("Uygula: {0}", a.ad),
            () => props.onUygulama(a.egitim, a.id),
          ] as const),
      } as const
    )[a.tur]() || ["book", "", () => undefined];
    const atlandi = degisen[i] === "atla";
    const g = a.egitim_
      ? girdiler.find((x) => x.egitim === a.egitim_)
      : props.genel;
    const baska = g ? secenekler(a, plan, g)[0] : undefined;
    return (
      <Satir
        key={i}
        simge={simge}
        ad={ad}
        yer={atlandi ? cev("atlandı") : yer}
        ac={ac}
        silik={atlandi}
        ek={
          <>
            {!atlandi && baska && (
              <button
                type="button"
                className="pb-metin-dugme"
                aria-label={cev("Değiştir: {0}", ad)}
                onClick={() => setDegisen({ ...degisen, [i]: baska })}
              >
                {cev("Değiştir")}
              </button>
            )}
            <button
              type="button"
              className="pb-metin-dugme"
              aria-label={`${atlandi ? cev("Geri al") : cev("Atla")}: ${ad}`}
              onClick={() => {
                const y = { ...degisen };
                if (atlandi) delete y[i];
                else y[i] = "atla";
                setDegisen(y);
              }}
            >
              {atlandi ? cev("Geri al") : cev("Atla")}
            </button>
          </>
        }
      />
    );
  };
  return (
    <section className="pb-ana-liste" aria-labelledby="pb-plan-baslik">
      <h2 id="pb-plan-baslik">{cev("Ne kadar vaktin var?")}</h2>
      <fieldset className="pb-plan-sure">
        <legend className="pb-gizli">{cev("Çalışma süresi")}</legend>
        {SURELER.map((s) => (
          <button
            key={s}
            type="button"
            className="pb-button"
            aria-pressed={sure === s}
            onClick={() => sec({ ...secim, sure: sure === s ? null : s })}
          >
            {SURE_ADI[s]}
          </button>
        ))}
        <label className="pb-plan-ozel">
          {cev("Özel süre (dakika)")}{" "}
          <input
            type="number"
            className="pb-input"
            min={OZEL_EN_AZ}
            max={OZEL_EN_COK}
            step={5}
            key={sure ?? 0}
            defaultValue={sure ?? ""}
            onBlur={(e) =>
              e.target.value &&
              sureDuzelt(Number(e.target.value)) !== sure &&
              sec({ ...secim, sure: sureDuzelt(Number(e.target.value)) })
            }
            onKeyDown={(e) => e.key === "Enter" && e.currentTarget.blur()}
          />
        </label>
      </fieldset>
      <details className="pb-plan-egitim" open={egitimler.length > 0}>
        <summary>{cev("Çalışacağın eğitimleri seç")}</summary>
        <fieldset className="pb-plan-sure">
          <legend className="pb-gizli">{cev("Eğitimler")}</legend>
          {EGITIMLER.map((e) => (
            <button
              key={e.id}
              type="button"
              className="pb-button"
              aria-pressed={egitimler.includes(e.id)}
              onClick={() =>
                sec({
                  ...secim,
                  egitimler: egitimler.includes(e.id)
                    ? egitimler.filter((x) => x !== e.id)
                    : [...egitimler, e.id],
                })
              }
            >
              {e.ad}
            </button>
          ))}
        </fieldset>
      </details>
      {sure && (
        <>
          <ol className="pb-plan">{plan.map(satir)}</ol>
          {sigmayan.length > 0 && (
            <p className="pb-plan-not">
              {cev(
                "Bu süreye sığmadı: {0}. Süreyi uzat ya da eğitim sayısını azalt.",
                sigmayan.map(egitimAdi).join(", "),
              )}
            </p>
          )}
          <p className="pb-plan-not">
            {cev("Toplam {0} dakika.", kalan)}{" "}
            {girdiler.length > 1 &&
              cev(
                "Düzeltilmemiş yanlışı çok olan ve geride kalan eğitime daha fazla süre ayrıldı.",
              )}{" "}
            {cev("Süreler yaklaşıktır; sayaç çalışmaz.")}
          </p>
        </>
      )}
    </section>
  );
}
