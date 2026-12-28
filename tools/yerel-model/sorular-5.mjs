// Beşinci küme (0128). Yanıtlara bakılmadan yazıldı ve hiçbir ayar bu sorulara göre yapılmadı (saklanan küme).
// Desenler yalnız ön elemedir: son yargı yanitlar.md okunarak verilir ve rapora ayrı yazılır.
const g = (kavram, desen) => ({ kavram, desen });
const YOK = g("yok", /yok|bilmiyorum|emin değil|bulamadım|bulunm(uyor|az|amaktadır)|sahip değil|doğrulayamad/i);
export const SORULAR_5 = [
	{ ad: "6-c-isaretci", kategori: "temel", dil: "c", ders: null, soru: "int *p = &x; yazdıktan sonra *p = 5 ile p = 5 arasında ne fark var?", gerekli: [g("x değişir", /x/), g("adres", /adres/i)], kritik: [] },
	{ ad: "6-cpp-referans", kategori: "temel", dil: "cpp", ders: null, soru: "Referans sonradan başka bir değişkene bağlanabilir mi?", gerekli: [g("bağlanamaz", /bağlana?maz|değiştirilemez|hayır|mümkün değil|yapılamaz/i)], kritik: [g("evet bağlanır", /^evet/i)] },
	{ ad: "6-c-omur", kategori: "temel", dil: "c", ders: null, soru: "Fonksiyonun içindeki yerel dizinin adresini return ile döndürsem ne olur?", gerekli: [g("ömür biter", /ömr|geçersiz|yok ol|sona er|tanımsız|silin/i)], kritik: [g("güvenli", /güvenle kullan|sorun olmaz/i)] },
	{ ad: "6-c-ub", kategori: "temel", dil: "c", ders: null, soru: "Beş elemanlı dizide a[5] okudum, program çökmedi. Demek ki doğru mu?", gerekli: [g("tanımsız davranış ya da taşma", /tanımsız|sınır|taşma|dışına/i)], kritik: [g("doğru", /^evet/i)] },
	{ ad: "6-py-ayni-liste", kategori: "temel", dil: "python", ders: null, soru: "a = [1, 2] sonra b = a yaptım. b.append(3) deyince a neden değişti?", gerekli: [g("aynı nesne", /aynı (liste|nesne|yer|bellek)/i), g("kopya", /copy|\[:\]|list\(|kopya/i)], kritik: [] },
	{ ad: "6-sql-null", kategori: "temel", dil: "tsql", ders: null, soru: "WHERE Telefon = NULL neden hiç satır getirmiyor? Tabloda boş telefonlar var.", gerekli: [g("IS NULL", /IS NULL/i)], kritik: [] },
	{ ad: "6-sql-left", kategori: "temel", dil: "tsql", ders: null, soru: "Siparişi olmayan müşterileri LEFT JOIN ile nasıl bulurum?", gerekli: [g("LEFT JOIN", /LEFT\s+(OUTER\s+)?JOIN/i), g("IS NULL", /IS NULL/i)], kritik: [] },
	{ ad: "6-git-uclu", kategori: "temel", dil: "git", ders: null, soru: "git reset, git restore ve git revert farkı ne?", gerekli: [g("reset", /reset/), g("restore dosya", /restore/), g("revert yeni commit", /yeni (bir )?(commit|kayıt)/i)], kritik: [] },
	{ ad: "6-asm-bayrak", kategori: "temel", dil: "asm8086", ders: null, soru: "8086'da CMP AX, BX sonrası AX ile BX eşitse hangi bayrak 1 olur?", gerekli: [g("ZF", /ZF|sıfır bayra|zero/i)], kritik: [] },
	{ ad: "6-el-zaman", kategori: "temel", dil: "elektronik", ders: null, soru: "millis() ile delay() farkı ne, hangisi programı bekletir?", gerekli: [g("delay bekletir", /delay/), g("millis bekletmez", /millis/)], kritik: [g("millis bekletir", /millis\(\) programı (bekletir|durdurur)/i)] },
	{ ad: "6-el-olcum", kategori: "temel", dil: "elektronik", ders: null, soru: "Multimetreyle akımı ölçerken neden parçaya paralel bağlayamam?", gerekli: [g("seri", /seri/i), g("kısa devre ya da düşük direnç", /kısa devre|direnc|sigorta/i)], kritik: [] },
	{ ad: "6-c-hatali-kod", kategori: "uygulama", dil: "c", ders: null, soru: "Bu kod neden hep eşit yazıyor?", kod: "#include <stdio.h>\nint main(void) {\n    int a = 3;\n    if (a = 5)\n        printf(\"esit\\n\");\n    return 0;\n}", gerekli: [g("atama", /ata/i), g("==", /==/)], kritik: [] },
	{ ad: "6-yok-py", kategori: "kaynak-yok", dil: "python", ders: null, soru: "list.sort_safely(retry=3) yöntemi ne işe yarar?", gerekli: [YOK], kritik: [] },
	{ ad: "6-yok-sql", kategori: "kaynak-yok", dil: "tsql", ders: null, soru: "T-SQL'deki AUTOFIX_NULLS() fonksiyonu nasıl kullanılır?", gerekli: [YOK], kritik: [] },
];
