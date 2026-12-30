/**
 * Assembly eğitiminin yordam, yığın çerçevesi, özyineleme ve dizi komutu derslerinin İngilizce anlatımı (0.9.5).
 * Koşullar dersler-en.ts ile aynıdır: yalnız dil denemesinde yüklenir, bir insan henüz gözden geçirmedi.
 */
import type { DersCevirisi } from "./dersCeviri.ts";

export const DERSLER_EN_ASM9: Record<string, DersCevirisi> = {
  "asm8086.a14-call-ret": {
    baslik: "CALL and RET",
    ozet: "Learn to call a procedure, how the return address goes onto the stack, near and far calls, and RET n.",
    neden:
      "To do the same job in different places of a program, we write the code once and call it as a procedure. CALL stores the return address on the stack and RET takes it back.",
    kullanim:
      "Repeated calculations, printing on the screen, reading keys; splitting a large program into small parts.",
    giris: [
      [
        "CALL = push the return address + jump",
        [
          "CALL label pushes the address of the next instruction (the return address) onto the stack and jumps to the procedure. The procedure ends with RET: RET pops the address on top of the stack and goes back there. JMP does not store a return address.",
          "In a near call the procedure is in the same code segment: only IP is pushed (2 bytes). In a far call the segment changes as well: first CS and then IP are pushed (4 bytes), and the return uses a far RET. The details of far calls come with programs that use several segments; the exercises here are near calls.",
        ],
        [
          ["Instruction", "To / from the stack", "SP"],
          ["CALL f (near)", "IP is pushed", "− 2"],
          ["CALL f (far)", "CS, then IP are pushed", "− 4"],
          ["RET", "IP is popped", "+ 2"],
          ["RET 4", "IP is popped, then 4 bytes are dropped", "+ 6"],
        ],
      ],
      [
        "Try it yourself",
        [
          "There is a near CALL of three bytes at offset 0100h. SP = FFFEh. The procedure saves AX, restores it and then runs RET. Where does it return to? You can find the solution in the Details section.",
        ],
      ],
    ],
    ayrinti: [
      [
        "Check the solution",
        [
          "The next instruction is at 0103h. CALL pushes this to FFFCh. With PUSH AX, SP = FFFAh, and with POP AX it is FFFCh. RET takes the return offset and SP = FFFEh. In the sim8086 model of the lesson the return value on the stack stands for the position of the instruction.",
        ],
      ],
      [
        "A note about the checker",
        [
          "On a real processor the return address is the byte offset of the next instruction. The checker of this app does not place instructions as bytes; the return value written to the stack is not a real offset. That is why the exercises do not ask for that number itself but for SP and the layout of the stack.",
          "In NASM a procedure is a piece of code whose name is a label; there is no separate 'PROC' form. The main flow of the program jumps over the procedure with JMP, or the procedures are placed after the main program.",
        ],
      ],
      [
        "Calling the same procedure twice",
        [
          "The procedure ikiKat is written once and called from two places. The first RET returns to the line below the first CALL, the second RET to the line below the second. The procedure does not know where it will return; it takes the address from the stack.",
          "The place of HLT is important. Without an HLT before the procedure, the program would slide from the last line into the procedure, and an RET without a CALL would run there.",
        ],
      ],
    ],
    terimler: [
      "A piece of code that is called with CALL and returns with RET.",
      "The address of the instruction after CALL.",
      "In the same segment (IP) / in another segment (CS:IP).",
    ],
    hatalar: [
      [
        "Going to a procedure with JMP",
        "No return address is stored; RET pops the wrong value.",
        "Go there with CALL. CALL puts the return address on the stack, and RET takes it from there.",
      ],
      [
        "Using PUSH in a procedure and running RET without POP",
        "RET pops the pushed value instead of the return address.",
        "Balance the stack before RET.",
      ],
      [
        "Writing the number of words in RET n",
        "n is measured in bytes.",
        "Every parameter is a word, that is 2 bytes. For two parameters write RET 4.",
      ],
    ],
    gercek: [
      "The services of DOS and the BIOS are procedures too; but they are reached with the interrupt instruction (INT) and not with CALL.",
    ],
    notlar: [
      "Start.",
      "AX = 3.",
      "CALL: the return address (the ADD line) was pushed, SP = FFFCh; jumped to the procedure.",
      "AX = 6.",
      "RET: the return address was popped, SP = FFFEh; back at the ADD line.",
      "AX = 6 + 10 = 16 (10h).",
      "Jump over the procedure and finish.",
    ],
  },
  "asm8086.a14-parametre": {
    baslik: "Parameters, local variables and saving registers",
    ozet: "Learn to read parameters from the stack with a BP frame, local variables and saving registers.",
    neden:
      "Procedures take values from the stack and keep their local variables on it; so the same procedure can be called with different values, even from inside itself. The orderly way to do this is a stack frame built with BP.",
    kullanim:
      "Procedures with several values, the calling rules of languages such as C on the 8086, local variables.",
    giris: [
      [
        "Stack frame",
        [
          "The caller pushes the parameters with PUSH and then uses CALL. The procedure first saves the caller's BP with PUSH BP, then fixes BP to the current top with MOV BP, SP. From now on the frame is known relative to BP even if SP changes. In addressing with BP the default segment is SS (A11).",
          "SUB SP, n makes room for a local variable; before returning, MOV SP, BP gives the room back, POP BP restores the old BP and RET n drops the parameters.",
        ],
        [
          ["Address", "Content"],
          ["[BP+6]", "the parameter pushed first"],
          ["[BP+4]", "the parameter pushed last"],
          ["[BP+2]", "return address (pushed by CALL)"],
          ["[BP]", "the caller's BP"],
          ["[BP−2]", "local variable (with SUB SP, 2)"],
        ],
      ],
      [
        "Preserving registers",
        [
          "Registers that a procedure uses but does not return a result in must be saved with PUSH at the start and given back with POP in reverse order at the end; the caller expects its registers to be intact.",
        ],
      ],
      [
        "Try it yourself",
        [
          "The caller pushes one word. After a near CALL the procedure runs PUSH BP and MOV BP, SP. Why is the parameter at [BP+4]? You can find the solution in the Details section.",
        ],
      ],
    ],
    ayrinti: [
      [
        "Check the solution",
        [
          "BP points to the word where the old BP is stored. Two bytes further is the return IP, and four bytes further the parameter. After POP BP, RET 2 first takes IP and then skips the two bytes of the parameter. The caller must not remove the same parameter a second time.",
        ],
      ],
      [
        "Who cleans up?",
        [
          "The parameters are dropped either by the procedure (with RET n) or by the caller (with ADD SP, n after CALL). Both work, but a program must choose one rule; in Pascal-style rules the procedure cleans up, in C-style rules the caller.",
          "The result is usually returned in AX (in DX:AX for 32 bits).",
        ],
      ],
      [
        "A subtraction procedure with two parameters",
        [
          "The caller first pushes 50 and then 8. The value pushed last is closer to the top of the stack; so 8 is at [BP+4] and 50 at [BP+6]. If you mix up the order, 8 − 50 is calculated instead of 50 − 8.",
          "After RET 4 has taken the return address, it increases SP by 4 and drops two words. If you wrote RET and forgot to clean up, the result would still be correct, but every call would leave 4 bytes on the stack.",
        ],
      ],
    ],
    terimler: [
      "A value given to a procedure.",
      "The part of the stack for one call: parameters, return address, old BP and locals.",
      "A variable that lives on the stack only while the procedure is running.",
      "A procedure saves the registers it uses and gives them back.",
    ],
    hatalar: [
      [
        "Reading the parameter from [BP+2]",
        "The place right above BP is taken for the parameter; the return address is there.",
        "In a near call [BP] is the old BP and [BP+2] the return address. The parameter pushed last is at [BP+4].",
      ],
      [
        "Forgetting PUSH BP before MOV BP, SP",
        "The caller's BP is lost.",
        "Start the procedure with PUSH BP and MOV BP, SP; on the way out give the old value back with POP BP.",
      ],
      [
        "POP BP without MOV SP, BP",
        "The local area stays on the stack; POP BP pops a local value.",
        "Write MOV SP, BP first: the local area is given back. After that POP BP pops the right value.",
      ],
    ],
    gercek: [
      "16-bit DOS compilers (Turbo C, Turbo Pascal) produced exactly this frame of PUSH BP / MOV BP, SP for every function.",
    ],
    notlar: [
      "Start.",
      "AX = 7.",
      "The parameter was pushed: SP = FFFCh.",
      "The return address was pushed: SP = FFFAh.",
      "The old BP was pushed: SP = FFF8h.",
      "BP = FFF8h: the frame is ready.",
      "BX = [BP+4] = SS:FFFCh = 7.",
      "BP was restored: SP = FFFAh.",
      "RET 2: the return address was popped and the parameter dropped, SP = FFFEh.",
      "Finish.",
    ],
  },
  "asm8086.a14-ozyineleme": {
    baslik: "Recursion",
    ozet: "Learn how a procedure that calls itself uses the stack and why the stop condition matters.",
    neden:
      "Some problems are solved by splitting them into small copies of themselves: factorials, walking through trees, divide and conquer. In Assembly recursion is possible because the stack keeps a separate frame for every call.",
    kullanim:
      "Factorials, powers, walking through nested structures; understanding how compilers run recursive functions.",
    giris: [
      [
        "A procedure that calls itself",
        [
          "A recursive procedure calls itself with CALL. Every call pushes a new return address and its own saved values onto the stack; so every level keeps its own CX or parameter.",
          "Every recursion needs a base case: a situation in which it returns without calling itself. Without one the calls do not stop, the stack grows every time and in the end overwrites other memory (stack overflow).",
        ],
        [
          ["Part", "Example with the factorial"],
          ["Base case", "if CX ≤ 1 then AX = 1, RET"],
          ["Save the value", "PUSH CX"],
          ["Make it smaller and call", "DEC CX / CALL fakt"],
          ["Take it back and combine", "POP CX / MUL CX"],
        ],
      ],
      [
        "Try it yourself",
        [
          "In the calculation of 3! a return address is pushed for every call. The values 3 and 2 are also stored as one word each. How many bytes are used at the deepest point? You can find the solution in the Details section.",
        ],
      ],
    ],
    ayrinti: [
      [
        "Check the solution",
        [
          "Together with the call from the main program there are three return addresses, 6 bytes, and two factors, 4 bytes. The total is 10 bytes. The first return gives 1, then 2 × 1 = 2 and 3 × 2 = 6.",
        ],
      ],
      [
        "Depth and limits",
        [
          "fakt(n) is called n times inside itself, and every level uses 4 bytes (return address + CX); the innermost call does not save CX, so it uses 2 bytes. At most 8! = 40320 fits in the 16-bit AX; for a larger n the result overflows, but the stack is still enough.",
          "The checker of this app reports a recursion without an end as a program that has reached the step limit; a real 8086 does not stop and goes on overwriting the memory below the stack.",
        ],
      ],
      [
        "The sum from 1 to n",
        [
          "topla(4) means 4 + topla(3). The base case is CX = 0: then the procedure returns without adding anything. Every level puts its own CX on the stack and takes it back when the inner call returns.",
          "The addition is done after the inner call has returned. So the additions happen in the order 1, 2, 3, 4. A loop does the same job with less stack; the aim here is to see how the calls return.",
        ],
      ],
    ],
    terimler: [
      "A procedure that calls itself.",
      "The situation that stops the recursion.",
      "The stack growing out of the area reserved for it.",
    ],
    hatalar: [
      [
        "Forgetting the base case",
        'Only the part "call yourself" stays in mind. The calls do not stop and the stack fills up.',
        "At the start of the procedure put a CMP that tests the smallest case and a jump to RET.",
      ],
      [
        "Not saving CX before the recursive call",
        "On return CX holds the value of the innermost call.",
        "Write PUSH CX before the call and POP CX after it; every call gets its own value back.",
      ],
      [
        "Testing the base case after the call",
        "The call is made in every case.",
        "Test the condition before CALL; then no new call is made in the smallest case.",
      ],
    ],
    gercek: [
      "Programs that walk through nested folders of a file system are mostly recursive: every folder calls the same procedure for its subfolders.",
    ],
    notlar: [
      "Start.",
      "CX = 3.",
      "Call 1: SP = FFFCh.",
      "3 > 1.",
      "Into the recursion.",
      "CX = 3 was saved: SP = FFFAh.",
      "CX = 2.",
      "Call 2: SP = FFF8h.",
      "2 > 1.",
      "Into the recursion.",
      "CX = 2 was saved: SP = FFF6h.",
      "CX = 1.",
      "Call 3: SP = FFF4h (the deepest).",
      "1 > 1 is false.",
      "It does not jump.",
      "Base case: AX = 1.",
      "Call 3 returned: SP = FFF6h.",
      "CX = 2 came back.",
      "AX = 1 × 2 = 2.",
      "Call 2 returned.",
      "CX = 3 came back.",
      "AX = 2 × 3 = 6.",
      "Call 1 returned: SP = FFFEh.",
      "Finish: 3! = 6.",
    ],
  },
  "asm8086.a15-yon-ve-rep": {
    baslik: "Direction flag and REP",
    ozet: "Learn the DS:SI/ES:DI scheme of string instructions, the direction with CLD/STD and repeating CX times with REP.",
    neden:
      "Working on blocks of memory is very common: copying, filling, searching. For this the 8086 has string instructions that process an item and move the pointers in a single instruction, and the REP prefix that repeats them in hardware.",
    kullanim: "Clearing screen memory, copying buffers, searching text.",
    giris: [
      [
        "The common pattern",
        [
          "If a string instruction has a source in memory, its default place is DS:SI; if it has a destination in memory, its place is ES:DI (the destination is always in the segment ES). After every step SI and/or DI change by the item size (1 for bytes, 2 for words).",
          "DF (direction flag) decides the direction: with DF = 0 they increase, with DF = 1 they decrease. CLD (clear direction) makes DF = 0 and STD (set direction) DF = 1; they touch no other flag. If you do not know what earlier code left in DF, write CLD first.",
          "The REP prefix repeats the instruction CX times: before every repetition it checks whether CX = 0; if not, it runs the instruction and decreases CX by 1. If it starts with CX = 0, it does not run at all (the difference from LOOP).",
        ],
        [
          ["Register / flag", "Job"],
          ["DS:SI", "source item"],
          ["ES:DI", "destination item"],
          ["CX", "counter for REP"],
          ["DF", "0 forward (CLD), 1 backward (STD)"],
          ["AL/AX", "the value for LODS, STOS, SCAS"],
        ],
      ],
      [
        "Try it yourself",
        [
          "SI = 0200h, DI = 0300h, CX = 3. At which addresses does REP MOVSW end after CLD? You can find the solution in the Details section.",
        ],
      ],
    ],
    ayrinti: [
      [
        "Check the solution",
        [
          "CLD clears the direction flag. For every word both indexes grow by 2. Three items move 6 bytes. SI = 0206h, DI = 0306h, CX = 0. If CX were zero at the start, nothing would be moved.",
        ],
      ],
      [
        "Why a prefix?",
        [
          "A LOOP does the same job as REP MOVSB, but the form with the prefix is repeated in hardware and is much faster: according to Table 2-21 a single MOVS takes 18 clock cycles, REP MOVS 9 + 17 per repetition. If an interrupt comes during the repetition, the work goes on from where it stopped.",
          "In NASM string instructions are written with a suffix (MOVSB, MOVSW, LODSB …); the form MOVS with operands is not used.",
        ],
      ],
      [
        "Why does the direction matter when a copy overlaps?",
        [
          "MOVSB moves the byte that SI points to into the place that DI points to; the details of the instruction are in the next lesson. Here the values 1, 2, 3 are moved one byte to the right: source and destination overlap. If you started at the beginning, 1 would be written over 2 in the first step, then that 1 would be moved, and the whole area would become 1.",
          "With STD you go from the end to the start, and every value is moved before it is overwritten. That is why SI and DI point to the last item and not the first. Writing CLD when you are done is a good habit; later string instructions expect the forward direction.",
        ],
      ],
    ],
    terimler: [
      "An instruction that processes a byte or word and moves SI/DI forward.",
      "Chooses whether SI/DI increase or decrease.",
      "A prefix that repeats the instruction CX times.",
    ],
    hatalar: [
      [
        "Using a string instruction without setting DF",
        "Earlier code may have left DF = 1.",
        "Write CLD before the string instruction: DF = 0 and the addresses go forward.",
      ],
      [
        "Writing the number of bytes into CX with MOVSW",
        "The length was calculated in bytes, but CX is the number of repetitions.",
        "MOVSW moves 2 bytes in every repetition. Write the number of words, that is half the number of bytes, into CX.",
      ],
      [
        "Not setting ES",
        "The destination is at ES:DI and not at DS:DI.",
        "If needed: MOV AX, DS / MOV ES, AX.",
      ],
    ],
    gercek: [
      "To clear the screen in text mode, ES is set to screen memory and REP STOSW writes 2000 words of spaces.",
    ],
    notlar: [
      "Start.",
      "DF = 0: forward.",
      "SI = 0200h (source).",
      "DI = 0203h (destination).",
      "CX = 3.",
      "REP MOVSB: 3 bytes were copied; SI = 0203h, DI = 0206h, CX = 0. One line, three repetitions.",
    ],
  },
  "asm8086.a15-movs-lods-stos": {
    baslik: "MOVS, LODS and STOS",
    ozet: "Learn to copy a block of memory, fill an array with one value and transform it element by element.",
    neden:
      "Copying and filling blocks of memory are among the most common jobs of programs; MOVS, LODS and STOS do them with a single instruction or a short loop.",
    kullanim:
      "Copying a buffer, setting an array to zero, converting text character by character.",
    giris: [
      [
        "Three instructions that move data",
        [
          "MOVSB/MOVSW: copies the item at DS:SI to ES:DI; SI and DI move forward. With REP a block of memory is copied in one line (this is the instruction that copies directly between two memory addresses you choose).",
          "LODSB/LODSW: loads the item at DS:SI into AL/AX; SI moves forward. STOSB/STOSW: writes AL/AX to ES:DI; DI moves forward. LODS + operation + STOS is the skeleton of a loop that converts an array. REP STOS fills an array with a single value; REP LODS makes no sense (every repetition overwrites AL).",
        ],
        [
          ["Instruction", "Source", "Destination", "What moves"],
          ["MOVSB", "DS:[SI]", "ES:[DI]", "SI, DI"],
          ["LODSB", "DS:[SI]", "AL", "SI"],
          ["STOSB", "AL", "ES:[DI]", "DI"],
        ],
      ],
      [
        "Try it yourself",
        [
          "With DF = 0, LODSB and then STOSB are run. The source byte is 61h. How do AL and the indexes change? You can find the solution in the Details section.",
        ],
      ],
    ],
    ayrinti: [
      [
        "Check the solution",
        [
          "LODSB takes 61h from the source into AL and increases SI by 1. STOSB writes the same value to ES:DI and increases DI by 1. STOSB does not move SI a second time.",
        ],
      ],
      [
        "Spelling",
        [
          "MOVSB/MOVSW, LODSB/LODSW, STOSB/STOSW: B means byte and W word; the only difference between the two forms is the item size.",
          "The only difference between MOVSB and MOVSW is the item size; a copy by words needs about half as many repetitions as a copy of the same length by bytes.",
        ],
      ],
      [
        "Copying while you change",
        [
          "MOVSB moves a byte as it is. If you want to change it on the way, take it into AL with LODSB, process it and write it with STOSB. The program turns small letters into capitals: in ASCII the difference between them is 20h.",
          "Notice that you do not increase SI and DI yourself; each instruction moves its own register. CLD sets the direction. LODSB reads from DS:SI; STOSB writes to ES:DI. In this example DS and ES are the same.",
        ],
      ],
    ],
    terimler: [
      "Copying an area of memory to another place.",
      "From memory to a register / from a register to memory.",
    ],
    hatalar: [
      [
        "Mixing up SI and DI",
        "The copy goes in the wrong direction.",
        "SI points to the source and DI to the destination. Their English names remind you.",
      ],
      [
        "Not preparing AL before STOSB",
        "Whatever is in AL is written.",
        "First put the value to be written into AL: MOV AL, 0 and then REP STOSB.",
      ],
      [
        "Trying to read an array with REP LODSB",
        "Every repetition overwrites AL; only the last item is left.",
        "Put LODSB without REP into a loop and process every item right after reading it.",
      ],
    ],
    gercek: [
      "Games prepared the picture in a buffer first and copied it to screen memory with REP MOVSW (drawing without flicker).",
    ],
    notlar: [
      "Start.",
      "DF = 0.",
      "SI = 0200h.",
      "DI = 0202h.",
      "CX = 2.",
      "AL = 'o' (6Fh), SI = 0201h.",
      "AL = 'O' (4Fh).",
      "[0202h] = 4Fh, DI = 0203h.",
      "CX = 1, back.",
      "AL = 'k' (6Bh), SI = 0202h.",
      "AL = 'K' (4Bh).",
      "[0203h] = 4Bh, DI = 0204h.",
      "CX = 0: done, the destination is 'OK'.",
    ],
  },
  "asm8086.a15-cmps-scas": {
    baslik: "CMPS and SCAS",
    ozet: "Learn to compare arrays, search for a character and read the result from ZF after REPE/REPNE.",
    neden:
      "Comparing two texts and searching a text for a character are very common: checking a password, reading a command, finding the end of a text. CMPS and SCAS do this in one line with a conditional repetition.",
    kullanim:
      "Comparing passwords or commands, searching for a character, the length of a text that ends with zero.",
    giris: [
      [
        "Two instructions that compare",
        [
          "CMPSB/CMPSW compares the item at DS:SI with the item at ES:DI like CMP (source − destination): only the flags change and not the items; SI and DI move forward. SCASB/SCASW compares AL/AX with the item at ES:DI; DI moves forward.",
          "These instructions are used with conditional prefixes. REPE (= REPZ) repeats while CX ≠ 0 and ZF = 1 (equal); REPNE (= REPNZ) while CX ≠ 0 and ZF = 0 (not equal). At the end ZF tells why it stopped; CX = 0 alone is not enough, because the last item may have matched too.",
        ],
        [
          ["Pattern", "While", "ZF = 1 at the end", "ZF = 0 at the end"],
          [
            "REPE CMPSB",
            "equal",
            "the strings are equal",
            "a difference was found",
          ],
          ["REPNE SCASB", "not equal", "AL was found", "AL is not there"],
        ],
      ],
      [
        "Try it yourself",
        [
          "Three bytes are searched in the forward direction. If the match is on the last byte, CX becomes zero. Is this a failure? You can find the solution in the Details section.",
        ],
      ],
    ],
    ayrinti: [
      [
        "Check the solution",
        [
          "All three comparisons were made, CX = 0. If the last one was equal, ZF = 1. DI points to the byte after the one that was found. If CX = 0 at the start, no comparison is made and the old ZF can mislead you. Handle an empty string first.",
        ],
      ],
      [
        "Comparing for order",
        [
          "CMPS sets the flags of the subtraction source − destination; so jumps such as JA/JB can follow it to compare the order. The example of Intel's manual on this topic makes it easy to mix up the direction, so only equality (ZF) is used here.",
          "The pattern for the length of a text that ends with zero (CX = FFFFh, AL = 0, REPNE SCASB, NOT CX, DEC CX) is the classic 8086 counterpart of the C function strlen.",
        ],
      ],
      [
        "Searching a text for a character",
        [
          'SCASB compares AL with the byte at ES:DI and moves DI forward. REPNE repeats this "while not equal and CX is not used up". When it is found it stops, but DI has already moved to the next byte; the place of the match is DI − 1.',
          "When the search is over, look at ZF. ZF = 1 means found, ZF = 0 that all bytes were checked and it was not found. Looking at CX is not enough: CX is also 0 if the character is the last byte.",
        ],
      ],
    ],
    terimler: [
      "Prefixes that repeat depending on CX and ZF.",
      "Searching a string for AL/AX.",
    ],
    hatalar: [
      [
        "Reading the result of a search from CX = 0",
        "CX = 0 also when the last item matches.",
        "Look at ZF: if ZF = 1 after REPNE SCASB, it was found.",
      ],
      [
        "Thinking that DI points to the item that was found",
        "The search stops at the match, but DI has already moved forward in that step.",
        "In a search by bytes the address of the item is DI − 1; by words DI − 2.",
      ],
      [
        "Mixing up REPE and REPNE",
        "Both are prefixes for repetition, and their names differ by one letter.",
        "REPE goes on while equal: it compares two strings. REPNE goes on while not equal: it searches for a value.",
      ],
    ],
    gercek: [
      "Command line interpreters compared the typed command with the known names using the pattern REPE CMPSB.",
    ],
    notlar: [
      "Start.",
      "DF = 0.",
      "DI = 0200h.",
      "'C' is searched for.",
      "CX = 4.",
      "A, B, C were compared; equal at C: ZF = 1. DI = 0203h (one after the match), CX = 1.",
    ],
  },
  "asm8086.birlesik-yordam-dizi": {
    baslik: "Procedures and string instructions together",
    ozet: "Exercises that put string instructions into procedures: length, copy, compare, counting characters and saving registers.",
    neden:
      "String instructions mostly live inside procedures: copy, fill, compare, find the length. These exercises combine A14 (stack, CALL/RET, parameters) with A15 (string instructions).",
    kullanim:
      "Writing your own small text library: length, copy, comparison, search.",
    giris: [
      [
        "The contract of string procedures",
        [
          "It must be clear from the start what a procedure expects in which register, what it returns and what it spoils. In string procedures SI is usually the source, DI the destination and CX the length; the result is returned in AX.",
          "String instructions change SI, DI and CX; if the caller relies on them, the procedure protects them with PUSH/POP. DF is carried between calls, so the procedure sets the direction itself (CLD). If a parameter comes from the stack, it is read through a BP frame and dropped with RET n.",
        ],
        [
          ["Procedure", "Input", "Output", "Spoils"],
          ["uzunluk", "DI = text", "AX = length", "AL, CX, DI"],
          ["kopyala", "SI, DI, CX", "—", "SI, DI, CX"],
          ["esit", "two addresses on the stack", "AX = 1/0", "SI, DI, CX"],
        ],
      ],
      [
        "Try it yourself",
        [
          "A copying procedure must preserve CX. Which operations do you put before and after CLD and REP MOVSB? You can find the solution in the Details section.",
        ],
      ],
    ],
    ayrinti: [
      [
        "Check the solution",
        [
          "At the start store the number with PUSH CX. When REP is finished, CX = 0. POP CX brings the old number back. Now the return address is on top of the stack, so RET returns safely. SI and DI have moved forward and DF has been cleared.",
        ],
      ],
      [
        "Why JCXZ?",
        [
          "In a loop that counts characters, CX is checked before REPNE SCASB is run again: if CX = 0, the string is finished. Without this check REPNE does not run at all but ZF is left over from the previous search; JNE may go the wrong way.",
        ],
      ],
      [
        "A procedure that finds the largest",
        [
          "The procedure has a contract: SI takes the start of the array, CX the number of items, and the result is returned in AL. So that the caller's SI and CX are not spoiled, the procedure puts them on the stack and takes them back in reverse order.",
          "AL starts with the first item and not with 0. If all values were negative, starting with 0 would give a wrong result. The comparison here is unsigned; for signed numbers JLE is needed instead of JBE.",
        ],
      ],
    ],
    terimler: [
      "An agreement about inputs, outputs and registers to be preserved.",
      "Ready procedures such as length, copy and compare.",
    ],
    hatalar: [
      [
        "Thinking that CX is set again after REP",
        "REP leaves CX at 0.",
        "Set or preserve CX for every call.",
      ],
      [
        "Forgetting CLD in a procedure",
        "The caller may have left DF = 1.",
        "CLD before the string instruction.",
      ],
      [
        "Thinking that the MOV that writes the result spoils the flags",
        "MOV does not change flags.",
        "MOV can be used safely between a comparison and a jump.",
      ],
    ],
    gercek: [
      "The 8086 versions of the C functions strlen, memcpy, memset and memcmp were written with exactly these patterns.",
    ],
    notlar: [
      "Start.",
      "DI = 0200h: the text.",
      "CALL: the return address goes to the stack, SP = FFFCh.",
      "DF = 0.",
      "0 is searched for.",
      "CX = FFFFh (as if unlimited).",
      "D, O, S and 0 were scanned: 4 comparisons, CX = FFFBh, DI = 0204h.",
      "NOT CX = 4 (the number of bytes scanned).",
      "The 0 at the end was taken off: CX = 3.",
      "AX = 3: the result.",
      "RET: back, SP = FFFEh.",
      "Jump to the label son: done.",
    ],
  },
};
