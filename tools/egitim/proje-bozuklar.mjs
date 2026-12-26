/** Örnek çözümlerin bilerek bozulmuş kopyaları: [ad, çözümdeki parça, yerine gelen, kalması gereken gereksinim]. */
export const BOZUKLAR = {
	"python.proje.not-sistemi": [
		["sınır dışarıda", "if ortalama >= sinir", "if ortalama > sinir", "g2"],
		["ağırlıklar ters", "* 40 +", "* 60 +", "g1"],
		["geçersiz satırda durma", "except EOFError:\n            break", "except KeyError:\n            break", "g5"],
		["aralık denetimi yok", "if not 0 <= deger <= 100:", "if False:", "g3"],
	],
	"python.proje.stok": [
		["eksiye düşen stok", 'if adet > urun["adet"]:', "if False:", "g3"],
		["sırasız rapor", "sorted(stok.items())", "stok.items()", "g4"],
		["kaçışlı Türkçe harf", "sort_keys=True", "sort_keys=False", "g5"],
		["yinelenen kod kabul", "if kod in stok or", "if", "g1"],
	],
	"python.proje.satis-raporu": [
		["ortanca yerine ortalama", "median(s.tutar for s in satislar)", "(sum(s.tutar for s in satislar) / len(satislar))", "g6"],
		["eşitlikte dosya sırası", "(-x[1], x[0])", "-x[1]", "g2"],
		["yineleme sayılmıyor", "gorulen.add(anahtar)", "pass", "g1"],
		["süzgeç yok", 'if secilen != "hepsi":', "if False:", "g4"],
	],
	"c.proje.hesap-menusu": [
		["sıfır denetimi yok", "if ((secim == 4 || secim == 5) && b == 0)", "if (0)", "g2"],
		["int taşması", "*sonuc = a * b", "*sonuc = (int)a * 1.0f * (int)b", "g1"],
		["hatalı satır sayılıyor", "okunan < 3", "okunan < 0", "g3"],
	],
	"c.proje.ogrenci-kayit": [
		["sırasız ekleme", "s->kayitlar[i - 1].numara > o.numara", "0", "g1"],
		["silmede kaydırma eksik", "j < s->sayi - 1", "j < s->sayi - 2", "g3"],
		["tam sayı ortalaması", "(double)toplam / s->sayi", "(double)(toplam / s->sayi)", "g4"],
		["dolu denetimi yok", "s->sayi == EN_COK", "s->sayi == EN_COK + 5", "g6"],
	],
	"c.proje.kutuphane": [
		["ad paylaşılıyor", ".ad = kopyala(ad)", ".ad = (char *)ad", "g1"],
		["silmede zincir kopuyor", "*yer = k->sonraki;", "*yer = NULL;", "g3"],
		["kişi NULL yapılmıyor", "    k->kisi = NULL;\n", "", "g2"],
		["ödünçteki silinebiliyor", 'if (k->kisi != NULL) {\n        printf("Ödünçteki', 'if (0) {\n        printf("Ödünçteki', "g4"],
	],
	"elektronik.proje.trafik": [
		["çekme direnci yok", "pinMode(BUTON, INPUT_PULLUP);", "pinMode(BUTON, INPUT);", "g1"],
		["ters okuma", "digitalRead(BUTON) == LOW", "digitalRead(BUTON) == HIGH", "g1"],
		["sarıda yaya yeşili", "goster(ARAC_SARI, YAYA_KIRMIZI);", "goster(ARAC_SARI, YAYA_YESIL);", "g2"],
		["başa dönmüyor", "    delay(4000);\n    goster(ARAC_YESIL, YAYA_KIRMIZI);", "    delay(4000);", "g4"],
	],
	"elektronik.proje.ortam-takip": [
		["tek eşik", "ALARM_KAPAT = 28.0", "ALARM_KAPAT = 30.0", "g3"],
		["tam sayı bölme", "* 5.0 / 1023.0", "* 5 / 1023", "g1"],
		["delay ile rapor", "delay(20);", "delay(1000);", "g5"],
		["lamba ters", "digitalWrite(LAMBA, karanlik)", "digitalWrite(LAMBA, !karanlik)", "g4"],
	],
	"elektronik.proje.robot-el": [
		["sıçrayan servo", "return aci + constrain(hedef - aci, -ADIM, ADIM);", "return hedef;", "g3"],
		["acil öncelikli değil", "if (!acil) {", "if (true) {", "g4"],
		["tek düğme iki servo", "analogRead(BAS_DUGMESI)", "analogRead(PARMAK_DUGMESI)", "g2"],
		["sınır yok", "PARMAK_KAPALI = 120", "PARMAK_KAPALI = 180", "g1"],
	],
};
