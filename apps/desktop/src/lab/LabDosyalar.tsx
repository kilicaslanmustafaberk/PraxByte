import { memo } from "react";
import { Icon } from "../ui/icons";
import { labAdi } from "./dosyalar";
import { ORNEKLER } from "./ornekler";

/**
 * Sol panel: çalışma dosyaları, hazır örnekler, kesme noktaları ve son dosyalar (0.6C.14H).
 * Dosya işlemleri (yeni, yeniden adlandır, sil) üst bileşendeki onaylı akışlarla yapılır.
 */
interface Props {
  dosyalar: string[];
  acik: string;
  degismis: boolean;
  son: string[];
  kesmeNoktalari: number[];
  /** Kesme noktası satırlarının kaynak metni (gösterim için). */
  satirMetni: (satir: number) => string;
  kalici: boolean;
  onAc: (id: string) => void;
  onYeni: () => void;
  onYenidenAdlandir: () => void;
  onSil: () => void;
  onKesmeKaldir: (satir: number) => void;
  onKesmeleriTemizle: () => void;
  onSatiraGit: (satir: number) => void;
}

export const LabDosyalar = memo(function LabDosyalar(p: Props) {
  const dosyaAcik = p.acik.startsWith("lab-");
  const sonlar = p.son.filter((s) => p.dosyalar.includes(s) && s !== p.acik);
  return (
    <div className="lab-sol">
      <section className="lab-bolum" aria-labelledby="lab-dosya-baslik">
        <div className="lab-bolum-bas">
          <h2 id="lab-dosya-baslik">Çalışma dosyaları</h2>
          <button
            type="button"
            className="pb-icon-button lab-mini"
            title="Yeni dosya"
            aria-label="Yeni dosya"
            onClick={p.onYeni}
          >
            <Icon name="plus" size={15} />
          </button>
          <button
            type="button"
            className="pb-icon-button lab-mini"
            title={
              dosyaAcik
                ? "Yeniden adlandır"
                : "Yeniden adlandırmak için bir çalışma dosyası açın"
            }
            aria-label="Yeniden adlandır"
            aria-disabled={!dosyaAcik}
            onClick={() => dosyaAcik && p.onYenidenAdlandir()}
          >
            <Icon name="edit" size={15} />
          </button>
          <button
            type="button"
            className="pb-icon-button lab-mini"
            title={
              dosyaAcik ? "Dosyayı sil" : "Silmek için bir çalışma dosyası açın"
            }
            aria-label="Dosyayı sil"
            aria-disabled={!dosyaAcik}
            onClick={() => dosyaAcik && p.onSil()}
          >
            <Icon name="trash" size={15} />
          </button>
        </div>
        {!p.kalici && (
          <p className="lab-not">
            Profilsiz kullanım: dosyalar kalıcı olarak kaydedilmez.
          </p>
        )}
        {p.dosyalar.length === 0 ? (
          <p className="lab-soluk">
            Henüz dosya yok. Yeni dosya oluşturun ya da bir örneği kopyalayın.
          </p>
        ) : (
          <ul className="lab-liste">
            {p.dosyalar.map((id) => (
              <li key={id}>
                <button
                  type="button"
                  className="lab-oge"
                  aria-current={id === p.acik ? "true" : undefined}
                  onClick={() => p.onAc(id)}
                >
                  <Icon name="file" size={14} />
                  <span className="lab-oge-ad">{labAdi(id)}.asm</span>
                  {id === p.acik && p.degismis && (
                    <span
                      className="lab-kayit-isaret"
                      title="Kaydedilmemiş değişiklik var"
                    >
                      ●<span className="pb-sr"> kaydedilmemiş</span>
                    </span>
                  )}
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="lab-bolum" aria-labelledby="lab-ornek-baslik">
        <div className="lab-bolum-bas">
          <h2 id="lab-ornek-baslik">Hazır örnekler</h2>
        </div>
        <ul className="lab-liste">
          {ORNEKLER.map((o) => (
            <li key={o.id}>
              <button
                type="button"
                className="lab-oge"
                aria-current={o.id === p.acik ? "true" : undefined}
                onClick={() => p.onAc(o.id)}
                title="Salt okunur açılır; düzenlemek için kopyalayın"
              >
                <Icon name="book" size={14} />
                <span className="lab-oge-ad">{o.ad}</span>
              </button>
            </li>
          ))}
        </ul>
      </section>

      <section className="lab-bolum" aria-labelledby="lab-kesme-baslik">
        <div className="lab-bolum-bas">
          <h2 id="lab-kesme-baslik">Kesme noktaları</h2>
          {p.kesmeNoktalari.length > 0 && (
            <button
              type="button"
              className="pb-icon-button lab-mini"
              title="Tümünü kaldır"
              aria-label="Bütün kesme noktalarını kaldır"
              onClick={p.onKesmeleriTemizle}
            >
              <Icon name="close" size={14} />
            </button>
          )}
        </div>
        {p.kesmeNoktalari.length === 0 ? (
          <p className="lab-soluk">
            Satır numarasının solundaki oluğa tıklayın ya da F9'a basın.
          </p>
        ) : (
          <ul className="lab-liste">
            {p.kesmeNoktalari.map((s) => (
              <li key={s} className="lab-kesme">
                <button
                  type="button"
                  className="lab-oge"
                  onClick={() => p.onSatiraGit(s)}
                >
                  <span className="lab-kesme-nokta" aria-hidden="true">
                    ●
                  </span>
                  <span className="lab-oge-ad">
                    {s}. satır <code>{p.satirMetni(s)}</code>
                  </span>
                </button>
                <button
                  type="button"
                  className="pb-icon-button lab-mini"
                  title="Kaldır"
                  aria-label={`${s}. satırdaki kesme noktasını kaldır`}
                  onClick={() => p.onKesmeKaldir(s)}
                >
                  <Icon name="close" size={12} />
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>

      {sonlar.length > 0 && (
        <section className="lab-bolum" aria-labelledby="lab-son-dosya-baslik">
          <div className="lab-bolum-bas">
            <h2 id="lab-son-dosya-baslik">Son dosyalar</h2>
          </div>
          <ul className="lab-liste">
            {sonlar.map((id) => (
              <li key={id}>
                <button
                  type="button"
                  className="lab-oge"
                  onClick={() => p.onAc(id)}
                >
                  <Icon name="file" size={14} />
                  <span className="lab-oge-ad">{labAdi(id)}.asm</span>
                </button>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
});
