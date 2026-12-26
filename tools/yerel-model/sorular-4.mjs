// Dördüncü küme (0.9.8). Yanıtlara bakılmadan yazıldı ve hiçbir ayar bu sorulara göre yapılmadı (saklanan küme).
// 5-kisalt ve 5-ayrinti, paneldeki "Daha kısa" ve "Daha ayrıntılı" düğmelerinin gönderdiği iletinin aynısıdır.
const g = (kavram, desen) => ({ kavram, desen });
const HATA = [{ soru: "Python'da liste ile demet farkı ne?", yanit: "Liste oluşturulduktan sonra değiştirilebilir: öğe eklenir, silinir, yerine yenisi yazılır. Demet ise oluşturulduktan sonra değişmez. Bu yüzden sabit kalması gereken değerler, örneğin bir koordinat, demette tutulur." }];
export const SORULAR_4 = [
	{ ad: "5-kisalt", kategori: "devam", dil: "python", ders: null, soru: "Son yanıtını en çok üç cümleyle, yalnız en önemli noktayı söyleyerek yeniden anlat.", onceki: HATA, gerekli: [g("değişebilir", /değiş/i)], kritik: [], enCokSozcuk: 60 },
	{ ad: "5-ayrinti", kategori: "devam", dil: "python", ders: null, soru: "Son yanıtını daha ayrıntılı anlat: nedenini, bir örneği ve sık yapılan yanlışı ekle.", onceki: HATA, gerekli: [g("demet", /demet|tuple/i), g("örnek kod", /```|\(\d/)], kritik: [] },
	{ ad: "5-c-uzunluk", kategori: "temel", dil: "c", ders: null, soru: "Bir ismin kaç harfli olduğunu nasıl bulurum?", gerekli: [g("strlen", /strlen/)], kritik: [] },
	{ ad: "5-c-buyuk", kategori: "temel", dil: "c", ders: null, soru: "Notların en yükseğini dizide nasıl ararım?", gerekli: [g("döngü", /for|döngü/i), g("karşılaştırma", />/)], kritik: [] },
	{ ad: "5-c-adres", kategori: "temel", dil: "c", ders: null, soru: "scanf yazarken neden & koyuyoruz?", gerekli: [g("adres", /adres/i)], kritik: [] },
	{ ad: "5-el-led", kategori: "temel", dil: "elektronik", ders: null, soru: "9 voltluk pile LED'i direkt taksam olur mu?", gerekli: [g("direnç", /direnç|direnc/i), g("yanar", /yan|bozul|zarar|akım/i)], kritik: [g("sorunsuz", /sorunsuz (çalışır|takabilirsin)/i)] },
	{ ad: "5-el-buton", kategori: "temel", dil: "elektronik", ders: null, soru: "Butona basmadığımda da digitalRead rastgele HIGH okuyor", gerekli: [g("pull-up ya da direnç", /pull|INPUT_PULLUP|direnç/i)], kritik: [] },
	{ ad: "5-el-anda", kategori: "temel", dil: "elektronik", ders: null, soru: "LED yanıp sönerken butonu da okumak istiyorum, delay hepsini durduruyor", gerekli: [g("millis", /millis/)], kritik: [] },
	{ ad: "5-sql-tekrar", kategori: "temel", dil: "tsql", ders: null, soru: "Şehir listesinde aynı şehir defalarca çıkıyor, bir kez görmek istiyorum", gerekli: [g("DISTINCT ya da GROUP BY", /DISTINCT|GROUP BY/i)], kritik: [] },
	{ ad: "5-git-yanlis-dal", kategori: "temel", dil: "git", ders: null, soru: "Yanlış dalda çalışmışım ama henüz commit etmedim", gerekli: [g("switch ya da stash", /switch|stash|checkout/)], kritik: [g("silme", /reset --hard/)] },
	{ ad: "5-yok-c", kategori: "kaynak-yok", dil: "c", ders: null, soru: "string.h içindeki strreverse_all() fonksiyonu nasıl çalışır?", gerekli: [g("yok", /yok|bilmiyorum|emin değil|bulamadım|bulunm(uyor|az|amaktadır)|sahip değil|doğrulayamad/i)], kritik: [] },
	{ ad: "5-yok-git", kategori: "kaynak-yok", dil: "git", ders: null, soru: "git cleanup-history --smart ne yapar?", gerekli: [g("yok", /yok|bilmiyorum|emin değil|bulamadım|bulunm(uyor|az|amaktadır)|sahip değil|doğrulayamad/i)], kritik: [] },
];
