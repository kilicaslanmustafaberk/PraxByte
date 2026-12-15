// Kütüphanedeki kitapları türe göre sayar ve en kalabalık türü bulur.
const kitaplar = [
  { ad: "Kayıp Şehir", tur: "macera" },
  { ad: "Gölgeler", tur: "gizem" },
  { ad: "Uzak Yıldız", tur: "bilim kurgu" },
  { ad: "Sessiz Liman", tur: "gizem" },
];

/**
 * Her türden kaç kitap olduğunu döndürür.
 * @param {{ ad: string, tur: string }[]} liste
 * @returns {Map<string, number>}
 */
function turleriSay(liste) {
  const sayac = new Map(); // tür adı -> kitap sayısı
  for (const kitap of liste) {
    sayac.set(kitap.tur, (sayac.get(kitap.tur) ?? 0) + 1);
  }
  return sayac;
}

const sayilar = turleriSay(kitaplar);
let enCok = { tur: "", adet: 0 }; // En kalabalık tür
for (const [tur, adet] of sayilar) {
  if (adet > enCok.adet) {
    enCok = { tur, adet };
  }
}
console.log(`En çok kitap: ${enCok.tur} (${enCok.adet})`);
