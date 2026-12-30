# Öğrenci programını çalıştıran bölüm (0.9.7). Pyodide içinde, işçinin açılışında bir kez yüklenir.
import ast
import builtins
import io
import json
import os
import sys
import traceback

EV = "/home/ogrenci"
DEGER_BOYU = 160
ADIM_EN_COK = 1500
# Adım kaydının yaklaşık boyu (karakter). Büyük listeli uzun programlar belleği doldurmadan durur.
IZ_BOYU = 6_000_000
ACILIM_EN_COK = 30
OZEL = ("js", "pyodide_js", "_pyodide_core", "micropip", "pyodide", "ctypes", "_ctypes")


class _Kapali:
    """Laboratuvarda bulunmayan ya da tarayıcıya açılan modüller öğrenci kodundan içe aktarılmaz."""

    @staticmethod
    def find_spec(ad, yol=None, hedef=None):
        kok = ad.split(".")[0]
        if kok in OZEL:
            raise ModuleNotFoundError(f"No module named '{ad}'", name=ad)
        return None


class _Yazici(io.TextIOBase):
    def __init__(self, tur, gonder):
        self.tur, self.gonder, self.boy = tur, gonder, 0

    def writable(self):
        return True

    def write(self, metin):
        if not isinstance(metin, str):
            raise TypeError(f"write() argument must be str, not {type(metin).__name__}")
        self.boy += len(metin)
        self.gonder(self.tur, metin)
        return len(metin)


def _kisa(deger, boy=DEGER_BOYU):
    try:
        m = repr(deger)
    except Exception as h:  # öğrencinin __repr__ yöntemi hata verebilir
        m = f"<{type(deger).__name__}: {type(h).__name__}>"
    return m if len(m) <= boy else m[: boy - 1] + "…"


def _gorunur(ad, deger):
    return not ad.startswith("_") and type(deger).__name__ not in ("module", "function", "type", "builtin_function_or_method", "ABCMeta", "EnumType")


def _acilim(deger):
    """Liste, demet, küme, sözlük ve nesnenin içindekiler: [anahtar, değer, tür]."""
    if isinstance(deger, dict):
        oge = [(_kisa(a, 40), d) for a, d in list(deger.items())[:ACILIM_EN_COK]]
    elif isinstance(deger, (list, tuple)):
        oge = list(enumerate(deger[:ACILIM_EN_COK]))
    elif isinstance(deger, (set, frozenset)):
        oge = [("", d) for d in list(deger)[:ACILIM_EN_COK]]
    elif type(deger).__module__ == "__main__" and hasattr(deger, "__dict__"):
        oge = list(vars(deger).items())[:ACILIM_EN_COK]
    else:
        return None
    return [[str(a), _kisa(d, 60), type(d).__name__] for a, d in oge]


def _degiskenler(sozluk):
    cikan = []
    for a, d in list(sozluk.items()):
        if not _gorunur(a, d):
            continue
        ic = _acilim(d)
        cikan.append([a, _kisa(d), type(d).__name__, *([ic, len(d) if hasattr(type(d), "__len__") else len(ic)] if ic else [])])
        if len(cikan) == 40:
            break
    return cikan


def _alan(c):
    """Çerçevenin adları. Üretim listesi sürerken f_locals ana programda yalnız geçici adı verir; genel adlar eklenir."""
    return {**c.f_globals, **c.f_locals} if c.f_code.co_name == "<module>" else c.f_locals


def _yigin(cerceveler):
    """Dıştan içe etkin fonksiyonlar: ad, değişkenler ve o fonksiyonda kalınan satır."""
    return [["" if c.f_code.co_name == "<module>" else c.f_code.co_name, _degiskenler(_alan(c)), s] for c, s in cerceveler][-12:]


def _nesne_mi(d):
    """Ayrı kutuda gösterilenler. Dosya ve üreteç alınmaz: kimlik tablosunda tutulsalar kapanışları gecikirdi."""
    return isinstance(d, (list, dict, set, frozenset, tuple)) or type(d).__module__ == "__main__" and hasattr(d, "__dict__") and not isinstance(d, type)


NESNE_EN_COK = 24
HUCRE_EN_COK = 16


