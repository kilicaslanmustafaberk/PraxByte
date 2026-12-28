import { bildirimAc } from "../bildirim/bildirim";
import { cev } from "../dil";
import { Dialog } from "../ui/Dialog";
import { Icon } from "../ui/icons";

const SHORTCUTS: Array<[string, string]> = [
  ["F5 / Shift+F5", cev("Laboratuvarda programı çalıştır / durdur")],
  ["F11", cev("Tam ekran ile pencere modu arasında geç")],
  [
    "Esc",
    cev(
      "Açık pencereyi veya menüyü kapat; editör dışında geri git; ana sayfada çıkış paneli",
    ),
  ],
  [
    cev("Alt+Sol / Alt+Sağ"),
    cev(
      "Önceki ya da sonraki sayfa; mouse yan tuşları da aynı işi yapar (kod editöründeyken editörün kısayoludur)",
    ),
  ],
  [cev("Esc, sonra Tab"), cev("CodeMirror'dan klavyeyle çık")],
  ["Ctrl+M", cev("Monaco'da Tab tuşunu odak geçişine çevir")],
  [cev("Ctrl+Boşluk"), cev("Öneri listesini aç (tamamlama açıksa)")],
  [
    "Ctrl+S",
    cev(
      "Son yazdığını hemen kaydet; laboratuvarlar ve kod editörü zaten kendiliğinden de kaydeder",
    ),
  ],
  ["Ctrl+F", cev("Bul")],
  ["Ctrl+H", cev("Bul ve değiştir")],
  ["Ctrl+Z / Ctrl+Y", cev("Geri al / yinele")],
  ["Ctrl+Alt+H", cev("Editörden ana sayfaya dön")],
  [
    cev("Ok tuşları"),
    cev("Odaklı panel ayırıcıyı taşı (Shift ile daha hızlı)"),
  ],
];

export function HelpDialog({
  onClose,
  onTour,
  onLab,
}: {
  onClose: () => void;
  onTour?: () => void;
  onLab: () => void;
}) {
  return (
    <Dialog titleId="pb-help-title" className="pb-help" onClose={onClose}>
      <div className="pb-dialog-head">
        <h2 id="pb-help-title">{cev("Yardım ve klavye kısayolları")}</h2>
        <button
          type="button"
          className="pb-icon-button"
          aria-label={cev("Kapat")}
          data-autofocus
          onClick={onClose}
        >
          <Icon name="close" size={18} />
        </button>
      </div>
      {onTour ? (
        <div className="pb-actions">
          <button
            type="button"
            className="pb-button"
            onClick={() => {
              onClose();
              onTour();
            }}
          >
            {cev("Uygulama turunu yeniden başlat")}
          </button>
          <button
            type="button"
            className="pb-button"
            onClick={() => {
              sessionStorage.setItem("teachLab", "1");
              onClose();
              onLab();
            }}
          >
            {cev("Assembly laboratuvarı öğreticisi")}
          </button>
        </div>
      ) : (
        <p>
          {cev("Öğreticileri ana sayfadaki Yardım menüsünden açabilirsin.")}
        </p>
      )}
      <div className="pb-actions">
        <button
          type="button"
          className="pb-button"
          onClick={() => {
            onClose();
            bildirimAc({});
          }}
        >
          {cev("Geri bildirim gönder")}
        </button>
      </div>
      <details>
        <summary>{cev("Temel kullanım ve sık karşılaşılan sorunlar")}</summary>
        <p>
          {cev(
            "Eğitimler’den bir ders seç. Kodunu Assembly laboratuvarında F7 ile derle, F8 ile ilerle. Derleme başarısızsa belirtilen satırı ve NASM yazımını kontrol et. Kod değiştiyse yeniden derle. Kalıcı kayıt için profil aç.",
          )}
        </p>
      </details>
      <table className="pb-shortcuts">
        <caption className="pb-sr">{cev("Klavye kısayolları")}</caption>
        <tbody>
          {SHORTCUTS.map(([key, text]) => (
            <tr key={key}>
              <th scope="row">
                <kbd>{key}</kbd>
              </th>
              <td>{text}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <h3>{cev("Satır açıklamaları")}</h3>
      <p className="pb-dialog-text">
        {cev(
          "Bir satırın üzerine gelince kısa açıklama, satıra tıklayınca sağ panelde ayrıntılı açıklama görünür. Açıklamalar satırın içeriğine göre hazırlanır; program çalıştırılmaz ve bir emülatör kullanılmaz. Önce ve sonra değerleri yalnız doğrulanmış örneklerde gösterilir.",
        )}
      </p>
    </Dialog>
  );
}
