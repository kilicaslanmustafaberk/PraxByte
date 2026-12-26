/**
 * Assembly eğitiminin bellek düzeni, segment, veri tanımı ve adresleme derslerinin İngilizce anlatımı (0.9.5). Koşullar
 * dersler-en.ts ile aynıdır: yalnız dil denemesinde yüklenir, bir insan henüz gözden geçirmedi.
 */
import type { DersCevirisi } from "./dersCeviri.ts";

export const DERSLER_EN_ASM6: Record<string, DersCevirisi> = {
  "asm8086.birlesik-karar-dongu": {
    baslik: "Decisions and loops together",
    ozet: "Three exercises that combine comparison, conditional jumps and loops: counting, division by subtraction, common divisor.",
    neden:
      "Real loops contain decisions, and decisions contain loops. These exercises use the patterns for comparing, jumping and looping together.",
    kullanim:
      "Division by subtraction, counting the values that meet a condition, searching, the greatest common divisor.",
    giris: [
      [
        "A decision inside a loop",
        [
          "A decision pattern is placed in the body of the loop: compare, jump, join the branches with JMP, close with the loop instruction. Watch whether the jump targets are inside or outside the loop: jumping to a label inside ends the round, jumping to one outside leaves the loop.",
        ],
        [
          ["Line", "Its job"],
          ["MOV CX, 5", "Number of rounds"],
          ["tekrar:", "Start of the loop"],
          ["TEST CX, 1", "The question of the decision"],
          ["JZ cift", "If even, skip INC (stays inside)"],
          ["INC BX", "Counter of odd numbers"],
          ["cift:", "End of the round"],
          ["LOOP tekrar", "Next round"],
        ],
      ],
      [
        "Leaving the loop early",
        [
          "Setting CX to 0 does not help you leave a LOOP loop early: LOOP decreases it first. Instead you use a conditional jump to a label after the loop, or LOOPE/LOOPNE.",
        ],
      ],
      [
        "Try it yourself",
        [
          "Put 23 pieces into boxes of five. How do you follow the remainder and the number of full boxes without using division? You can find the solution in the Details section.",
        ],
      ],
    ],
    ayrinti: [
      [
        "Check the solution",
        [
          "The remainder is 23 and the counter 0. After each subtraction the pairs are (18,1), (13,2), (8,3), (3,4). Leave when 3 < 5. Check: 4 × 5 + 3 = 23. If the size of a box is zero, the remainder never gets smaller.",
        ],
      ],
      [
        "How to work on it",
        [
          "In every round write CX, the answer to the decision and the registers that changed into a table. Count separately how many rounds the loop made and how often each branch was taken.",
        ],
      ],
      [
        "Counting the students who passed",
        [
          "This is the most common form of a decision inside a loop: look at each item, and if it does not meet the condition, go on without increasing the counter. The jump uses the opposite of the condition and passes over the counting line.",
          "The marks are bytes that lie one after the other in memory. DB puts these bytes there, and [si] reads the byte that SI points to. You will see both in detail from the section on memory and segments on; here they are used only to get the next mark.",
          "The label gec is the common meeting point before LOOP. If the jump went straight to the label tur, SI would not increase and CX would not decrease; the program would read the same mark forever.",
        ],
      ],
    ],
    terimler: [
      "An exercise that uses the topics of several modules together.",
      "Leaving the loop before the counter runs out.",
      "Using one pattern in the body of another.",
    ],
    hatalar: [
      [
        "Setting CX to 0 to leave the loop",
        "It is known that LOOP stops when CX = 0.",
        "LOOP decreases first; jump to a label outside the loop.",
      ],
      [
        "Putting the exit label inside the loop",
        "The place of the label is chosen carelessly.",
        "The exit label must come after the loop instruction.",
      ],
      [
        "Looking at the counter after the loop to see which way it was left",
        "If the item is found in the last round, the counter runs out as well.",
        "Look at the flag or the result of the last comparison.",
      ],
    ],
    gercek: [
      "The chips of old calculators divided exactly as in this lesson, by subtracting and counting.",
    ],
    notlar: [
      "Start.",
      "AX = 20.",
      "BX = 0 (quotient).",
      "20 ≥ 6.",
      "JB does not jump.",
      "AX = 14.",
      "BX = 1.",
      "Back to the start.",
      "14 ≥ 6.",
      "JB does not jump.",
      "AX = 8.",
      "BX = 2.",
      "Back to the start.",
      "8 ≥ 6.",
      "JB does not jump.",
      "AX = 2.",
      "BX = 3.",
      "Back to the start.",
      "2 < 6: CF = 1.",
      "JB jumps to bitti: 20 = 3 × 6 + 2.",
    ],
  },
  "asm8086.a10-bellek-duzeni": {
    baslik: "Memory layout and byte order",
    ozet: "Learn little-endian storage of words, reading a memory dump, and odd and even addresses.",
    neden:
      "The values in registers are stored in memory in the end. If you do not know in which order a word lies in memory, you read a memory dump wrongly and mix up its bytes.",
    kullanim:
      "Reading a memory dump in a debugger, working out file formats, interpreting data from the network.",
    giris: [
      [
        "Addresses",
        [
          "The memory of the 8086 is a row of 8-bit bytes; every byte has an address. A word is two bytes and occupies two addresses in a row: its address is the address of its first byte.",
        ],
      ],
      [
        "Byte order: little-endian",
        [
          'The 8086 is little-endian: the low byte of a word is written to the low address and the high byte to the high address. A memory dump shows the bytes in the order of their addresses, so a word looks "reversed" in it.',
        ],
        [
          ["Address", "0724h", "0725h"],
          ["Byte", "02h", "55h"],
          ["Word", "5502h", "(continued)"],
        ],
      ],
      [
        "Odd and even addresses",
        [
          "The 8086 can write a word to any address; alignment is not required. But the 16-bit data bus carries two bytes starting at an even address at a time; a word at an odd address needs two transfers and is slower.",
        ],
      ],
      [
        "Try it yourself",
        [
          "There is 78h at address 0101h and 56h at address 0102h. What is the word read from the first address? You can find the solution in the Details section.",
        ],
      ],
    ],
    ayrinti: [
      [
        "Check the solution",
        [
          "In little-endian order the low byte is at the low address. 56h × 100h + 78h = 5678h. Starting at an odd address does not change the value; the 8086 makes two transfers.",
        ],
      ],
      [
        "Where is the data in these lessons?",
        [
          'In these lessons the data starts at offset 0200h in DS, and DS = 0 is assumed (this is an assumption of the checker; in a real program the place depends on the assembler and the section settings). Memory areas are shown as "byte [0200h]" and "word [0200h]".',
          "Reading from memory into a register and writing from a register to memory (MOV with memory) comes in the module on addressing modes; in this lesson memory is filled only by data definitions.",
        ],
      ],
      [
        "Write a word, read its bytes one by one",
        [
          "The line sayi: db 0, 0 at the bottom takes two bytes of memory and gives the name sayi to the address of the first one. 1234h in AX is written there as a word, and then the same two bytes are read one by one. The first address holds 34h and the next one 12h.",
          'You will see MOV with square brackets in detail in later lessons; here just read it as "the value at this address". If you write AX and read it back as AX, you do not notice the order. The difference appears when you look at the same place with a different size.',
        ],
      ],
    ],
    terimler: [
      "The number of a byte's place in memory.",
      "The low byte is at the low address.",
      "A list of the bytes in the order of their addresses.",
      "A word starts at an even address.",
    ],
    hatalar: [
      [
        "Taking two bytes in a dump as a word in the order they are written",
        "Numbers are read from left to right.",
        "The byte at the high address is the high byte: if the dump shows 34 12, the word is 1234h.",
      ],
      [
        "Thinking that a word cannot be written to an odd address",
        "Some processors require alignment.",
        "The 8086 writes it; it is only slower.",
      ],
      [
        "Adding 1 to go to the next element in an array of words",
        'The next element is "the one after".',
        "Every address is one byte and a word takes two. If you add 1, you read the high byte of one element together with the low byte of the next; add 2.",
      ],
    ],
    gercek: [
      "The width in the header of an image file may be stored in little-endian order; a program that reads it the wrong way round takes an image of 256 pixels for one of 1 pixel.",
    ],
  },
  "asm8086.a10-segment-ofset": {
    baslik: "Segment and offset",
    ozet: "Learn to compute a physical address as segment × 16 + offset, the default segments and how to load segment registers.",
    neden:
      "The registers of the 8086 have 16 bits, but its memory is 1 MB large. The two are brought together by segment:offset; if you do not know this calculation, you cannot know which byte the program really accesses.",
    kullanim:
      "Writing to screen memory (for example segment B800h), splitting large data into parts, reading a memory map.",
    giris: [
      [
        "Segment and offset",
        [
          "A segment is a part of memory of at most 64 KB. Its start is kept in a segment register (CS, DS, SS, ES); the distance inside the segment is the offset. The two together are the logical address, written as segment:offset.",
        ],
      ],
      [
        "Physical address",
        [
          "The processor makes the 20-bit physical address like this: the segment is shifted left by four bits (× 16, one more 0 on the right in hexadecimal) and the offset is added. 1234h:0022h → 12340h + 0022h = 12362h.",
          "Segments start at addresses that are multiples of 16 and can overlap; so the same byte can be reached with more than one segment:offset.",
        ],
        [
          ["Access", "Default segment", "Offset"],
          ["Reading instructions", "CS", "IP"],
          ["Stack (PUSH, POP)", "SS", "SP"],
          ["Variable", "DS", "Calculated address"],
          ["Access based on BP", "SS", "Calculated address"],
          ["String source / destination", "DS / ES", "SI / DI"],
        ],
      ],
      [
        "Try it yourself",
        [
          "If the physical address is 24690h and the offset 0090h, what is the segment? You can find the solution in the Details section.",
        ],
      ],
    ],
    ayrinti: [
      [
        "Check the solution",
        [
          "Subtract the offset first. 24690h − 0090h = 24600h. Divide the base by 10h and you get 2460h. Check: 2460h × 10h + 0090h = 24690h.",
        ],
      ],
      [
        "Read the same word from two addresses",
        [
          "For 1234h:0022h the base is 12340h and the sum 12362h. If you increase the segment by one, the base grows by 10h. Subtract 10h from the offset. 1235h:0012h also gives 12350h + 12h = 12362h.",
          "If there is 34h here and 12h at the next address, the low byte comes first. The word is 12h × 100h + 34h = 1234h. Apply the byte order only when you put data together. Do not swap segment and offset when you calculate an address.",
        ],
      ],
      [
        "Wrapping around",
        [
          "The offset has 16 bits; an offset beyond FFFFh wraps to the start of the segment (modulo 64 KB). With a segment override a variable can be read from another segment; this comes in the module on addressing modes.",
        ],
      ],
      [
        "Writing to the same cell with two different addresses",
        [
          "ES and DS point to different segments, but with the right offsets both can reach the same physical byte. The program writes to address 2000h:0030h and reads from address 2003h:0000h. Both are 20030h.",
          "A number cannot be written directly into a segment register; the value is first put into AX. The es: in front of the address asks for ES to be used instead of the default DS.",
        ],
      ],
    ],
    terimler: [
      "A part of memory of at most 64 KB that starts on a 16-byte boundary.",
      "The distance from the start of the segment (0–FFFFh).",
      "The pair segment:offset.",
      "The real 20-bit memory address: segment × 16 + offset.",
      "16 bytes; a step of 1 in the segment value.",
    ],
    hatalar: [
      [
        "Adding segment and offset directly",
        "They look like two numbers.",
        "First multiply the segment by 16.",
      ],
      [
        "Writing an immediate value into a segment register",
        "MOV DS, 1234h looks natural.",
        "Load it through a general register (A03).",
      ],
      [
        "Thinking that every byte has a single address",
        "There is only one physical address.",
        "There can be more than one logical address.",
      ],
    ],
    gercek: [
      "In the days of DOS the colour text screen started at segment B800h; programs set ES to B800h and wrote the characters straight there.",
    ],
    notlar: [
      "Start.",
      "AX = 0B80h.",
      "DS = 0B80h: the data segment starts at physical address 0B800h.",
      "BX = DS.",
      "BX = 0B81h.",
      "ES = 0B81h: the extra segment starts at 0B810h, that is 16 bytes after DS. ES:0000h and DS:0010h are the same byte.",
    ],
  },
  "asm8086.a10-veri-tanimi": {
    baslik: "Defining variables and arrays",
    ozet: "Learn to define data with DB, DW, TIMES, RESB and EQU, and how the data is placed in memory.",
    neden:
      "The data of a program (counters, tables, texts) is defined in memory. Knowing how many bytes a definition takes and where it is placed is the basis for reaching this data by address in the next modules.",
    kullanim:
      "Defining variables, arrays, texts and constants; calculating the place of tables in memory.",
    giris: [
      [
        "DB, DW, TIMES, RESB, EQU",
        [
          "These are assembler directives: they are not processor instructions but tell the assembler what to put into memory. The name at the start of the line (the label) stands for the address of the data.",
        ],
        [
          ["Line", "What it does", "Bytes"],
          ["adet db 5", "One byte with the value 5", "1"],
          ["sayi dw 1234h", "One word (34h 12h)", "2"],
          ["dizi dw 1, 2, 3", "Three words", "6"],
          ["tablo times 8 db 0", "Eight bytes, all 0", "8"],
          ["mesaj db 'Hi', 0", "The characters and a 0", "3"],
          ["tampon resb 16", "16 bytes, no value given", "16"],
          ["BOY equ 4", "A constant name; takes no room", "0"],
        ],
      ],
      [
        "Placement",
        [
          "Definitions are placed one after the other in the order they are written, with no gaps between them. You find the address of a variable by adding up the bytes of those before it.",
        ],
      ],
      [
        "Try it yourself",
        [
          "There is a DB at offset 0200h and three DWs after it. Find the next free offset. You can find the solution in the Details section.",
        ],
      ],
    ],
    ayrinti: [
      [
        "Check the solution",
        [
          "DB takes one byte and three words take six. The first word starts at address 0201h. The last byte is at 0206h, and the first free place is 0207h. We assumed that there is no alignment directive in between.",
        ],
      ],
      [
        "In these lessons",
        [
          "In these lessons the data starts at offset 0200h in DS, and DS = 0 is assumed (this is an assumption of the checker; in a real program the place depends on the assembler and the section settings).",
          "Reaching a variable by its name (MOV AX, [sayi]) comes in the module on addressing modes.",
        ],
      ],
      [
        "What the definitions look like in memory",
        [
          "The four definitions below are placed one after the other. The low byte of a DW value comes first: 1234h lies in memory as 34h, 12h. Every character of a text takes one byte with its own ASCII code.",
          "The EQU line takes no room at all. ADET is a name that is replaced by the number 3 while the program is assembled; it has no address in memory.",
        ],
        [
          ["Name", "Distance from bir", "Bytes"],
          ["bir", "0", "05"],
          ["iki", "1", "34 12"],
          ["uc", "3", "4F 4B"],
          ["dort", "5", "00 00 00"],
        ],
      ],
    ],
    terimler: [
      "An order for the assembler that the processor does not execute.",
      "A place in memory with a name.",
      "Items of the same size one after the other.",
      "Room reserved with RESB whose value is not given.",
    ],
    hatalar: [
      [
        "Thinking that a label holds the value",
        "In high-level languages the name stands for the value.",
        "A label is an address; the value is the bytes at that address.",
      ],
      [
        "Moving by 1 between the items of a DW array",
        "The number of items is confused with the number of bytes.",
        "In an array of words the step is 2.",
      ],
      [
        "Thinking that EQU takes room",
        "The line looks like a definition.",
        "EQU only gives a name to a constant.",
      ],
    ],
    gercek: [
      "The high score table of a game is an array of words in memory reserved with TIMES.",
    ],
  },
  "asm8086.a11-adresleme-modlari": {
    baslik: "Addressing modes",
    ozet: "Learn direct, register indirect, based, indexed and based-indexed addressing, and the effective address.",
    neden:
      "To access memory you have to give the address in some way. The 8086 offers five ways to build it, from a constant, a register or their sum; arrays and records are walked through in these ways.",
    kullanim:
      "Reading a variable, reaching the nth item of an array, reading a field of a record, accessing a parameter on the stack.",
    giris: [
      [
        "Where is the operand?",
        [
          "An operand can be in a register (MOV AX, BX), inside the instruction (immediate, MOV AX, 5) or in memory. In NASM a memory operand is written in square brackets: MOV AX, [sayi] copies the word in memory into AX. Without the brackets the label is the address itself: MOV AX, sayi puts 0200h into AX.",
          "The offset of a memory operand is called the effective address (EA): EA = displacement (a constant or a label) + base (BX or BP) + index (SI or DI). Each of the three parts may be present or missing.",
        ],
        [
          ["Form", "Example", "Effective address"],
          ["Direct", "[sayi]", "constant"],
          ["Register indirect", "[BX], [SI]", "register"],
          ["Based", "[BX+4], [BP+2]", "BX/BP + constant"],
          ["Indexed", "[dizi+SI], [DI+6]", "SI/DI + constant"],
          ["Based indexed", "[BX+SI], [BP+DI+2]", "base + index + constant"],
        ],
      ],
      [
        "Rules",
        [
          "Only BX, BP, SI and DI can be used in an address, with at most one base and at most one index. [CX], [BX+BP] and [SI+DI] are invalid. Addresses that contain BP are read from SS by default, the others from DS.",
        ],
      ],
      [
        "Try it yourself",
        [
          "BP = 0100h, SI = 4. In which segment and at which offset is [BP+SI+2]? You can find the solution in the Details section.",
        ],
      ],
    ],
    ayrinti: [
      [
        "Check the solution",
        [
          "This form contains BP, so it uses SS by default. 0100h + 4 + 2 = 0106h. If you use BX with the same value instead of BP, the default segment is DS.",
        ],
      ],
      [
        "Segment override",
        [
          "The default segment can be changed with a prefix: MOV AX, [ES:BX] reads from ES. In NASM the prefix is written inside the square brackets.",
        ],
      ],
      [
        "Access by row and column",
        [
          "A cinema has two rows with three seats each. There is no table in memory; six bytes lie one after the other. To reach the third seat of the second row, you put the start of the row into BX and the column into SI.",
          "The effective address is koltuk + BX + SI = koltuk + 3 + 2. Row and column numbers start at 0, so the distance of the second row is 1 × 3.",
        ],
      ],
    ],
    terimler: [
      "The offset of a memory operand inside its segment.",
      "The constant part of the address (a label or a number).",
      "BX or BP.",
      "SI or DI.",
    ],
    hatalar: [
      [
        "Forgetting the square brackets",
        "In some assemblers such as MASM a label stands for the value.",
        "In NASM write [label] for the value and label for the address.",
      ],
      [
        "Using CX or AX in an address",
        "It is thought that every register can hold an address.",
        "On the 8086 only BX, BP, SI and DI can.",
      ],
      [
        "Increasing the index by 1 in an array of words",
        "The number of the item is confused with the distance in bytes.",
        "Distance = item number × 2.",
      ],
    ],
    gercek: [
      "A personnel program puts the start of a record into BX and reads the salary field with [BX+2]; when BX is moved to the next record, the same line reads another person.",
    ],
    notlar: [
      "Start. dizi at 0200h: 100, 200, 300, 400.",
      "BX = 0200h (the address of the array; no square brackets).",
      "SI = 4 bytes (two words further).",
      "AX = [0200h] = 100 (register indirect).",
      "CX = [0204h] = 300 (based indexed).",
      "DX = [0206h] = 400 (based indexed + constant).",
    ],
  },
  "asm8086.a11-bellek-mov": {
    baslik: "MOV with memory and its limits",
    ozet: "Learn moves between memory and registers, that there is no memory-to-memory MOV, and the byte/word specifier.",
    neden:
      "A program keeps its data in memory but works on it in registers. Moving data correctly between memory and registers and knowing the limits of the 8086 is the basis of every program.",
    kullanim:
      "Reading and updating a variable, writing results to memory, filling arrays.",
    giris: [
      [
        "Memory ↔ register",
        [
          "MOV AX, [x] reads from memory, MOV [x], AX writes to memory. When a word is read or written, the byte order is little-endian: AL goes to the low address and AH to the high one. ADD, SUB, INC, DEC, NEG and CMP work with a memory operand as well.",
        ],
      ],
      [
        "Limits",
        [
          "There cannot be two memory operands in the same instruction: MOV [a], [b] does not exist; the value is first taken into a register. When you write a constant to memory, or in an instruction with one operand (INC, DEC, NEG), you write byte or word if the size is not clear (the lesson on sizes in A03): MOV word [x], 5. If you leave the size out, some assemblers give an error; the NASM in this app writes one byte without a warning, and you notice the mistake only in memory.",
        ],
        [
          ["Line", "Valid?", "Why"],
          ["MOV AX, [x]", "Yes", "memory → register"],
          ["MOV [x], AL", "Yes", "register → memory (1 byte)"],
          ["MOV [a], [b]", "No", "two memory operands"],
          [
            "MOV [x], 5",
            "Do not write it",
            "the size is not clear; the assembler may take it as a byte without asking",
          ],
          ["MOV word [x], 5", "Yes", "the size is given"],
          ["INC word [x]", "Yes", "increase in memory"],
        ],
      ],
      [
        "Try it yourself",
        [
          "Correct the line MOV [hedef], [kaynak] for two words. AX is free. You can find the solution in the Details section.",
        ],
      ],
    ],
    ayrinti: [
      [
        "Check the solution",
        [
          "Read two bytes with MOV AX, [kaynak]. Write them with MOV [hedef], AX. AX decides the width. The source and the flags stay as they are, and the old value of AX is lost.",
        ],
      ],
      [
        "Why is there no move from memory to memory?",
        [
          "The instruction code of the 8086 can describe only one memory operand. For copying blocks there are string instructions (MOVS, in the module on string instructions).",
        ],
      ],
      [
        "Swapping two variables",
        [
          "On the 8086 MOV cannot move a value directly from one memory cell to another. To swap two variables you use two registers: first both are read, then they are written to each other's places.",
          "If you start writing before you finish reading, the old value of the first variable is lost. A label without square brackets moves the address and not the value; mov al, [a] and mov ax, a do different things.",
        ],
      ],
    ],
    terimler: [
      "A value in memory, written in square brackets.",
      "byte or word: says how many bytes the operation works on.",
    ],
    hatalar: [
      [
        "Writing MOV [a], [b]",
        "It looks like a MOV between registers.",
        "MOV AX, [b] / MOV [a], AX.",
      ],
      [
        "Forgetting the size when writing a constant to memory",
        "The variable is defined as a word, so the assembler is thought to know.",
        "In NASM write word or byte.",
      ],
      [
        "Reading a word variable with AL and thinking you have the whole value",
        "The variable is defined with DW.",
        "AL reads only the low byte.",
      ],
    ],
    gercek: [
      "A game keeps the score in memory; for every point it updates it with a single instruction such as ADD word [skor], 10.",
    ],
    notlar: [
      "Start.",
      "AX = [a] = 0102h.",
      "AX = 0107h.",
      "[b] = 0107h; AX did not change.",
      "The low byte of a became 0: a = 0100h.",
    ],
  },
};
