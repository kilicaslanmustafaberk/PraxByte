"""Üç tasarımı aynı ekranda yan yana gösteren karşılaştırma görsellerini üretir.

Kullanım: python research/egitim-merkezi/karsilastir.py <Gorseller/0.9.0-tasarim>
"""
import sys
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

kok = Path(sys.argv[1])
TASARIM = [("A-Sade", "A · Sade ve odaklı"), ("B-Profesyonel", "B · Modern ve profesyonel"), ("C-Gorsel", "C · Görsel ve keşif odaklı")]
EKRAN = [
    ("01-egitimler", "01-Egitimler-Karsilastirma", "Eğitimler"),
    ("02-merkez-cpp", "02-Egitim-Merkezi-Karsilastirma", "C++ eğitim merkezi"),
    ("03-ders-for-dongusu", "03-Ders-Ekrani-Karsilastirma", "Ders: for döngüsü"),
]
G, Y, BOSLUK, UST, ETIKET = 1920, 1080, 48, 130, 84
yazi = lambda ad, boy: ImageFont.truetype(f"C:/Windows/Fonts/{ad}", boy)
(kok / "Karsilastirma").mkdir(exist_ok=True)
for kaynak, hedef, baslik in EKRAN:
    # Alt alta yerleşim: her görüntü gerçek boyutunda kalır, yazılar okunur.
    r = Image.new("RGB", (G + 2 * BOSLUK, UST + 3 * (ETIKET + Y + BOSLUK)), "#262b28")
    c = ImageDraw.Draw(r)
    c.text((BOSLUK, 36), f"{baslik} · üç tasarım yönü (1920×1080)", font=yazi("segoeuib.ttf", 46), fill="#e6eae7")
    for i, (klasor, ad) in enumerate(TASARIM):
        y = UST + i * (ETIKET + Y + BOSLUK)
        c.text((BOSLUK, y + 12), ad, font=yazi("segoeuib.ttf", 42), fill="#a6ee91")
        r.paste(Image.open(kok / klasor / f"{kaynak}-1920x1080.png").convert("RGB"), (BOSLUK, y + ETIKET))
    r.save(kok / "Karsilastirma" / f"{hedef}.webp", quality=90, method=6)
    print(hedef, r.size)
