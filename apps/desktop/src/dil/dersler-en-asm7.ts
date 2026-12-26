/**
 * Assembly eğitiminin dizi erişimi, tablo, uzak işaretçi, maske ve kaydırma derslerinin İngilizce anlatımı (0.9.5).
 * Koşullar dersler-en.ts ile aynıdır: yalnız dil denemesinde yüklenir, bir insan henüz gözden geçirmedi.
 */
import type { DersCevirisi } from "./dersCeviri.ts";

export const DERSLER_EN_ASM7: Record<string, DersCevirisi> = {
  "asm8086.a11-dizi-erisimi": {
    baslik: "Accessing array elements",
    ozet: "Learn to compute the address of the nth element and to go through an array with a loop.",
    neden:
      "Arrays are places where data of the same type is stored one after the other. Calculating the address of an item and walking through an array with a loop is the basis of jobs such as summing, searching and sorting.",
    kullanim:
      "The average of marks, the sum of a list of measurements, looking up a value in a table.",
    giris: [
      [
        "Calculating the index",
        [
          "Address of item n = start of the array + n × item size. In an array of words the item size is 2: item 3 (counting from 0) is 6 bytes from the start. An index register (SI, DI) or a base (BX) holds the distance in bytes.",
        ],
        [
          ["Item", "0", "1", "2", "3"],
          ["Distance in an array of bytes", "0", "1", "2", "3"],
          ["Distance in an array of words", "0", "2", "4", "6"],
        ],
      ],
      [
        "Walking through it with a loop",
        [
          "The number of items goes into CX and 0 into SI; in the body [dizi+SI] is processed and SI is increased by the item size; LOOP repeats it.",
        ],
      ],
      [
        "Try it yourself",
        [
          "An array starts at address 0200h. The bytes of its third word are 34h and 12h. Find the offset and the value. You can find the solution in the Details section.",
        ],
      ],
    ],
    ayrinti: [
      [
        "Check the solution",
        [
          "The index of the third item is 2. The distance in bytes is 2 × 2 = 4 and the offset 0204h. 0204h and 0205h together make 1234h. sim8086 assumes a start at 0200h. In the real lab the assembled code decides the place of the label.",
        ],
      ],
      [
        "Base or index?",
        [
          "[dizi+SI] is indexed access; moving BX forward with [BX] is register indirect access. Both are valid. In two-dimensional tables the start of the row is kept in BX and the column in SI, and [BX+SI] is used.",
        ],
      ],
      [
        "Walking through an array while writing",
        [
          "The same loop can write as well as read. The program adds 5 to each of four prices and writes the result to the same place. The address [fiyat+si] moves to the next byte in every round.",
          "The word byte in the line add byte [fiyat+si], 5 is necessary. Neither 5 nor the address says whether the operation has 8 or 16 bits. The writer must state it.",
        ],
        [
          ["Round", "SI", "Value written"],
          ["1", "0", "15"],
          ["2", "1", "25"],
          ["3", "2", "35"],
          ["4", "3", "45"],
        ],
      ],
    ],
    terimler: [
      "Items of the same size one after the other.",
      "The number of an item or its distance in bytes.",
      "The number of bytes of one item (DB 1, DW 2).",
    ],
    hatalar: [
      [
        "Increasing SI by 1 in an array of words",
        "The number of the item is confused with the distance.",
        "SI grows by the item size (2).",
      ],
      [
        "Putting the number of bytes into CX",
        "The length of the array is thought of in bytes.",
        "CX is the number of rounds (items).",
      ],
      [
        "Reading an array of bytes with a 16-bit register",
        "The choice of the register does not seem important.",
        "For an array of bytes use an 8-bit register such as AL or BL.",
      ],
    ],
    gercek: [
      "A weather station keeps the hourly temperatures in an array of 24 words and calculates the daily average with a loop like the one in this lesson.",
    ],
    notlar: [
      "Start.",
      "3 items.",
      "SI = 0.",
      "AX = 0.",
      "AX += [0200h] = 10.",
      "SI = 2.",
      "CX = 2, back.",
      "AX += [0202h] = 30.",
      "SI = 4.",
      "CX = 1, back.",
      "AX += [0204h] = 60.",
      "SI = 6.",
      "CX = 0, done.",
    ],
  },
  "asm8086.a11-xlat": {
    baslik: "XLAT: translating a value with a table",
    ozet: "Learn to read with XLAT the byte at index AL of the table that BX points to.",
    neden:
      "Reading some conversions from a ready table is faster and simpler than calculating them. XLAT replaces a byte with its partner in a table in a single instruction.",
    kullanim:
      "Turning a number into a hexadecimal character, converting character codes, reading from tables of ready results.",
    giris: [
      [
        "XLAT",
        [
          "XLAT (translate) takes no operand: AL ← [BX + AL]. BX points to the start of the table and AL is the index; the byte read is written to AL. The table has at most 256 bytes; the index of the first item is 0. Only AL changes.",
        ],
        [
          ["Step", "Line"],
          ["Address of the table", "LEA BX, [rakam]"],
          ["Index", "MOV AL, 11"],
          ["Translation", "XLAT → AL = 'B' (42h)"],
        ],
      ],
      [
        "Try it yourself",
        [
          "BX = 0300h, AL = 2 and the bytes of the table are 41h, 42h, 43h. What does XLAT read? You can find the solution in the Details section.",
        ],
      ],
    ],
    ayrinti: [
      [
        "Check the solution",
        [
          "First 0300h + 2 = 0302h is calculated with the old AL. The third byte goes into AL. AL is now 43h, so the index must be prepared again for the next XLAT.",
        ],
      ],
      [
        "Why can [BX+AL] not be written?",
        [
          "AL cannot be used in 8086 addresses; XLAT is the instruction that does this special sum on its own. NASM also accepts the form XLATB.",
        ],
      ],
      [
        "From a digit to a hexadecimal character",
        [
          'To turn a number between 0 and 15 into a character between "0" and "F" on the screen, a table of 16 bytes is enough. There is no need to calculate or to check whether it is greater than 9.',
          'With AL = 11, item 11 of the table is read. Counting starts at 0, so this is the character "B" with the ASCII code 42h. If AL were greater than 15, a byte outside the table would be read; so AND AL, 0Fh first keeps only the low four bits.',
        ],
      ],
    ],
    terimler: ["A table that holds a partner byte for every index."],
    hatalar: [
      [
        "Loading the value of the table into BX",
        "MOV BX, [tablo] is written.",
        "LEA BX, [tablo] or MOV BX, tablo.",
      ],
      [
        "Leaving the index in a register other than AL",
        "It is forgotten that XLAT takes no operand.",
        "The index is always in AL.",
      ],
      [
        "Using XLAT with an index larger than the table",
        "An error is expected if a value is outside the table.",
        "XLAT does not check bounds; it puts whatever byte follows the table into AL. Check the index with CMP first.",
      ],
    ],
    gercek: [
      "Old terminal software translated between the character codes ASCII and EBCDIC with XLAT and a table of 256 bytes.",
    ],
    notlar: [
      "Start.",
      "BX = 0200h (table).",
      "AL = 12 (0Ch).",
      "AL = [0200h + 0Ch] = 'C' = 43h.",
    ],
  },
  "asm8086.a11-lds-les": {
    baslik: "LDS and LES: far pointer",
    ozet: "Learn to load a 32-bit far pointer as segment and offset with LDS and LES.",
    neden:
      "To reach data in another segment you need both a segment and an offset. LDS and LES load the two in a single instruction; the string instructions (A15) need this preparation.",
    kullanim:
      "Access to screen memory or to a buffer in another segment, using tables of far pointers.",
    giris: [
      [
        "Far pointer",
        [
          "A far pointer has 32 bits: the word at the low address is the offset, the word at the high address the segment. In NASM: isaretci dw offset, segment.",
        ],
      ],
      [
        "LDS and LES",
        [
          "LDS target, [pointer]: the offset goes into the target register (a 16-bit general register), the segment into DS. LES does the same with ES. The source must be a memory operand; the flags do not change. Common use: LDS SI, [..] for the source of a string, LES DI, [..] for its destination.",
        ],
        [
          ["Line", "Target register", "Segment"],
          ["LDS SI, [p]", "SI = offset", "DS = segment"],
          ["LES DI, [p]", "DI = offset", "ES = segment"],
        ],
      ],
      [
        "Try it yourself",
        [
          "The four bytes of a far pointer are 34h, 12h, 78h, 56h. What are ES and DI after LES DI? You can find the solution in the Details section.",
        ],
      ],
    ],
    ayrinti: [
      [
        "Check the solution",
        [
          "The first two bytes, from low to high, give the offset 1234h. The last two give the segment 5678h. The result is ES:DI = 5678h:1234h. The place where the pointer is and the place it points to can be different.",
        ],
      ],
      [
        "Be careful",
        [
          "LDS changes DS, so later accesses to [variable] use the new segment. If you need the old DS, it must be saved first (stack, A14).",
        ],
      ],
      [
        "Reaching data in another segment with a far pointer",
        [
          "hedef is a far pointer to the address 0000:veri: first the offset is written, then the segment. LES DI, [hedef] fills two registers with a single instruction.",
          "When you reach the value, you must write the ES prefix; [DI] alone looks at the segment DS. In this example both are 0, so you see no difference. If the segments were different, a program that forgot the prefix would read from the wrong place.",
        ],
      ],
    ],
    terimler: ["A 32-bit address made of a segment and an offset."],
    hatalar: [
      [
        "Writing the segment first in the pointer",
        "The notation segment:offset.",
        "In memory the offset comes first and then the segment.",
      ],
      [
        "Thinking that variables are still reached through the old segment after LDS",
        "It is forgotten that DS has changed.",
        "Save DS and load it back if you need it.",
      ],
      [
        "Using LES only to load the offset",
        "A single register is written as the target.",
        "LES DI, [p] reads four bytes and changes ES as well. If you need only the offset, MOV DI, [p] is enough.",
      ],
    ],
    gercek: [
      "The interrupt vector table of DOS holds a far pointer for every interrupt; programs read these pointers with LDS/LES.",
    ],
    notlar: [
      "Start.",
      "DI = 00A0h, ES = 0B800h: ES:DI points to the second line of the screen.",
      "AX = ES (to check).",
    ],
  },
  "asm8086.birlesik-bellek-adresleme": {
    baslik: "Memory and addressing together",
    ozet: "Three exercises with segment:offset, array access, XLAT and loops: sum of an array, largest element, number to text.",
    neden:
      "Real programs keep their data in memory as arrays and tables, place it with segment registers and process it with loops. These exercises combine A10 and A11 with the decisions and loops of A08–A09.",
    kullanim:
      "The sum of an array, finding the largest value, turning numbers into text, address calculations with segments.",
    giris: [
      [
        "The parts together",
        [
          "Working on an array has four parts: the address of the table or array (LEA or a label), the index (SI, grows by the item size), the operation (MOV, ADD, CMP, XLAT) and the loop (LOOP). The physical place is DS × 16 + offset.",
        ],
        [
          ["Part", "Example"],
          ["Address of the table", "LEA BX, [rakam]"],
          ["Index", "MOV SI, 0 … INC SI"],
          ["Read the item", "MOV AL, [sayi+SI]"],
          ["Process", "XLAT"],
          ["Write", "MOV [metin+SI], AL"],
          ["Repeat", "LOOP cevir"],
        ],
      ],
      [
        "Try it yourself",
        [
          "Three words are 7, 9 and 4. Why is the sum wrong if SI is increased by one in every round? You can find the solution in the Details section.",
        ],
      ],
    ],
    ayrinti: [
      [
        "Check the solution",
        [
          "The bytes are 07 00 09 00 04 00. With SI = 1 the second read starts at the pair 00 09 and gives 0900h. Move by two and read at the offsets 0, 2 and 4. The sums on the way are 7, 16 and 20.",
        ],
      ],
      [
        "How to work on it",
        [
          "First work out the addresses of the data (add up the bytes of every definition), then write SI and the address read or written in every round into a table.",
        ],
      ],
      [
        "A program that adds three words",
        [
          "This is the complete program that adds the values 7, 9 and 4 above. Find the four parts in its lines: the address of the array (mov si, dizi), the operation (add ax, [si]), the step (add si, 2) and the loop (loop tur).",
          "If you change the step to add si, 1 and trace it again, 0900h is read instead of 9 in the second round. The program gives no error; it only produces a wrong result. That is what makes memory errors hard.",
        ],
      ],
    ],
    terimler: ["An exercise that uses the topics of several modules together."],
    hatalar: [
      [
        "Using the same step for arrays of bytes and words",
        "ADD SI, 2 is written every time.",
        "The step is the size of the item: write INC SI for an array of bytes and ADD SI, 2 for an array of words.",
      ],
      [
        "Guessing the addresses of the data",
        "Every variable is thought to be at 0200h.",
        "Add up the bytes of the earlier definitions.",
      ],
      [
        "Setting the loop counter to the number of bytes instead of items",
        "The length of the array was measured in bytes.",
        "Five words are ten bytes. If you write 10 into CX, the loop goes twice as far as the array and processes other data too. Divide the number of bytes by the item size.",
      ],
    ],
    gercek: [
      "A clock program turns binary time values into characters with XLAT and writes them to screen memory.",
    ],
    notlar: [
      "Start.",
      "BX = 0200h.",
      "SI = 0.",
      "2 items.",
      "AL = 11 (0Bh).",
      "AL = 'B' (42h).",
      "metin[0] = 42h.",
      "SI = 1.",
      "CX = 1, back.",
      "AL = 3.",
      "AL = '3' (33h).",
      "metin[1] = 33h.",
      "SI = 2.",
      "CX = 0, done: metin is 'B3'.",
    ],
  },
  "asm8086.a12-mantik": {
    baslik: "AND, OR, XOR and NOT",
    ozet: "Learn to set, clear and flip a single bit with a mask, and how logic instructions affect the flags.",
    neden:
      "Status bytes of hardware, permission bits and flags consist of single bits. A mask is used to change one bit without spoiling its neighbours.",
    kullanim:
      "Switching a single bit in a device register on and off, turning a letter into a capital, setting a register to zero, simple encryption.",
    giris: [
      [
        "Four instructions, three mask rules",
        [
          "The instructions for the operations AND, OR, XOR and NOT that you saw on paper in A01 have the same names. The first three take two operands (like MOV: destination, source) and write the result to the destination; NOT has one operand.",
          "The rule: AND clears the bits that are 0 in the mask, OR sets the bits that are 1 in the mask, XOR flips the bits that are 1 in the mask. The other bits of the mask do not touch the destination.",
        ],
        [
          ["Aim", "Instruction", "Example (bit 3)"],
          ["Make a bit 1 (set)", "OR", "OR AL, 08h"],
          ["Make a bit 0 (clear)", "AND", "AND AL, 0F7h"],
          ["Flip a bit (toggle)", "XOR", "XOR AL, 08h"],
          ["Flip all bits", "NOT", "NOT AL"],
        ],
      ],
      [
        "Flags",
        [
          "AND, OR and XOR always set CF and OF to 0; ZF, SF and PF follow the result (AF is undefined). NOT does not touch any flag. TEST (A08) calculates like AND but does not write the result.",
        ],
      ],
      [
        "Try it yourself",
        [
          "AL = 0B6h. How do you get only the lower four bits? Which flag shows that the result is not zero? You can find the solution in the Details section.",
        ],
      ],
    ],
    ayrinti: [
      [
        "Check the solution",
        [
          "10110110 AND 00001111 = 00000110. After AND, AL = 6 and ZF = 0. TEST checks with the same mask without changing AL. In both cases AF is undefined.",
        ],
      ],
      [
        "Setting to zero with XOR AX, AX",
        [
          "When a number is combined with itself by XOR, every bit becomes 0. That is why you often see XOR AX, AX instead of MOV AX, 0 in programs; the difference is that XOR changes the flags as well (ZF = 1, CF = 0).",
          "You can write constants in binary too: in NASM 11110000b is the same as 0F0h. A hexadecimal constant that starts with a letter gets a 0 in front (0F0h).",
        ],
      ],
      [
        "Eight settings in one byte",
        [
          "Eight on/off settings of a game can live in a single byte. Let bit 0 be the sound, bit 1 the music and bit 2 the vibration. The program switches the vibration on, the sound off and flips the music. The other bits are not touched.",
          "For switching off, the mask is the other way round: only the bit to be cleared is 0 and the others are 1. AND AL, 00000001b does not switch off the sound but everything except the sound.",
        ],
        [
          ["Line", "AL"],
          ["mov", "00000011"],
          ["or", "00000111"],
          ["and", "00000110"],
          ["xor", "00000100"],
        ],
      ],
    ],
    terimler: [
      "A constant that shows which bits will be touched.",
      "Making a bit 1.",
      "Making a bit 0.",
      "Turning 0 into 1 and 1 into 0.",
    ],
    hatalar: [
      [
        "Giving AND only the mask of the bit you want to switch off",
        "AND AL, 08h clears everything except bit 3.",
        "Use the opposite mask: AND AL, 0F7h.",
      ],
      [
        "Relying on ZF after NOT",
        "NOT changes no flags.",
        "Use TEST or CMP afterwards to check.",
      ],
      [
        "Using ADD to set a bit",
        "If the bit is already 1, the carry spoils its neighbour.",
        "Use OR: a 0 becomes 1, a 1 stays as it is, and the neighbours are kept.",
      ],
    ],
    gercek: [
      "On old PCs every bit in the status bytes of the keyboard and screen controllers has its own meaning; software changes a single bit with OR/AND.",
      "File permissions (read, write, execute) are still stored bit by bit today.",
    ],
    notlar: [
      "Start.",
      "AL = 0101 1010.",
      "AND: the lower four bits were cleared.",
      "OR: the lowest two bits were set.",
      "XOR: bit 7 and bit 0 were flipped.",
      "NOT: all bits were flipped; the flags stayed the same.",
    ],
  },
  "asm8086.a12-kaydirma": {
    baslik: "Shift instructions",
    ozet: "Learn multiplying and dividing by powers of 2 with SHL, SHR and SAR, the role of CF and the 8086 count of 1 or CL.",
    neden:
      "Shifting bits to the left or right is the fastest way to multiply and divide by powers of 2; it also helps to separate the parts of a byte.",
    kullanim:
      "Fast multiplication and division, separating nibbles, moving bits one by one into CF to test them.",
    giris: [
      [
        "Three shifts",
        [
          "SHL (shift left) moves the bits to the left, and 0 enters on the right: it multiplies by 2. SAL is the same instruction. SHR (shift right) moves them to the right, and 0 enters on the left: it divides by 2 without a sign. SAR (shift arithmetic right) moves them to the right but puts the old sign bit in on the left: it divides by 2 with a sign.",
          "The last bit that leaves goes into CF. ZF, SF and PF follow the result.",
        ],
        [
          ["Instruction", "Bit that enters", "Meaning (1 bit)"],
          ["SHL / SAL", "0 on the right", "× 2"],
          ["SHR", "0 on the left", "unsigned ÷ 2"],
          ["SAR", "the sign bit on the left", "signed ÷ 2 (rounds down)"],
        ],
      ],
      [
        "The count: 1 or CL",
        [
          "On the 8086 the second operand can only be the constant 1 or CL. To shift by 4 bits you write MOV CL, 4 and SHL AX, CL. The form SHL AX, 4 came with the 80186; when assembled for the 8086 it gives an error.",
        ],
      ],
      [
        "Try it yourself",
        [
          "Shift the byte 0FDh to the right by one bit. Why do SHR and SAR give different results? You can find the solution in the Details section.",
        ],
      ],
    ],
    ayrinti: [
      [
        "Check the solution",
        [
          "When 11111101 moves to the right, bit 0 makes CF = 1 in both cases. SHR takes 0 on the left and leaves 7Eh. SAR copies the sign bit and leaves 0FEh, that is −2. For −3 divided by 2 IDIV cuts towards zero and gives −1.",
        ],
      ],
      [
        "OF and rounding",
        [
          "When you shift by one bit, OF = 1 if the sign bit changes and 0 if not. When you shift by more than one bit with CL, OF is undefined; do not rely on it.",
          "SAR rounds a negative number down (towards −∞): −5 → −3. The signed division instruction (A13) rounds towards zero: −5 / 2 = −2. Intel's manual points out this difference as well.",
          "Multiplying by other numbers can be split up too: x × 10 = (x × 4 + x) × 2.",
        ],
      ],
      [
        "Multiplying by 10 with shifts",
        [
          "This is the program for the split x × 10 = (x × 4 + x) × 2 above. The original number is kept in BX, because the shifts change AX and it is needed again for the addition.",
          "For 37 the values on the way are 74, 148, 185 and 370. In 16 bits the result must not be more than 65,535; so the number at the start can be at most 6553.",
        ],
      ],
    ],
    terimler: [
      "Moving bits in one direction; a bit that leaves is lost (the last one is in CF).",
      "0 enters the empty place (SHL, SHR).",
      "A shift that keeps the sign (SAR).",
      "Four bits; one hexadecimal digit.",
    ],
    hatalar: [
      [
        "Writing SHL AX, 4",
        "On the 8086 a constant count can only be 1.",
        "MOV CL, 4 / SHL AX, CL.",
      ],
      [
        "Dividing a negative number with SHR",
        "0 enters on the left, and the number turns into a large positive one.",
        "Use SAR. SAR repeats the sign bit on the left, and the number stays negative.",
      ],
      [
        "Forgetting overflow",
        "If the result of SHL does not fit, the upper bits are lost.",
        "Test CF or limit the value.",
      ],
    ],
    gercek: [
      "In old games the address of a screen line was a value such as y × 320, calculated with shifts and additions: y × 256 + y × 64.",
    ],
    notlar: [
      "Start.",
      "AL = 1011 0101.",
      "SHL: bit 7 (1) goes to CF; 0 enters on the right.",
      "SHR: bit 0 (0) goes to CF; 0 enters on the left. The lost bit did not come back.",
      "AL is 1011 0101 again.",
      "SAR: the sign bit (1) entered on the left; bit 0 (1) goes to CF.",
    ],
  },
};
