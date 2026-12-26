/**
 * Assembly 8086'nın ilk modülünün İngilizce anlatımı (0.9.5). Koşullar dersler-en.ts ile aynıdır:
 * yalnız dil denemesinde yüklenir, bir insan henüz gözden geçirmedi.
 */
import type { DersCevirisi } from "./dersCeviri.ts";

export const DERSLER_EN_ASM: Record<string, DersCevirisi> = {
  "asm8086.a00-program-ve-islemci": {
    baslik: "Program, processor and instruction",
    ozet: "Learn what a program is, what the processor, memory and registers do, and how machine code relates to assembly.",
    neden:
      "Assembly is the most direct way to see what the processor really does. Every later lesson builds on this foundation.",
    kullanim:
      "In embedded devices, in drivers, in the first programs that run when a computer starts, and in security work that studies programs without their source code.",
    giris: [
      [
        "Program and instruction",
        [
          "A program is a series of instructions that tells the computer what to do step by step. An instruction is one small task, such as putting a number somewhere or adding two numbers.",
        ],
      ],
      [
        "Processor, memory and register",
        [
          "The processor (CPU) is the part that reads instructions in order and carries them out. Memory (RAM) keeps the program and the data in numbered cells. A register is a small area inside the processor that holds, very quickly, a few values being worked on at that moment.",
          "In short: memory stores a lot but is separate from the processor; registers hold little but are inside the processor.",
        ],
      ],
      [
        "Machine code and assembly",
        [
          "The processor carries out only machine code, which is made of numbers. Assembly is a way of writing those instructions that people can read: each line usually matches a single machine instruction.",
          "The program that turns assembly text into machine code is called an assembler. In this course we use the assembler named NASM.",
        ],
        [
          ["Level", "Example", "Who reads it?"],
          ["Machine code", "B8 0A 00", "The processor"],
          ["Assembly", "MOV AX, 10", "People; the assembler translates it"],
          [
            "High-level language",
            "toplam = fiyat * adet",
            "People; the compiler translates it",
          ],
        ],
      ],
      [
        "Microprocessor and microcomputer",
        [
          "A microprocessor processes instructions. In a microcomputer, memory and input/output units accompany the processor. In a thermometer, for example, the input unit passes on the sensor value, the processor checks the limit and the output unit turns on a warning light.",
          "Follow a memory read. The processor selects the cell on the address bus. It signals a read request on the control bus. Memory sends the content of that cell on the data bus. The address answers “where”, the control lines “which operation” and the data “what is being carried”.",
        ],
        [
          ["Example step", "What do you see?"],
          ["Address", "Cell number 100 is selected."],
          ["Control", "A read is requested; nothing is written to the cell."],
          [
            "Data",
            "If the cell holds 7, the processor receives 7. 100 is only the address.",
          ],
        ],
      ],
      [
        "Why the 8086?",
        [
          "The Intel 8086 is a 16-bit processor released in the late 1970s. The x86 processor family used in today's personal computers is its successor. Its small number of registers and simple instruction set make it suitable for learning how a processor works.",
        ],
      ],
      [
        "Try it yourself",
        [
          "The processor reads cell number 42 from memory and receives 9. Which piece of information travels on which bus? You can find the solution in the Details section.",
        ],
      ],
    ],
    ayrinti: [
      [
        "Check your solution",
        [
          "First, 42 selects the cell through the address bus. The read request goes on the control lines. The 9 that comes from memory is on the data bus. In a write, the direction of the data is reversed.",
        ],
      ],
      [
        "Number of addresses and transfer width",
        [
          "Come back here after you have learned about bits in A01. The 20 address bits of the 8086 select 2²⁰ = 1,048,576 separate bytes. The data bus is 16 bits wide. A two-byte word that starts at an even address is read in one data transfer; a word that starts at an odd address takes two. The external data bus of the 8088 is 8 bits wide.",
          "Address and data share some physical pins at different times. This is why you cannot find the number of separate pins by adding 20 and 16.",
        ],
      ],
      [
        "The machine code example explained",
        [
          "The line MOV AX, 10 is translated into 3 bytes: B8 0A 00. The first byte gives the kind of instruction and the destination register. The next two bytes are the 16-bit form of the number 10; the low byte (0A) comes first. We will learn hexadecimal numbers in A01.",
        ],
      ],
      [
        "Relation to high-level languages (optional)",
        [
          "A line written in a language such as C, C++ or Python finally becomes many machine instructions through a compiler or an interpreter. A line such as toplam = a + b in C needs separate instructions to get a, add b and write the result. This course does not assume that you know any language; the comparison is only for the curious.",
        ],
      ],
      [
        "The 8086 and today's processors",
        [
          "Later x86 processors added 32-bit registers (such as EAX), 64-bit registers (such as RAX) and new instructions. The 8086 does not have these. In this course we use only real 8086 instructions; a detailed comparison is at the advanced level (A17).",
        ],
      ],
    ],
    terimler: [
      "A single task that the processor is told to do.",
      "The part that reads instructions and carries them out.",
      "The place where the program and data are kept in numbered cells.",
      "A small and very fast storage area inside the processor.",
      "Instructions made of numbers that the processor carries out directly.",
      "The program that turns assembly text into machine code.",
      "A small computer placed inside a device and dedicated to one job.",
    ],
    hatalar: [
      [
        "Thinking the processor reads assembly text directly",
        "It looks that way because assembly instruction names are very close to the processor's language.",
        "An assembler always comes in between: text → machine code → processor.",
      ],
      [
        "Thinking a register is a cell in memory",
        "Both of them store values.",
        "Registers are inside the processor and few in number; memory is outside the processor and very large.",
      ],
      [
        "Expecting one instruction to do several things by itself",
        "In C++ a single line can perform several operations.",
        "MOV only copies, ADD only adds. Split a job such as “add two numbers and store the result” into instructions that each do one step.",
      ],
    ],
    gercek: [
      "The small controller that reads the keypad of a microwave oven works with limited memory, so the size of the code matters. In such places assembly, or code written by someone who knows assembly well, may be preferred.",
      "Security experts who study malicious software often do not have the source code; they find out what a program does by reading its machine code as assembly.",
    ],
  },
  "asm8086.a00-yurutme-sirasi": {
    baslik: "Instructions run in order",
    ozet: "Learn how the processor fetches, decodes and executes an instruction, and how the IP register points to the next one.",
    neden:
      "To understand why a program runs in the order it was written, and what jumps change, you need to know how the processor gets its instructions.",
    kullanim:
      "When you debug, IP answers the question “which line am I on now?”. The lessons on jumps and loops rest on this foundation.",
    giris: [
      [
        "Fetch, decode, execute",
        [
          "The processor repeats three steps for every instruction: fetch – get the instruction bytes from memory; decode – work out which instruction they are; execute – do the work.",
        ],
        [
          ["Step", "What happens?"],
          ["Fetch", "The bytes at the address given by IP are read"],
          ["Decode", "The bytes are recognised as an instruction"],
          [
            "Execute",
            "The work is done; the result goes to a register or to memory",
          ],
        ],
      ],
      [
        "IP: the instruction pointer",
        [
          "IP (instruction pointer) holds the offset inside the code segment. It is used together with CS to form the position in memory. As an instruction is fetched, IP moves forward by the number of bytes in that instruction. Unless there is a jump, instructions run in the order they appear in memory, which is the order they were written.",
        ],
      ],
      [
        "Try it yourself",
        [
          "An instruction starts at byte number 100 and takes three bytes. If there is no jump, where does the next instruction start? You can find the solution in the Details section.",
        ],
      ],
    ],
    ayrinti: [
      [
        "Check your solution",
        [
          "Bytes 100, 101 and 102 are taken. The next start is 103. Counting instructions is not enough; you add their lengths in bytes. Because the BIU can fetch in advance, the address seen on the bus at that moment may be different.",
        ],
      ],
      [
        "The two units of the 8086",
        [
          "The 8086 consists of two units. The bus interface unit (BIU) handles communication with memory and fetches instructions in advance, keeping them in an instruction queue. This queue holds at most 6 bytes on the 8086 and 4 bytes on the 8088. The execution unit (EU) decodes and executes the instructions in the queue.",
          "In this way fetching and executing can overlap: while the EU works on one instruction, the BIU fetches the next bytes.",
        ],
      ],
    ],
    terimler: [
      "Getting the instruction bytes from memory.",
      "Working out which instruction the bytes are.",
      "Doing the work the instruction asks for.",
      "The register that holds the address of the next instruction to be fetched.",
      "The small area where instruction bytes fetched in advance wait.",
    ],
    hatalar: [
      [
        "Thinking IP goes up by 1 for each instruction",
        "Instructions are written line by line, so it is easy to think in line numbers.",
        "IP holds a byte address; it moves forward by the length of the instruction in bytes.",
      ],
      [
        "Thinking IP points to the instruction being executed now",
        "The word “pointer” can be misleading.",
        "IP points to the next instruction to be fetched.",
      ],
      [
        "Thinking the processor stops by itself when the program ends",
        "A C++ program ends when main finishes.",
        "The processor reads the next byte as an instruction too. Put HLT at the end of the program or give control back to the operating system.",
      ],
    ],
    gercek: [
      "When you pause a program in a debugger, the marked line on the screen is the place IP points to. The address written in a crash report is usually the value of IP at that moment.",
    ],
  },
  "asm8086.a00-satir-yapisi": {
    baslik: "The structure of an assembly line",
    ozet: "Separate the label, mnemonic, operands and comment in a line, and tell NASM directives from processor instructions.",
    neden:
      "Every assembly line follows the same pattern. Someone who knows the pattern can split a line into its parts even without knowing what the instructions mean.",
    kullanim:
      "For reading every line in books, lecture notes and error messages. Error messages often use terms such as “operand” or “label”.",
    giris: [
      [
        "The four parts of a line",
        [
          "In NASM a line follows this pattern: label: instruction operands ; comment. Every part is optional; a line can consist of only a comment or only a label.",
        ],
        [
          ["Part", "Example", "What it does"],
          ["Label", "dongu:", "Gives a name to the address of the line"],
          ["Mnemonic", "ADD", "Says what will be done"],
          ["Operands", "AX, 1", "The values the instruction works on"],
          ["Comment", "; add one to AX", "An explanation for people"],
        ],
      ],
      [
        "Directives and instructions",
        [
          "A processor instruction (such as MOV or ADD) is translated into machine code and carried out by the processor. A directive is a setting given to the assembler; it never reaches the processor.",
          "In this course every program starts with two directives: CPU 8086 allows only 8086 instructions, and BITS 16 makes the assembler produce 16-bit code.",
        ],
      ],
      [
        "Try it yourself",
        [
          "In the line basla: MOV AX, 7, what does the label do? You can find the solution in the Details section.",
        ],
      ],
    ],
    ayrinti: [
      [
        "Check your solution",
        [
          "basla gives a name to the position. MOV, after the colon, is a processor instruction. AX is the destination and 7 is the source. The label does not add a separate step to the execution.",
        ],
      ],
      [
        "NASM writing rules",
        [
          "Upper and lower case do not matter in instruction and register names (mov and MOV are the same); they do matter in labels. The colon after a label is optional in NASM, but we always write it for readability. A label that starts with a dot (for example .tekrar) is a local label and belongs to the label before it.",
        ],
      ],
      [
        "Other syntaxes (comparison)",
        [
          "Universities also use MASM/TASM syntax and tools such as emu8086. There the size of a memory operand is written as WORD PTR [BX]; in NASM the same thing is word [BX]. The word PTR is not used in NASM.",
          "In the AT&T syntax of the GNU tools, registers are written with % and the order is reversed: movw %bx, %ax copies BX to AX. This course always uses Intel syntax: the destination is on the left and the source on the right.",
        ],
        [
          ["Syntax", "Example"],
          ["NASM (Intel)", "MOV AX, word [BX]"],
          ["MASM / TASM (Intel)", "MOV AX, WORD PTR [BX]"],
          ["AT&T (GNU as)", "movw (%bx), %ax"],
        ],
      ],
    ],
    terimler: [
      "A name given to the address of a line.",
      "A short word that stands for an instruction (MOV, ADD).",
      "The register, number or memory address an instruction works on.",
      "An explanation after a semicolon; the assembler skips it.",
      "A setting given to the assembler that does not become machine code.",
      "The rules that decide how lines are written in a language.",
    ],
    hatalar: [
      [
        "Forgetting the comma between operands (MOV AX BX)",
        "In everyday language words are separated by spaces.",
        "Two operands are always separated by a comma: MOV AX, BX.",
      ],
      [
        "Thinking a register name in a comment affects the instruction",
        "The comment is right next to the code.",
        "The assembler does not see anything after the semicolon.",
      ],
      [
        "Using MASM's WORD PTR in NASM",
        "Some books are written with MASM syntax.",
        "In NASM write word [BX]; remove the word PTR.",
      ],
    ],
    gercek: [
      "In large projects assembly files have hundreds of lines. Well-chosen labels and short comments let the person who returns to the code a year later, often the author, understand it.",
    ],
  },
  "asm8086.a00-egitim-ortami": {
    baslik: "The learning environment and the program skeleton",
    ozet: "Learn what an assembler, linker, debugger and emulator do, and what this application does and does not show.",
    neden:
      "Knowing how your code is run, and what this application does and does not show you, helps you interpret the results correctly.",
    kullanim:
      "When you prepare programs with NASM on your own computer and step through them in a debugger.",
    giris: [
      [
        "The tool chain",
        [
          "An assembly program passes through several tools. The assembler turns the text into machine code. The linker joins separate parts into one file. The debugger moves through the program step by step and shows the registers. An emulator imitates another processor in software; it is used to run 8086 programs on today's computers.",
          "A compiler turns a high-level language into machine code; it is not used for assembly, but it is part of the same chain.",
        ],
      ],
      [
        "What does this application include?",
        [
          "In the Assembly lab you assemble NASM code with F7 and execute one instruction in the MartyPC emulator with F8. BIOS and DOS services are not available. The “Step view” in the lessons follows an example prepared for the lesson line by line; it does not run your code.",
          "Lines you write in the exercises are read as text, and a limited 8086 checker calculates the result. This is why different correct ways of writing that give the same result are accepted. The checker knows only the instructions taught in the lessons; port and interrupt examples in advanced lessons are limited to the teaching model. No physical device is accessed.",
        ],
      ],
      [
        "The program skeleton",
        [
          "The examples in this course are written for NASM. Two directives stand at the top of the file.",
        ],
      ],
      [
        "Try it yourself",
        [
          "In NASM, how do you tell the address of a data label from its content? You can find the solution in the Details section.",
        ],
      ],
    ],
    ayrinti: [
      [
        "Check your solution",
        [
          "Let tablo be the label of a word. MOV AX, tablo takes the offset; MOV AX, [tablo] takes the two-byte content. OFFSET tablo, which you may see in MASM and emu8086 lessons, means the address. Do not add OFFSET for an address in NASM.",
        ],
      ],
      [
        "If you want to try it on your own computer",
        [
          "When NASM produces plain binary (bin) output, the default is 16-bit code; the ORG directive tells the assembler at which address the program will start in memory (NASM manual 9.1). To run the file you need an 8086 environment, such as an emulator or a DOS-like system. The basic lessons of this course need none of these.",
        ],
      ],
      [
        "The idea of step-by-step debugging",
        [
          "In a real debugger you look at the registers after each step. You can use the same method on paper: draw a table, write the values that change after each line and compare them with the values you expect. The first line where they differ is where the error is.",
        ],
      ],
    ],
    terimler: [
      "The tool that joins separate parts into one executable file.",
      "The tool that runs a program step by step and shows its state.",
      "A program that imitates a processor in software.",
      "The program that turns a high-level language into machine code.",
      "The program runs but produces a wrong result.",
    ],
    hatalar: [
      [
        "Thinking the step view runs real code",
        "The screen shows lines and values that change.",
        "The step view follows a prepared example. Assemble your own program in the Assembly lab.",
      ],
      [
        "Thinking a program that assembles without errors is correct",
        "The assembler checks only the writing rules.",
        "Also look for logic errors by following the results by hand or with a debugger.",
      ],
      [
        "Changing the code and stepping on without assembling again",
        "The text on the screen has changed, so it seems that the program has changed too.",
        "What runs is the last program that was assembled. Assemble again after every change, then step from the start.",
      ],
    ],
    gercek: [
      "Embedded system developers first try their code in an emulator on a computer and then load it onto the real board. In this way they can debug without the risk of damaging the board.",
    ],
  },
};
