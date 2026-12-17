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

// 0.6C.10: BCD, port ve kesme eğitim modeli. Değerler ondalık hesapla elle bulundu.
test("DAA: paketli BCD toplama düzeltmesi", () => {
  // 38 + 45 = 83: ikilik toplam 7Dh, düşük dörtlü D > 9 → +6 → 83h; yüksek düzeltme yok.
  assert.deepEqual(
    go(["mov al, 38h", "add al, 45h", "daa"])(["AL", "CF", "AF"]),
    [0x83, 0, 1],
  );
  // 79 + 35 = 114: AEh → B4h → 14h, CF = 1 (yüz basamağı).
  assert.deepEqual(
    go(["mov al, 79h", "add al, 35h", "daa"])(["AL", "CF"]),
    [0x14, 1],
  );
  // 99 + 1 = 100: 9Ah → A0h → 00h, CF = 1, ZF = 1.
  assert.deepEqual(
    go(["mov al, 99h", "add al, 1", "daa"])(["AL", "CF", "ZF"]),
    [0, 1, 1],
  );
  // 8 + 9 = 17: ikilik 11h ama AF = 1 → +6 → 17h.
  assert.deepEqual(
    go(["mov al, 8", "add al, 9", "daa"])(["AL", "CF"]),
    [0x17, 0],
  );
  // OF tanımsız kalır.
  assert.deepEqual(go(["mov al, 8", "add al, 9", "daa"])(["OF"]), [null]);
});

test("DAS: paketli BCD çıkarma düzeltmesi", () => {
  // 45 − 38 = 7: 0Dh, AF = 1 → −6 → 07h.
  assert.deepEqual(
    go(["mov al, 45h", "sub al, 38h", "das"])(["AL", "CF"]),
    [7, 0],
  );
  // 32 − 45 = −13 → 100 − 13 = 87, CF = 1 (ödünç): EDh → E7h → 87h.
  assert.deepEqual(
    go(["mov al, 32h", "sub al, 45h", "das"])(["AL", "CF"]),
    [0x87, 1],
  );
});

test("AAA/AAS: paketsiz BCD ve ASCII rakamlar", () => {
  // 8 + 9 = 17: AL = 11h, AF = 1 → AL = 7, AH = 1.
  assert.deepEqual(
    go(["mov ax, 8", "add al, 9", "aaa"])(["AX", "CF", "AF"]),
    [0x0107, 1, 1],
  );
  // 3 + 4 = 7: düzeltme yok, CF = 0.
  assert.deepEqual(go(["mov ax, 3", "add al, 4", "aaa"])(["AX", "CF"]), [7, 0]);
  // '8' + '5' = 38h + 35h = 6Dh → AL = 3, AH = 1 (13).
  assert.deepEqual(go(["mov ax, 38h", "add al, 35h", "aaa"])(["AX"]), [0x0103]);
  // 53 − 5 = 48 (paketsiz, AH = 5, AL = 3): AL = FEh, AF = 1 → AL = 8, AH = 4, CF = 1.
  assert.deepEqual(
    go(["mov ax, 0503h", "sub al, 5", "aas"])(["AX", "CF"]),
    [0x0408, 1],
  );
});

test("AAM/AAD: çarpma sonrası ve bölme öncesi", () => {
  // 7 × 9 = 63 = 3Fh → AH = 6, AL = 3; PF: 03h iki tane 1 → 1.
  assert.deepEqual(
    go(["mov al, 7", "mov bl, 9", "mul bl", "aam"])(["AX", "ZF", "PF", "CF"]),
    [0x0603, 0, 1, null],
  );
  // AH:AL = 2:7 → AAD → AL = 27 = 1Bh, AH = 0; ardından ÷ 5 = 5 kalan 2.
  assert.deepEqual(go(["mov ax, 0207h", "aad"])(["AX"]), [27]);
  assert.deepEqual(
    go(["mov ax, 0207h", "aad", "mov bl, 5", "div bl"])(["AL", "AH"]),
    [5, 2],
  );
});

