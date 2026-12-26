import type { ReactNode } from "react";
import { useGecmisState } from "../app/gecmis";
import { cev } from "../dil";
import { Icon } from "../ui/icons";
import { sade } from "./arama";
import type { LessonMeta } from "./catalog";
import type { OgrenmeDurumu } from "./durum";
import { EgitimKarti } from "./EgitimKarti";
import { egitimDurumu, sonEgitim } from "./egitimDurumu";
import { EGITIMLER, type Egitim } from "./egitimler";

type Suzgec = "tumu" | "devam" | "yeni" | "tamam";
const SUZGECLER: [Suzgec, string][] = [
  ["tumu", cev("Tümü")],
  ["devam", cev("Devam edenler")],
  ["yeni", cev("Başlanmayanlar")],
  ["tamam", cev("Tamamlananlar")],
];
const BOS: Record<Exclude<Suzgec, "tumu">, string> = {
  devam: cev(
    "Devam eden eğitimin yok. Bir eğitim seçip ilk dersini açabilirsin.",
  ),
  yeni: cev("Bütün eğitimlere başladın."),
  tamam: cev(
    "Henüz tamamladığın eğitim yok. Bütün derslerini “Tamamladım” diye işaretlediğin eğitim burada görünür.",
  ),
};

/** Eğitimler ana sayfası (0.9.0): dersler değil, eğitimler listelenir; her birinin merkezi ayrıdır. */
export function EgitimAna(props: {
  durum: OgrenmeDurumu | null;
  sorgu: string;
  /** Ders ve terim araması; sonuçları da kendisi gösterir. */
  arama: ReactNode;
  onEgitim: (e: Egitim) => void;
  onDers: (l: LessonMeta) => void;
}) {
  const [suz, setSuz] = useGecmisState<Suzgec>("egitim-suzgec", "tumu");
  const q = sade(props.sorgu.trim());
  const liste = EGITIMLER.map((e) => ({ e, d: egitimDurumu(e, props.durum) }));
  const gorunen = liste.filter(({ e, d }) =>
    q
      ? sade(`${e.ad} ${e.tanim}`).includes(q)
      : suz === "tumu" || d.durum === suz,
  );
  const son = sonEgitim(EGITIMLER, props.durum);
  const sonDurum = liste.find((x) => x.e === son)?.d;
  return (
    <div className="pb-egitim">
      <div className="pb-egitim-bas">
        <h1>{cev("Eğitimler")}</h1>
      </div>
      {props.arama}
      {!q && son && sonDurum && sonDurum.durum !== "tamam" && (
        <section
          className="pb-devam"
          data-egitim={son.id}
          aria-labelledby="pb-devam-baslik"
        >
          <div>
            <p className="pb-ust-not">
              {`${sonDurum.kaldigi ? cev("Kaldığın yer") : cev("Sıradaki ders")} · ${son.ad}`}
            </p>
            <h2 id="pb-devam-baslik">{sonDurum.siradaki.title}</h2>
            <p>{sonDurum.siradaki.summary}</p>
            <button
              type="button"
              className="pb-button pb-button-primary"
              onClick={() => props.onDers(sonDurum.siradaki)}
            >
              {cev("Derse devam et")}
              <Icon name="forward" size={16} />
            </button>
          </div>
        </section>
      )}
      {!q && (
        <fieldset className="pb-suzgec">
          <legend className="pb-gizli">{cev("Eğitimleri süz")}</legend>
          {SUZGECLER.map(([id, ad]) => (
            <button
              key={id}
              type="button"
              aria-pressed={suz === id}
              onClick={() => setSuz(id)}
            >
              {ad}
            </button>
          ))}
        </fieldset>
      )}
      {!q && suz !== "tumu" && gorunen.length === 0 && (
        <p className="pb-bos" role="status">
          {BOS[suz]}
        </p>
      )}
      {gorunen.length > 0 && (
        <ul className="pb-egitim-kartlari" aria-label={cev("Eğitim listesi")}>
          {gorunen.map(({ e, d }) => (
            <EgitimKarti
              key={e.id}
              e={e}
              d={d}
              sayilar
              onEgitim={props.onEgitim}
              onDers={props.onDers}
            />
          ))}
        </ul>
      )}
    </div>
  );
}
