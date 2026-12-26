"""Python derslerinin programlarını gerçek Python'da çalıştırır (0.9.6). python-dogrula.mjs başlatır.

Girdi: JSON listesi [{"kod": "...", "girdi": [...], "iz": true}]. Çıktı: aynı sırayla sonuçlar.
"iz" istenirse her satırdan önceki değişkenler, etkin fonksiyonlar ve o ana kadarki çıktı uzunluğu kaydedilir.
"""

import builtins
import io
import json
import linecache
import os
import re
import sys
import tempfile
import traceback
import types

AD = "program.py"
ADIM_SINIRI = 5000
IZ_SINIRI = 200


class Durdu(BaseException):
    pass


def adres(metin):
    """Bellek adresi her çalıştırmada değişir; kayıtta tutulmaz."""
    return re.sub(r" at 0x[0-9A-Fa-f]+", "", metin.replace("<__main__.", "<"))


def yaz(v):
    """__init__ bitmeden alanlar yoktur; öğrencinin __repr__ yöntemi o anda hata verebilir."""
    try:
        return repr(v)
    except Exception:
        return f"<{type(v).__name__}>"


def calistir(istek):
    # Dosya kullanan dersler birbirini görmesin: her program boş bir geçici klasörde çalışır.
    eski = os.getcwd()
    with tempfile.TemporaryDirectory(ignore_cleanup_errors=True) as gecici:
        os.chdir(gecici)
        try:
            return yurut(istek)
        finally:
            os.chdir(eski)


def yurut(istek):
    kod = istek["kod"] + "\n"
    cikti = io.StringIO()
    girdi = iter(istek.get("girdi") or [])
    yanki = istek.get("yanki", False)
    ad_alani = {"__name__": "__main__", "__builtins__": builtins}
    adimlar = []
    sayac = 0

    def oku(soru=""):
        cikti.write(str(soru))
        try:
            s = next(girdi)
        except StopIteration:
            raise EOFError("EOF when reading a line") from None
        if yanki:
            cikti.write(s + "\n")
        return s

    def degerler(f):
        l = []
        for k, v in f.f_locals.items():
            if k.startswith("__") or isinstance(v, (type, types.FunctionType, types.BuiltinFunctionType, types.ModuleType)):
                continue
            r = adres(yaz(v))
            l.append([k, r if len(r) <= 80 else r[:77] + "..."])
        return l

    def yigin(f):
        l = []
        while f and f.f_code.co_filename == AD:
            l.append(["" if f.f_code.co_name == "<module>" else f.f_code.co_name, degerler(f)])
            f = f.f_back
        return l[::-1]

    def izle(f, olay, deger):
        nonlocal sayac
        if f.f_code.co_filename != AD:
            return None
        sayac += 1
        if sayac > ADIM_SINIRI:
            raise Durdu
        if istek.get("iz"):
            if olay == "line":
                adimlar.append({"s": f.f_lineno, "y": yigin(f), "o": len(cikti.getvalue())})
            elif olay == "return" and f.f_code.co_name != "<module>" and sys.exc_info()[0] is None:
                adimlar.append({"s": f.f_lineno, "y": yigin(f), "o": len(cikti.getvalue()), "d": adres(yaz(deger))})
        return izle

    linecache.cache[AD] = (len(kod), None, kod.splitlines(True), AD)
    hata = None
    eski = sys.stdout, builtins.input
    sinir = sys.getrecursionlimit()
    sys.stdout, builtins.input = cikti, oku
    try:
        k = compile(kod, AD, "exec")
        sys.settrace(izle)
        try:
            exec(k, ad_alani)
        finally:
            sys.settrace(None)
    except Durdu:
        hata = "DURMADI"
    except BaseException as h:  # noqa: BLE001 - öğrenci programındaki her hata raporlanır
        tb = h.__traceback__
        while tb and tb.tb_frame.f_code.co_filename != AD:
            tb = tb.tb_next
        hata = "".join(traceback.format_exception(type(h), h, tb)).rstrip()
    finally:
        sys.stdout, builtins.input = eski
        sys.setrecursionlimit(sinir)
    sonuc = {"cikti": cikti.getvalue(), "hata": hata}
    if istek.get("iz"):
        # Hata çıkan fonksiyonun "return" olayı gerçek bir dönüş değildir.
        if hata and adimlar and adimlar[-1].get("d") == "None":
            adimlar.pop()
        son = [["", [x for x in degerler(types.SimpleNamespace(f_locals=ad_alani))]]]
        sonuc["adimlar"] = adimlar + ([] if hata else [{"s": None, "y": son, "o": len(cikti.getvalue())}])
        if len(adimlar) > IZ_SINIRI:
            sonuc["hata"] = "İZ ÇOK UZUN"
    return sonuc


sys.stdin.reconfigure(encoding="utf-8")
sys.stdout.reconfigure(encoding="utf-8")
json.dump(
    {"surum": sys.version.split()[0], "sonuclar": [calistir(x) for x in json.load(sys.stdin)]},
    sys.stdout,
    ensure_ascii=False,
)