def _nesneler(alanlar, kimlik):
    """Değişkenlerin gösterdiği nesneler: aynı nesneyi gösteren iki ad aynı numarayı alır."""
    cikan, sira, baglar = [], [], []

    def numara(d):
        if not _nesne_mi(d):
            return None
        k = id(d)
        # Nesne saklanır; yoksa silinen nesnenin kimliği yeni bir nesneye verilebilir.
        n = kimlik.setdefault(k, (len(kimlik) + 1, d))[0]
        if all(s[0] != n for s in sira):
            if len(sira) >= NESNE_EN_COK:
                return None
            sira.append((n, d))
        return n

    def deger(d):
        n = numara(d)
        return n if n else _kisa(d, 24)

    for yerel in alanlar[-12:]:
        baglar.append({a: n for a, d in list(yerel.items()) if _gorunur(a, d) and (n := numara(d))})
    i = 0
    while i < len(sira):
        n, d = sira[i]
        i += 1
        if isinstance(d, dict):
            l = [[_kisa(a, 20), deger(x)] for a, x in list(d.items())[:HUCRE_EN_COK]]
        elif isinstance(d, (list, tuple)):
            l = [[str(a), deger(x)] for a, x in enumerate(d[:HUCRE_EN_COK])]
        elif isinstance(d, (set, frozenset)):
            l = [["", deger(x)] for x in list(d)[:HUCRE_EN_COK]]
        elif type(d).__module__ == "__main__" and hasattr(d, "__dict__"):
            l = [[a, deger(x)] for a, x in list(vars(d).items())[:HUCRE_EN_COK]]
        else:
            l = []
        cikan.append([n, type(d).__name__, l, len(d) if hasattr(type(d), "__len__") else len(l)])
    return {"b": baglar, "n": cikan}


class _Iz:
    """Gerçek çalışmayı satır satır kaydeder (sys.settrace)."""

    class Doldu(BaseException):
        pass

    def __init__(self, dosyalar, cikti):
        self.dosyalar, self.cikti, self.adimlar, self.sayac, self.boy = dosyalar, cikti, [], {}, 0
        self.kimlik = {}

    def _yigin(self, cerceve):
        y = []
        while cerceve:
            if cerceve.f_code.co_filename in self.dosyalar:
                y.append((cerceve, cerceve.f_lineno))
            cerceve = cerceve.f_back
        return y[::-1]

    def __call__(self, cerceve, olay, arg):
        k = cerceve.f_code
        if k.co_filename not in self.dosyalar:
            return None
        if olay == "line" or (olay == "return" and k.co_name != "<module>" and not k.co_name.startswith("<")):
            if len(self.adimlar) >= ADIM_EN_COK or self.boy > IZ_BOYU:
                raise _Iz.Doldu()
            y = self._yigin(cerceve)
            a = {"s": cerceve.f_lineno, "y": _yigin(y), "o": self.cikti.boy, "g": _nesneler([_alan(c) for c, _ in y], self.kimlik)}
            if olay == "line":
                n = self.sayac[a["s"]] = self.sayac.get(a["s"], 0) + 1
                a["n"] = n
            else:
                a["d"] = _kisa(arg)
            self.boy += len(str(a["y"])) + len(str(a["g"]))
            self.adimlar.append(a)
        return self


def _kosullar(adimlar, kaynaklar):
    """if, while ve for satırlarının sonucu. Koşul yeniden hesaplanmaz; programın o satırdan sonra nereye geçtiğine bakılır."""
    govde = {}
    for kod in kaynaklar:
        for d in ast.walk(ast.parse(kod)):
            if isinstance(d, (ast.If, ast.While, ast.For)) and d.body[0].lineno > d.lineno:
                govde[d.lineno] = (d.body[0].lineno, d.body[-1].end_lineno, "for" if isinstance(d, ast.For) else "kosul")
    bekleyen = {}
    for a in adimlar:
        derin = len(a["y"])
        for x in [x for x in bekleyen if x > derin]:
            del bekleyen[x]
        # Aynı fonksiyonun sonraki satırı: gövdenin içindeyse koşul doğruydu. Koşulun içinden çağrılan fonksiyon daha derindedir.
        once = bekleyen.pop(derin, None)
        if once is not None and "h" not in a:
            ilk, son, tur = govde[once["s"]]
            once["k"] = [tur, a["s"] is not None and ilk <= a["s"] <= son and "d" not in a]
        if "d" not in a and "h" not in a and a["s"] in govde:
            bekleyen[derin] = a


def _coz(dugum, yerel):
    """Yalnız ad, sabit ve bunların + - işlemleri okunur; öğrencinin kodu yeniden çalıştırılmaz."""
    if isinstance(dugum, ast.Constant):
        return dugum.value
    if isinstance(dugum, ast.Name) and dugum.id in yerel:
        return yerel[dugum.id]
    if isinstance(dugum, ast.UnaryOp) and isinstance(dugum.op, ast.USub):
        d = _coz(dugum.operand, yerel)
        if type(d) in (int, float):
            return -d
    if isinstance(dugum, ast.BinOp) and isinstance(dugum.op, (ast.Add, ast.Sub)):
        a, b = _coz(dugum.left, yerel), _coz(dugum.right, yerel)
        if type(a) in (int, float) and type(b) in (int, float):
            return a + b if isinstance(dugum.op, ast.Add) else a - b
    if isinstance(dugum, ast.Subscript):
        kap, sira = _coz(dugum.value, yerel), _coz(dugum.slice, yerel)
        if type(kap) in (list, tuple, dict, str):
            return kap[sira]
    raise LookupError


