import { memo, useRef } from "react";
import { cev } from "../dil";
import { Icon } from "../ui/icons";
import { useSeciliGorunur } from "../ui/seciliGorunur";
import { labAdi } from "./dosyalar";
import { ASM_ORNEK_ANLATIMI } from "./ornekAnlatim";
import { ORNEK_KONULARI, ORNEKLER } from "./ornekler";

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

/** Açık örneğin amacı ve kopyasında denenecek tek değişiklik (0.9.4). Yanıt istenince açılır. */
function Anlatim({ id }: { id: string }) {
  const x = ASM_ORNEK_ANLATIMI[id.slice(6)];
  if (!x) return null;
  return (
    <div className="lab-anlatim">
      <p>{x.amac}</p>
      <p>
        <strong>{cev("Dene:")}</strong> {x.istek}
      </p>
      <details>
        <summary>{cev("Yanıtı göster")}</summary>
        <p>{x.yanit}</p>
      </details>
    </div>
  );
}

export const LabDosyalar = memo(function LabDosyalar(p: Props) {
  const dosyaAcik = p.acik.startsWith("lab-");
  const kap = useRef<HTMLDivElement>(null);
  useSeciliGorunur(kap, p.acik);
  const sonlar = p.son.filter((s) => p.dosyalar.includes(s) && s !== p.acik);
  return (
    <div className="lab-sol" ref={kap}>
      <section className="lab-bolum" aria-labelledby="lab-dosya-baslik">
        <div className="lab-bolum-bas">
          <h2 id="lab-dosya-baslik">{cev("Çalışma dosyaları")}</h2>
          <button
            type="button"
            className="pb-icon-button lab-mini"
            title={cev("Yeni dosya")}
            aria-label={cev("Yeni dosya")}
            onClick={p.onYeni}
          >
            <Icon name="plus" size={15} />
          </button>
          <button
            type="button"
            className="pb-icon-button lab-mini"
            title={
              dosyaAcik
                ? cev("Yeniden adlandır")
                : cev("Yeniden adlandırmak için bir çalışma dosyası aç")
            }
            aria-label={cev("Yeniden adlandır")}
            aria-disabled={!dosyaAcik}
            onClick={() => dosyaAcik && p.onYenidenAdlandir()}
          >
            <Icon name="edit" size={15} />
          </button>
          <button
            type="button"
            className="pb-icon-button lab-mini"
            title={
              dosyaAcik
                ? cev("Dosyayı sil")
                : cev("Silmek için bir çalışma dosyası aç")
            }
            aria-label={cev("Dosyayı sil")}
            aria-disabled={!dosyaAcik}
            onClick={() => dosyaAcik && p.onSil()}
          >
            <Icon name="trash" size={15} />
          </button>
        </div>
        {!p.kalici && (
          <p className="lab-not">
            {cev("Profilsiz kullanım: dosyalar kalıcı olarak kaydedilmez.")}
          </p>
        )}
        {p.dosyalar.length === 0 ? (
          <p className="lab-soluk">
            {cev(
              "Henüz dosya yok. Yeni dosya oluştur ya da bir örneği kopyala.",
            )}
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
                  <span className="lab-oge-ad">
                    {labAdi(id)}
                    {".asm"}
                  </span>
                  {id === p.acik && p.degismis && (
                    <span
                      className="lab-kayit-isaret"
                      title={cev("Kaydedilmemiş değişiklik var")}
                    >
                      ●<span className="pb-sr"> {cev("kaydedilmemiş")}</span>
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
          <h2 id="lab-ornek-baslik">{cev("Hazır örnekler")}</h2>
        </div>
        {ORNEK_KONULARI.map(([konu, l], i) => (
          <div key={konu}>
            <h3 className="lab-konu" id={`lab-konu-${i}`}>
              {konu}
            </h3>
            <ul className="lab-liste" aria-labelledby={`lab-konu-${i}`}>
              {ORNEKLER.filter((o) => l.includes(o.id.slice(6)))
                .sort(
                  (a, b) => l.indexOf(a.id.slice(6)) - l.indexOf(b.id.slice(6)),
                )
                .map((o) => (
                  <li key={o.id}>
                    <button
                      type="button"
                      className="lab-oge"
                      aria-current={o.id === p.acik ? "true" : undefined}
                      onClick={() => p.onAc(o.id)}
                      title={cev("Salt okunur açılır; düzenlemek için kopyala")}
                    >
                      <Icon name="book" size={14} />
                      <span className="lab-oge-ad">{o.ad}</span>
                    </button>
                    {o.id === p.acik && <Anlatim id={o.id} />}
                  </li>
                ))}
            </ul>
          </div>
        ))}
      </section>

      <section className="lab-bolum" aria-labelledby="lab-kesme-baslik">
        <div className="lab-bolum-bas">
          <h2 id="lab-kesme-baslik">{cev("Kesme noktaları")}</h2>
          {p.kesmeNoktalari.length > 0 && (
            <button
              type="button"
              className="pb-icon-button lab-mini"
              title={cev("Tümünü kaldır")}
              aria-label={cev("Bütün kesme noktalarını kaldır")}
              onClick={p.onKesmeleriTemizle}
            >
              <Icon name="close" size={14} />
            </button>
          )}
        </div>
        {p.kesmeNoktalari.length === 0 ? (
          <p className="lab-soluk">
            {cev("Satır numarasının solundaki oluğa tıkla ya da F9'a bas.")}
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
                    {s}
                    {cev(". satır")} <code>{p.satirMetni(s)}</code>
                  </span>
                </button>
                <button
                  type="button"
                  className="pb-icon-button lab-mini"
                  title={cev("Kaldır")}
                  aria-label={cev("{0}. satırdaki kesme noktasını kaldır", s)}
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
            <h2 id="lab-son-dosya-baslik">{cev("Son dosyalar")}</h2>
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
                  <span className="lab-oge-ad">
                    {labAdi(id)}
                    {".asm"}
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
});
