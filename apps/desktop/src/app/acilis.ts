import logo from "../../../../Marka/PraxByte.svg";
import { hareketAz } from "./gorunum";

/**
 * Açılış geçişi (0131). Uygulama altta hemen çizilir ve kullanılabilir; bu katman yalnız üstünde kısa süre görünür,
 * tıklamayı ve odağı almaz. Bu yüzden açılışı bekletmez.
 */
export function acilisGoster(acik: boolean) {
  if (!acik || hareketAz()) return;
  const katman = document.createElement("div");
  katman.className = "pb-acilis";
  katman.setAttribute("aria-hidden", "true");
  const resim = document.createElement("img");
  resim.src = logo;
  resim.alt = "";
  const ad = document.createElement("span");
  ad.textContent = "PraxByte";
  katman.append(resim, ad);
  const kaldir = () => katman.remove();
  katman.addEventListener("animationend", (e) => {
    if (e.target === katman) kaldir();
  });
  // Pencere arkadayken animasyon olayı gelmeyebilir; katman yine de kalmaz.
  setTimeout(kaldir, 900);
  document.body.append(katman);
}
