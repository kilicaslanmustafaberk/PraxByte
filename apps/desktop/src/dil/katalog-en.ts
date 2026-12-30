/** Ders ve modül adlarının, ders özetlerinin İngilizcesi (0.9.5). Anahtar, katalogdaki Türkçe metindir. */
export const KATALOG_EN: Record<string, string> = {
  Başlangıç: "Getting started",
  "Program, işlemci ve komut": "Program, processor and instruction",
  "Programın ne olduğunu, işlemci, bellek ve yazmacın görevlerini, makine kodu ile assembly arasındaki ilişkiyi öğren.":
    "Learn what a program is, the jobs of the processor, memory and registers, and how machine code relates to assembly.",
  "Komutların sırayla yürütülmesi": "Executing instructions in order",
  "İşlemcinin bir komutu nasıl getirip çözdüğünü ve yürüttüğünü, IP yazmacının sıradaki komutu nasıl gösterdiğini öğren.":
    "Learn how the processor fetches, decodes and executes an instruction, and how IP points to the next one.",
  "Assembly satırının yapısı": "Structure of an assembly line",
  "Bir satırdaki etiket, komut adı, işlenen ve yorumu ayır; NASM yönergelerini işlemci komutlarından ayırt et.":
    "Tell apart the label, instruction name, operand and comment in a line; distinguish NASM directives from processor instructions.",
  "Eğitim ortamı ve program iskeleti":
    "Learning environment and program skeleton",
  "Çevirici, bağlayıcı, hata ayıklayıcı ve emülatörün görevlerini; bu uygulamanın neyi gösterip neyi göstermediğini öğren.":
    "Learn the jobs of the assembler, linker, debugger and emulator, and what this app does and does not show.",
  "Sayılar ve veri": "Numbers and data",
  "Bit, bayt ve sözcük": "Bit, byte and word",
  "Verinin birimlerini, n bitle kaç değer yazılabildiğini ve bir değerin hangi birime sığdığını öğren.":
    "Learn the units of data, how many values n bits can hold and which unit a value fits in.",
  "İkilik ve onaltılık sayılar": "Binary and hexadecimal numbers",
  "Onluk, ikilik ve onaltılık arasında dönüşüm yap; NASM'de sayıların nasıl yazıldığını öğren.":
    "Convert between decimal, binary and hexadecimal; learn how numbers are written in NASM.",
  "İşaretli ve işaretsiz yorum": "Signed and unsigned interpretation",
  "Aynı bit dizisini işaretsiz ve ikiye tümleyen işaretli sayı olarak okumayı öğren.":
    "Learn to read the same bits as an unsigned number and as a two's complement signed number.",
  "Mantık işlemlerinin temeli": "Basics of logic operations",
  "VE, VEYA, ÖZEL VEYA ve DEĞİL işlemlerini bit bit hesapla; maske ile bit okumayı, açmayı ve kapatmayı öğren.":
    "Compute AND, OR, XOR and NOT bit by bit; learn to read, set and clear bits with a mask.",
  Yazmaçlar: "Registers",
  "Genel amaçlı yazmaçlar": "General-purpose registers",
  "AX, BX, CX, DX ve 8 bitlik yarılarını, yazmaç ile bellek arasındaki farkı ve örtük kullanımları öğren.":
    "Learn AX, BX, CX, DX and their 8-bit halves, how registers differ from memory, and their implicit uses.",
  "İşaretçi ve indis yazmaçları": "Pointer and index registers",
  "SP, BP, SI ve DI'nın görevlerini; yığının nasıl büyüdüğünü ve indislerin nasıl ilerlediğini öğren.":
    "Learn the jobs of SP, BP, SI and DI, how the stack grows and how indexes move.",
  "Segment yazmaçları, IP ve bayraklar": "Segment registers, IP and flags",
  "CS, DS, SS, ES'nin, IP'nin ve FLAGS yazmacındaki bayrakların genel görevini öğren.":
    "Learn the general job of CS, DS, SS, ES, IP and the flags in the FLAGS register.",
  "Veri aktarımı": "Moving data",
  "MOV: hedef, kaynak ve kopyalama": "MOV: destination, source and copying",
  "MOV ile bir değerin hedefe nasıl kopyalandığını, kaynağın neden değişmediğini ve satır sırasının neden önemli olduğunu öğren.":
    "Learn how MOV copies a value to the destination, why the source does not change and why the order of lines matters.",
  "8 ve 16 bitlik aktarım": "8-bit and 16-bit moves",
  "İşlenen boylarının neden uyuşması gerektiğini ve bir yarıya ya da bütüne yazmanın etkisini öğren.":
    "Learn why operand sizes must match and what writing to half or all of a register does.",
  "Geçersiz MOV biçimleri": "Invalid forms of MOV",
  "Anlık değerin hedef olamayacağını, segment yazmaçlarının nasıl yükleneceğini ve geçersiz biçimleri tanımayı öğren.":
    "Learn that an immediate cannot be a destination, how segment registers are loaded and how to recognise invalid forms.",
  "Toplama ve bayraklar": "Addition and flags",
  "ADD: toplama": "ADD: addition",
  "ADD komutunun toplamı hedefe nasıl yazdığını, kaynağın neden değişmediğini ve sığmayan toplamda ne olduğunu öğren.":
    "Learn how ADD writes the sum to the destination, why the source does not change and what happens when the sum does not fit.",
  "Durum bayrakları": "Status flags",
  "Bir toplamadan sonra CF, ZF, SF, OF, AF ve PF bayraklarını bulmayı ve CF ile OF farkını öğren.":
    "Learn to find CF, ZF, SF, OF, AF and PF after an addition and the difference between CF and OF.",
  Çıkarma: "Subtraction",
  "SUB ve ödünç": "SUB and borrow",
  "SUB ile çıkarmayı, sıranın önemini, eksi sonucun nasıl saklandığını ve ödünç bayrağını öğren.":
    "Learn subtraction with SUB, why the order matters, how a negative result is stored and the borrow flag.",
  "NEG ile işaret değiştirme": "Changing the sign with NEG",
  "NEG ile bir sayının eksisini almayı, ikiye tümleyeni ve NEG sonrası bayrakları öğren.":
    "Learn to negate a number with NEG, two's complement and the flags after NEG.",
  "Bir artırma": "Increasing by one",
  "INC ve elde bayrağı": "INC and the carry flag",
  "INC ile sayaç artırmayı ve INC ile ADD … , 1 arasındaki CF farkını öğren.":
    "Learn to increase a counter with INC and how it differs from ADD … , 1 in CF.",
  "Bir azaltma": "Decreasing by one",
  "DEC ve sıfır geçişi": "DEC and reaching zero",
  "DEC ile geri saymayı, sayaç 0'a inince ZF'yi ve sıfırın altına geçişi öğren.":
    "Learn to count down with DEC, ZF when the counter reaches 0 and going below zero.",
  "Birleşik uygulama: Aktarım ve aritmetik":
    "Combined practice: Moves and arithmetic",
  "Aktarım ve aritmetik bir arada": "Moves and arithmetic together",
  "MOV, ADD, SUB, NEG, INC ve DEC'i bayraklarla birlikte kullanan üç uygulama.":
    "Three exercises that use MOV, ADD, SUB, NEG, INC and DEC together with the flags.",
  Koşullar: "Conditions",
  "CMP ve TEST": "CMP and TEST",
  "CMP ve TEST komutlarının sonucu saklamadan bayrakları nasıl ayarladığını, eşitlik, büyüklük ve bit sınamasını öğren.":
    "Learn how CMP and TEST set the flags without storing the result, and tests for equality, size and bits.",
  "JMP ve koşullu atlamalar": "JMP and conditional jumps",
  "Etiketleri, JMP'yi ve işaretli/işaretsiz karşılaştırma için doğru koşullu atlamayı seçmeyi öğren.":
    "Learn labels, JMP and how to choose the right conditional jump for signed and unsigned comparison.",
  "Karar kalıpları": "Decision patterns",
  "Tek dallı ve iki dallı kararları karşılaştırma ve atlamalarla kurmayı öğren.":
    "Learn to build one-way and two-way decisions with comparisons and jumps.",
  Döngüler: "Loops",
  "LOOP ile sayaçlı döngü": "Counted loop with LOOP",
  "LOOP komutunun CX'i azaltıp sınamasını, gövdenin kaç kez çalıştığını ve CX = 0 tuzağını öğren.":
    "Learn how LOOP decreases and tests CX, how many times the body runs and the CX = 0 trap.",
  "JCXZ, LOOPE ve LOOPNE": "JCXZ, LOOPE and LOOPNE",
  "Boş döngüyü JCXZ ile atlamayı, LOOPE/LOOPNE ile sayaç bitmeden durmayı öğren.":
    "Learn to skip an empty loop with JCXZ and to stop before the counter ends with LOOPE/LOOPNE.",
  "Döngü kalıpları": "Loop patterns",
  "Başta ve sonda sınanan döngüleri, LOOP'suz sayaçlı döngüyü ve sonsuz döngü hatalarını öğren.":
    "Learn loops tested at the start and at the end, counted loops without LOOP and endless loop mistakes.",
  "Birleşik uygulama: Karar ve döngü": "Combined practice: Decisions and loops",
  "Karar ve döngü bir arada": "Decisions and loops together",
  "Karşılaştırma, koşullu atlama ve döngü kalıplarını birlikte kullanan üç uygulama: sayma, çıkararak bölme, ortak bölen.":
    "Three exercises that combine comparison, conditional jumps and loops: counting, division by subtraction, common divisor.",
  "Bellek ve segmentler": "Memory and segments",
  "Bellek düzeni ve bayt sırası": "Memory layout and byte order",
  "Sözcüklerin bellekte küçük uçlu saklanmasını, bellek dökümü okumayı ve tek/çift adresi öğren.":
    "Learn little-endian storage of words, reading a memory dump, and odd and even addresses.",
  "Segment ve ofset": "Segment and offset",
  "Fiziksel adresi segment × 16 + ofset olarak hesaplamayı, varsayılan segmentleri ve segment yazmaçlarını yüklemeyi öğren.":
    "Learn to compute a physical address as segment × 16 + offset, the default segments and how to load segment registers.",
  "Değişken ve dizi tanımlama": "Defining variables and arrays",
  "DB, DW, TIMES, RESB ve EQU ile veri tanımlamayı ve verinin bellekteki yerleşimini öğren.":
    "Learn to define data with DB, DW, TIMES, RESB and EQU, and how the data is placed in memory.",
  Adresleme: "Addressing",
  "Adresleme biçimleri": "Addressing modes",
  "Doğrudan, yazmaç dolaylı, tabanlı, indisli ve tabanlı-indisli adreslemeyi ve etkin adres hesabını öğren.":
    "Learn direct, register indirect, based, indexed and based-indexed addressing, and the effective address.",
  "Bellekle MOV ve kısıtları": "MOV with memory and its limits",
  "Bellek ile yazmaç arasında aktarımı, bellekten belleğe MOV olmadığını ve byte/word belirtecini öğren.":
    "Learn moves between memory and registers, that there is no memory-to-memory MOV, and the byte/word specifier.",
  "LEA: adresi hesaplama": "LEA: computing an address",
  "Adres ile değer arasındaki farkı, LEA ile tablo adresi yüklemeyi ve bayrak bozmadan adres hesabını öğren.":
    "Learn the difference between an address and a value, loading a table address with LEA and computing addresses without changing flags.",
  "XCHG: iki değeri takas etme": "XCHG: swapping two values",
  "XCHG ile yazmaç ve bellek takasını, geçici yazmaçla üç MOV takasını öğren.":
    "Learn to swap registers and memory with XCHG, and the three-MOV swap with a temporary register.",
  "Dizilerde eleman erişimi": "Accessing array elements",
  "n. öğenin adresini hesaplamayı ve diziyi döngüyle gezmeyi öğren.":
    "Learn to compute the address of the nth element and to go through an array with a loop.",
  "XLAT: tablodan değer çevirme": "XLAT: translating a value with a table",
  "BX'in gösterdiği tablodan AL indisli baytı XLAT ile okumayı öğren.":
    "Learn to read with XLAT the byte at index AL of the table that BX points to.",
  "LDS ve LES: uzak işaretçi": "LDS and LES: far pointer",
  "32 bitlik uzak işaretçiyi LDS ve LES ile segment ve ofset olarak yüklemeyi öğren.":
    "Learn to load a 32-bit far pointer as segment and offset with LDS and LES.",
  "Birleşik uygulama: Bellek ve adresleme":
    "Combined practice: Memory and addressing",
  "Bellek ve adresleme bir arada": "Memory and addressing together",
  "Segment:ofset, dizi erişimi, XLAT ve döngüleri birlikte kullanan üç uygulama: dizi toplamı, en büyük öğe, sayıyı metne çevirme.":
    "Three exercises with segment:offset, array access, XLAT and loops: sum of an array, largest element, number to text.",
  "Bit işlemleri": "Bit operations",
  "AND, OR, XOR ve NOT": "AND, OR, XOR and NOT",
  "Maske ile tek bir biti kurmayı, temizlemeyi ve çevirmeyi; mantık komutlarının bayraklara etkisini öğren.":
    "Learn to set, clear and flip a single bit with a mask, and how logic instructions affect the flags.",
  "Kaydırma komutları": "Shift instructions",
  "SHL, SHR ve SAR ile 2'nin kuvvetleriyle çarpma ve bölmeyi, CF'yi ve 8086'da 1 ya da CL sayacını öğren.":
    "Learn multiplying and dividing by powers of 2 with SHL, SHR and SAR, the role of CF and the 8086 count of 1 or CL.",
  "Döndürme komutları": "Rotate instructions",
  "ROL, ROR, RCL ve RCR ile bitlerin ve CF'nin yolunu; CLC, STC ve CMC ile CF'yi hazırlamayı öğren.":
    "Learn the path of the bits and CF in ROL, ROR, RCL and RCR, and preparing CF with CLC, STC and CMC.",
  "Geniş aritmetik": "Wide arithmetic",
  "ADC ve SBB": "ADC and SBB",
  "Eldeyle toplama ve ödünçle çıkarma; iki sözcükle 32 bitlik toplama ve çıkarmayı öğren.":
    "Learn addition with carry, subtraction with borrow, and 32-bit addition and subtraction with two words.",
  "MUL ve IMUL": "MUL and IMUL",
  "İşaretsiz ve işaretli çarpmayı, çarpımın AX ya da DX:AX'te oluştuğunu ve 8086'da tek işlenen kuralını öğren.":
    "Learn unsigned and signed multiplication, that the product is in AX or DX:AX, and the single-operand rule of the 8086.",
  "DIV, IDIV, CBW ve CWD": "DIV, IDIV, CBW and CWD",
  "Bölüneni hazırlamayı, bölüm ile kalanın yerini, sıfıra bölme ve taşma hatasını önlemeyi öğren.":
    "Learn to prepare the dividend, where the quotient and remainder go, and how to avoid division by zero and overflow.",
  "Birleşik uygulama: Bit işlemleri ve geniş aritmetik":
    "Combined practice: Bit operations and wide arithmetic",
  "Bit işlemleri ve geniş aritmetik bir arada":
    "Bit operations and wide arithmetic together",
  "Kaydırma, döndürme, elde ve bölmeyi birlikte kullanan uygulamalar: onaltılık yazdırma, 32 bitlik sayıyı 10'a bölme, bit sayma.":
    "Exercises with shifts, rotates, carry and division: printing hexadecimal, dividing a 32-bit number by 10, counting bits.",
  "Yığın ve yordamlar": "Stack and procedures",
  "Yığın, PUSH ve POP": "Stack, PUSH and POP",
  "Yığının SS:SP ile aşağı doğru büyümesini, PUSH/POP sırasını ve PUSHF/POPF ile bayrak saklamayı öğren.":
    "Learn how the stack grows downwards with SS:SP, the PUSH/POP order and saving flags with PUSHF/POPF.",
  "CALL ve RET": "CALL and RET",
  "Yordam çağırmayı, dönüş adresinin yığına yazılmasını, yakın/uzak çağrı farkını ve RET n'yi öğren.":
    "Learn to call a procedure, how the return address goes onto the stack, near and far calls, and RET n.",
  "Parametre, yerel değişken ve yazmaç koruma":
    "Parameters, local variables and saving registers",
  "Parametreleri yığından BP çerçevesiyle okumayı, yerel değişkenleri ve yazmaç korumayı öğren.":
    "Learn to read parameters from the stack with a BP frame, local variables and saving registers.",
  Özyineleme: "Recursion",
  "Kendini çağıran yordamın yığını nasıl kullandığını ve bitiş koşulunun önemini öğren.":
    "Learn how a procedure that calls itself uses the stack and why the stop condition matters.",
  "Dizi komutları": "String instructions",
  "Yön bayrağı ve REP": "Direction flag and REP",
  "Dizi komutlarının DS:SI/ES:DI düzenini, CLD/STD ile yönü ve REP ile CX kez tekrarı öğren.":
    "Learn the DS:SI/ES:DI scheme of string instructions, the direction with CLD/STD and repeating CX times with REP.",
  "MOVS, LODS ve STOS": "MOVS, LODS and STOS",
  "Bellek bloğunu kopyalamayı, diziyi tek değerle doldurmayı ve öğe öğe dönüştürmeyi öğren.":
    "Learn to copy a block of memory, fill an array with one value and transform it element by element.",
  "CMPS ve SCAS": "CMPS and SCAS",
  "Dizileri karşılaştırmayı, karakter aramayı ve REPE/REPNE çıkışında sonucu ZF ile anlamayı öğren.":
    "Learn to compare arrays, search for a character and read the result from ZF after REPE/REPNE.",
  "Birleşik uygulama: Yordamlar ve dizi komutları":
    "Combined practice: Procedures and string instructions",
  "Yordamlar ve dizi komutları bir arada":
    "Procedures and string instructions together",
  "Dizi komutlarını yordamlara yerleştiren uygulamalar: uzunluk, kopya, karşılaştırma, karakter sayma ve yazmaç koruma.":
    "Exercises that put string instructions into procedures: length, copy, compare, counting characters and saving registers.",
  "Kesmeler ve giriş/çıkış": "Interrupts and input/output",
  "Kesme mekanizması ve kesme tablosu": "Interrupts and the interrupt table",
  "Kesme anında yığına yazılanları, kesme işaretçi tablosunu, ayrılmış tipleri ve IRET ile dönüşü öğren.":
    "Learn what is pushed on an interrupt, the interrupt pointer table, the reserved types and returning with IRET.",
  "INT, INTO ve tek adım": "INT, INTO and single step",
  "Yazılım kesmesini, taşmada kesmeyi (INTO) ve tuzak bayrağıyla (TF) tek adım çalışmayı öğren.":
    "Learn software interrupts, the interrupt on overflow (INTO) and single stepping with the trap flag (TF).",
  "IN, OUT ve portlar": "IN, OUT and ports",
  "Ayrı G/Ç adres alanını, IN ve OUT biçimlerini, DX ile büyük portları ve yoklama döngüsünü öğren.":
    "Learn the separate I/O address space, the forms of IN and OUT, large ports with DX and the polling loop.",
  "Eğitim ortamının hizmetleri": "Services of the learning environment",
  "İşlemci komutunu DOS ve BIOS hizmetlerinden ayır; kendi hizmet yordamını kurup çağır.":
    "Tell processor instructions apart from DOS and BIOS services; set up and call your own service procedure.",
  "Uyumluluk ve makine kodu": "Compatibility and machine code",
  "Makine kodu okuma": "Reading machine code",
  "İşlem kodu, D ve W bitleri, MOD-REG-R/M baytı ve anlık değer baytlarıyla basit MOV ve ADD komutlarını kodla ve çöz.":
    "Encode and decode simple MOV and ADD instructions with the opcode, the D and W bits, the MOD-REG-R/M byte and immediate bytes.",
  "8086 sınırları ve sonraki x86 farkları":
    "8086 limits and later x86 differences",
  "Sonraki işlemcilere ait yazmaç, komut ve biçimleri tanı; onları 8086 komutlarıyla yeniden yaz.":
    "Recognise registers, instructions and forms of later processors and rewrite them with 8086 instructions.",
  "Çevirici yönergeleri": "Assembler directives",
  "BITS, CPU, ORG ve EQU yönergelerini, yordam etiketlerini ve yerel etiketleri kullan.":
    "Use the BITS, CPU, ORG and EQU directives, procedure labels and local labels.",
  "Komut süreleri ve basit iyileştirme":
    "Instruction timing and simple improvements",
  "Tablo 2-21'deki saat değerleriyle aynı işi yapan kodları karşılaştır; MUL yerine kaydırma gibi basit iyileştirmeler yap.":
    "Compare code that does the same job using the clock counts of Table 2-21; make simple improvements such as a shift instead of MUL.",
  "Ondalık (BCD) aritmetik": "Decimal (BCD) arithmetic",
  "BCD gösterimi": "BCD representation",
  "Ondalık rakamların 4 bitte saklandığı paketli ve paketsiz BCD'yi, ASCII rakamlarla ilişkisini ve geçersiz baytları öğren.":
    "Learn packed and unpacked BCD, which store decimal digits in 4 bits, their relation to ASCII digits and invalid bytes.",
  "DAA, DAS, AAA, AAS, AAM ve AAD": "DAA, DAS, AAA, AAS, AAM and AAD",
  "İkilik işlemden sonra BCD sonucu düzelten altı komutu, ne zaman kullanıldıklarını ve bayraklara etkilerini öğren.":
    "Learn the six instructions that correct a BCD result after a binary operation, when to use them and their effect on the flags.",
  "İşlemci denetimi": "Processor control",
  "Bayrak denetim komutları": "Flag control instructions",
  "CLC, STC, CMC, CLD, STD, CLI ve STI ile bayrakları doğrudan kur; LAHF ve SAHF ile beş durum bayrağını AH üzerinden taşı.":
    "Set flags directly with CLC, STC, CMC, CLD, STD, CLI and STI; move five status flags through AH with LAHF and SAHF.",
  "HLT, WAIT, LOCK ve ESC": "HLT, WAIT, LOCK and ESC",
  "İşlemciyi durdurmayı, yardımcı işlemciyle eşzamanlamayı ve veri yolu kilidiyle semafor kurmayı tanı.":
    "Get to know stopping the processor, synchronising with a coprocessor and building a semaphore with the bus lock.",
  "Birleşik uygulama: Kesme, G/Ç ve işlemci denetimi":
    "Combined practice: Interrupts, I/O and processor control",
  "Kesme, G/Ç, BCD ve işlemci denetimi bir arada":
    "Interrupts, I/O, BCD and processor control together",
  "Port okuma ve yazma, BCD sayaçlar, kesme yordamları, kilit ve HLT ile küçük denetleyici programları: sayaç, kasa, tartı, gösterge.":
    "Small controller programs with ports, BCD counters, interrupt procedures, a lock and HLT: counter, cash register, scale, display.",
  "Programlama mantığı": "Programming logic",
  "Programlama ve algoritma mantığı": "Programming and algorithms",
  "Bilgisayarın talimatları nasıl izlediğini, algoritmanın özelliklerini, sözde kodu ve adımları elle izlemeyi öğren.":
    "Learn how a computer follows instructions, the properties of an algorithm, pseudocode and tracing steps by hand.",
  "Problem çözme ve akış": "Problem solving and flow",
  "Problemi alt problemlere bölmeyi, sıra-karar-tekrar yapılarını, akış şemasını ve örnek veriyle elle sınamayı öğren.":
    "Learn to split a problem into parts, the sequence, decision and repetition structures, flowcharts and testing by hand with sample data.",
  "Kaynak koddan çalışan programa": "From source code to a running program",
  "Ön işlemci, derleyici ve bağlayıcının görevini; derleme, bağlama, çalışma zamanı ve mantık hatalarının farkını öğren.":
    "Learn the jobs of the preprocessor, compiler and linker, and how compile, link, run-time and logic errors differ.",
  "İlk program": "First program",
  "İlk C++ programı": "The first C++ program",
  "#include, main, süslü parantez, std::cout ve return 0 satırlarının her birinin ne işe yaradığını öğren.":
    "Learn what #include, main, the braces, std::cout and return 0 each do.",
  "cout ile çıktı": "Output with cout",
  "<< ile metin ve sayıları sırayla yazdırmayı, yeni satırı ve kaçış dizilerini öğren.":
    "Learn to print text and numbers in order with <<, new lines and escape sequences.",
  "Programın çalışma sırası": "Order of execution",
  "Deyimlerin yukarıdan aşağı yürütülmesini, noktalı virgülü ve yorum satırlarını izle.":
    "Follow statements running from top to bottom, the semicolon and comment lines.",
  "Değişkenler ve veri": "Variables and data",
  Değişkenler: "Variables",
  "Değişken tanımlamayı, başlatmayı, atamayı ve başlatılmamış değişkenin neden tehlikeli olduğunu öğren.":
    "Learn to define, initialise and assign variables, and why an uninitialised variable is dangerous.",
  "Temel veri türleri ve değer aralıkları": "Basic data types and value ranges",
  "int, double, char ve bool türlerini; boyutların platforma bağlılığını, işaretsiz sayıları ve taşmayı öğren.":
    "Learn int, double, char and bool, how sizes depend on the platform, unsigned numbers and overflow.",
  Sabitler: "Constants",
  "const ve constexpr ile değişmeyen değerler tanımla; sihirli sayılardan kaçın.":
    "Define values that do not change with const and constexpr; avoid magic numbers.",
  "cin ile kullanıcı girdisi": "User input with cin",
  "cin ve >> ile klavyeden sayı ve karakter okumayı, boşlukların ve hatalı girdinin etkisini öğren.":
    "Learn to read numbers and characters from the keyboard with cin and >>, and the effect of spaces and bad input.",
  İşlemler: "Operations",
  "Aritmetik işlemler": "Arithmetic operations",
  "Dört işlemi, tamsayı bölmesini, kalanı, bileşik atamayı; sıfıra bölme ve taşmanın tehlikesini öğren.":
    "Learn the four operations, integer division, the remainder, compound assignment, and the danger of division by zero and overflow.",
  "Tür dönüşümleri": "Type conversions",
  "Örtük dönüşümü, static_cast'i, daraltmayı ve işaretli-işaretsiz karşılaştırma tuzağını öğren.":
    "Learn implicit conversion, static_cast, narrowing and the trap of comparing signed with unsigned.",
  "Operatör öncelikleri ve değerlendirme sırası":
    "Operator precedence and order of evaluation",
  "Bir ifadenin hangi sırayla hesaplandığını; öncelik, birleşme yönü ve tanımsız ifadeleri öğren.":
    "Learn the order in which an expression is computed: precedence, associativity and undefined expressions.",
  "Karar yapıları": "Decisions",
  "Karşılaştırma ve mantıksal operatörler": "Comparison and logical operators",
  "<, ==, != gibi karşılaştırmaları, bool sonucu, &&, || ve ! işleçlerini, kısa devre değerlendirmeyi ve ondalıklı eşitlik tuzağını öğren.":
    "Learn comparisons such as <, == and !=, the bool result, &&, || and !, short-circuit evaluation and the trap of comparing decimals for equality.",
  "if, else if ve else": "if, else if and else",
  "Koşula göre farklı satırları çalıştırmayı, else if zincirinin sırasını, iç içe koşulları ve = ile == karışıklığını öğren.":
    "Learn to run different lines depending on a condition, the order of an else if chain, nested conditions and mixing up = with ==.",
  "switch-case": "switch-case",
  "Bir değişkenin sabit değerlerine göre seçim yapmayı, break ve düşmeyi, [[fallthrough]] işaretini, default etiketini ve switch ile if arasındaki farkı öğren.":
    "Learn to choose by the constant values of a variable, break and fall-through, [[fallthrough]], default, and how switch differs from if.",
  "Koşul işleci ?:": "The conditional operator ?:",
  "koşul ? a : b ile iki değerden birini seçmeyi, if ile farkını, cout içinde parantezi ve iki seçeneğin ortak türünü öğren.":
    "Learn to choose one of two values with condition ? a : b, how it differs from if, parentheses inside cout and the common type of the two options.",
  "while ve do-while": "while and do-while",
  "Koşul doğru oldukça tekrarlamayı; döngünün başlangıç, koşul, gövde ve güncelleme parçalarını, do-while ile en az bir turu ve sonsuz döngünün nedenlerini öğren.":
    "Learn to repeat while a condition is true, the parts of a loop, at least one pass with do-while and the causes of endless loops.",
  "for döngüsü": "The for loop",
  "Sayaçlı döngüyü tek satırda yazmayı, geriye ve atlayarak saymayı, bir eksik/fazla hatasını ve aralık tabanlı for'a girişi öğren.":
    "Learn to write a counted loop on one line, count backwards and in steps, off-by-one errors and a first look at range-based for.",
  "İç içe döngüler": "Nested loops",
  "Bir döngünün içinde başka bir döngüyle satır ve sütun dolaşmayı, toplam tekrar sayısını, yıldız üçgeni ve piramit gibi desenleri öğren.":
    "Learn to go through rows and columns with a loop inside a loop, the total number of repetitions and patterns such as a triangle of stars and a pyramid.",
  "break ve continue": "break and continue",
  "Döngüyü ortasında bitirmeyi (break), bir turu atlamayı (continue), gözcü değerle okumayı ve iç içe döngüden bayrakla çıkmayı öğren.":
    "Learn to end a loop in the middle (break), skip a pass (continue), read up to a sentinel and leave nested loops with a flag.",
  "Sayaç, toplayıcı, en büyük ve en küçük değer ile arama kalıplarını; doğru başlangıç değerini ve ortalama hesabını öğren.":
    "Learn the counter, accumulator, largest and smallest value and search patterns, the right starting value and computing an average.",
  "Diziler ve metinler": "Arrays and text",
  Diziler: "Arrays",
  "Aynı türden değerleri indisle erişilen dizilerde tutmayı, döngüyle dolaşmayı, std::array'i ve sınır dışı erişimin neden tanımsız davranış olduğunu öğren.":
    "Learn to keep values of the same type in indexed arrays, go through them with a loop, std::array, and why out-of-bounds access is undefined behaviour.",
  "Çok boyutlu diziler": "Multidimensional arrays",
  "Satır ve sütunla erişilen iki boyutlu dizileri, iç içe döngüyle satır ve sütun toplamlarını ve tablonun bellekte satır satır yerleşimini öğren.":
    "Learn two-dimensional arrays accessed by row and column, row and column totals with nested loops and row-by-row layout in memory.",
  Karakterler: "Characters",
  "char türünün bir sayı kodu olduğunu, karakter aritmetiğini, <cctype> fonksiyonlarını, kaçış dizilerini ve Türkçe karakterlerin kodlama sınırını öğren.":
    "Learn that char is a numeric code, character arithmetic, the <cctype> functions, escape sequences and the encoding limits for Turkish characters.",
  "string ile metin": "Text with string",
  "std::string ile metin tutmayı, birleştirmeyi, size ve indisle erişimi, sözlük sırasıyla karşılaştırmayı, find ve substr ile aramayı öğren.":
    "Learn to store text with std::string, join it, use size and indexing, compare in dictionary order and search with find and substr.",
  "getline ile satır okuma": "Reading lines with getline",
  "Boşluk içeren satırları getline ile okumayı, >> sonrası kalan satır sonu sorununu std::ws ile çözmeyi ve girdiyi satır satır işlemeyi öğren.":
    "Learn to read lines with spaces using getline, solve the leftover newline after >> with std::ws and process input line by line.",
  Fonksiyonlar: "Functions",
  "Fonksiyon tanımlayıp çağırmayı, void fonksiyonları, prototipin neden gerektiğini ve çağrıldıkça atlayıp dönen program akışını öğren.":
    "Learn to define and call functions, void functions, why a prototype is needed and how execution jumps and returns.",
  "Parametreler ve dönüş değerleri": "Parameters and return values",
  "Parametre ve argümanı, değerle aktarımın kopya oluşturduğunu, return ile sonuç döndürmeyi ve birden çok return kullanmayı öğren.":
    "Learn parameters and arguments, that passing by value makes a copy, returning a result and using several returns.",
  "Kapsam ve yaşam süresi": "Scope and lifetime",
  "Blok kapsamını, yerel ve genel değişkeni, gölgelemeyi ve static yerel değişkenin çağrılar arasında değerini korumasını öğren.":
    "Learn block scope, local and global variables, shadowing and how a static local variable keeps its value between calls.",
  "Fonksiyon aşırı yükleme ve varsayılan argüman":
    "Function overloading and default arguments",
  "Aynı adlı fonksiyonlardan hangisinin seçildiğini, varsayılan argümanları ve belirsiz çağrının neden derlenmediğini öğren.":
    "Learn which of several functions with the same name is chosen, default arguments and why an ambiguous call does not compile.",
  "Temel durum ve özyinelemeli adımı, çağrı yığınını adım adım, yığın taşmasını ve özyinelemenin döngüyle farkını öğren.":
    "Learn the base case and the recursive step, the call stack step by step, stack overflow and how recursion differs from a loop.",
  "Hata ayıklama temelleri": "Debugging basics",
  "Derleyici iletilerini okuma": "Reading compiler messages",
  "Derleyici iletisinde dosya, satır, kod ve nedeni bulmayı; hata ile uyarıyı ayırmayı, ilk hatadan başlamayı ve uyarıların gösterdiği gizli hataları öğren.":
    "Learn to find the file, line, code and reason in a message, tell errors from warnings, start with the first error and see hidden mistakes shown by warnings.",
  "Hata ayıklayıcı ile izleme": "Following a program with a debugger",
  "Kesme noktası koymayı, adım adım ilerlemeyi, değişken izlemeyi ve çağrı yığınını kullanarak hatanın yerini gözlemle daraltmayı öğren.":
    "Learn to narrow down where a mistake is by observation: breakpoints, single steps, watching variables and the call stack.",
  "assert ve basit sınama": "assert and simple tests",
  "assert ile varsayım denetlemeyi, beklenen ve gözlenen sonucu karşılaştıran sınamalar yazmayı ve sınır değerleriyle hata yakalamayı öğren.":
    "Learn to check assumptions with assert, write tests that compare expected and actual results, and catch mistakes with boundary values.",
  "Referans ve pointer": "References and pointers",
  Referanslar: "References",
  "Referansın bir nesnenin ikinci adı olduğunu, referansla parametre aktarımını, const referansı ve sallanan referans tehlikesini öğren.":
    "Learn that a reference is a second name for an object, passing by reference, const references and the danger of dangling references.",
  "Pointer mantığı": "How pointers work",
  "Adres kavramını, pointer tanımını, & ve * işleçlerini, nullptr denetimini ve pointer ile referans arasındaki farkı temsilî adreslerle adım adım öğren.":
    "Learn addresses, pointer definitions, the & and * operators, checking for nullptr and how pointers differ from references, step by step with symbolic addresses.",
  "Pointer ve diziler": "Pointers and arrays",
  "Dizi adının pointer'a dönüşmesini, pointer aritmetiğini, sonun bir ötesi kuralını ve sınır dışı erişimin tanımsız davranış olduğunu öğren.":
    "Learn how an array name turns into a pointer, pointer arithmetic, the one-past-the-end rule and that out-of-bounds access is undefined behaviour.",
  "const doğruluğu": "const correctness",
  "const nesneleri, const'a pointer ile const pointer farkını ve yalnız okuyan fonksiyonlarda const referans ve const pointer parametre kullanmayı öğren.":
    "Learn const objects, how a pointer to const differs from a const pointer, and const reference and pointer parameters in functions that only read.",
  "Bellek yönetimi": "Memory management",
  "Bellek bölgeleri": "Memory regions",
  "Otomatik, statik ve dinamik yaşam sürelerini, yığın ile öbek farkını ve static yerel değişkenin çağrılar arasında değerini nasıl koruduğunu öğren.":
    "Learn automatic, static and dynamic lifetime, how the stack differs from the heap and how a static local variable keeps its value.",
  "new ve delete": "new and delete",
  "new ve delete ile çalışırken bellek ayırmayı, new[] ve delete[] eşleşmesini, sahipliği ve neden std::vector ile std::unique_ptr'nin tercih edildiğini öğren.":
    "Learn to allocate memory with new and delete, matching new[] with delete[], ownership and why std::vector and std::unique_ptr are preferred.",
  "Bellek hataları ve tanımsız davranış":
    "Memory errors and undefined behaviour",
  "Bellek sızıntısı, sallanan pointer, çift silme, sınır dışı erişim ve başlatılmamış değişken hatalarını tanımayı, tanımsız davranışı ve bu hatalardan korunmayı öğren.":
    "Learn to recognise and avoid memory leaks, dangling pointers, double deletes, out-of-bounds access and uninitialised variables.",
  "Kullanıcı tanımlı türler": "User-defined types",
  struct: "struct",
  "Birbirine ait verileri struct ile tek türde toplamayı, üyelere erişmeyi, toplu başlatmayı, struct dizilerini ve struct'ları fonksiyonlara doğru aktarmayı öğren.":
    "Learn to group related data in one type with struct, access members, use aggregate initialisation, arrays of structs and pass structs to functions properly.",
  "enum ve enum class": "enum and enum class",
  "Kapsamsız enum ile enum class farkını, alttaki türü, değer atamayı ve enum değerlerini switch ile durum makinelerinde kullanmayı öğren.":
    "Learn how an unscoped enum differs from enum class, the underlying type, assigning values and using enum values with switch in state machines.",
  "union ve std::variant": "union and std::variant",
  "union'ın etkin üye kuralını, std::variant ile tür güvenli seçenekleri, index, holds_alternative, get ve std::visit'e girişi öğren.":
    "Learn the active member rule of union, type-safe alternatives with std::variant, and a first look at index, holds_alternative, get and std::visit.",
  "Sınıflar ve nesneler": "Classes and objects",
  "Sınıf ile nesne farkını, üye fonksiyonları, this pointer'ını ve aynı sınıftan üretilen nesnelerin kendi verilerini nasıl taşıdığını öğren.":
    "Learn how a class differs from an object, member functions, the this pointer and how each object carries its own data.",
  "Constructor ve destructor": "Constructor and destructor",
  "Constructor ve destructor'ı, üye başlatma listesini, varsayılan constructor kuralını ve nesnelerin oluşma ve yok olma sırasını öğren.":
    "Learn constructors and destructors, the member initialiser list, the default constructor rule and the order in which objects are created and destroyed.",
  Kapsülleme: "Encapsulation",
  "public ve private ile veriyi gizlemeyi, değişmez kuralı erişim fonksiyonlarıyla korumayı ve const üye fonksiyonları öğren.":
    "Learn to hide data with public and private, protect an invariant with access functions, and const member functions.",
  "static üyeler": "static members",
  "Sınıfa ait static veri üyelerini, inline static başlatmayı ve nesne olmadan çağrılan static üye fonksiyonları öğren.":
    "Learn static data members that belong to the class, inline static initialisation and static member functions called without an object.",
  "Kalıtım ve çok biçimlilik": "Inheritance and polymorphism",
  Kalıtım: "Inheritance",
  "Taban ve türetilmiş sınıfı, protected erişimi, kurulum ve yıkım sırasını ve kalıtım ile bileşim arasındaki farkı öğren.":
    "Learn base and derived classes, protected access, the order of construction and destruction, and inheritance versus composition.",
  "Çok biçimlilik ve sanal fonksiyonlar": "Polymorphism and virtual functions",
  "virtual ve override ile çok biçimliliği, sanal destructor gereksinimini ve nesne dilimlemeyi öğren.":
    "Learn polymorphism with virtual and override, why a virtual destructor is needed, and object slicing.",
  "Soyut sınıflar ve arayüzler": "Abstract classes and interfaces",
  "Saf sanal fonksiyonları, soyut sınıfları ve programı bir arayüze göre yazmayı öğren.":
    "Learn pure virtual functions, abstract classes and writing a program against an interface.",
  "Operatör aşırı yükleme": "Operator overloading",
  "İşleç fonksiyonlarını, üye ve üye olmayan işleçleri, << ile yazdırmayı ve işleçlerin beklenen anlamını korumayı öğren.":
    "Learn operator functions, member and non-member operators, printing with << and keeping the expected meaning of operators.",
  "Karşılaştırma ve <=> (C++20)": "Comparison and <=> (C++20)",
  "C++20'deki == kuralını, <=> işlecini, = default karşılaştırmaları ve strong ile partial sıralama farkını öğren.":
    "Learn the C++20 rule for ==, the <=> operator, = default comparisons, and strong versus partial ordering.",
  "Dosya ve hata yönetimi": "Files and error handling",
  "Dosya işlemleri": "Working with files",
  "ofstream ile yazmayı, ifstream ile okumayı, açılma denetimini, satır satır okumayı ve dosyanın RAII ile kapanmasını öğren.":
    "Learn to write with ofstream, read with ifstream, check that a file opened, read line by line and close the file with RAII.",
  "Hata ve istisna yönetimi": "Errors and exceptions",
  "throw, try ve catch ile hata yönetimini, std::exception ailesini, yığının çözülmesini ve noexcept sözünü öğren.":
    "Learn error handling with throw, try and catch, the std::exception family, stack unwinding and the noexcept promise.",
  "Hata bildirme yolları": "Ways to report an error",
  "Dönüş kodu, std::optional ve istisna arasında seçim yapmayı, C++23'teki std::expected'ın ne getirdiğini öğren.":
    "Learn to choose between a return code, std::optional and an exception, and what std::expected in C++23 brings.",
  "STL kapsayıcıları": "STL containers",
  vector: "vector",
  "std::vector ile büyüyebilen dizileri, push_back ve size'ı, [] ile at farkını, kapasiteyi ve geçersiz kalan referansları öğren.":
    "Learn arrays that can grow with std::vector, push_back and size, how [] differs from at, capacity and invalidated references.",
  "array, deque ve list": "array, deque and list",
  "std::array, std::deque ve std::list'in nasıl çalıştığını ve hangi durumda hangisinin seçileceğini öğren.":
    "Learn how std::array, std::deque and std::list work and which one to choose when.",
  "map ve unordered_map": "map and unordered_map",
  "std::map ve std::unordered_map ile anahtara göre değer tutmayı, aramayı, [] işlecinin yan etkisini ve silmeyi öğren.":
    "Learn to store values by key with std::map and std::unordered_map, searching, the side effect of [] and erasing.",
  "set ve diğer kapsayıcılar": "set and other containers",
  "std::set ile benzersiz değerleri, std::stack ile son giren ilk çıkar, std::queue ile ilk giren ilk çıkar kuralını ve kapsayıcı seçimini öğren.":
    "Learn unique values with std::set, last in first out with std::stack, first in first out with std::queue, and choosing a container.",
  "Ad alanları": "Namespaces",
  "Ad çakışmasını ad alanıyla önlemeyi, :: ve using kullanımını ve belirsiz çağrının neden derlenmediğini öğren.":
    "Learn how a namespace prevents name clashes, how to use :: and using, and why an ambiguous call does not compile.",
  "Öncelikli kuyruk": "Priority queue",
  "std::priority_queue ile en büyük ya da en önemli elemanı önce almayı, sıralamayı değiştirmeyi ve kendi türünü önceliklendirmeyi öğren.":
    "Learn to get the largest or most important item first with std::priority_queue, to change the order and to give priority to your own type.",
  "Fonksiyon nesneleri ve std::function":
    "Function pointers, function objects and std::function",
  "Bir işi değişkende saklamayı, operator() ile bilgi tutan nesne yazmayı ve geri çağrılar için std::function seçmeyi öğren.":
    "Learn to keep a job in a variable, to write an object with operator() that remembers things, and to choose std::function for callbacks.",
  "Iterator, algoritmalar ve lambda": "Iterators, algorithms and lambdas",
  Iterator: "Iterators",
  "begin ve end ile iterator kullanmayı, yarı açık aralığı, iterator türlerini ve kapsayıcı değişince iterator'ların geçersizleşmesini öğren.":
    "Learn to use iterators with begin and end, the half-open range, iterator categories and invalidation when the container changes.",
  "Standart algoritmalar": "Standard algorithms",
  "sort, find, count, accumulate, min_element ve max_element gibi standart algoritmaları ve aralık sınırlarını öğren.":
    "Learn standard algorithms such as sort, find, count, accumulate, min_element and max_element, and range limits.",
  "Lambda ifadeleri": "Lambda expressions",
  "Lambda yazımını, değerle ve referansla yakalamayı, lambdaları algoritmalarla kullanmayı ve sallanan yakalamanın tehlikesini öğren.":
    "Learn lambda syntax, capture by value and by reference, using lambdas with algorithms and the danger of dangling captures.",
  "Ranges (C++20)": "Ranges (C++20)",
  "C++20 ranges algoritmalarını, views::filter ve transform ile zincirlemeyi ve görünümlerin tembel değerlendirilmesini öğren.":
    "Learn the C++20 ranges algorithms, chaining with views::filter and transform, and lazy evaluation of views.",
  Şablonlar: "Templates",
  "Fonksiyon şablonları (template)": "Function templates",
  "template ile her türle çalışan fonksiyonlar yazmayı, tür çıkarımını, açık tür belirtmeyi ve şablon hatalarını öğren.":
    "Learn to write functions that work with any type using template, type deduction, explicit types and template errors.",
  "Sınıf şablonları": "Class templates",
  "Sınıf şablonlarını, tür olmayan şablon parametrelerini ve kurucudan tür çıkarımını (CTAD) öğren.":
    "Learn class templates, non-type template parameters and class template argument deduction (CTAD).",
  "Concepts (C++20)": "Concepts (C++20)",
  "C++20 concept'leriyle şablonları kısıtlamayı, requires yazımını, standart concept'leri ve kısaltılmış şablonları öğren.":
    "Learn to constrain templates with C++20 concepts, the requires syntax, standard concepts and abbreviated templates.",
  "Kaynak yönetimi": "Resource management",
  RAII: "RAII",
  "Dosya kapatma ya da kilit bırakma işini her çıkışa elle yazarsan erken dönüşte bir yolu unutabilirsin. Temizliği nesnenin ömrüne bağla.":
    "If you write the code that closes a file or releases a lock at every exit by hand, you may miss one on an early return. Tie the clean-up to the lifetime of an object.",
  "Akıllı pointer'lar": "Smart pointers",
  "Bir nesneyi kimin yok edeceğini türle göster. Tek sorumlu yeterliyse unique_ptr seç.":
    "Show with a type who destroys an object. If one owner is enough, choose unique_ptr.",
  "Kopyalama ve taşıma (move semantics)": "Copying and moving (move semantics)",
  "Büyük bir tamponu başka bir nesneye verirken ikinci bir depoya ihtiyacın olup olmadığını belirle.":
    "When you hand a large buffer to another object, decide whether you need a second store.",
  "Sıfır, üç ve beş kuralı": "The rules of zero, three and five",
  "Bir sınıfa özel yıkıcı eklemeden önce kopya ve taşımanın kaynağa ne yapacağını kararlaştır.":
    "Before adding a custom destructor to a class, decide what copying and moving do to the resource.",
  "Modern C++ yaklaşımları": "Modern C++ approaches",
  "auto ve tür çıkarımı": "auto and type deduction",
  "Uzun bir tür adını yinelemeden yerel değişken kur. Çıkarılan türü ve kopya maliyetini önce tahmin et.":
    "Create a local variable without repeating a long type name. First predict the deduced type and the cost of the copy.",
  "Yapısal bağlama (structured bindings)": "Structured bindings",
  "Bir işlem birden fazla sonuç döndürüyorsa first ve second yerine anlamlı yerel adlar seç.":
    "If an operation returns more than one result, choose meaningful local names instead of first and second.",
  "constexpr ve consteval fonksiyonlar": "constexpr and consteval functions",
  "Bir tablo boyutunun derleme sırasında doğrulanmasını sağla. Aynı hesabın çalışma anında da gerekip gerekmediğini ayır.":
    "Have a table size checked at compile time. Decide whether the same calculation is also needed at run time.",
  "std::span ve std::string_view": "std::span and std::string_view",
  "Dizi ya da metnin yalnız bir bölümünü kopyalamadan işle. Veriyi kimin sakladığını ayrıca takip et.":
    "Work on only part of an array or text without copying it. Keep track of who stores the data.",
  "C++23 ile gelen faydalı özellikler": "Useful features that came with C++23",
  "Bir örneğin hangi standart kitaplığı istediğini tanı. Buradaki çalışan karşılıklar C++20 kullanır.":
    "Recognise which standard library an example needs. The working equivalents here use C++20.",
  "Temel veri yapıları": "Basic data structures",
  "Bağlı liste": "Linked list",
  "Sık sık başa kayıt ekleyen bir geçmiş listesinde elemanları kaydırmadan bağlantıyı değiştir.":
    "In a history list that often adds at the front, change a link without shifting the elements.",
  "Yığın ve kuyruk": "Stack and queue",
  "İşlerin geliş sırasıyla mı yoksa en yeniden başlayarak mı işleneceğini belirle.":
    "Decide whether jobs are handled in order of arrival or starting from the newest.",
  "Ağaç ve ikili arama ağacı": "Tree and binary search tree",
  "Sıralı veride ararken tek karşılaştırmayla bir alt ağacı elemenin koşulunu öğren.":
    "Learn the condition for ruling out a whole subtree with one comparison when searching ordered data.",
  "Karma (hash) tablo mantığı": "How a hash table works",
  "Bir ürün kodunu dizide tek tek aramadan stok kaydına eriş. Aynı kovaya düşen iki kodu ayırt et.":
    "Reach the stock record without looking for a product code one by one in an array. Tell apart two codes that fall into the same bucket.",
  "Arama, sıralama ve karmaşıklık": "Searching, sorting and complexity",
  "Arama algoritmaları": "Search algorithms",
  "Tek sorgu ile sık tekrarlanan sorgular için arama maliyetlerini karşılaştır.":
    "Compare search costs for a single query and for queries repeated often.",
  "Sıralama algoritmaları": "Sorting algorithms",
  "Karışık kayıtları düzenlerken her turda hangi bölümün sıralı kaldığını izle.":
    "While arranging mixed records, follow which part stays sorted in each pass.",
  "Temel karmaşıklık analizi": "Basic complexity analysis",
  "Veri iki katına çıktığında işlem sayısının nasıl büyüdüğünü hesapla.":
    "Work out how the number of operations grows when the data doubles.",
  "Gerçek programlama": "Real programming",
  "Birden çok dosyalı program": "Programs with several files",
  "Bir fonksiyonun nasıl çağrıldığını gövdesinden ayır. Böylece farklı kaynak dosyaları aynı bildirimi kullanabilir.":
    "Separate how a function is called from its body, so that different source files can use the same declaration.",
  "Tanımsız davranış ve güvenli kod": "Undefined behaviour and safe code",
  "Bir programın bir kez beklenen sonucu vermesiyle standart tarafından tanımlanmış olmasını ayır.":
    "Tell apart a program that gave the expected result once from one whose behaviour the standard defines.",
  "Kod düzeni ve C++ Core Guidelines":
    "Code layout and the C++ Core Guidelines",
  "İş kuralını adıyla anlat. Bir okuyucu hesapla ilgili kararı tek bir yerde bulabilsin.":
    "Express a business rule by its name, so that a reader finds the decision about the calculation in one place.",
  "Veritabanına başlangıç": "Introduction to databases",
  "Veri, veritabanı ve DBMS": "Data, database and DBMS",
  "Bilginin nerede durduğunu ve onu kimin yönettiğini ayır.":
    "Separate where information is stored from what manages it.",
  "İlişkisel model: tablo, satır ve sütun":
    "The relational model: table, row and column",
  "Satır bir kayıt, sütun bir özelliktir. Bir tabloyu hücre hücre okumayı öğren.":
    "A row is a record, a column is a property. Learn to read a table cell by cell.",
  "Veri türleri": "Data types",
  "Para, metin ve tarih için doğru türü seç; sabit değerleri doğru yaz.":
    "Choose the right type for money, text and dates; write constants correctly.",
  "Birincil anahtar (primary key)": "Primary key",
  "Aynı adlı iki kaydı karıştırmadan her satırı tek başına tanıt.":
    "Identify each row on its own without mixing up two records with the same name.",
  "Yabancı anahtar (foreign key) ve ilişkiler":
    "Foreign keys and relationships",
  "Bir satırdaki numaranın diğer tabloda hangi kaydı gösterdiğini izle.":
    "Follow which record of another table a number in a row points to.",
  "NULL: bilinmeyen değer": "NULL: the unknown value",
  "Boş hücrenin sıfır ya da boş metin olmadığını gör.":
    "See that an empty cell is not zero or an empty text.",
  "SQL, T-SQL, SQL Server, SSMS ve MySQL":
    "SQL, T-SQL, SQL Server, SSMS and MySQL",
  "Dil, sunucu ve aracı ayır; MySQL için yazılmış sorguyu tanı.":
    "Tell the language, the server and the tool apart; recognise a query written for MySQL.",
  "SELECT ile okuma": "Reading with SELECT",
  "SELECT ve FROM": "SELECT and FROM",
  "Hangi sütunlar, hangi tablodan? İlk sorgunu yaz.":
    "Which columns, from which table? Write your first query.",
  "Hesaplanan sütun ve takma ad": "Computed columns and aliases",
  "Sorguda hesap yap ve sonuca anlaşılır bir başlık ver.":
    "Calculate in a query and give the result a clear heading.",
  "DISTINCT ile tekrarları kaldırma": "Removing duplicates with DISTINCT",
  "Farklı değerlerin listesini çıkar; iki sütunla ne değiştiğini gör.":
    "List the different values; see what changes with two columns.",
  "WHERE ile süzme": "Filtering with WHERE",
  "WHERE ve karşılaştırma işleçleri": "WHERE and comparison operators",
  "Her satıra aynı soruyu sor, yalnız “doğru” diyenleri al.":
    "Ask every row the same question and keep only those that answer “true”.",
  "AND, OR ve NOT": "AND, OR and NOT",
  "Koşulları birleştir ve parantezin sonucu nasıl değiştirdiğini gör.":
    "Combine conditions and see how parentheses change the result.",
  "IN ve BETWEEN": "IN and BETWEEN",
  "Listeyi ve aralığı kısa yaz; sınırların dâhil olduğunu unutma.":
    "Write lists and ranges briefly; remember that the limits are included.",
  "LIKE ile metin arama": "Searching text with LIKE",
  "Metnin yalnız bir kısmını biliyorsan desenle ara.":
    "If you know only part of the text, search with a pattern.",
  "IS NULL ve IS NOT NULL": "IS NULL and IS NOT NULL",
  "Eksik bilgileri bul ve süzmede kaybolan satırları geri kazan.":
    "Find missing information and get back the rows lost in filtering.",
  "Sıralama ve ilk satırlar": "Sorting and first rows",
  "ORDER BY ile sıralama": "Sorting with ORDER BY",
  "Sonucu bir ya da iki ölçüte göre diz.":
    "Arrange the result by one or two criteria.",
  "TOP ile ilk satırlar": "First rows with TOP",
  "“En pahalı üç ürün” isteğini doğru yaz; eşitlikte ne olduğunu gör.":
    "Write “the three most expensive products” correctly; see what happens with ties.",
  "Hazır fonksiyonlar": "Built-in functions",
  "Metin fonksiyonları": "Text functions",
  "Metnin uzunluğunu bul, parçasını al, metinleri birleştir.":
    "Find the length of a text, take a part of it, join texts.",
  "Sayı fonksiyonları": "Number functions",
  "Yuvarla, böl, kalanı bul; tam sayı bölmesinin tuzağından kaçın.":
    "Round, divide, find the remainder; avoid the integer division trap.",
  "Tarih fonksiyonları": "Date functions",
  "Tarihe gün ekle, iki tarihin farkını bul, gecikmeyi hesapla.":
    "Add days to a date, find the difference between two dates, compute a delay.",
  "CAST ve CONVERT": "CAST and CONVERT",
  "Değerin türünü değiştir; kesme, yuvarlama ve hatayı önceden gör.":
    "Change the type of a value; foresee truncation, rounding and errors.",
  "COALESCE ve CASE": "COALESCE and CASE",
  "NULL yerine değer koy, koşula göre etiket üret.":
    "Put a value in place of NULL, produce a label from a condition.",
  "Gruplama ve özet": "Grouping and summaries",
  "COUNT, SUM, AVG, MIN ve MAX": "COUNT, SUM, AVG, MIN and MAX",
  "Çok satırdan tek sayı üret: say, topla, ortala, en küçüğü ve en büyüğü bul.":
    "Produce one number from many rows: count, add, average, find the smallest and the largest.",
  "GROUP BY": "GROUP BY",
  "Satırları gruplara ayır, her grup için ayrı özet çıkar.":
    "Split rows into groups and get a summary for each group.",
  HAVING: "HAVING",
  "Grupları özetlerine göre süz; WHERE ile farkını gör.":
    "Filter groups by their summaries; see how it differs from WHERE.",
  "Özet fonksiyonlarında NULL": "NULL in aggregate functions",
  "Eksik değerlerin sayıma ve ortalamaya etkisini gör.":
    "See how missing values affect counts and averages.",
  "Tabloları birleştirme": "Joining tables",
  "INNER JOIN": "INNER JOIN",
  "İki tabloyu ortak anahtarla eşleştir, tek listede göster.":
    "Match two tables by a common key and show them in one list.",
  "LEFT JOIN": "LEFT JOIN",
  "Karşılığı olmayan kayıtları da koru ya da yalnız onları bul.":
    "Keep records that have no match too, or find only those.",
  "RIGHT, FULL ve CROSS JOIN": "RIGHT, FULL and CROSS JOIN",
  "İki tarafı koru ya da bütün çiftleri üret.":
    "Keep both sides or produce all pairs.",
  "SELF JOIN": "SELF JOIN",
  "Tabloyu kendisiyle birleştir; çalışanı yöneticisinin yanında göster.":
    "Join a table to itself; show an employee next to their manager.",
  "Çoklu birleştirme": "Joining several tables",
  "Üç ve dört tabloyu anahtarları izleyerek zincirle.":
    "Chain three and four tables by following the keys.",
  "Çoğalan satır hatası": "The multiplied rows mistake",
  "Birleştirmenin toplamları nasıl şişirdiğini gör ve önle.":
    "See how a join inflates totals and prevent it.",
  "Alt sorgu ve CTE": "Subqueries and CTEs",
  "Alt sorgular": "Subqueries",
  "Bir sorgunun sonucunu başka bir sorgunun içinde kullan.":
    "Use the result of one query inside another.",
  "EXISTS ve NOT EXISTS": "EXISTS and NOT EXISTS",
  "Karşılığı olan ya da hiç olmayan kayıtları güvenle bul.":
    "Safely find records that have a match or have none at all.",
  "UNION, INTERSECT ve EXCEPT": "UNION, INTERSECT and EXCEPT",
  "İki sonucu alt alta birleştir, ortağını ya da farkını al.":
    "Put two results one below the other, or take what they share or how they differ.",
  "WITH ile CTE": "CTE with WITH",
  "Ara sonuca ad ver, uzun sorguyu adım adım kur.":
    "Name an intermediate result and build a long query step by step.",
  "Pencere fonksiyonları": "Window functions",
  "ROW_NUMBER, RANK ve DENSE_RANK": "ROW_NUMBER, RANK and DENSE_RANK",
  "Satırları birleştirmeden sırala, her grubun ilklerini bul.":
    "Number rows without collapsing them and find the first ones of each group.",
  "OVER ile birikimli toplam": "Running total with OVER",
  "Ayrıntı satırlarını koruyarak toplam ve bakiye hesapla.":
    "Compute a total and a balance while keeping the detail rows.",
  "OFFSET ve FETCH ile sayfalama": "Paging with OFFSET and FETCH",
  "Uzun sonucu sayfa sayfa iste.": "Ask for a long result page by page.",
  "Veri değiştirme": "Changing data",
  "INSERT ile ekleme": "Adding with INSERT",
  "Tek ya da birden çok satır ekle; kuralların neyi geri çevirdiğini gör.":
    "Add one or several rows; see what the rules reject.",
  "UPDATE ile değiştirme": "Changing with UPDATE",
  "Seçtiğin satırların değerini değiştir, öncesini ve sonrasını karşılaştır.":
    "Change the value of the rows you choose and compare before and after.",
  "DELETE ile silme": "Deleting with DELETE",
  "Satırları koşulla kaldır; bağlı kayıtların neden engel olduğunu gör.":
    "Remove rows with a condition; see why linked records prevent it.",
  "WHERE’i unutmanın sonucu": "What happens when you forget WHERE",
  "Bütün tabloyu değiştiren kazayı gör, güvenli değişiklik sırasını uygula.":
    "See the accident that changes the whole table and use a safe order of steps.",
  "OUTPUT ve TRUNCATE": "OUTPUT and TRUNCATE",
  "Etkilenen satırların eski ve yeni hâlini gör; tabloyu boşaltmanın iki yolunu karşılaştır.":
    "See the old and new state of the affected rows; compare two ways to empty a table.",
  "Tablo tasarımı": "Table design",
  "CREATE TABLE": "CREATE TABLE",
  "Sütun, tür ve anahtarlarıyla yeni bir tablo kur.":
    "Create a new table with its columns, types and keys.",
  "CHECK, UNIQUE ve DEFAULT": "CHECK, UNIQUE and DEFAULT",
  "Hatalı veriyi tablonun kendisi geri çevirsin.":
    "Let the table itself reject wrong data.",
  "ALTER TABLE ve DROP": "ALTER TABLE and DROP",
  "Dolu bir tablonun yapısını veri kaybetmeden değiştir.":
    "Change the structure of a table with data without losing any.",
  "İlişki türleri ve ER çizimi": "Relationship types and ER diagrams",
  "Bire bir, bire çok ve çoka çok ilişkileri tanı, anahtarı doğru yere koy.":
    "Recognise one-to-one, one-to-many and many-to-many relationships and put the key in the right place.",
  Normalleştirme: "Normalisation",
  "Her bilgiyi tek yerde tut: 1NF, 2NF ve 3NF.":
    "Keep each piece of information in one place: 1NF, 2NF and 3NF.",
  "İşlemler (transaction)": "Transactions",
  "BEGIN, COMMIT ve ROLLBACK": "BEGIN, COMMIT and ROLLBACK",
  "Birbirine bağlı değişiklikleri birlikte onayla ya da birlikte geri al.":
    "Confirm changes that belong together, or undo them together.",
  "Yalıtım düzeyleri": "Isolation levels",
  "Başka oturumun değişikliğini ne zaman göreceğini belirle.":
    "Decide when you see the changes of another session.",
  "Kilitlenme (deadlock)": "Deadlock",
  "İki oturumun birbirini neden beklediğini gör, sırayı düzelt.":
    "See why two sessions wait for each other and correct the order.",
  "T-SQL ile programlama": "Programming with T-SQL",
  "Değişken ve IF": "Variables and IF",
  "Değeri değişkende tut, duruma göre farklı komut çalıştır.":
    "Keep a value in a variable and run different commands depending on the situation.",
  "WHILE döngüsü": "The WHILE loop",
  "Koşul doğru oldukça yinele; ne zaman gerekmediğini de bil.":
    "Repeat while a condition is true; also know when it is not needed.",
  "Geçici tablo ve tablo değişkeni": "Temporary tables and table variables",
  "Ara sonucu sakla ve birkaç komutta kullan.":
    "Store an intermediate result and use it in several commands.",
  "Görünüm (view)": "Views",
  "Sık kullandığın sorguya ad ver ve tablo gibi oku.":
    "Name a query you use often and read it like a table.",
  "Saklı yordam (stored procedure)": "Stored procedures",
  "Parametre alan betiği sunucuda sakla ve EXEC ile çağır.":
    "Store a script with parameters on the server and call it with EXEC.",
  "Kullanıcı tanımlı fonksiyon": "User-defined functions",
  "Tekrarlanan hesabı bir kez tanımla, SELECT içinde kullan.":
    "Define a repeated calculation once and use it inside SELECT.",
  "Tetikleyici (trigger)": "Triggers",
  "Tablo değişince kendiliğinden çalışan betiği güvenle kur.":
    "Safely set up a script that runs by itself when a table changes.",
  "Dizin ve başarım": "Indexes and performance",
  "Dizin (index)": "Indexes",
  "Aranan satırı bütün tabloyu okumadan bul.":
    "Find the row you want without reading the whole table.",
  "Sorgu planı okuma": "Reading a query plan",
  "Yavaşlığın yerini plandaki satır sayılarından bul.":
    "Find where it is slow from the row counts in the plan.",
  "Aranabilir (sargable) koşul": "Sargable conditions",
  "Koşulu, dizinde arama yapılabilecek biçimde yaz.":
    "Write a condition so that the index can be searched.",
  "Hata yönetimi": "Error handling",
  "TRY ve CATCH": "TRY and CATCH",
  "Hatayı yakala, yarım kalan işi geri al.":
    "Catch an error and undo work left half done.",
  THROW: "THROW",
  "Kendi iş kuralını hataya çevir, yakaladığın hatayı ilet.":
    "Turn your own business rule into an error and pass on an error you caught.",
  "XACT_ABORT ve XACT_STATE": "XACT_ABORT and XACT_STATE",
  "Hatadan sonra işlemin durumunu bil ve güvenle kapat.":
    "Know the state of the transaction after an error and close it safely.",
  "JavaScript nedir?": "What is JavaScript?",
  "Dili, motoru ve tarayıcıyı ayır; kodun nerede çalıştığını gör.":
    "Tell the language, the engine and the browser apart; see where the code runs.",
  "Birkaç satır yaz, çalıştır ve yazım hatasını tanı.":
    "Write a few lines, run them and recognise a syntax error.",
  "Konsol ve console.log": "The console and console.log",
  "Değerleri yazdır, şablon metni kullan, tabloyla göster.":
    "Print values, use template literals, show a table.",
  "Değerler ve türler": "Values and types",
  "let, const ve var": "let, const and var",
  "Değere ad ver; değişecek mi, değişmeyecek mi karar ver.":
    "Name a value; decide whether it will change or not.",
  "Sayı, metin, mantıksal değer, null ve undefined.":
    "Number, string, boolean, null and undefined.",
  "Metin gelen sayıyı güvenle sayıya çevir.":
    "Safely convert a number that arrives as text.",
  İşleçler: "Operators",
  "Aritmetik ve atama": "Arithmetic and assignment",
  "Öncelik, kalan, yuvarlama ve kısa atamalar.":
    "Precedence, remainder, rounding and short assignments.",
  "== ve === farkı": "== versus ===",
  "Tür çevirmeden karşılaştır, şaşırtıcı sonuçlardan kaçın.":
    "Compare without type conversion and avoid surprising results.",
  "Mantıksal işleçler": "Logical operators",
  "Ve, veya, değil; varsayılan değer ve üçlü işleç.":
    "And, or, not; default values and the ternary operator.",
  "Karar ve döngü": "Decisions and loops",
  "if ve else": "if and else",
  "Programın duruma göre yol seçmesini sağla.":
    "Let the program choose its way depending on the situation.",
  switch: "switch",
  "Belirli seçenekleri alt alta, tek bakışta yaz.":
    "Write specific options one below the other, clear at a glance.",
  "for ve for...of": "for and for...of",
  "Bir işi sayılı tekrarla, dizinin öğelerini gez.":
    "Repeat a job a number of times and go through the items of an array.",
  "while ve do...while": "while and do...while",
  "Koşul sürdükçe tekrarla, sonsuz döngüyü tanı.":
    "Repeat while a condition holds and recognise an endless loop.",
  "İşi bir kez yaz, adıyla çağır, sonucu geri al.":
    "Write a job once, call it by name, get its result back.",
  "Doğru ve yanlış sayılanlar": "Truthy and falsy values",
  "Boş metin, 0 ve boş dizi koşulda nasıl davranır?":
    "How do an empty string, 0 and an empty array behave in a condition?",
  "this nereyi gösterir?": "What does this point to?",
  "Çağrının biçimine bakıp nesneyi bul, metodu koparma.":
    "Find the object from the form of the call; do not detach the method.",
  "Kendini çağıran fonksiyonla ağaç gez, yığını izle.":
    "Walk a tree with a function that calls itself, and watch the stack.",
  "İç içe diziler": "Nested arrays",
  "Satır ve sütunlu tahta kur, düzleştir.":
    "Build a board with rows and columns, then flatten it.",
  "Map ve Set": "Map and Set",
  "Say, grupla, yineleneni at ve hızlı bul.":
    "Count, group, remove duplicates and look up quickly.",
  "Düzenli ifadeler": "Regular expressions",
  "Metindeki biçimi tek satırlık kalıpla ara ve değiştir.":
    "Search and replace a text format with a one-line pattern.",
  "Tarih ve saat": "Date and time",
  "Tarih kur, fark al, saat dilimi tuzağından kaçın.":
    "Create dates, take differences and avoid the time zone trap.",
  "SessionStorage ve veri ömrü": "SessionStorage and data lifetime",
  "Verinin nerede ve ne kadar duracağını seç.":
    "Choose where data lives and for how long.",
  "Zaman aşımı ve yeniden deneme": "Timeouts and retries",
  "Yavaş ağa dayan, geç gelen eski yanıtı ele.":
    "Cope with a slow network and discard late, outdated responses.",
  "Geciktirme ve seyreltme": "Debounce and throttle",
  "Sık gelen olayları debounce ve throttle ile azalt.":
    "Reduce frequent events with debounce and throttle.",
  "Yineleyiciler ve üreteçler": "Iterators and generators",
  "Değerleri istendikçe üret, nesneni gezilebilir yap.":
    "Produce values on demand and make your object iterable.",
  "Birim sınama": "Unit testing",
  "Beklenen sonucu kodla yaz, hatayı geri döndürme.":
    "Write the expected result as code and keep bugs from coming back.",
  "Değişmez durum": "Immutable state",
  "Yerinde değiştirme; yenisini üret ve geri al.":
    "Do not mutate; produce a new value and undo easily.",
  "Yavaş kodu bulmak": "Finding slow code",
  "İşlemi say, ölç ve gizli döngüyü kaldır.":
    "Count operations, measure, and remove the hidden loop.",
  "Ok fonksiyonları": "Arrow functions",
  "Kısa yazım, kendiliğinden dönen değer ve this farkı.":
    "Short syntax, implicit return and the difference in this.",
  Kapsam: "Scope",
  "Bir adın nerede geçerli olduğunu bul.": "Find where a name is valid.",
  "Hoisting (öne alma)": "Hoisting",
  "Tanımdan önce kullanılan adların davranışını öğren.":
    "Learn how names used before their definition behave.",
  Callback: "Callbacks",
  "Yapılacak işi bir fonksiyon olarak ver.":
    "Pass the job to be done as a function.",
  Closure: "Closures",
  "Değişkenini yanında taşıyan fonksiyonlar yaz.":
    "Write functions that carry their variables with them.",
  "Sıralı değerleri oluştur, oku, ekle ve çıkar.":
    "Create, read, add and remove ordered values.",
  "Dizi metotları": "Array methods",
  "Ara, denetle, kes ve birleştir.": "Search, check, slice and join.",
  "map, filter ve reduce": "map, filter and reduce",
  "Listeyi dönüştür, süz ve tek sonuca indir.":
    "Transform a list, filter it and reduce it to one result.",
  Sıralama: "Sorting",
  "Sayıları, Türkçe adları ve kayıtları doğru sırala.":
    "Sort numbers, Turkish names and records correctly.",
  Nesneler: "Objects",
  "Birbirine ait değerleri adlarıyla bir arada tut.":
    "Keep related values together under their names.",
  "Başvuru ve kopya": "References and copies",
  "Kopya değişince aslı neden değişir, nasıl önlenir?":
    "Why does the original change when the copy changes, and how do you prevent it?",
  "Parçalama (destructuring)": "Destructuring",
  "Dizi ve nesnenin parçalarını tek satırda al.":
    "Take the parts of an array or object in one line.",
  "Yayma ve toplama": "Spread and rest",
  "Üç noktayla birleştir, kopyala, kalanları topla.":
    "With three dots, merge, copy and collect the rest.",
  "Metin, hata ve veri": "Text, errors and data",
  "Metin işlemleri": "Working with text",
  "Metni ara, böl, temizle; Türkçe harfleri doğru çevir.":
    "Search, split and trim text; convert Turkish letters correctly.",
  "Beklenen hatayı yakala, kendi hatanı bildir.":
    "Catch an expected error and report your own.",
  JSON: "JSON",
  "Nesneyi metne, metni nesneye çevir.":
    "Turn an object into text and text into an object.",
  Tarayıcı: "Browser",
  DOM: "DOM",
  "Sayfadaki öğeleri seç, değiştir ve ekle.":
    "Select, change and add elements on the page.",
  Olaylar: "Events",
  "Tıklama ve tuşlara yanıt ver.": "Respond to clicks and keys.",
  "Form işlemleri": "Working with forms",
  "Girdiyi al, denetle, anlaşılır ileti göster.":
    "Take the input, check it and show a clear message.",
  LocalStorage: "LocalStorage",
  "Küçük verileri tarayıcıda sakla ve geri oku.":
    "Store small data in the browser and read it back.",
  "Asenkron JavaScript": "Asynchronous JavaScript",
  "Asenkron kod ve zamanlayıcılar": "Asynchronous code and timers",
  "Beklerken başka iş yap; zamanlayıcı kur ve durdur.":
    "Do other work while waiting; start and stop a timer.",
  Promise: "Promise",
  "İleride gelecek sonucu bekle, hatasını yakala.":
    "Wait for a result that will come later and catch its error.",
  "async ve await": "async and await",
  "Asenkron adımları sırayla okunur yaz.":
    "Write asynchronous steps so that they read in order.",
  fetch: "fetch",
  "Sunucudan veri al, gönder, hatayı ayır.":
    "Get data from a server, send data and tell errors apart.",
  "Olay döngüsü": "The event loop",
  "Hangi satırın ne zaman çalışacağını tahmin et.":
    "Predict which line runs when.",
  "Modüller ve sınıflar": "Modules and classes",
  Modüller: "Modules",
  "Kodu dosyalara böl, gerekeni dışarı aç.":
    "Split code into files and export what is needed.",
  Sınıflar: "Classes",
  "Aynı yapıdaki nesneler için kalıp yaz.":
    "Write a template for objects with the same structure.",
  "Kalıtım ve prototip": "Inheritance and prototypes",
  "Üst sınıftan türet, metodun nereden geldiğini gör.":
    "Derive from a parent class and see where a method comes from.",
  "Uygulama geliştirme": "Building an app",
  "Hata ayıklama": "Debugging",
  "Sorunu yeniden oluştur, küçült ve nedenini bul.":
    "Reproduce the problem, make it smaller and find its cause.",
  "Güvenli kod": "Safe code",
  "Kullanıcı metnini güvenle göster, girdiyi doğrula.":
    "Show user text safely and validate input.",
  "Gerçek uygulama kurmak": "Building a real app",
  "Durumu, çizimi ve olayları ayır.": "Separate state, drawing and events.",
  "Bitirme projesi": "Final project",
  "Projeni planla, sına ve anlat.": "Plan, test and explain your project.",
  "HTML nedir?": "What is HTML?",
  "Etiket, öğe ve nitelik; HTML, CSS ve JavaScript'in görevleri.":
    "Tags, elements and attributes; what HTML, CSS and JavaScript each do.",
  "HTML temelleri": "HTML basics",
  "İlk sayfan": "Your first page",
  "Sayfanın iskeleti, head ile body ve iç içe öğeler.":
    "The page skeleton, head and body, and nested elements.",
  "Başlıklar ve metin": "Headings and text",
  "Başlık düzeyleri, vurgu ve özel işaretler.":
    "Heading levels, emphasis and special characters.",
  "Bağlantılar ve resimler": "Links and images",
  "Sayfalar arasında bağ kur, resme alt metni yaz.":
    "Link pages together and write alternative text for images.",
  "Listeler ve tablolar": "Lists and tables",
  "Sıralı bilgiyi listeye, satır ve sütunu tabloya koy.":
    "Put sequences in lists, and rows and columns in tables.",
  "Sayfanın yapısı": "Page structure",
  "Anlamlı sayfa yapısı": "Meaningful page structure",
  "header, nav, main ve article ile bölümlere ad ver.":
    "Name the sections with header, nav, main and article.",
  Formlar: "Forms",
  "Alanı etikete bağla, bilgiye uygun türü seç.":
    "Connect each field to its label and choose the right type.",
  "Form denetimi": "Form validation",
  "Yanlış bilgiyi göndermeden yakala, anlaşılır ileti yaz.":
    "Catch wrong input before sending and write clear messages.",
  "CSS kuralı ve seçiciler": "CSS rules and selectors",
  "Hangi öğenin nasıl görüneceğini yaz.":
    "Write which element looks like what.",
  "CSS temelleri": "CSS basics",
  "Öncelik ve kalıtım": "Priority and inheritance",
  "Çakışan kurallardan hangisi uygulanır?":
    "When rules conflict, which one applies?",
  "Renk ve yazı": "Color and text",
  "Renk, boyut birimleri, satır aralığı ve karşıtlık.":
    "Color, size units, line height and contrast.",
  "Kutu modeli": "The box model",
  "İçerik, iç boşluk, kenarlık ve dış boşluğu hesapla.":
    "Calculate content, padding, border and margin.",
  "Blok ve satır içi öğeler": "Block and inline elements",
  "display değerleri, ortalama ve gizleme.":
    "display values, centering and hiding.",
  Flexbox: "Flexbox",
  "Öğeleri tek yönde diz, ortala, boşluğu paylaştır.":
    "Lay items out in one direction, center them and share the space.",
  Yerleşim: "Layout",
  Grid: "Grid",
  "Satır ve sütunları birlikte kur.": "Build rows and columns together.",
  Konumlandırma: "Positioning",
  "relative, absolute, fixed ve sticky.":
    "relative, absolute, fixed and sticky.",
  "Her ekrana uyan sayfa": "A page for every screen",
  "Esnek genişlik ve ekran sorguları.": "Flexible widths and media queries.",
  "Duyarlı tasarım": "Responsive design",
  "Adlandırılmış grid alanları": "Named grid areas",
  "Sayfanın krokisini CSS'ye yaz, öğeleri adıyla yerleştir.":
    "Write a sketch of the page in CSS and place elements by name.",
  "Sözde öğeler ve sıraya göre seçim":
    "Pseudo-elements and selecting by position",
  "::before, ::after ve nth-child.": "::before, ::after and nth-child.",
  "Hesaplanan ölçüler": "Calculated sizes",
  "calc, min, max ve clamp ile ekrana uyan ölçü yaz.":
    "Write sizes that fit the screen with calc, min, max and clamp.",
  "Resim oranları": "Picture proportions",
  "aspect-ratio ve object-fit ile eşit boylu kartlar kur.":
    "Build cards of equal height with aspect-ratio and object-fit.",
  "Geçiş ve hareket": "Transitions and motion",
  "Yumuşak geçiş kur, az hareket isteyene uy.":
    "Build smooth transitions and respect reduced motion.",
  "HTML, CSS ve JavaScript birlikte": "HTML, CSS and JavaScript together",
  "Üç dilin işini ayır, sayfaya davranış ekle.":
    "Separate the three jobs and add behavior to the page.",
  "Üç dil birlikte": "Three languages together",
  "Sayfayı denetlemek": "Checking the page",
  "Klavye, dar ekran ve büyük yazıyla dene; CSS hatasını bul.":
    "Test with a keyboard, a narrow screen and large text; find the CSS mistake.",
  "Web ve belge": "The web and the document",
  "Web nasıl çalışır?": "How does the web work?",
  "Tarayıcı, sunucu, istek ve web adresinin parçaları.":
    "The browser, the server, the request and the parts of a web address.",
  "Belge bilgileri": "Document information",
  "DOCTYPE, dil, harf kodlaması ve görünüm alanı.":
    "DOCTYPE, language, character encoding and viewport.",
  "Adresler ve dosya yolları": "Addresses and file paths",
  "Göreli yol yaz, bağlantı türünü seç.":
    "Write relative paths and choose the kind of link.",
  "Metin ve tablo ayrıntıları": "Text and table details",
  "Anlam taşıyan metin öğeleri": "Text elements that carry meaning",
  "Alıntı, kısaltma, tarih, kod ve satır sonu.":
    "Quotations, abbreviations, dates, code and line breaks.",
  "Liste türleri": "Kinds of list",
  "İç içe liste, açıklama listesi ve numara ayarı.":
    "Nested lists, description lists and numbering.",
  "Birleşik hücreler": "Merged cells",
  "colspan ve rowspan ile tablo başlıklarını birleştir.":
    "Merge table headings with colspan and rowspan.",
  "div, span, sınıf ve kimlik": "div, span, class and id",
  "Öğeleri grupla, sınıf ve kimlik ver.":
    "Group elements and give them a class or an id.",
  "Form denetimleri": "Form controls",
  "Metin alanları": "Text fields",
  "Parola, e-posta, telefon ve uzun metin alanları.":
    "Password, email, phone and long text fields.",
  "Seçim denetimleri": "Choice controls",
  "Onay kutusu, radyo düğmesi ve açılır liste.":
    "Checkbox, radio button and drop-down list.",
  "Sayı, tarih ve dosya": "Number, date and file",
  "Sayı, aralık, tarih, renk ve ilerleme göstergesi.":
    "Number, range, date, colour and progress controls.",
  "Düğme ve gönderme": "Buttons and submitting",
  "Düğme türleri, GET ile POST ve gönderilen veri.":
    "Button types, GET and POST, and the data that is sent.",
  "Etkileşim ve medya": "Interaction and media",
  "Açılır bölüm ve pencere": "Disclosure and dialog",
  "details, summary ve dialog.": "details, summary and dialog.",
  "Ses ve video": "Audio and video",
  "Oynatıcı, altyazı ve kendiliğinden oynatma.":
    "Player, captions and autoplay.",
  "SVG çizimleri": "SVG drawings",
  "Büyüyünce bozulmayan şekiller çiz.":
    "Draw shapes that stay sharp when enlarged.",
  "Canvas ile çizim": "Drawing with canvas",
  "JavaScript ile dikdörtgen, çizgi ve daire çiz.":
    "Draw rectangles, lines and circles with JavaScript.",
  "Uyarlanan resimler": "Responsive images",
  "srcset, sizes ve picture ile uygun resmi seçtir.":
    "Let the browser pick the right image with srcset, sizes and picture.",
  "Nitelikli sayfa": "A quality page",
  "Erişilebilir HTML": "Accessible HTML",
  "Erişilebilir ad, atlama bağlantısı ve ARIA'nın sınırı.":
    "Accessible names, skip links and the limits of ARIA.",
  "Arama motorları için HTML": "HTML for search engines",
  "Başlık, açıklama, bağlantı metni ve sayfa hiyerarşisi.":
    "Title, description, link text and page hierarchy.",
  "Çok sayfalı site": "A site with several pages",
  "Klasörleri düzenle, ortak menüyü ve CSS'yi paylaş.":
    "Organise folders and share the menu and the CSS.",
  "Gerçek bir sayfa kur": "Build a real page",
  "Müşteri isteğinden bir kütüphane sayfasının iskeletini kur.":
    "Turn a client request into the skeleton of a library page.",
  "Seçiciler ve öncelik": "Selectors and priority",
  "CSS'yi sayfaya eklemek": "Adding CSS to a page",
  "Dosya, style öğesi ve satır içi biçimin farkı.":
    "The difference between a file, a style element and inline style.",
  "Birleşik seçiciler": "Combining selectors",
  "Torun, çocuk ve kardeş öğeleri seç.":
    "Select descendants, children and siblings.",
  "Nitelik seçicileri": "Attribute selectors",
  "Öğeyi türüne ya da adresine göre seç.":
    "Select an element by its type or address.",
  "Durum seçicileri": "State selectors",
  ":hover, :focus-visible, :checked, :not ve :has.":
    ":hover, :focus-visible, :checked, :not and :has.",
  "Özgüllük hesabı": "Calculating specificity",
  "Seçicinin puanını hesapla, kuralları katmanlara ayır.":
    "Work out a selector's score and split rules into layers.",
  "Kalıtım ve özel değerler": "Inheritance and special values",
  "inherit, initial, unset, revert ve all.":
    "inherit, initial, unset, revert and all.",
  "Renk ve yazı ayrıntıları": "Colour and type details",
  "Renk biçimleri": "Colour formats",
  "HEX, RGB ve HSL yazımı, saydamlık ve karşıtlık.":
    "HEX, RGB and HSL, transparency and contrast.",
  "Arka plan resmi": "Background images",
  "Resmi yerleştir, boyutlandır ve tekrarını yönet.":
    "Place and size the image and control repetition.",
  "Renk geçişleri": "Gradients",
  "Doğrusal, dairesel ve konik geçiş yaz.":
    "Write linear, radial and conic gradients.",
  "Yazı tipleri": "Typefaces",
  "Yedekli yazı tipi listesi, kalınlık ve kısa yazım.":
    "Font lists with fallbacks, weight and the shorthand.",
  "Metin biçimi": "Text formatting",
  "Hizalama, çizgi, harf aralığı ve üç nokta.":
    "Alignment, underline, letter spacing and ellipsis.",
  "CSS birimleri": "CSS units",
  "px, em, rem, yüzde, vw ve ch.": "px, em, rem, percentages, vw and ch.",
  "Kutunun ayrıntıları": "Box details",
  "Ölçü sınırları": "Size limits",
  "min-width, max-width, ortalama ve en-boy oranı.":
    "min-width, max-width, centring and aspect ratio.",
  "Kenarlık, gölge ve dış çizgi": "Border, shadow and outline",
  "Çizgi türleri, köşe, gölge ve outline.":
    "Line styles, corners, shadow and outline.",
  Taşma: "Overflow",
  "overflow değerleri ve kaydırılan alan.":
    "overflow values and scrolling areas.",
  "Görünürlük ve saydamlık": "Visibility and transparency",
  "display, visibility, opacity ve hidden farkı.":
    "How display, visibility, opacity and hidden differ.",
  "Yerleşim ayrıntıları": "Layout details",
  "Flex ile hizalama": "Alignment with flex",
  "justify-content, align-items ve align-self.":
    "justify-content, align-items and align-self.",
  "Flex ile yer paylaşma": "Sharing space with flex",
  "flex-grow, flex-shrink, flex-basis ve satıra sarma.":
    "flex-grow, flex-shrink, flex-basis and wrapping.",
  "Grid sütunları": "Grid columns",
  "fr, minmax, auto-fit ve auto-fill.": "fr, minmax, auto-fit and auto-fill.",
  "Grid içinde yerleştirme": "Placing items in a grid",
  "Çizgi numarası, span ve adlandırılmış bölgeler.":
    "Line numbers, span and named areas.",
  "Katman sırası": "Layer order",
  "z-index ve yığın bağlamı.": "z-index and stacking contexts.",
  "Uyarlanan yerleşim": "Adaptive layout",
  "Mobil öncelikli tasarım": "Mobile-first design",
  "Küçük ekrandan başla, yer oldukça genişlet.":
    "Start from the small screen and widen as space allows.",
  "Kapsayıcı sorguları": "Container queries",
  "Kartı ekrana değil, bulunduğu yere uydur.":
    "Fit the card to where it sits, not to the screen.",
  "Çağdaş CSS": "Modern CSS",
  "CSS değişkenleri": "CSS variables",
  "Renk ve ölçüleri tek yerden yönet.":
    "Manage colours and sizes from one place.",
  Dönüşümler: "Transforms",
  "translate, scale ve rotate.": "translate, scale and rotate.",
  Animasyonlar: "Animations",
  "@keyframes ile çok adımlı hareket.": "Multi-step movement with @keyframes.",
  "Koyu tema": "Dark theme",
  "Sistem tercihine uyan renkler.":
    "Colours that follow the system preference.",
  "Erişilebilir CSS": "Accessible CSS",
  "Odak, karşıtlık, büyütme ve okuma sırası.":
    "Focus, contrast, zoom and reading order.",
  "Gerçek bir yerleşim": "A real layout",
  "Kütüphane sayfasını katman katman biçimlendir.":
    "Style the library page layer by layer.",
  "Git nedir?": "What is Git?",
  "Sürüm denetiminin çözdüğü sorun, commit ve geçmiş.":
    "The problem version control solves, commits and history.",
  "GitHub nedir?": "What is GitHub?",
  "Yerel ve uzak depo; Git ile GitHub'ın farkı.":
    "Local and remote repositories; how Git differs from GitHub.",
  "Git Bash ve ilk ayarlar": "Git Bash and first settings",
  "Komut penceresi, dosya komutları, ad ve e-posta.":
    "The command window, file commands, name and e-mail.",
  "Depo ve durum": "Repository and status",
  "Depo başlat, git status çıktısını oku.":
    "Start a repository and read the output of git status.",
  "İlk depo": "First repository",
  "Hazırla ve kaydet": "Stage and save",
  "Hazırlık alanı, commit ve iyi bir ileti.":
    "The staging area, commits and a good message.",
  "Geçmişi oku": "Read the history",
  "git log ile geçmişi, git diff ile farkı gör.":
    "See the history with git log and differences with git diff.",
  "Dosyaları yok sayma": "Ignoring files",
  "Gizli ve üretilen dosyaları .gitignore ile dışarıda tut.":
    "Keep secret and generated files out with .gitignore.",
  "Değişikliği geri al": "Undo a change",
  "Dosyayı son hâline döndür, hazırlıktan çıkar.":
    "Return a file to its last version and unstage it.",
  "Geri dönüş": "Going back",
  "Commit'i geri al": "Undo a commit",
  "revert, amend ve reset arasında doğru seçimi yap.":
    "Choose correctly between revert, amend and reset.",
  "Dal açma": "Creating a branch",
  "Çalışan sürümü bozmadan ayrı bir kolda çalış.":
    "Work on a separate line without breaking the working version.",
  Dallar: "Branches",
  "Dalları birleştirme": "Merging branches",
  "Doğrudan ilerletme ve birleştirme commit'i.":
    "Fast-forward and merge commits.",
  "Çakışma çözme": "Solving conflicts",
  "Çakışma işaretlerini oku, karar ver, tamamla.":
    "Read the conflict markers, decide and finish.",
  "Kopyalama ve gönderme": "Cloning and pushing",
  "git clone ile al, git push ile gönder.":
    "Get with git clone, send with git push.",
  "Uzak depo": "Remote repository",
  "Yenilikleri alma": "Getting updates",
  "fetch ile bak, pull ile al, reddedilen push'u çöz.":
    "Look with fetch, get with pull, solve a rejected push.",
  "Fork ve pull request": "Forks and pull requests",
  "Projeye öneri hazırla, incelemeden geçir.":
    "Prepare a proposal for a project and take it through review.",
  "Birlikte çalışma": "Working together",
  "Ortak çalışma ve yazarlık": "Collaboration and authorship",
  "Günlük düzen ve Co-authored-by satırı.":
    "Daily routine and the Co-authored-by line.",
  "Sızan gizli bilgi": "Leaked secrets",
  "Depoya giren parolada doğru sıra.":
    "The right order when a password gets into the repository.",
  "Python nedir?": "What is Python?",
  "Nerelerde kullanılır, yazdığın kod nasıl çalışır?":
    "Where it is used and how the code you write runs.",
  "print, metin, yorum ve satır sırası.":
    "print, text, comments and the order of lines.",
  "Hata iletisini okuma": "Reading an error message",
  "Son satırdan başla, türü ve satırı bul.":
    "Start from the last line; find the type and the line.",
  Değerler: "Values",
  "Değere ad ver, güncelle, türünü sor.":
    "Name a value, update it, ask for its type.",
  Sayılar: "Numbers",
  "Bölme çeşitleri, kalan, üs ve yuvarlama.":
    "Kinds of division, remainder, powers and rounding.",
  Metinler: "Strings",
  "Sıra, dilim, f-string ve sık metotlar.":
    "Indexes, slices, f-strings and common methods.",
  "Girdi ve dönüşüm": "Input and conversion",
  "input ile al, int ve float ile çevir.":
    "Read with input, convert with int and float.",
  "Karar vermek: if": "Making decisions: if",
  "Girinti, elif, else ve birleşik koşul.":
    "Indentation, elif, else and combined conditions.",
  "while döngüsü": "The while loop",
  "Koşul doğru oldukça tekrar, break ve continue.":
    "Repeat while a condition is true, break and continue.",
  "for ve range": "for and range",
  "Sırayla dolaş, belli sayıda tekrarla.":
    "Go through items in order, repeat a set number of times.",
  "Veri yapıları": "Data structures",
  Listeler: "Lists",
  "Ekle, çıkar, sırala; kopya ile ikinci adı ayır.":
    "Add, remove, sort; tell a copy from a second name.",
  "Dilim ve süzme": "Slices and filtering",
  "Parça al, süz, tek satırda yeni liste üret.":
    "Take a part, filter, build a new list in one line.",
  "Demet ve küme": "Tuples and sets",
  "Değişmeyen değerler ve tekrarsız topluluk.":
    "Values that do not change and collections without repeats.",
  Sözlükler: "Dictionaries",
  "Anahtarla değere ulaş, say, iç içe veriyi oku.":
    "Reach values by key, count, read nested data.",
  "Fonksiyon tanımlama": "Defining functions",
  "def, return ve yerel değişken.": "def, return and local variables.",
  Parametreler: "Parameters",
  "Varsayılan ve adlı değerler, liste tuzağı.":
    "Default and keyword values, the list trap.",
  "Hata yakalama": "Handling errors",
  "try, except ve raise ile durmayan program.":
    "A program that keeps going, with try, except and raise.",
  "Metni temizlemek ve bölmek": "Cleaning and splitting text",
  "strip, split, join, replace ve arama.":
    "strip, split, join, replace and searching.",
  "Metin ve liste işleme": "Working with text and lists",
  "Biçimli yazma": "Formatted output",
  "Basamak, genişlik, hizalama ve yüzde.":
    "Digits, width, alignment and percent.",
  "Üretimle yeni liste": "New lists with comprehensions",
  "Süz, dönüştür; sözlük ve küme üret.":
    "Filter, transform; build dictionaries and sets.",
  "Sıralama ve lambda": "Sorting and lambda",
  "sort, sorted, key ve iki ölçüt.": "sort, sorted, key and two criteria.",
  "İç içe veri": "Nested data",
  "Liste içinde sözlük, tablo ve derin kopya.":
    "Dictionaries inside lists, tables and deep copies.",
  "Kapsam ve kapanış": "Scope and closures",
  "Ad nerede aranır, global ve nonlocal.":
    "Where a name is looked up, global and nonlocal.",
  "Modüller ve hata yönetimi": "Modules and error handling",
  "Modül ve import": "Modules and import",
  "Kodu dosyalara ayır, hazır modülü getir.":
    "Split code into files, bring in ready modules.",
  "Standart kitaplık": "Standard library",
  "Tarih, rastgelelik, sayma ve para hesabı.":
    "Dates, randomness, counting and money.",
  "Hata türleri ve finally": "Error types and finally",
  "Doğru hatayı yakala, kaynağı bırak.":
    "Catch the right error, release the resource.",
  "Kendi hatanı bildir": "Report your own error",
  "raise, özel hata türü ve hata zinciri.":
    "raise, custom error types and error chains.",
  "Dosya okuma ve yazma": "Reading and writing files",
  "with, kipler ve kodlama.": "with, modes and encoding.",
  "Dosyalar ve veri": "Files and data",
  "Klasör ve yol": "Folders and paths",
  "pathlib ile gez, düzenle, önce dene.":
    "Walk and tidy with pathlib, try it first.",
  "CSV dosyaları": "CSV files",
  "Tabloyu oku, bozuk satırı ayır, yaz.":
    "Read the table, set bad rows aside, write.",
  "İç içe veriyi sakla ve geri oku.": "Save nested data and read it back.",
  "Sınıf ve nesne": "Classes and objects",
  "class, __init__, self ve yöntem.": "class, __init__, self and methods.",
  "Ortak alanlar": "Shared fields",
  "Sınıf alanı, classmethod ve paylaşılan liste tuzağı.":
    "Class fields, classmethod and the shared list trap.",
  "Özel yöntemler": "Special methods",
  "Yazdırma, eşitlik, toplama ve uzunluk.":
    "Printing, equality, addition and length.",
  "Kuralı koruyan alan: property.": "A field that protects its rule: property.",
  "Kalıtım ve bileşim": "Inheritance and composition",
  "Devral, geçersiz kıl, super; doğru ilişkiyi seç.":
    "Inherit, override, super; choose the right relation.",
  "Veri sınıfı": "Data classes",
  "dataclass ile kısa kayıt türleri.": "Short record types with dataclass.",
  Yineleyiciler: "Iterators",
  "for'un arkası, next ve tükenme.":
    "What is behind for, next and running out.",
  Üreteçler: "Generators",
  "yield, tembel hesap ve boru hattı.": "yield, lazy evaluation and pipelines.",
  "Hazır araçlar ve bezeyici": "Ready tools and decorators",
  "itertools, kendi with bloğun, bezeyici.":
    "itertools, your own with block, decorators.",
  "assert ile test": "Testing with assert",
  "Beklediğini yaz, sınır değerlerini dene.":
    "Write what you expect, try the edge values.",
  "Test ve hata ayıklama": "Testing and debugging",
  unittest: "unittest",
  "Test sınıfı, hazırlık ve sonucu okuma.":
    "Test classes, setup and reading the result.",
  "Küçült, ara değere bak, nedeni bul.":
    "Narrow it down, check values, find the cause.",
  "Okunur kod": "Readable code",
  "Ad, tür notu, belge metni ve yeniden düzenleme.":
    "Names, type hints, docstrings and refactoring.",
  "Arama ve hız": "Searching and speed",
  "İkili arama, büyüme hızı, küme ve sözlük.":
    "Binary search, growth rate, sets and dictionaries.",
  "Algoritma ve otomasyon": "Algorithms and automation",
  "Kabarcık, seçmeli ve birleştirmeli.": "Bubble, selection and merge.",
  "Durma koşulu, çağrı yığını, önbellek.":
    "Stopping condition, call stack, caching.",
  "Metnin biçimini tarif et, bul, değiştir.":
    "Describe the shape of text, find, replace.",
  "Otomasyon betiği": "Automation script",
  "Oku, işle, yaz; argparse ve güvenli tekrar.":
    "Read, process, write; argparse and safe reruns.",
  "C nedir?": "What is C?",
  "Nerelerde kullanılır, C++ ile ilişkisi nedir?":
    "Where is it used and how is it related to C++?",
  "Koddan programa": "From code to program",
  "Önişleme, derleme, bağlama ve çalıştırma.":
    "Preprocessing, compiling, linking and running.",
  "main, printf, satır sonu ve return.": "main, printf, newline and return.",
  "printf ile değer yazma": "Writing values with printf",
  "%d, %f, %s, %c ve genişlik.": "%d, %f, %s, %c and width.",
  "Hata ve uyarıları okuma": "Reading errors and warnings",
  "Satırı bul, iletiyi çöz, uyarıyı ciddiye al.":
    "Find the line, decode the message, take warnings seriously.",
  "Bildir, ilk değer ver, const ile koru.":
    "Declare, initialise, protect with const.",
  "Tam sayı türleri": "Integer types",
  "Boyut, sınır, taşma ve unsigned.": "Size, limits, overflow and unsigned.",
  "Ondalık sayı ve karakter": "Decimal numbers and characters",
  "double, char ve tür dönüşümü.": "double, char and type conversion.",
  "Bölme, kalan, öncelik ve artırma.":
    "Division, remainder, precedence and increment.",
  "Klavyeden okuma": "Reading from the keyboard",
  "scanf, & işareti ve dönüş değeri.":
    "scanf, the & sign and the return value.",
  "0 ve 0 dışı, else if, && ve ||.": "0 and non-zero, else if, && and ||.",
  "Tek değere göre seçim ve break.": "Choosing by a single value and break.",
  "while ve do while": "while and do while",
  "Koşul sürdükçe tekrar.": "Repeating while a condition holds.",
  "Sayarak tekrar ve iç içe döngü.": "Counted repetition and nested loops.",
  "Fonksiyon yazmak": "Writing functions",
  "Parametre, dönüş değeri ve bildirim.":
    "Parameters, return values and declarations.",
  "Kapsam ve static": "Scope and static",
  "Değişken nerede görünür, ne kadar yaşar?":
    "Where is a variable visible, how long does it live?",
  "Kendini çağıran fonksiyon ve durma koşulu.":
    "Functions that call themselves and the stopping condition.",
  "Aynı türden değerler, indis ve sizeof.":
    "Values of the same type, indexes and sizeof.",
  "Metin bir dizidir": "Text is an array",
  "char dizisi ve sondaki sıfır.": "char arrays and the zero at the end.",
  "strlen, strcmp, snprintf ve strchr.": "strlen, strcmp, snprintf and strchr.",
  "Satır okuma": "Reading a line",
  "fgets, satır sonu ve sayıya çevirme.":
    "fgets, newlines and converting to a number.",
  "Adres ve işaretçi": "Addresses and pointers",
  "& ile adres al, * ile değere ulaş.":
    "Take an address with &, reach the value with *.",
  "Bellek ve adres": "Memory and addresses",
  "Fonksiyona adres vermek": "Passing an address to a function",
  "Çağıranın değişkenini değiştir.": "Change the caller’s variable.",
  "İşaretçi ve dizi": "Pointers and arrays",
  "Dizi adı, adres hesabı ve sizeof tuzağı.":
    "Array names, address arithmetic and the sizeof trap.",
  "const ile söz vermek": "Making a promise with const",
  "Değişmeyecek veriyi belirt.": "Mark data that will not change.",
  "İlgili alanları tek türde topla.": "Collect related fields in one type.",
  "Kendi türün": "Your own types",
  "enum ve typedef": "enum and typedef",
  "Sayılara ve türlere ad ver.": "Name numbers and types.",
  "Bitlerle çalışmak": "Working with bits",
  "Maske, kaydırma ve bayraklar.": "Masks, shifts and flags.",
  "malloc ve free": "malloc and free",
  "Çalışırken bellek al ve geri ver.":
    "Take memory while running and give it back.",
  "Dinamik bellek": "Dynamic memory",
  "Büyüyen dizi": "Growing arrays",
  "realloc ile yer aç.": "Make room with realloc.",
  "Düğümleri adresle birbirine bağla.": "Link nodes to each other by address.",
  "fopen, fprintf, fgets ve fclose.": "fopen, fprintf, fgets and fclose.",
  "Dosya ve proje düzeni": "Files and project layout",
  Önişlemci: "Preprocessor",
  "#define, #if ve makro tuzakları.": "#define, #if and macro traps.",
  "Birden çok dosya": "Multiple files",
  "Başlık dosyası, extern ve static.": "Header files, extern and static.",
  "Tanımsız davranış": "Undefined behaviour",
  "Derleyicinin söz vermediği durumlar.":
    "Cases the compiler makes no promise about.",
  "Güvenli C": "Safe C",
  "Taşmayan metin": "Text that does not overflow",
  "Boyutu bilen fonksiyonlar.": "Functions that know the size.",
  "Hatayı bildirmek": "Reporting errors",
  "Dönüş kodu, errno ve temizlik.": "Return codes, errno and cleanup.",
  "Akım, gerilim ve direnç": "Current, voltage and resistance",
  "Üç büyüklüğü ve birimlerini tanı.":
    "Get to know the three quantities and their units.",
  Elektrik: "Electricity",
  "Açık, kapalı ve kısa devre": "Open, closed and short circuits",
  "Akımın yolunu izle, kopukluğu bul.":
    "Follow the path of the current, find the break.",
  "Ohm kanunu": "Ohm’s law",
  "Akımı, gerilimi ve direnci birbirinden hesapla.":
    "Calculate current, voltage and resistance from each other.",
  "Ohm kanunu ve güç": "Ohm’s law and power",
  "Güç ve ısınma": "Power and heat",
  "Parçanın dayanıp dayanmayacağını ve pilin ömrünü bul.":
    "Find out whether a part can cope and how long a battery lasts.",
  "Seri bağlantı": "Series connection",
  "Tek yol, ortak akım, bölüşülen gerilim.":
    "One path, shared current, divided voltage.",
  "Seri ve paralel": "Series and parallel",
  "Paralel bağlantı": "Parallel connection",
  "Ayrı kollar, ortak gerilim ve breadboard.":
    "Separate branches, shared voltage and the breadboard.",
  "Gerilim bölücü ve potansiyometre": "Voltage dividers and potentiometers",
  "İki dirençle istediğin gerilimi al.":
    "Get the voltage you want with two resistors.",
  "LED ve koruma direnci": "LEDs and protection resistors",
  "Doğru direnci hesapla, LED’i yakma.":
    "Calculate the right resistor, do not burn the LED.",
  Parçalar: "Components",
  "Kondansatör ve diyot": "Capacitors and diodes",
  "Enerjiyi kısa süre sakla, akımı tek yöne geçir.":
    "Store energy briefly, pass current one way.",
  Transistör: "Transistors",
  "Küçük akımla büyük akımı aç ve kapat.":
    "Switch a large current with a small one.",
  "Buton, anahtar ve sensörler": "Buttons, switches and sensors",
  "Dünyadaki olayı gerilime çevir.":
    "Turn an event in the world into a voltage.",
  "Dijital ve analog": "Digital and analog",
  "Gerilimin sayıya nasıl çevrildiğini gör.":
    "See how a voltage becomes a number.",
  "Dijital dünya": "The digital world",
  "Mantık kapıları": "Logic gates",
  "VE, VEYA ve DEĞİL’i anahtarlarla kur.":
    "Build AND, OR and NOT with switches.",
  "Mikrodenetleyici ve mikroişlemci": "Microcontrollers and microprocessors",
  "Uno ile bilgisayarın farkı nedir?":
    "How does an Uno differ from a computer?",
  "Arduino ve kartın bölümleri": "Arduino and the parts of the board",
  "Bacakları ve sınırlarını tanı.": "Learn the pins and their limits.",
  "Arduino’ya giriş": "Introduction to Arduino",
  "setup ve loop": "setup and loop",
  "Bir kez çalışan ile sürekli çalışanı ayır.":
    "Tell what runs once from what runs all the time.",
  "Dijital çıkış": "Digital output",
  "pinMode ve digitalWrite ile LED’i yönet.":
    "Control an LED with pinMode and digitalWrite.",
  "Dijital giriş": "Digital input",
  "Butonu çekme direnciyle güvenilir oku.":
    "Read a button reliably with a pull-up resistor.",
  "Analog giriş ve map": "Analog input and map",
  "Ara değerleri oku, işine yarayan aralığa çevir.":
    "Read in-between values and convert them to a useful range.",
  "PWM ile parlaklık": "Brightness with PWM",
  "Çok hızlı açıp kapatarak gücü ayarla.":
    "Adjust power by switching very fast.",
  "Seri monitör": "Serial monitor",
  "Kartın yazdığını gör, karta komut gönder.":
    "See what the board writes, send it commands.",
  "Trafik lambası ve ses": "Traffic light and sound",
  "Birden çok çıkışı sırayla yönet.": "Control several outputs in order.",
  "Arduino uygulamaları": "Arduino projects",
  "Sıralı LED": "Running LEDs",
  "Bacakları dizide tut, döngüyle gez.":
    "Keep the pins in an array, walk through it with a loop.",
  "Buton sayacı": "Button counter",
  "Durumu değil, değişimi yakala.": "Catch the change, not the state.",
  "Sanal sıcaklık sensörü": "Virtual temperature sensor",
  "Gerilimi dereceye çevir, iki eşikle karar ver.":
    "Turn voltage into degrees, decide with two thresholds.",
  "Karanlıkta yanan lamba": "Lamp that lights in the dark",
  "Giriş, karar ve çıkışı birleştir.": "Combine input, decision and output.",
  "millis ile beklemeden çalışma": "Working without waiting: millis",
  "İki işi birbirini durdurmadan yürüt.":
    "Run two jobs without one stopping the other.",
  "Servo motor": "Servo motor",
  "İstediğin açıya giden motoru yönet.":
    "Control a motor that goes to the angle you want.",
  "İki servolu robot el": "Robot hand with two servos",
  "Öğrendiklerini tek projede birleştir.":
    "Combine what you learned in one project.",
  "Terminalin mantığı": "How the terminal works",
  "Komutun parçaları, klasör ve hata iletisini okuma.":
    "Parts of a command, folders and reading error messages.",
  "Farkı satır satır oku": "Read a diff line by line",
  "Artı ve eksi satırlar; hangi iki hâl karşılaştırılır.":
    "Plus and minus lines; which two states are compared.",
  "İyi bir commit": "A good commit",
  "İşi küçük adımlara böl, anlaşılır ileti yaz.":
    "Split work into small steps and write a clear message.",
  "reset'in üç kipi": "The three modes of reset",
  "soft, mixed ve hard; hangisi veri siler?":
    "soft, mixed and hard; which one deletes data?",
  "Yarım işi kenara koyma": "Setting unfinished work aside",
  "git stash ile işini sakla, sonra geri getir.":
    "Save your work with git stash, then bring it back.",
  "Dalla çalışma düzeni": "A branch workflow",
  "Bir iş, bir dal: aç, bitir, birleştir, sil.":
    "One task, one branch: open, finish, merge, delete.",
  "Zor çakışmalar": "Harder conflicts",
  "Silinen dosya, birden çok dosya ve vazgeçme.":
    "Deleted files, several files and backing out.",
  "Rebase kavramı": "The idea of rebase",
  "Commit'leri yeni tabana taşımak ve altın kural.":
    "Moving commits to a new base, and the golden rule.",
  "Uzak depo kavramı": "The idea of a remote",
  "origin, origin/main ve dalları eşleştirme.":
    "origin, origin/main and tracking branches.",
  "Reddedilen push": "A rejected push",
  "Arkadaşının işini silmeden gönder.":
    "Push without deleting your teammate's work.",
  "Issue ile iş takibi": "Tracking work with issues",
  "Hata bildir, işi dala ve pull request'e bağla.":
    "Report a bug and link the work to a branch and pull request.",
  "Kod inceleme": "Code review",
  "Dalı dene, yapıcı yorum yaz, yorumu düzelt.":
    "Try the branch, comment constructively and address feedback.",
  "Yayın ve sunum": "Release and presentation",
  "Sürüm etiketi": "Version tags",
  "git tag ile bir commit'e kalıcı ad ver.":
    "Give a commit a permanent name with git tag.",
  "Sürüm numaraları": "Version numbers",
  "1.4.2'deki üç sayının anlamı.": "What the three numbers in 1.4.2 mean.",
  "GitHub Release": "GitHub Release",
  "Sürüm notu yaz, programı paylaş.":
    "Write release notes and share the program.",
  "README hazırlama": "Writing a README",
  "Projeni bir dakikada anlatan sayfa.":
    "The page that explains your project in a minute.",
  "Lisans kavramı": "The idea of a licence",
  "Başkasının kodu ve kendi kodun için koşullar.":
    "Terms for other people's code and your own.",
  "Projeni sunma": "Presenting your project",
  "Depoyu denetle, üç dakikada anlat.":
    "Check the repository and explain it in three minutes.",
  "Bilgisayarın içi": "Inside the computer",
  "Bilgisayarın parçaları": "The parts of a computer",
  "Yedi parçayı ve bir program açılırken aralarındaki yolu tanı.":
    "Meet the seven parts and the path between them when a program opens.",
  İşlemci: "Processor",
  "Çekirdek, saat ve önbellek": "Cores, clock and cache",
  "İşlemci kutusundaki sayıların neyi anlattığını öğren.":
    "Learn what the numbers on a processor box mean.",
  Bellek: "Memory",
  "Bellek neden dolar?": "Why does memory fill up?",
  "Geçici belleği, sayfalamayı ve doğru modülü seçmeyi öğren.":
    "Learn about volatile memory, paging and choosing the right module.",
  Depolama: "Storage",
  "SSD, sabit disk ve yedek": "SSDs, hard disks and backups",
  "M.2, SATA ve NVMe’yi ayır; kopyalama süresini hesapla.":
    "Tell M.2, SATA and NVMe apart and work out copying times.",
  "Anakart ve güç": "Motherboard and power",
  "Parçalar birbirine uyar mı?": "Do the parts fit together?",
  "Altı denetimle uyumlu parça listesi hazırla.":
    "Use six checks to put together a compatible parts list.",
  "Açılış ve arıza": "Startup and faults",
  "Düğmeden masaüstüne": "From the power button to the desktop",
  "Açılış adımlarını izle, belirtiden arızalı adımı bul.":
    "Follow the startup steps and use the symptom to find the faulty one.",
};