def _gozlem(hata, kod, satir, yerel):
    """Hata anındaki gerçek değerler: hangi liste, kaç eleman, hangi indis."""
    try:
        agac = ast.parse(kod)
    except SyntaxError:
        return None
    dugumler = [d for d in ast.walk(agac) if getattr(d, "lineno", 0) <= satir <= (getattr(d, "end_lineno", 0) or 0)]
    if isinstance(hata, (IndexError, KeyError)):
        for d in dugumler:
            if not isinstance(d, ast.Subscript):
                continue
            try:
                kap, sira = _coz(d.value, yerel), _coz(d.slice, yerel)
            except Exception:
                continue
            ifade = [ast.unparse(d.value), ast.unparse(d.slice)]
            if isinstance(hata, IndexError) and isinstance(kap, (list, tuple, str)) and type(sira) is int and not -len(kap) <= sira < len(kap):
                return {"tur": "indeks", "kap": ifade[0], "uzunluk": len(kap), "indis": ifade[1], "deger": sira, "cins": type(kap).__name__}
            if isinstance(hata, KeyError) and type(kap) is dict and sira not in kap:
                return {"tur": "anahtar", "kap": ifade[0], "indis": ifade[1], "deger": _kisa(sira, 60), "anahtarlar": [_kisa(x, 40) for x in list(kap)[:8]], "uzunluk": len(kap)}
    if isinstance(hata, ZeroDivisionError):
        for d in dugumler:
            if isinstance(d, ast.BinOp) and isinstance(d.op, (ast.Div, ast.FloorDiv, ast.Mod)):
                try:
                    if _coz(d.right, yerel) == 0:
                        return {"tur": "sifir", "indis": ast.unparse(d.right)}
                except Exception:
                    continue
    if isinstance(hata, NameError) and hata.name:
        import difflib
        adlar = [a for a in [*yerel, *dir(builtins)] if not a.startswith("_")]
        yakin = difflib.get_close_matches(hata.name, adlar, 1, 0.7)
        sonra = any(isinstance(d, ast.Name) and isinstance(d.ctx, ast.Store) and d.id == hata.name and d.lineno > satir for d in ast.walk(agac))
        return {"tur": "ad", "kap": hata.name, "yakin": yakin[0] if yakin else None, "sonra": sonra}
    return None


def _hata(h, ana, kod, dosyalar):
    if isinstance(h, SyntaxError) and h.filename in dosyalar:
        return {"ad": type(h).__name__, "ileti": h.msg or "", "satir": h.lineno, "sutun": h.offset, "dosya": None if h.filename == ana else os.path.basename(h.filename), "yigin": [], "gozlem": None}
    izler = [(c, s) for c, s in traceback.walk_tb(h.__traceback__) if c.f_code.co_filename in dosyalar]
    ic = [x for x in izler if x[0].f_code.co_filename == ana]
    cerceve, satir = ic[-1] if ic else (None, None)
    son = izler[-1] if izler else (None, None)
    gozlem = None
    if cerceve and son[0] is cerceve:
        try:
            gozlem = _gozlem(h, kod, satir, {**cerceve.f_globals, **cerceve.f_locals})
        except Exception:
            gozlem = None
    return {
        "ad": type(h).__name__,
        "ileti": str(h),
        "satir": satir,
        "sutun": None,
        "dosya": None if not son[0] or son[0].f_code.co_filename == ana else f"{os.path.basename(son[0].f_code.co_filename)}, {son[1]}",
        "yigin": [[c.f_code.co_name, s] for c, s in ic][-10:],
        "gozlem": gozlem,
    }


def _hata_yigini(h, dosyalar):
    """Hata anındaki etkin fonksiyonlar ve değişkenleri."""
    return _yigin([(c, s) for c, s in traceback.walk_tb(h.__traceback__) if c.f_code.co_filename in dosyalar])


def _dosya_yolu(ad):
    """Dosya adını öğrencinin sanal klasöründe tutar; alt klasöre izin verir, dışarı çıkışı reddeder."""
    yol = os.path.normpath(os.path.join(EV, ad))
    if not yol.startswith(EV + "/"):
        raise ValueError("Dosya yolu çalışma klasörünün dışında.")
    os.makedirs(os.path.dirname(yol), exist_ok=True)
    return yol


