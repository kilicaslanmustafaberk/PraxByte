// 0.6C.9: denetleyiciden bağımsız beklenen değerler. Her değer Intel 9800722-03
// Bölüm 2.7 kurallarından elle hesaplandı (açıklama satırında hesap var); denetleyici
// çıktısından kopyalanmadı. Sınır değerleri ve az kullanılan bayrak durumları öncelikli.
import assert from "node:assert/strict";
import { test } from "node:test";
import { read, run } from "../../src/lessons/sim8086.ts";

const go = (code, init = {}) => {
  const r = run(code, init);
  assert.equal(r.error, null, r.error?.message);
  return (keys) => keys.map((k) => read(r.state, k));
};

test("eşlik bayrağı yalnız düşük bayta bakar; AF bit 3'ten eldedir", () => {
  // 00FFh + 1 = 0100h: düşük bayt 00h (sıfır tane 1, çift) → PF = 1; bit 3'ten elde → AF = 1.
  assert.deepEqual(
    go(["mov ax, 0FFh", "add ax, 1"])(["AX", "PF", "AF", "ZF"]),
    [0x100, 1, 1, 0],
  );
  // 0Fh + 1 = 10h: bir tane 1 (tek) → PF = 0, AF = 1, CF = 0.
  assert.deepEqual(
    go(["mov al, 0Fh", "add al, 1"])(["AL", "PF", "AF", "CF"]),
    [0x10, 0, 1, 0],
  );
  // 03h + 05h = 08h: AF = 0 (3 + 5 = 8 < 16), PF = 0 (bir tane 1).
  assert.deepEqual(
    go(["mov al, 3", "add al, 5"])(["AL", "AF", "PF"]),
    [8, 0, 0],
  );
});

test("çıkarmada CF ödünç, OF işaretli taşma; CMP yalnız bayrakları yazar", () => {
  // 0 − 1 = FFFFh: ödünç → CF = 1; FFh düşük bayt sekiz tane 1 → PF = 1; AF = 1 (bit 3 ödünç).
  assert.deepEqual(
    go(["mov ax, 0", "sub ax, 1"])(["AX", "CF", "SF", "ZF", "OF", "PF", "AF"]),
    [0xffff, 1, 1, 0, 0, 1, 1],
  );
  // 8000h − 1: −32768 − 1 işaretli taşar → OF = 1; işaretsiz 32768 − 1 ödünç yok → CF = 0.
  assert.deepEqual(
    go(["mov ax, 8000h", "sub ax, 1"])(["AX", "OF", "CF"]),
    [0x7fff, 1, 0],
  );
  // CMP 5, 7: 5 − 7 → CF = 1 (işaretsiz küçük), SF = 1, OF = 0 → SF ≠ OF: işaretli küçük. AX değişmez.
  assert.deepEqual(
    go(["mov ax, 5", "cmp ax, 7"])(["AX", "CF", "SF", "OF", "ZF"]),
    [5, 1, 1, 0, 0],
  );
  // CMP −1, 1: FFFFh − 1 = FFFEh → CF = 0 (işaretsiz büyük), SF = 1, OF = 0 (işaretli küçük).
  assert.deepEqual(
    go(["mov ax, -1", "cmp ax, 1"])(["CF", "SF", "OF"]),
    [0, 1, 0],
  );
});

test("ADC ve SBB eldeyi katar; 32 bit sınırı", () => {
  // FFFFh:FFFFh + 0:1 = 0:0, elde 1.
  assert.deepEqual(
    go(["mov ax, 0FFFFh", "mov dx, 0FFFFh", "add ax, 1", "adc dx, 0"])([
      "AX",
      "DX",
      "CF",
      "ZF",
    ]),
    [0, 0, 1, 1],
  );
  // 0001h:0000h − 0:1 = 0000h:FFFFh; üst sözcükte ödünç tükenir → CF = 0.
  assert.deepEqual(
    go(["mov ax, 0", "mov dx, 1", "sub ax, 1", "sbb dx, 0"])([
      "AX",
      "DX",
      "CF",
    ]),
    [0xffff, 0, 0],
  );
  // STC sonrası ADC AL, 0FFh: 0 + FFh + 1 = 100h → AL = 0, CF = 1, ZF = 1.
  assert.deepEqual(
    go(["mov al, 0", "stc", "adc al, 0FFh"])(["AL", "CF", "ZF"]),
    [0, 1, 1],
  );
});

