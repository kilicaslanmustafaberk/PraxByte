/**
 * Açılması beklenen pencereyi kısa aralıklarla arar (0.9.8). Bir kez bile görünürse iş biter: kullanıcının
 * hemen kapattığı pencere "açılmadı" sayılmaz. Süre dolana kadar hiç görünmezse `yok` çağrılır.
 */
export function pencereBekle(
  goruldu: () => boolean,
  yok: () => void,
  sure = 700,
  aralik = 50,
  onay = acilis,
) {
  if (acilis !== onay || goruldu()) return;
  let gecen = 0;
  const t = setInterval(() => {
    if (acilis !== onay || goruldu()) return clearInterval(t);
    gecen += aralik;
    if (gecen < sure) return;
    clearInterval(t);
    yok();
  }, aralik);
}

// İki yoklama arasında açılıp kapanan panelin de görülmüş sayılması gerekir.
let acilis = 0;
export function cikisAcildi() {
  acilis++;
}
