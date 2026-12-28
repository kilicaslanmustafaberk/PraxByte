import { getVersion } from "@tauri-apps/api/app";
import { invoke } from "@tauri-apps/api/core";
import { useEffect, useRef, useState } from "react";
import { useCevrimici } from "../app/cevrimici";
import { getSettings } from "../app/settingsStore";
import { cev } from "../dil";
import { useBaglam } from "../ogretmen/baglam";
import type { KopyaRaporu } from "../profile/api";
import { kopyaMetni } from "../prototype/DraftDialog";
import { Dialog } from "../ui/Dialog";
import { Icon } from "../ui/icons";
import {
  ALAN_SINIRI,
  adimIster,
  BASLIK_SINIRI,
  type BildirimYeri,
  BOS_FORM,
  type Form,
  type Hassas,
  hassasBul,
  KATEGORILER,
  type Kategori,
  kategoriBul,
  METIN_SINIRI,
  metinKur,
  type Teknik,
  taslakOku,
  taslakYaz,
  yerSatirlari,
} from "./bildirim";
import "./bildirim.css";

const HASSAS: Record<Hassas, string> = {
  yol: cev("dosya yolu"),
  eposta: cev("e-posta adresi"),
  anahtar: cev("parola ya da anahtar"),
};

function teknikBilgi(surum: string): Teknik {
  const s = getSettings();
  return {
    surum,
    pencere: `${window.innerWidth} × ${window.innerHeight}`,
    olcek: `%${Math.round(window.devicePixelRatio * 100)}`,
    editor: s.editor.kind,
    duzey: s.accessibility.duzey,
    tema: s.accessibility.tema,
  };
}