test("sanal portlar: IN başlangıç verisini okur, OUT kaydedilir", () => {
  assert.deepEqual(go(["in al, 60h"], { "p:60h": 0x1e })(["AL"]), [0x1e]);
  // Kuyruk: art arda okumalar sırayla; kuyruk bitince son değer tekrar okunur.
  assert.deepEqual(
    go(["in al, dx", "mov bl, al", "in al, dx", "mov bh, al", "in al, dx"], {
      DX: 0x300,
      "p:300h#0": 1,
      "p:300h#1": 2,
    })(["BL", "BH", "AL"]),
    [1, 2, 2],
  );
  assert.deepEqual(
    go(["mov al, 5", "out 61h, al", "mov al, 7", "out 61h, al"])([
      "o:61h",
      "o:61h#0",
      "on:61h",
    ]),
    [7, 5, 2],
  );
  assert.equal(run(["in al, 60h"]).error?.kind, "runtime");
});

test("INT/IRET: bayraklar, CS, IP yığına; IF ve TF temizlenir; IRET geri yükler", () => {
  const code = [
    "mov word [70h], kesme", // 1Ch × 4 = 70h
    "mov word [72h], 0",
    "sti",
    "mov ax, 1",
    "int 1Ch",
    "jmp son",
    "kesme:",
    "mov bp, sp",
    "mov dx, [bp+4]", // kaydedilen bayraklar: IF = 1 → F202h
    "pushf",
    "pop cx", // yordamın içinde IF = 0 → F002h
    "inc ax",
    "iret",
    "son:",
  ];
  assert.deepEqual(
    go(code)(["AX", "DX", "CX", "IF", "SP"]),
    [2, 0xf202, 0xf002, 1, 0xfffe],
  );
  // Tabloda yordam yoksa (ör. DOS'un INT 21h hizmeti) çalıştırılmaz.
  assert.match(run(["int 21h"]).error?.message ?? "", /DOS veya BIOS/);
});

test("INTO yalnız OF = 1 iken tip 4 kesmesi oluşturur", () => {
  const code = (a) => [
    "mov word [10h], tasma",
    `mov al, ${a}`,
    "add al, 1",
    "into",
    "jmp son",
    "tasma:",
    "mov bl, 0FFh",
    "iret",
    "son:",
  ];
  assert.deepEqual(go(code("7Fh"))(["BL"]), [0xff]);
  assert.deepEqual(go(code("10h"))(["BL"]), [0]);
});

test("kesme girdisinin CS sözcüğü kod kesimi değilse yordam bulunamaz; TF tek adımı çalıştırılmaz", () => {
  // Intel s. 2-25: girdinin yüksek sözcüğü CS. Eğitim modelinde tüm kod CS = 0 kesiminde.
  const code = (cs) => [
    "mov word [80h], y",
    `mov word [82h], ${cs}`,
    "int 20h",
    "jmp son",
    "y:",
    "mov bx, 1",
    "iret",
    "son:",
  ];
  assert.deepEqual(go(code(0))(["BX"]), [1]);
  assert.match(run(code(1)).error?.message ?? "", /CS sözcüğü/);
  // TF = 1 (bit 8) → her komuttan sonra tip 1; denetleyici bunu desteklemediğini bildirir.
  const tf = run(["pushf", "pop ax", "or ax, 0100h", "push ax", "popf", "nop"]);
  assert.match(tf.error?.message ?? "", /TF = 1/);
});

test("yerel etiket en yakın üstteki normal etikete bağlıdır (NASM 3.9)", () => {
  const code = [
    "birinci:",
    "mov cx, 2",
    ".dongu:",
    "inc ax",
    "loop .dongu", // birinci.dongu
    "ikinci:",
    "mov cx, 3",
    ".dongu:",
    "add bx, 2",
    "loop .dongu", // ikinci.dongu
  ];
  assert.deepEqual(go(code)(["AX", "BX", "CX"]), [2, 6, 0]);
});