test("NEG ve INC sınırları", () => {
  // NEG 8000h: 0 − 8000h = 8000h; işaretli taşma OF = 1; işlenen sıfır değil → CF = 1.
  assert.deepEqual(
    go(["mov ax, 8000h", "neg ax"])(["AX", "OF", "CF", "SF"]),
    [0x8000, 1, 1, 1],
  );
  // NEG 80h (bayt) aynı kural.
  assert.deepEqual(
    go(["mov al, 80h", "neg al"])(["AL", "OF", "CF"]),
    [0x80, 1, 1],
  );
  // INC 7FFFh → 8000h, OF = 1; CF değişmez (önceden 0).
  assert.deepEqual(
    go(["clc", "mov ax, 7FFFh", "inc ax"])(["AX", "OF", "CF"]),
    [0x8000, 1, 0],
  );
  // DEC 8000h → 7FFFh, OF = 1.
  assert.deepEqual(go(["mov ax, 8000h", "dec ax"])(["AX", "OF"]), [0x7fff, 1]);
});

test("çarpma: üst yarı anlamlıysa CF = OF = 1", () => {
  // 16 × 16 = 256 = 0100h → AH = 1 ≠ 0 → CF = OF = 1.
  assert.deepEqual(
    go(["mov al, 16", "mov bl, 16", "mul bl"])(["AX", "CF", "OF"]),
    [0x100, 1, 1],
  );
  // 15 × 17 = 255 → AH = 0 → CF = OF = 0.
  assert.deepEqual(
    go(["mov al, 15", "mov bl, 17", "mul bl"])(["AX", "CF", "OF"]),
    [255, 0, 0],
  );
  // IMUL −2 × 3 = −6 = FFFAh; AH, AL'nin işaret uzantısı → CF = OF = 0.
  assert.deepEqual(
    go(["mov al, -2", "mov bl, 3", "imul bl"])(["AX", "CF", "OF"]),
    [0xfffa, 0, 0],
  );
  // IMUL −128 × −1 = 128 = 0080h; AL = 80h'nin işaret uzantısı FFh olurdu, AH = 0 → CF = OF = 1.
  assert.deepEqual(
    go(["mov al, -128", "mov bl, -1", "imul bl"])(["AX", "CF", "OF"]),
    [0x80, 1, 1],
  );
  // Sözcük: 1000h × 10h = 10000h → DX = 1, AX = 0.
  assert.deepEqual(
    go(["mov ax, 1000h", "mov bx, 10h", "mul bx"])(["DX", "AX", "CF"]),
    [1, 0, 1],
  );
});

test("bölme: sıfıra doğru kesme, kalanın işareti bölünenden; sığmayan bölüm hata", () => {
  // −7 ÷ 2 = −3,5 → bölüm −3, kalan −1 (işareti bölünenle aynı).
  assert.deepEqual(
    go(["mov ax, -7", "mov bl, 2", "idiv bl"])(["AL", "AH"]),
    [0xfd, 0xff],
  );
  // 7 ÷ −2 → bölüm −3, kalan +1.
  assert.deepEqual(
    go(["mov ax, 7", "mov bl, -2", "idiv bl"])(["AL", "AH"]),
    [0xfd, 1],
  );
  // 256 ÷ 1 bayta sığmaz (en çok 255) → bölme hatası (tip 0 kesmesi).
  assert.equal(
    run(["mov ax, 256", "mov bl, 1", "div bl"]).error?.kind,
    "runtime",
  );
  // DX:AX = 0001:0000h ÷ 2 = 8000h sığar.
  assert.deepEqual(
    go(["mov dx, 1", "mov ax, 0", "mov bx, 2", "div bx"])(["AX", "DX"]),
    [0x8000, 0],
  );
});

test("işaret genişletme", () => {
  assert.deepEqual(go(["mov al, 80h", "cbw"])(["AX"]), [0xff80]);
  assert.deepEqual(go(["mov ax, 0FF7Fh", "cbw"])(["AX"]), [0x7f]);
  assert.deepEqual(
    go(["mov ax, 8000h", "cwd"])(["DX", "AX"]),
    [0xffff, 0x8000],
  );
  assert.deepEqual(go(["mov dx, 1234h", "mov ax, 7FFFh", "cwd"])(["DX"]), [0]);
});

