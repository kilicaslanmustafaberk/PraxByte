import { cev } from "../dil";
import { Icon } from "../ui/icons";
import type { LessonMeta } from "./catalog";
import type { DersOzeti } from "./durum";
import { type EgitimDurumu, modulBiten } from "./egitimDurumu";
import type { Modul } from "./egitimler";

export interface DersDurumlari {
  d: EgitimDurumu;
  ozetler: Map<string, DersOzeti>;
  /** Notu olan dersler. */
  notlu: Set<string>;
}

/** Durum simgesi. Aynı bilgi ekran okuyucu metniyle de verilir; yalnız renge dayanmaz. */
export function DurumSimgesi({
  durum,
}: {
  durum: "tamam" | "burada" | "acildi" | "yok";
}) {
  const ad = {
    tamam: cev("Tamamlandı"),
    burada: cev("Kaldığın yer"),
    acildi: cev("Devam ediyor"),
    yok: cev("Başlanmadı"),
  }[durum];
  return (
    <span className="pb-im" data-durum={durum} title={ad}>
      {durum === "tamam" && <Icon name="check" size={13} />}
      {durum === "burada" && <Icon name="play" size={12} />}
      <span className="pb-gizli">{`${ad}: `}</span>
    </span>
  );
}

/** Bir dersi açan satır. `ozet` verilirse dersin kısa açıklaması da görünür. */
export function DersSatiri(
  props: DersDurumlari & {
    ders: LessonMeta;
    ozet?: boolean;
    /** Şu an açık olan ders. */
    acik?: boolean;
    onDers: (l: LessonMeta) => void;
  },
) {
  const { ders, d, ozetler } = props;
  const o = ozetler.get(ders.id);
  const burada = d.kaldigi && d.siradaki.id === ders.id;
  const etiketler = [
    burada && !props.acik && cev("Kaldığın yer"),
    o?.durum === "İçerik incelendi" && o.durum,
    o?.tekrar && cev("Tekrar gerekli"),
    o?.yerImi && cev("Yer imi"),
    props.notlu.has(ders.id) && cev("Not"),
  ].filter(Boolean);
  return (
    <button
      type="button"
      className="pb-ders-satiri"
      data-ders={ders.id}
      aria-current={props.acik ? "page" : undefined}
      onClick={() => props.onDers(ders)}
    >
      <DurumSimgesi
        durum={
          d.biten.has(ders.id)
            ? "tamam"
            : burada
              ? "burada"
              : o && o.durum !== "Başlanmadı"
                ? "acildi"
                : "yok"
        }
      />
      <span className="pb-ders-satiri-ad">
        <span>{ders.title}</span>
        {props.ozet && <small>{ders.summary}</small>}
        {etiketler.length > 0 && (
          <small className="pb-ders-satiri-etiket">
            {etiketler.join(" · ")}
          </small>
        )}
      </span>
    </button>
  );
}

/** Açılır modüller; her modülde kaç dersin tamamlandığı yazar. */
export function ModulListesi(
  props: DersDurumlari & {
    moduller: Modul[];
    /** Açılışta açık duracak modüller. */
    acikMi: (m: Modul) => boolean;
    ozet?: boolean;
    acikDers?: string;
    onDers: (l: LessonMeta) => void;
  },
) {
  const { moduller, acikMi, acikDers, ...satir } = props;
  return moduller.map((m) => {
    const biten = modulBiten(m, props.d.biten);
    const tamam = biten === m.dersler.length;
    return (
      <details
        key={m.kod}
        className="pb-modul"
        data-modul={m.kod}
        open={acikMi(m)}
      >
        <summary>
          <Icon name="next" size={16} />
          <span className="pb-modul-kod">{m.kod}</span>
          <span className="pb-modul-ad">{m.ad}</span>
          <span className="pb-modul-sayi">
            {tamam && <Icon name="check" size={15} />}
            {tamam
              ? cev("{0} ders tamam", m.dersler.length)
              : biten
                ? cev("{0} / {1} ders", biten, m.dersler.length)
                : cev("{0} ders", m.dersler.length)}
          </span>
        </summary>
        <ul>
          {m.dersler.map((l) => (
            <li key={l.id}>
              <DersSatiri {...satir} ders={l} acik={l.id === acikDers} />
            </li>
          ))}
        </ul>
      </details>
    );
  });
}

export function IlerlemeCubugu(props: {
  ad: string;
  biten: number;
  sayi: number;
}) {
  return (
    <span className="pb-ilerleme">
      <progress
        value={props.biten}
        max={props.sayi}
        aria-label={cev("{0} ilerlemesi", props.ad)}
      />
      <span>{cev("{0} / {1} ders tamamlandı", props.biten, props.sayi)}</span>
    </span>
  );
}