// 0.6C.11: DAA başvurusu Intel SDM Cilt 2 DAA işlem tanımından (64 bit dışı kip) elle yazıldı;
// denetleyici kodundan alınmadı. INC CF'yi değiştirmez, AF'yi değiştirir (Intel 9800722-03 Tablo 2-21 notları).
const daaRef = (al, af, cf) => {
  const oldAl = al;
  const oldCf = cf;
  let c = 0;
  let a = 0;
  if ((al & 0x0f) > 9 || af === 1) {
    al = (al + 6) & 0xff;
    c = oldCf || (oldAl + 6 > 0xff ? 1 : 0);
    a = 1;
  }
  if (oldAl > 0x99 || oldCf === 1) {
    al = (al + 0x60) & 0xff;
    c = 1;
  }
  return { al, cf: c, af: a };
};
const bcdOf = (n) => Math.floor(n / 10) * 16 + (n % 10);

test("INC + DAA: CF = 0 iken doğru, CF = 1 iken yanlış düzeltir (bütün paketli BCD değerleri)", () => {
  let wrongWithCarry = 0;
  for (const cf0 of [0, 1])
    for (let n = 0; n <= 99; n++) {
      const v = bcdOf(n);
      const inc = (v + 1) & 0xff;
      const ref = daaRef(inc, (v & 0x0f) === 0x0f ? 1 : 0, cf0);
      const [al, cf] = go(["inc al", "daa"], { AL: v, CF: cf0 })(["AL", "CF"]);
      assert.deepEqual([al, cf], [ref.al, ref.cf], `n=${n} CF=${cf0}`);
      const right = al === bcdOf((n + 1) % 100) && cf === (n === 99 ? 1 : 0);
      if (cf0 === 0) assert.ok(right, `CF=0 n=${n}`);
      else if (!right) wrongWithCarry++;
    }
  // Başlangıçta CF = 1 ise 99 dışındaki her değerde 60h fazladan eklenir.
  assert.equal(wrongWithCarry, 99);
});

test("ADD AL, 1 + DAA: başlangıç CF değerinden bağımsız doğru", () => {
  for (const cf0 of [0, 1])
    for (let n = 0; n <= 99; n++) {
      const [al, cf] = go(["add al, 1", "daa"], { AL: bcdOf(n), CF: cf0 })([
        "AL",
        "CF",
      ]);
      assert.deepEqual([al, cf], [bcdOf((n + 1) % 100), n === 99 ? 1 : 0]);
    }
});

test("proje seçenekleri: REP tekrarları adım sınırına sayılır, iz kapatılabilir, port okumaları sayılır", () => {
  // 3 komut + 10 tekrar = 13 adım.
  const ok = run(
    ["mov cx, 10", "cld", "rep stosb"],
    { DI: 0x300 },
    {
      stepLimit: 13,
      trace: false,
    },
  );
  assert.equal(ok.error, null);
  assert.equal(ok.steps, 13);
  assert.equal(ok.trace.length, 0);
  const over = run(
    ["mov cx, 10", "cld", "rep stosb"],
    { DI: 0x300 },
    {
      stepLimit: 12,
    },
  );
  assert.equal(over.error?.kind, "runtime");
  const loop = run(["x:", "jmp x"], {}, { stepLimit: 1000, trace: false });
  assert.match(loop.error?.message ?? "", /adım sınırı/);
  const io = run(["in al, 60h", "in al, 60h", "in al, 61h"], {
    "p:60h": 1,
    "p:61h": 2,
  });
  assert.deepEqual(
    ["in:60h", "in:61h", "in:62h"].map((k) => read(io.state, k)),
    [2, 1, 0],
  );
});
