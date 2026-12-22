import { Dialog } from "../ui/Dialog";
import { Icon } from "../ui/icons";

const SHORTCUTS: Array<[string, string]> = [
  ["F11", "Tam ekran ile pencere modu arasında geç"],
  [
    "Esc",
    "Açık pencereyi veya menüyü kapat; editör dışında geri git; ana sayfada çıkış paneli",
  ],
  [
    "Alt+Sol / Alt+Sağ",
    "Önceki ya da sonraki sayfa; mouse yan tuşları da aynı işi yapar (kod editöründeyken editörün kısayoludur)",
  ],
  ["Esc, sonra Tab", "CodeMirror'dan klavyeyle çık"],
  ["Ctrl+M", "Monaco'da Tab tuşunu odak geçişine çevir"],
  ["Ctrl+Boşluk", "Öneri listesini aç (tamamlama açıksa)"],
  [
    "Ctrl+S",
    "Bekleyen taslağı hemen kaydet (kalıcı kayıt için profil gerekir)",
  ],
  ["Ctrl+F", "Bul"],
  ["Ctrl+H", "Değiştir (Monaco); CodeMirror'da bul panelindeki değiştir alanı"],
  ["Ctrl+Z / Ctrl+Y", "Geri al / yinele"],
  ["Ctrl+Alt+H", "Editörden ana sayfaya dön"],
  ["Ok tuşları", "Odaklı panel ayırıcıyı taşı (Shift ile daha hızlı)"],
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
        <h2 id="pb-help-title">Yardım ve klavye kısayolları</h2>
        <button
          type="button"
          className="pb-icon-button"
          aria-label="Kapat"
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
            Uygulama turunu yeniden başlat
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
            Assembly laboratuvarı öğreticisi
          </button>
        </div>
      ) : (
        <p>Öğreticileri ana sayfadaki Yardım menüsünden açabilirsin.</p>
      )}
      <details>
        <summary>Temel kullanım ve sık karşılaşılan sorunlar</summary>
        <p>
          Eğitimler’den bir ders seç. Kodunu Assembly laboratuvarında F7 ile
          derle, F8 ile ilerle. Derleme başarısızsa belirtilen satırı ve NASM
          yazımını kontrol et. Kod değiştiyse yeniden derle. Kalıcı kayıt için
          profil aç.
        </p>
      </details>
      <table className="pb-shortcuts">
        <caption className="pb-sr">Klavye kısayolları</caption>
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
      <h3>Satır açıklamaları</h3>
      <p className="pb-dialog-text">
        Bir satırın üzerine gelince kısa açıklama, satıra tıklayınca sağ panelde
        ayrıntılı açıklama görünür. Açıklamalar satırın içeriğine göre
        hazırlanır; program çalıştırılmaz ve bir emülatör kullanılmaz. Önce ve
        sonra değerleri yalnız doğrulanmış örneklerde gösterilir.
      </p>
    </Dialog>
  );
}
