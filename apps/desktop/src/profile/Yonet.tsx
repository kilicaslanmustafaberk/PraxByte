import { useEffect, useRef, useState } from "react";
import { hataMetni } from "../app/hataMetni";
import { cev } from "../dil";
import { EGITIMLER, egitimBul } from "../lessons/egitimler";
import { Dialog } from "../ui/Dialog";
import { YUKLE } from "../uygulamalar/yukle";
import {
  closeProfile,
  openProfile,
  type ProfileInfo,
  profilYonet,
} from "./api";
import { AVATARS, Avatar } from "./avatars";
import { createBackup } from "./backup";
import { checkName, NAME_MAX_CHARS } from "./names";
import {
  kaydiTamamla,
  kayitlariEsitle,
  profilOnbelleginiSil,
} from "./ogrenciKaydi";
import "./yonet.css";

type Is = "duzenle" | "yedek" | "sil" | "sifirla";
export default function Yonet({
  profil: p,
  bitir,
}: {
  profil: ProfileInfo;
  bitir: (m: string) => void;
}) {
  const [ad, adYaz] = useState(p.displayName);
  const [avatar, simge] = useState(p.avatar);
  const [egitim, sec] = useState("");
  const [kelimeler, kart] = useState(false);
  const [yedek, kopya] = useState(true);
  const [onay, yaz] = useState("");
  const [soru, sor] = useState<"sil" | "sifirla" | null>(null);
  const [mesaj, bildir] = useState("");
  const [hata, uyar] = useState("");
  const [mesgul, bekle] = useState(false);
  const kilit = useRef(false);
  const baslik = useRef<HTMLHeadingElement>(null);
  useEffect(() => baslik.current?.focus(), []);
  const kontrol = checkName(ad);
  const e = egitimBul(egitim);
  function vazgec() {
    if (!kilit.current) {
      sor(null);
      yaz("");
      uyar("");
    }
  }
  async function uygula(is: Is) {
    if (kilit.current || (!kontrol.ok && is === "duzenle")) return;
    kilit.current = true;
    bekle(true);
    uyar("");
    bildir("");
    try {
      if ((await kaydiTamamla()).length)
        throw new Error(cev("Kaydedilmemiş çalışma var. Önce kaydı tamamla."));
      const { session } = await openProfile(p.id);
      try {
        if (!session || session.profileId !== p.id)
          throw new Error(cev("Profil açılamadı."));
        await kayitlariEsitle(session, true);
        if (is === "yedek") {
          await createBackup(session, false);
        }
        if (is === "duzenle" && kontrol.ok)
          await profilYonet(session, { tur: is, ad: kontrol.name, avatar });
        if (is === "sil") {
          await profilYonet(session, { tur: is, onay, yedek });
          profilOnbelleginiSil(p.id);
        }
        if (is === "sifirla") {
          const dersler = e?.dersler.map((d) => d.id) ?? [];
          const yukle = e && YUKLE[e.id];
          const uygulamalar = yukle
            ? (await yukle()).UYGULAMALAR.map((u) => u.id)
            : [];
          await profilYonet(session, {
            tur: is,
            kapsam: {
              egitim: e?.id ?? null,
              dersler,
              projeler: e?.projeler.map((x) => x.id) ?? [],
              uygulamalar,
              kelimeler: !e && kelimeler,
            },
          });
          const anahtar = "lesson-" + p.id;
          if (!e || dersler.includes(localStorage.getItem(anahtar) ?? ""))
            localStorage.removeItem(anahtar);
        }
      } finally {
        await kayitlariEsitle(null);
        await closeProfile();
      }
      if (is === "yedek") bildir(cev("Yedek oluşturuldu ve doğrulandı."));
      else
        bitir(
          is === "sil"
            ? cev("Profil silindi.")
            : is === "duzenle"
              ? cev("Profil güncellendi.")
              : cev("Yedek doğrulandı ve ilerleme sıfırlandı."),
        );
    } catch (err) {
      uyar(hataMetni(err));
    } finally {
      kilit.current = false;
      bekle(false);
    }
  }
  return (
    <section
      className="pb-profile-panel pb-yonet"
      aria-labelledby="pb-yonet-ad"
    >
      <div className="pb-inline-actions">
        <Avatar index={p.avatar} size={44} />
        <h1 ref={baslik} tabIndex={-1} id="pb-yonet-ad">
          {p.displayName}
        </h1>
      </div>
      <fieldset disabled={mesgul}>
        <legend>{cev("Profil bilgileri")}</legend>
        <label>
          {cev("Takma ad")}
          <input
            className="pb-input"
            value={ad}
            maxLength={NAME_MAX_CHARS * 2}
            onChange={(ev) => adYaz(ev.target.value)}
            aria-invalid={!kontrol.ok}
          />
        </label>
        {!kontrol.ok && <p role="alert">{kontrol.reason}</p>}
        <div className="pb-avatar-grid">
          {AVATARS.map((a, i) => (
            <label key={a.label} className="pb-avatar-choice" title={a.label}>
              <input
                type="radio"
                name="simge"
                className="pb-sr"
                checked={i === avatar}
                aria-label={a.label}
                onChange={() => simge(i)}
              />
              <Avatar index={i} size={44} />
            </label>
          ))}
        </div>
        <div className="pb-inline-actions">
          <button
            className="pb-button pb-button-primary"
            type="button"
            disabled={
              !kontrol.ok || (ad === p.displayName && avatar === p.avatar)
            }
            onClick={() => void uygula("duzenle")}
          >
            {cev("Değişiklikleri kaydet")}
          </button>
          <button
            className="pb-button"
            type="button"
            onClick={() => void uygula("yedek")}
          >
            {cev("Profil yedeği oluştur")}
          </button>
        </div>
      </fieldset>
      <fieldset disabled={mesgul}>
        <legend>{cev("İlerlemeyi yönet")}</legend>
        <label>
          {cev("Eğitim")}
          <select
            className="pb-input"
            value={egitim}
            onChange={(ev) => {
              sec(ev.target.value);
              kart(false);
            }}
          >
            <option value="">{cev("Bütün eğitimler")}</option>
            {EGITIMLER.map((x) => (
              <option key={x.id} value={x.id}>
                {x.ad}
              </option>
            ))}
          </select>
        </label>
        {!e && (
          <label>
            <input
              type="checkbox"
              checked={kelimeler}
              onChange={(ev) => kart(ev.target.checked)}
            />{" "}
            {cev("Teknik İngilizce kartlarını da sıfırla")}
          </label>
        )}
        <button
          type="button"
          className="pb-button"
          onClick={() => {
            uyar("");
            sor("sifirla");
          }}
        >
          {cev("İlerlemeyi sıfırla…")}
        </button>
      </fieldset>
      <div className="pb-inline-actions">
        <button
          className="pb-button"
          type="button"
          disabled={mesgul}
          onClick={() => bitir("")}
        >
          {cev("Geri")}
        </button>
        <button
          className="pb-button pb-button-danger"
          type="button"
          disabled={mesgul}
          onClick={() => {
            uyar("");
            sor("sil");
          }}
        >
          {cev("Profili sil…")}
        </button>
      </div>
      {!soru && (
        <>
          <p role="status">{mesgul ? cev("İşlem sürüyor…") : mesaj}</p>
          {hata && <p role="alert">{hata}</p>}
        </>
      )}
      {soru && (
        <Dialog
          titleId="pb-yonet-onay"
          className="pb-exit pb-yonet-onay"
          onClose={vazgec}
        >
          <h2 id="pb-yonet-onay">
            {soru === "sil"
              ? cev("{0} profili silinsin mi?", p.displayName)
              : cev("{0} için ilerleme sıfırlansın mı?", p.displayName)}
          </h2>
          {soru === "sil" ? (
            <>
              <p>
                {cev(
                  "Bu profilin ders kayıtları, notları, kodları, projeleri, devreleri, sohbetleri ve ayarları silinir. Diğer profiller ve ortak modeller etkilenmez.",
                )}
              </p>
              <p>
                {yedek
                  ? cev(
                      "Yedek, profilin şu anki hâlini saklar. Fikrini değiştirirsen profil seçim ekranındaki “Silinen profili geri getir” ile yeni bir profil olarak açabilirsin.",
                    )
                  : cev(
                      "Yeni yedek alınmayacak. Yalnız daha önce alınmış bir yedek varsa o günkü hâline dönebilirsin; yoksa bu profil geri getirilemez.",
                    )}
              </p>
              <p>
                {cev(
                  "Yedekler ve dışarı aktarılan dosyalar diskte şifresiz kalır. Bu bilgisayarda PraxByte’ı açan herkes yedekleri geri getirebilir.",
                )}
              </p>
              <label>
                <input
                  type="checkbox"
                  checked={yedek}
                  disabled={mesgul}
                  onChange={(ev) => kopya(ev.target.checked)}
                />{" "}
                {cev("Önce doğrulanmış bir yedek oluştur")}
              </label>
              <label>
                {cev("Onaylamak için profil adını yaz.")}
                <input
                  className="pb-input"
                  autoComplete="off"
                  disabled={mesgul}
                  value={onay}
                  onChange={(ev) => yaz(ev.target.value)}
                />
              </label>
            </>
          ) : (
            <>
              <strong>{e?.ad ?? cev("Bütün eğitimler")}</strong>
              <p>
                {cev(
                  "Ders ilerlemesi, soru ve sınav geçmişi, tekrarlar, görev ve proje başarıları sıfırlanır.",
                )}
              </p>
              <p>
                {cev(
                  "Notların, yer imlerin, kodların, taslakların, devrelerin, proje dosyaların, hedeflerin, sohbetlerin ve ayarların korunur.",
                )}
              </p>
              <p>
                {kelimeler
                  ? cev("Teknik İngilizce kartları da sıfırlanır.")
                  : cev("Teknik İngilizce kartların korunur.")}
              </p>
              <p>
                {cev(
                  "Önce kalıcı bir yedek alınır. Doğrulanamazsa işlem durur. Geri dönmek için Ayarlar → Yedekler bölümünü kullan.",
                )}
              </p>
            </>
          )}
          {mesgul && <p role="status">{cev("İşlem sürüyor…")}</p>}
          {hata && <p role="alert">{hata}</p>}
          <div className="pb-exit-actions">
            <button
              type="button"
              className="pb-button"
              disabled={mesgul}
              data-autofocus
              onClick={vazgec}
            >
              {cev("Vazgeç")}
            </button>
            <button
              type="button"
              className="pb-button pb-button-danger"
              disabled={mesgul || (soru === "sil" && onay !== p.displayName)}
              onClick={() => void uygula(soru)}
            >
              {soru === "sil" ? cev("Profili sil") : cev("İlerlemeyi sıfırla")}
            </button>
          </div>
        </Dialog>
      )}
    </section>
  );
}