test("kaydırma sayısı 8086'da maskelenmez; döndürmede elde", () => {
  // 8086 sayıyı 5 bite indirmez: 9 kez sola kaydırma baytı tamamen temizler.
  // 8. kaydırmada dışarı çıkan bit, özgün bit 0 (1); 9. kaydırmada 0 çıkar → CF = 0.
  assert.deepEqual(
    go(["mov al, 0FFh", "mov cl, 9", "shl al, cl"])(["AL", "CF"]),
    [0, 0],
  );
  assert.deepEqual(
    go(["mov al, 0FFh", "mov cl, 8", "shl al, cl"])(["AL", "CF"]),
    [0, 1],
  );
  // SAR −5 (FBh) 1: aşağı yuvarlama → −3 (FDh), dışarı çıkan bit 1.
  assert.deepEqual(go(["mov al, -5", "sar al, 1"])(["AL", "CF"]), [0xfd, 1]);
  // RCR: CF = 1, AL = 0 → AL = 80h, CF = 0 (dokuz bitlik döndürme).
  assert.deepEqual(
    go(["stc", "mov al, 0", "rcr al, 1"])(["AL", "CF"]),
    [0x80, 0],
  );
  // ROL AX, 8 (CL ile) baytları takaslar.
  assert.deepEqual(
    go(["mov ax, 1234h", "mov cl, 8", "rol ax, cl"])(["AX"]),
    [0x3412],
  );
});

test("mantık ve TEST: maske ile tek bit sınama", () => {
  // TEST 6, 1: 0110 & 0001 = 0 → ZF = 1 (çift); 5 & 1 = 1 → ZF = 0.
  assert.deepEqual(go(["mov al, 6", "test al, 1"])(["AL", "ZF"]), [6, 1]);
  assert.deepEqual(go(["mov al, 5", "test al, 1"])(["ZF"]), [0]);
  // XOR AX, AX: 0, CF = OF = 0, ZF = 1, PF = 1.
  assert.deepEqual(
    go(["stc", "mov ax, 1234h", "xor ax, ax"])(["AX", "CF", "OF", "ZF", "PF"]),
    [0, 0, 0, 1, 1],
  );
});

test("yığın: PUSH önce SP'yi azaltır, küçük uçlu yazar; CALL/RET dengesi", () => {
  // SP = FFFEh; PUSH AX → SP = FFFCh, [FFFCh] = 34h, [FFFDh] = 12h.
  assert.deepEqual(
    go(["mov ax, 1234h", "push ax"])(["SP", "b:0xfffc", "b:0xfffd"]),
    [0xfffc, 0x34, 0x12],
  );
  // POP ters sırayla geri verir.
  assert.deepEqual(
    go(["mov ax, 1", "mov bx, 2", "push ax", "push bx", "pop ax", "pop bx"])([
      "AX",
      "BX",
      "SP",
    ]),
    [2, 1, 0xfffe],
  );
  // RET 4: dönüş adresinden sonra 4 bayt parametreyi atar → SP başlangıca döner.
  assert.deepEqual(
    go(["push ax", "push bx", "call f", "jmp son", "f:", "ret 4", "son:"])([
      "SP",
    ]),
    [0xfffe],
  );
});

test("dizi komutları: REPE ilk farkta durur, CX o adımı da sayar", () => {
  // 'ABCD' ile 'ABXD': 3. baytta fark. REPE CMPSB 3 tekrar yapar → CX = 4 − 3 = 1,
  // SI = 0200h + 3, ZF = 0.
  assert.deepEqual(
    go([
      "cld",
      "lea si, [a1]",
      "lea di, [a2]",
      "mov cx, 4",
      "repe cmpsb",
      "a1 db 'ABCD'",
      "a2 db 'ABXD'",
    ])(["CX", "SI", "ZF"]),
    [1, 0x203, 0],
  );
  // REPNE SCASB bulunca durur: 'xyz' içinde 'y' → 2 tekrar, DI = 0202h, CX = 1, ZF = 1.
  assert.deepEqual(
    go([
      "cld",
      "lea di, [m]",
      "mov al, 'y'",
      "mov cx, 3",
      "repne scasb",
      "m db 'xyz'",
    ])(["DI", "CX", "ZF"]),
    [0x202, 1, 1],
  );
  // STD ile STOSB geriye yazar: DI 0202h'den 0200h'ye üç bayt, sonra DI = 01FFh.
  assert.deepEqual(
    go([
      "std",
      "lea di, [m+2]",
      "mov al, 2Ah",
      "mov cx, 3",
      "rep stosb",
      "m db 0, 0, 0",
    ])(["DI", "b:0x200", "b:0x202"]),
    [0x1ff, 0x2a, 0x2a],
  );
});

test("LOOP CX'i önce azaltır: CX = 0 ile 65.536 tur adım sınırına takılır", () => {
  const r = run(["mov cx, 0", "t:", "loop t"]);
  assert.equal(r.error?.kind, "runtime");
  // JCXZ ile korunmuş döngü hiç dönmez.
  assert.deepEqual(
    go(["mov cx, 0", "mov ax, 0", "jcxz s", "t:", "inc ax", "loop t", "s:"])([
      "AX",
    ]),
    [0],
  );
});