export default function BildirimPenceresi(props: {
  ekran: string;
  profil: string;
  kategori?: Kategori | undefined;
  yer?: BildirimYeri | undefined;
  onClose: () => void;
}) {
  const baglam = useBaglam();
  const [form, setForm] = useState<Form>(() => ({
    ...(taslakOku(props.profil) ?? BOS_FORM),
    ...(props.kategori && { kategori: props.kategori }),
  }));
  const [surum, setSurum] = useState("");
  const [metin, setMetin] = useState<string | null>(null);
  const [eksik, setEksik] = useState(false);
  const [durum, setDurum] = useState("");
  const cevrimici = useCevrimici();
  const suruyor = useRef(false);
  const baslikAlani = useRef<HTMLInputElement>(null);
  const onizleme = useRef<HTMLTextAreaElement>(null);
  const yer: BildirimYeri = {
    ekran: props.ekran,
    egitim: baglam?.dil,
    ders: baglam?.ders,
    ...props.yer,
  };
  useEffect(() => {
    getVersion().then(setSurum, () => setSurum(cev("okunamadı")));
  }, []);
  const yaz = (parca: Partial<Form>) => {
    const yeni = { ...form, ...parca };
    setForm(yeni);
    taslakYaz(props.profil, yeni);
  };
  const adim = metin === null ? "form" : "onizleme";
  // Adım değişince odak yeni adımın ilk alanına geçer.
  const ilk = useRef(true);
  useEffect(() => {
    if (ilk.current) {
      ilk.current = false;
      return;
    }
    (adim === "form" ? baslikAlani : onizleme).current?.focus();
  }, [adim]);
  const hazirla = () => {
    if (!form.baslik.trim() || !form.aciklama.trim()) {
      setEksik(true);
      if (!form.baslik.trim()) baslikAlani.current?.focus();
      else document.getElementById("pb-bildirim-aciklama")?.focus();
      return;
    }
    setEksik(false);
    setDurum("");
    setMetin(metinKur(form, surum, yer, teknikBilgi(surum)));
  };
  const kategori = kategoriBul(form.kategori);
  const guvenlik = kategori.sablon === null;
  const isle = async (is: () => Promise<string>, hata: string) => {
    if (suruyor.current) return;
    suruyor.current = true;
    try {
      setDurum(await is());
    } catch {
      setDurum(hata);
    } finally {
      suruyor.current = false;
    }
  };
  const kopyala = () =>
    isle(async () => {
      await navigator.clipboard.writeText(metin ?? "");
      return cev("Bildirim panoya kopyalandı.");
    }, cev("Panoya kopyalanamadı. Metni seçip Ctrl+C ile kopyalayabilirsin."));
  const kaydet = () =>
    isle(async () => {
      const { sonuc } = await invoke<KopyaRaporu>("bildirim_kaydet", {
        metin,
      });
      return sonuc === "yazildi"
        ? cev("Bildirim dosyaya kaydedildi.")
        : sonuc === "iptal"
          ? cev("Kaydetmekten vazgeçildi. Bildirim burada duruyor.")
          : kopyaMetni(sonuc);
    }, cev("Dosya kaydedilemedi. Bildirim burada duruyor."));
  const githubda = () =>
    isle(async () => {
      await navigator.clipboard.writeText(metin ?? "");
      await invoke("bildirim_sayfasi", { sablon: kategori.sablon });
      return cev(
        "Metin kopyalandı ve GitHub sayfası tarayıcında açıldı. Metni oraya yapıştırıp göndermek sana kalmış.",
      );
    }, cev(
      "GitHub sayfası açılamadı. Metni kopyalayabilir ya da dosyaya kaydedebilirsin.",
    ));

  const alan = (
    id: "aciklama" | "adimlar" | "beklenen" | "gerceklesen",
    ad: string,
    satir: number,
    zorunlu = false,
  ) => (
    <label className="pb-field-label" htmlFor={`pb-bildirim-${id}`}>
      {ad}
      <textarea
        id={`pb-bildirim-${id}`}
        className="pb-input"
        rows={satir}
        maxLength={ALAN_SINIRI}
        value={form[id]}
        required={zorunlu}
        aria-invalid={(zorunlu && eksik && !form[id].trim()) || undefined}
        aria-describedby={
          zorunlu && eksik && !form[id].trim() ? "pb-bildirim-eksik" : undefined
        }
        onChange={(e) => yaz({ [id]: e.target.value })}
      />
    </label>
  );
  const hassas = metin === null ? [] : hassasBul(metin);
  const yerler = yerSatirlari(yer);
  return (
    <Dialog
      titleId="pb-bildirim-baslik"
      className="pb-bildirim"
      onClose={props.onClose}
    >
      <div className="pb-dialog-head">
        <h2 id="pb-bildirim-baslik">{cev("Geri bildirim gönder")}</h2>
        <button
          type="button"
          className="pb-icon-button"
          aria-label={cev("Kapat")}
          onClick={props.onClose}
        >
          <Icon name="close" size={18} />
        </button>
      </div>
      {metin === null ? (
        <>
          <p>
            {cev(
              "Hiçbir şey kendiliğinden gönderilmez. Metni önce sen görür, istersen düzeltirsin.",
            )}
          </p>
          <label className="pb-field-label" htmlFor="pb-bildirim-tur">
            {cev("Tür")}
            <select
              id="pb-bildirim-tur"
              className="pb-input"
              data-autofocus
              value={form.kategori}
              onChange={(e) => yaz({ kategori: e.target.value as Kategori })}
            >
              {KATEGORILER.map((k) => (
                <option key={k.id} value={k.id}>
                  {k.ad}
                </option>
              ))}
            </select>
          </label>
          {guvenlik && <GuvenlikNotu />}
          <label className="pb-field-label" htmlFor="pb-bildirim-ad">
            {cev("Başlık")}
            <input
              id="pb-bildirim-ad"
              ref={baslikAlani}
              className="pb-input"
              maxLength={BASLIK_SINIRI}
              value={form.baslik}
              required
              aria-invalid={(eksik && !form.baslik.trim()) || undefined}
              aria-describedby={
                eksik && !form.baslik.trim() ? "pb-bildirim-eksik" : undefined
              }
              onChange={(e) => yaz({ baslik: e.target.value })}
            />
          </label>
          {alan("aciklama", cev("Açıklama"), 4, true)}
          {adimIster(form.kategori) && (
            <>
              {alan("adimlar", cev("Hatayı yeniden oluşturma adımları"), 3)}
              <div className="pb-bildirim-iki">
                {alan("beklenen", cev("Beklediğin sonuç"), 2)}
                {alan("gerceklesen", cev("Gerçekleşen sonuç"), 2)}
              </div>
            </>
          )}
          {yerler.length > 0 && (
            <label className="pb-check">
              <input
                type="checkbox"
                checked={form.yer}
                onChange={(e) => yaz({ yer: e.target.checked })}
              />
              <span>
                {cev("Bulunduğum yeri ekle")}
                <small>{yerler.join(" · ")}</small>
              </span>
            </label>
          )}
          <label className="pb-check">
            <input
              type="checkbox"
              checked={form.teknik}
              onChange={(e) => yaz({ teknik: e.target.checked })}
            />
            <span>
              {cev("Teknik bilgileri ekle")}
              <small>
                {cev(
                  "Pencere boyutu, ekran ölçeği, editör, çalışma düzeyi ve tema. Günlük kaydı eklenmez.",
                )}
              </small>
            </span>
          </label>
          {eksik && (!form.baslik.trim() || !form.aciklama.trim()) && (
            <p id="pb-bildirim-eksik" className="pb-field-error" role="alert">
              {cev("Başlık ve açıklama gerekli.")}
            </p>
          )}
          <div className="pb-inline-actions">
            <button
              type="button"
              className="pb-button pb-button-primary"
              onClick={hazirla}
            >
              {cev("Bildirimi önizle")}
            </button>
            <button
              type="button"
              className="pb-button pb-button-sade"
              onClick={() => {
                setForm(BOS_FORM);
                setEksik(false);
                taslakYaz(props.profil, null);
                baslikAlani.current?.focus();
              }}
            >
              {cev("Formu temizle")}
            </button>
          </div>
        </>
      ) : (
        <>
          <label className="pb-field-label" htmlFor="pb-bildirim-metin">
            {cev("Paylaşılacak metnin tamamı (düzeltebilirsin)")}
            <textarea
              id="pb-bildirim-metin"
              ref={onizleme}
              className="pb-input pb-bildirim-metin"
              rows={14}
              spellCheck={false}
              maxLength={METIN_SINIRI}
              value={metin}
              onChange={(e) => {
                setMetin(e.target.value);
                setDurum("");
              }}
            />
          </label>
          {hassas.length > 0 && (
            <div className="pb-notice pb-notice-warn" role="note">
              <Icon name="warning" size={18} />
              <p>
                {cev(
                  "Metinde şuna benzeyen bir bölüm var: {0}. Paylaşmadan önce sil.",
                  hassas.map((h) => HASSAS[h]).join(", "),
                )}
              </p>
            </div>
          )}
          {guvenlik ? (
            <GuvenlikNotu />
          ) : (
            <p className="pb-field-note">
              {cevrimici
                ? cev(
                    "GitHub bildirimi herkese açıktır ve GitHub hesabı ister. Hesabın yoksa metni dosyaya kaydedebilirsin.",
                  )
                : cev(
                    "İnternet bağlantısı görünmüyor. Bildirimi dosyaya kaydedip sonra gönderebilirsin.",
                  )}
            </p>
          )}
          <div className="pb-inline-actions">
            {!guvenlik && (
              <button
                type="button"
                className="pb-button pb-button-primary"
                disabled={!cevrimici || !metin.trim()}
                onClick={() => void githubda()}
              >
                {cev("Kopyala ve GitHub’da aç")}
              </button>
            )}
            <button
              type="button"
              className="pb-button"
              disabled={!metin.trim()}
              onClick={() => void kopyala()}
            >
              {cev("Panoya kopyala")}
            </button>
            <button
              type="button"
              className="pb-button"
              disabled={!metin.trim()}
              onClick={() => void kaydet()}
            >
              {cev("Dosyaya kaydet")}
            </button>
            <button
              type="button"
              className="pb-button pb-button-sade"
              onClick={() => {
                setMetin(null);
                setDurum("");
              }}
            >
              {cev("Forma dön")}
            </button>
          </div>
          <p className="pb-bildirim-durum" role="status">
            {durum}
          </p>
        </>
      )}
    </Dialog>
  );
}

function GuvenlikNotu() {
  return (
    <div className="pb-notice pb-notice-warn" role="note">
      <Icon name="warning" size={18} />
      <p>
        {cev(
          "Güvenlik sorunları için özel bir bildirim kanalı henüz yok. Ayrıntıyı herkese açık yazma; metni dosyaya kaydet ve kanal açılınca gönder.",
        )}
      </p>
    </div>
  );
}