def _dosyalari_oku():
    cikan = {}
    for kok, _, adlar in os.walk(EV):
        if "__pycache__" in kok:
            continue
        for ad in sorted(adlar):
            yol = os.path.join(kok, ad)
            kisa = os.path.relpath(yol, EV)
            if len(cikan) >= 20 or kisa in _MODULLER:
                continue
            try:
                with open(yol, encoding="utf-8") as f:
                    cikan[kisa] = f.read(100_000)
            except (UnicodeDecodeError, OSError):
                continue
    return cikan


_MODULLER = set()


def calistir(istek, yaz, sor, bekle):
    i = json.loads(istek)
    os.makedirs(EV, exist_ok=True)
    os.chdir(EV)
    for ad, metin in i["dosyalar"].items():
        with open(_dosya_yolu(ad), "w", encoding="utf-8", newline="") as f:
            f.write(metin)
    ana = _dosya_yolu(i["ad"])
    dosyalar = {ana}
    for ad, metin in i["moduller"].items():
        yol = _dosya_yolu(ad)
        _MODULLER.add(ad)
        dosyalar.add(yol)
        with open(yol, "w", encoding="utf-8") as f:
            f.write(metin)
    sys.path.insert(0, EV)
    sys.argv = [i["ad"]]
    cikti, hatalar = _Yazici("log", yaz), _Yazici("hata", yaz)
    sys.stdout, sys.stderr = cikti, hatalar
    satirlar = list(i["girdi"])

    def girdi(istem="", /):
        istem = str(istem)
        if istem:
            cikti.write(istem)
        if satirlar:
            s = satirlar.pop(0)
        else:
            s = bekle(sor())
            # JavaScript null değeri Python’da None değil, JsNull olur.
            if not isinstance(s, str):
                raise EOFError("EOF when reading a line")
        yaz("girdi", s + "\n")
        return s

    builtins.input = girdi
    sys.meta_path.insert(0, _Kapali)
    for ad in [m for m in sys.modules if m.split(".")[0] in OZEL]:
        del sys.modules[ad]
    import types

    alan = types.ModuleType("__main__")
    alan.__file__ = ana
    sys.modules["__main__"] = alan
    iz = _Iz(dosyalar, cikti) if i["izle"] else None
    sonuc = {"hata": None, "bitis": "bitti"}
    try:
        derlenen = compile(i["kod"], ana, "exec")
        if iz:
            sys.settrace(iz)
        try:
            exec(derlenen, alan.__dict__)
        finally:
            sys.settrace(None)
    except _Iz.Doldu:
        sonuc["bitis"] = "adim" if len(iz.adimlar) >= ADIM_EN_COK else "izboyu"
    except SystemExit:
        pass
    except BaseException as h:
        sonuc["bitis"] = "hata"
        sonuc["hata"] = _hata(h, ana, i["kod"], dosyalar)
        sonuc["hataAni"] = _hata_yigini(h, dosyalar)
        son_alanlar = [_alan(c) for c, _ in traceback.walk_tb(h.__traceback__) if c.f_code.co_filename in dosyalar]
    sonuc["degiskenler"] = [[a, type(d).__name__, _kisa(d, 400)] for a, d in list(alan.__dict__.items()) if _gorunur(a, d)][:80]
    sonuc["dosyalar"] = _dosyalari_oku()
    if iz:
        if sonuc.get("hataAni"):
            iz.adimlar.append({"s": sonuc["hataAni"][-1][2], "y": sonuc["hataAni"], "o": cikti.boy, "h": f'{sonuc["hata"]["ad"]}: {sonuc["hata"]["ileti"]}', "g": _nesneler(son_alanlar, iz.kimlik)})
        elif sonuc["bitis"] not in ("adim", "izboyu"):
            iz.adimlar.append({"s": None, "y": [["", _degiskenler(alan.__dict__), 0]], "o": cikti.boy, "g": _nesneler([alan.__dict__], iz.kimlik)})
        # Modül satırları ana programınkilerle karışır; koşul sonucu yalnız tek dosyalı programda yazılır.
        if not i["moduller"] or not any(m.endswith(".py") and m[:-3].replace("/", ".") in sys.modules for m in i["moduller"]):
            try:
                _kosullar(iz.adimlar, [i["kod"]])
            except Exception:  # yardımcı bilgi; bulunamazsa izleme yine gösterilir
                pass
        sonuc["adimlar"] = iz.adimlar
    return json.dumps(sonuc)
