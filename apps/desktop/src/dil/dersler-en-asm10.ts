/**
 * Assembly eğitiminin kesme, port, hizmet ve makine kodu derslerinin İngilizce anlatımı (0.9.5).
 * Koşullar dersler-en.ts ile aynıdır: yalnız dil denemesinde yüklenir, bir insan henüz gözden geçirmedi.
 */
import type { DersCevirisi } from "./dersCeviri.ts";

export const DERSLER_EN_ASM10: Record<string, DersCevirisi> = {
  "asm8086.a16-kesme": {
    baslik: "Interrupts and the interrupt table",
    ozet: "Learn what is pushed on an interrupt, the interrupt pointer table, the reserved types and returning with IRET.",
    neden:
      "Events such as a key press, a timer running out or a division by zero can interrupt the flow of a program at any moment. Without knowing what the processor saves at that moment and where it goes, you cannot write a driver, an operating system or a debugger.",
    kullanim:
      "Hardware drivers, timer and keyboard routines, operating system calls, breakpoints of debuggers.",
    giris: [
      [
        "Interrupt: a procedure call that cuts in",
        [
          "An interrupt means that the processor finishes the current instruction and then moves to another procedure. As with CALL the return address is saved; the difference is that the flags are saved too and the address of the procedure is read from a table.",
          "Every interrupt has a type between 0 and 255. The processor reads 4 bytes from the address type × 4: the low word is the new IP and the high word the new CS. This table of 256 entries is the interrupt pointer table, and it fills the first 1024 bytes of memory (0000:0000–0000:03FF).",
        ],
        [
          ["Type", "Event", "Source"],
          ["0", "Divide error", "The result of DIV/IDIV did not fit"],
          ["1", "Single step", "TF = 1, after every instruction"],
          ["2", "NMI", "External signal that cannot be masked"],
          ["3", "Breakpoint", "INT 3 with a single byte"],
          ["4", "Overflow", "INTO and OF = 1"],
          ["5–31", "Reserved for Intel", "Should not be used"],
          ["32–255", "Free for users", "Hardware or software interrupts"],
        ],
      ],
      [
        "The order at the moment of an interrupt",
        [
          "1) The flags are pushed. 2) IF and TF are cleared. 3) CS is pushed. 4) IP is pushed (the address of the next instruction). 5) IP and CS are loaded from the table. SP decreases by 6 in total.",
          "The procedure ends with IRET (interrupt return): IP, CS and the flags are taken back in this order, and the program goes on from where it was interrupted. RET cannot be used, because it takes back only IP.",
        ],
      ],
      [
        "Try it yourself",
        [
          "In which four bytes is the vector for INT 21h? Is this alone enough to run a DOS service? You can find the solution in the Details section.",
        ],
      ],
    ],
    ayrinti: [
      [
        "Check the solution",
        [
          "21h × 4 = 84h. The physical addresses 00084h and 00085h hold the offset, the next two bytes the segment. A place in the table does not mean that a procedure is installed. There is no ready DOS in the lab.",
        ],
      ],
      [
        "External interrupts: INTR and NMI",
        [
          "The INTR line usually comes from the 8259A interrupt controller and is ignored while IF = 0 (it can be masked). The NMI line is not affected by IF; it is for serious events such as a loss of power. The checker of these lessons has no external hardware; only software interrupts with INT and INTO work.",
          "If an interrupt procedure is going to change registers that the interrupted program uses, it saves them on the stack first: the interrupted program does not know that it was interrupted.",
        ],
      ],
      [
        "The limits of the teaching model",
        [
          "In this app the table is not in real memory but in the virtual memory of the checker; the value of a code label is not a byte offset but the position of the instruction. The IP written to the stack is this position too. Writing to the table, the layout of the stack and the behaviour of IRET are the same as in Intel's definition. The single-step interrupt (TF) and the divide error interrupt are not run; the checker reports them with an error message.",
        ],
      ],
    ],
    terimler: [
      "Moving to a procedure by cutting into the flow; afterwards the program goes on from where it stopped.",
      "256 entries at 0–3FFh that hold IP and CS for every type.",
      "The number of an interrupt from 0 to 255; it selects the entry of the table.",
      "Takes IP, CS and the flags back from the stack.",
      "While it is 0, requests on the INTR line are ignored.",
    ],
    hatalar: [
      [
        "Taking the address in the table for the type number",
        "Type 21h → [21h] is written.",
        "Every entry has 4 bytes: the address is type × 4 = 84h.",
      ],
      [
        "Ending an interrupt procedure with RET",
        "It is confused with CALL.",
        "Use IRET; the interrupt also saved the flags and CS.",
      ],
      [
        "Not saving registers in the procedure",
        "Nobody knows what the interrupted program was using at that moment.",
        "Save every register that you change with PUSH and take it back with POP before IRET.",
      ],
    ],
    gercek: [
      "On IBM PC compatible computers the timer produces about 18.2 interrupts per second; the system clock is counted in the procedure of this interrupt.",
    ],
    notlar: [
      "Start.",
      "The IP word of the entry for type 60h (60h × 4 = 0180h) was set to the label yordam.",
      "The CS word (0182h) is 0.",
      "AX = 5.",
      "STI: IF = 1, external interrupts are allowed.",
      "INT 60h: flags, CS and IP to the stack (SP FFFEh → FFF8h); IF = 0; moved to the procedure.",
      "Procedure: DX = SP = FFF8h. Three words are on the stack.",
      "INC AX: AX = 6.",
      "IRET: IP, CS and the flags are back; SP = FFFEh, IF is 1 again.",
      "JMP son: the program ends.",
    ],
  },
  "asm8086.a16-int": {
    baslik: "INT, INTO and single step",
    ozet: "Learn software interrupts, the interrupt on overflow (INTO) and single stepping with the trap flag (TF).",
    neden:
      "A software interrupt lets a program call a service whose address it does not know (e.g. the operating system's procedure for opening files) through the table. INTO checks for overflow after an operation with a single byte; TF is the basis of debuggers.",
    kullanim:
      "Operating system calls, checking for overflow, breakpoints and single steps in debuggers.",
    giris: [
      [
        "INT n, INTO and IRET",
        [
          "INT n (n = 0–255) raises the interrupt of type n at once. INT 3 is encoded in a single byte; debuggers write it in place of any instruction to set a breakpoint.",
          "INTO (interrupt on overflow) raises the interrupt of type 4 only when OF = 1; with OF = 0 it does nothing. It is written right after an arithmetic operation.",
        ],
      ],
      [
        "Single step (TF)",
        [
          "While TF (trap flag) = 1, the processor raises interrupt type 1 after every instruction. The procedure shows the registers of the interrupted program and returns with IRET; so the program is followed instruction by instruction.",
          "The 8086 has no instruction that changes TF directly: the flags are put on the stack with PUSHF, OR 0100h is applied to the word, and it is loaded back with POPF. TF is cleared when an interrupt starts, so the single-step procedure itself does not run step by step.",
        ],
      ],
      [
        "Try it yourself",
        [
          "1 is added to AL = 7Fh. What does INTO do after that? What would change if you started with 0FFh? You can find the solution in the Details section.",
        ],
      ],
    ],
    ayrinti: [
      [
        "Check the solution",
        [
          "The first sum is 80h. The signed 127 + 1 overflows, OF = 1, and INTO asks for interrupt type 4. The second sum is 00h. CF = 1, but −1 + 1 fits, so OF = 0. INTO goes on with the normal flow. The lab stops a jump to a vector that is not defined.",
        ],
      ],
      [
        "The limit of the checker",
        [
          "If TF is set to 1, the checker of this app does not run the single-step interrupt; it reports this with a message. The effect of single steps is only described in this lesson.",
          "If INT is used with a type that has no procedure in the table, the checker stops. On a real PC that entry of the table may hold an address set by the BIOS or DOS; here there is none (see Services of the teaching environment).",
        ],
      ],
    ],
    terimler: [
      "An interrupt raised from inside a program.",
      "Interrupt type 4 if OF = 1.",
      "While it is 1, interrupt type 1 after every instruction; single step.",
      "A place where a debugger stops the program; with INT 3.",
    ],
    hatalar: [
      [
        "Writing INTO before the operation",
        "The check is thought to protect the operation.",
        "INTO looks at the current OF: write it after the operation.",
      ],
      [
        "Writing the address in the table as the operand of INT",
        "INT 84h is confused with INT 21h.",
        "The operand is the type; the address is type × 4.",
      ],
      [
        "Thinking that INTO looks at CF",
        "Overflow and carry are confused.",
        "INTO looks at signed overflow (OF).",
      ],
    ],
    gercek: [
      "DOS programs open files, write to the screen and end the program with INT 21h; the service is chosen by the number in the register AH.",
    ],
    notlar: [
      "Start.",
      "Entry for type 4 (4 × 4 = 10h): IP = tasma.",
      "CS = 0.",
      "AL = 7Fh (+127).",
      "7Fh + 1 = 80h: signed +128 does not fit → OF = 1.",
      "INTO: OF = 1 → interrupt type 4; SP decreases by 6.",
      "Procedure: BL = FFh (sign of the overflow).",
      "IRET: back to the line after INTO, SP is FFFEh again.",
      "JMP son.",
    ],
  },
  "asm8086.a16-port": {
    baslik: "IN, OUT and ports",
    ozet: "Learn the separate I/O address space, the forms of IN and OUT, large ports with DX and the polling loop.",
    neden:
      "Devices such as the keyboard, serial port, printer and timer do not talk through memory but through separate addresses called ports. A driver or embedded program reads status from these ports and writes commands to them.",
    kullanim:
      "Device drivers, embedded systems, the BIOS, controlling the speaker and serial port of old PCs.",
    giris: [
      [
        "A separate address space",
        [
          "The 8086 has an input/output (I/O) address space separate from memory: 65536 byte ports. Port 60h and memory [60h] are different places; only IN and OUT reach ports.",
          "IN accumulator, port: reads from the port into AL (byte) or AX (word). OUT port, accumulator: writes AL or AX to the port. No other data register is possible.",
          "The number of the port is either an immediate byte (0–255) or DX (0–65535). A port above 255 is loaded into DX first.",
        ],
        [
          ["Form", "Valid?", "Why"],
          ["IN AL, 60h", "Yes", "Byte, immediate port"],
          ["IN AX, DX", "Yes", "Word, port in DX"],
          ["OUT 61h, AL", "Yes", "First the port, then the data"],
          ["IN AL, 3F8h", "No", "An immediate port cannot be above 255"],
          ["IN BL, 60h", "No", "Data only in AL or AX"],
          ["OUT DX, BX", "No", "Data only in AL or AX"],
        ],
      ],
      [
        "Try it yourself",
        [
          "A single byte is to be read from port 03F8h. Why is the form with a constant port not enough? You can find the solution in the Details section.",
        ],
      ],
    ],
    ayrinti: [
      [
        "Check the solution",
        [
          "The port number inside the instruction has 8 bits and can be at most 0FFh. For 03F8h the number is first put into DX. IN AL, DX takes one byte. PraxByte uses virtual ports and does not connect to the serial device of the computer.",
        ],
      ],
      [
        "Virtual ports: what happens in this app?",
        [
          "The checker of this app does not reach real hardware. IN reads the values given in the starting data of the question one after the other (and then repeats the last one); reading from a port without a value gives an error. What OUT writes is only recorded. The meanings of port numbers on a real PC (e.g. 61h, 3F8h) are only examples.",
          "On a real system every read of a port gives the current state of the device; two reads of the same port can give different results. That is why polling is done with a loop.",
        ],
      ],
      [
        "Polling or interrupts",
        [
          "With polling the processor reads the status bit in a loop and waits. With interrupts the device reports over the INTR line when it is ready; meanwhile the processor does other work. The interrupt procedure tells the device with an OUT to take back its request.",
        ],
      ],
      [
        "Switching lights on one after the other",
        [
          "Let eight lamps be connected to the virtual port number 60h; every bit is one lamp. The program switches the lamps on one after the other by shifting a single 1 to the left. The values 1, 2, 4 and 8 go to the port.",
          "OUT works only with AL or AX, so the value is kept in AL. In a real circuit you have to wait between two writes; otherwise the change is too fast for the eye.",
        ],
      ],
    ],
    terimler: [
      "The address of a device in the I/O address space.",
      "AL or AX; IN/OUT move data only through them.",
      "Reading a status bit in a loop and waiting.",
      "Changing a few bits while keeping the others.",
    ],
    hatalar: [
      [
        "Writing IN AL, 3F8h",
        "The port number is taken for a memory address.",
        "For a port above 255 use MOV DX, 3F8h and IN AL, DX.",
      ],
      [
        "Writing OUT AL, 61h",
        "It is confused with the order of MOV (destination, source).",
        "OUT port, data: OUT 61h, AL.",
      ],
      [
        "Writing without reading the port",
        "You want to change a single bit, but the other bits are cleared.",
        "Read, change with a mask, write.",
      ],
    ],
    gercek: [
      "On IBM PC compatibles the keyboard controller uses the ports 60h and 64h; the status bit of 64h shows that data is ready. This belongs to the hardware of the PC and is not in Intel's 8086 documentation; here it is only an example.",
    ],
    notlar: [
      "Start.",
      "IN AL, 61h: AL = 30h (the starting value of the virtual port).",
      "OR AL, 03h: bits 0 and 1 were switched on, AL = 33h.",
      "OUT 61h, AL: 33h was written to the port.",
      "DX = 03F8h: a port above 255.",
      "AL = 41h ('A').",
      "OUT DX, AL: 41h was written to port 03F8h.",
    ],
  },
  "asm8086.a16-hizmet": {
    baslik: "Services of the learning environment",
    ozet: "Tell processor instructions apart from DOS and BIOS services; set up and call your own service procedure.",
    neden:
      "Most Assembly examples write to the screen with calls such as INT 21h. These are not 8086 instructions but procedures that DOS or the BIOS put into the table. If you do not separate the two, you cannot understand why code stops working when the environment changes (another operating system, an embedded board, this app).",
    kullanim:
      "Reading old DOS programs, building your own service table on embedded systems, understanding the idea of system calls.",
    giris: [
      [
        "Processor instruction and service of the environment",
        [
          "For the instruction INT 21h the processor does only this: it saves the flags, CS and IP and goes to the procedure at address 84h of the table. Writing to the screen, opening a file or ending the program is the job of that procedure; DOS loads it.",
          "So the same INT 21h writes to the screen on a PC with DOS; on a board without DOS or in this app it can do nothing. Giving the number of the service in AH is a rule of DOS too and not of the processor.",
        ],
        [
          ["Layer", "Example", "Defined by"],
          [
            "Processor instruction",
            "MOV, ADD, IN, INT n",
            "Intel's 8086 documentation",
          ],
          [
            "BIOS service",
            "INT 10h, INT 16h",
            "The BIOS of the PC manufacturer",
          ],
          ["DOS service", "INT 21h, AH = 09h", "MS-DOS"],
          ["This app", "None", "Only your own code fills the table"],
        ],
      ],
      [
        "How do you write a service in PraxByte?",
        [
          "The checker of PraxByte has no DOS, BIOS or real screen, and it does not pretend to. If you need a service, you write the procedure yourself, register it in the table and call it with INT. So you see how operating systems build a service call.",
          "Instead of a screen a virtual port (e.g. E9h) is used: the values written with OUT are recorded and read by the tests.",
        ],
      ],
      [
        "Try it yourself",
        [
          "A teaching service adds 10 to BX for AH = 2. What happens if the same service is called twice with BX = 7? You can find the solution in the Details section.",
        ],
      ],
    ],
    ayrinti: [
      [
        "Check the solution",
        [
          "Set the service number to 2 before every call. After the first return you read 17, after the second 27. This behaviour is defined by the procedure in the lesson. The instruction INT itself does not add anything.",
        ],
      ],
      [
        "Why is DOS not imitated?",
        [
          "Imitating INT 21h would give the impression that the processor can write to the screen, and only a few of the hundreds of DOS services could be imitated correctly. This app checks only the behaviour that Intel defines (decision K37).",
          "For anyone who wants to try a real DOS environment, an emulator such as DOSBox is a separate tool; it is not part of these lessons.",
        ],
      ],
    ],
    terimler: [
      "A program calls a procedure offered by the environment with INT.",
      "Basic hardware services that are ready in the ROM on the mainboard of a PC.",
      "Code that goes to the right sub-procedure depending on the number of the service.",
    ],
    hatalar: [
      [
        "Taking INT 21h for a processor instruction",
        "Most examples use DOS.",
        "The processor only goes to the table; DOS provides the service.",
      ],
      [
        "Putting the service number into AH after INT",
        "The order does not seem important.",
        "The procedure reads AH at the start: first MOV AH, then INT.",
      ],
      [
        "Assuming that all registers stay the same after a service",
        "The call seems only to write to the screen.",
        "A service can write a result or status into a register. Save values that you need after the call, and check in its description which registers change.",
      ],
    ],
    gercek: [
      "Modern operating systems use the same idea: the old 32-bit call of Linux was INT 80h; the number of the service is given in the register EAX.",
    ],
    notlar: [
      "Start.",
      "Entry for type 70h (70h × 4 = 01C0h): IP = hizmet.",
      "CS = 0.",
      "BX = 0.",
      "AH = 1: service 1 was chosen.",
      "INT 70h: moved to the procedure.",
      "CMP AH, 1: equal.",
      "JNE does not jump.",
      "INC BX: BX = 1.",
      "IRET: back to the line after the call.",
      "AH = 2: service 2.",
      "INT 70h.",
      "CMP AH, 1: not equal.",
      "JNE iki: jumped.",
      "ADD BX, 10: BX = 11.",
      "IRET.",
      "JMP son.",
    ],
  },
  "asm8086.a17-makine": {
    baslik: "Reading machine code",
    ozet: "Encode and decode simple MOV and ADD instructions with the opcode, the D and W bits, the MOD-REG-R/M byte and immediate bytes.",
    neden:
      "What an assembler produces is bytes. To read a memory dump in a debugger, to understand from its bytes what a program does or to calculate how many bytes the code takes, you need to know how instructions are encoded.",
    kullanim:
      "Reading memory dumps in a debugger, reverse engineering, problems with limited room such as a boot sector, writing assemblers and emulators.",
    giris: [
      [
        "The format of an instruction",
        [
          "8086 instructions have 1–6 bytes. In most of them the first byte consists of a 6-bit opcode and the bits D (direction) and W (word). W = 1 is a word operation, W = 0 a byte operation. If D = 1, the REG field in the second byte is the destination, if D = 0 the source.",
          "The second byte has the form MOD(2) REG(3) R/M(3). With MOD = 11, R/M is a register too. After it come the displacement and the immediate value, if there are any; in 16-bit values the low byte is written first.",
        ],
        [
          ["Code", "W = 1", "W = 0"],
          ["000", "AX", "AL"],
          ["001", "CX", "CL"],
          ["010", "DX", "DL"],
          ["011", "BX", "BL"],
          ["100", "SP", "AH"],
          ["101", "BP", "CH"],
          ["110", "SI", "DH"],
          ["111", "DI", "BH"],
        ],
      ],
      [
        "Examples",
        [
          "MOV register, immediate uses a short form: 1011 W rrr followed by the data. MOV BX, 012Ch → BB 2C 01 (B8 + 3, low byte 2C, high byte 01).",
          "MOV AX, BX → 89 D8: 89h = 100010 0 1 (D = 0, W = 1); D8h = 11 011 000 (MOD register, REG = BX source, R/M = AX destination). ADD AX, BX uses the same second byte with 01h: 01 D8.",
        ],
      ],
      [
        "Try it yourself",
        [
          "The bytes B8 34 12 start at address 0100h. What are the destination, the value and the next offset? You can find the solution in the Details section.",
        ],
      ],
    ],
    ayrinti: [
      [
        "Check the solution",
        [
          "B8 is the code for loading a 16-bit constant into AX. The low byte is 34h and the high byte 12h, so AX = 1234h. Three bytes are used, and the next offset is 0103h.",
        ],
      ],
      [
        "Several codes for one instruction",
        [
          "MOV AX, BX can be encoded as 89 D8 (D = 0) and as 8B C3 (D = 1); both are correct. Which one is chosen depends on the assembler. The questions of this lesson use the form with D = 0.",
          "In forms with a memory operand MOD and R/M together choose the addressing mode (e.g. [BX+SI+disp]) (Table 4-10). This lesson asks only about register mode and immediate values.",
        ],
      ],
    ],
    terimler: [
      "The bytes that the processor runs.",
      "The bits that state the kind of instruction.",
      "Whether REG is the destination or the source, and whether it is a byte or a word.",
      "The second byte, which encodes the operands and the addressing mode.",
    ],
    hatalar: [
      [
        "Reading a 16-bit value with the high byte first",
        "Numbers are written from left to right.",
        "The 8086 is little-endian: BB 2C 01 → 012Ch.",
      ],
      [
        "Taking REG for the destination every time",
        "In Assembly the destination is on the left.",
        "Look at bit D: with D = 0 REG is the source.",
      ],
      [
        "Decoding without looking at W",
        "The code 000 can be AX or AL.",
        "W first: 1 is a word register, 0 a byte register.",
      ],
    ],
    gercek: [
      "Debuggers (e.g. DEBUG in DOS) turn a memory dump back into instructions with these tables; this is called disassembly.",
    ],
    notlar: [
      "Start.",
      "BB 2C 01: 1011 1 011 → MOV BX, immediate; the data is 012Ch. BX = 012Ch.",
      "89 D8: MOV, D = 0, W = 1; 11 011 000 → AX ← BX. AX = 012Ch.",
      "01 D8: ADD, the same second byte → AX ← AX + BX = 0258h.",
      "04 05: ADD AL, immediate 8 bits → AL = 58h + 5 = 5Dh, AX = 025Dh.",
    ],
  },
  "asm8086.a17-sinir": {
    baslik: "8086 limits and later x86 differences",
    ozet: "Recognise registers, instructions and forms of later processors and rewrite them with 8086 instructions.",
    neden:
      "Most Assembly examples on the Internet are for the 80386 and later. Code that uses a register or form that the 8086 does not have is rejected by the assembler or assembled for the wrong processor. If you know the differences, you can convert an example to the 8086.",
    kullanim:
      "Reading and porting old source code, embedded systems compatible with the 8086/8088, choosing the right processor in emulators.",
    giris: [
      [
        "What the 8086 does not have",
        [
          "Its registers have 16 bits: there are no 32-bit names such as EAX and ESI (80386), no FS and GS (80386), no R8–R15 and RAX (64 bits).",
          "Some forms came later: a constant shift count above 1 (SHL AX, 4), pushing a constant (PUSH 5), IMUL with a constant (IMUL AX, BX, 3), PUSHA/POPA, ENTER/LEAVE, BOUND (80186); MOVZX/MOVSX and IMUL AX, BX with two registers (80386).",
        ],
        [
          ["Later x86", "For the 8086"],
          ["SHL AX, 4", "MOV CL, 4 / SHL AX, CL"],
          ["PUSH 1234h", "MOV DX, 1234h / PUSH DX"],
          ["MOVZX AX, BL", "MOV AL, BL / MOV AH, 0"],
          ["PUSHA", "PUSH AX, PUSH CX, … one by one"],
          ["IMUL AX, BX, 3", "MOV AX, 3 / IMUL BX (DX changes too)"],
        ],
      ],
      [
        "Try it yourself",
        [
          "Which two moves can replace MOVZX AX, BL on the 8086? You can find the solution in the Details section.",
        ],
      ],
    ],
    ayrinti: [
      [
        "Check the solution",
        [
          "First copy the low byte with MOV AL, BL. Clear the high byte with MOV AH, 0. If BL = 0FFh, AX becomes 00FFh. This is a zero extension. Both MOVs keep the flags.",
        ],
      ],
      [
        "The directive CPU 8086",
        [
          "Writing CPU 8086 in NASM tells the assembler to allow only 8086 instructions (A17 Directives). The checker of this app also reports forms of later processors with a separate message.",
          "Later processors can run 8086 code; the reverse is not true.",
        ],
      ],
      [
        "New instructions written for the 8086",
        [
          "Most examples that you find on the Internet are for newer processors. The lines below are not valid on the 8086; next to them is a form for the 8086 that does the same job.",
          "Watch the side effects when you convert: if you use AX instead of PUSH 5, the old value of AX is lost; if you use CL instead of a constant shift, CL changes.",
        ],
        [
          ["Later processors", "For the 8086"],
          ["push 5", "mov ax, 5 / push ax"],
          ["shl ax, 3", "mov cl, 3 / shl ax, cl"],
          ["movzx ax, bl", "mov al, bl / mov ah, 0"],
          ["movsx ax, bl", "mov al, bl / cbw"],
          ["imul ax, bx, 10", "mov ax, 10 / imul bx"],
        ],
      ],
    ],
    terimler: [
      "A new processor can run the code of an old one.",
      "Widening a small value by setting its upper bits to 0.",
      "A constant number written in the instruction; on the 8086 only 1.",
    ],
    hatalar: [
      [
        "Writing SHL AX, 4",
        "It is seen in modern examples.",
        "MOV CL, 4 and SHL AX, CL.",
      ],
      [
        "Using CBW instead of MOVZX",
        "Both widen a value.",
        "CBW extends the sign; for a zero extension set AH = 0.",
      ],
      [
        "Using the name of a 32-bit register",
        "The example was written for 32 bits.",
        "The 8086 has only 16-bit registers; a 32-bit number needs two (DX:AX).",
      ],
    ],
    gercek: [
      "PCs still start in real mode, which is compatible with the 8086; that is why bootloaders begin with 16-bit code.",
    ],
    notlar: [
      "Start.",
      "AX = 5.",
      "CL = 3: the shift count.",
      "SHL AX, CL: 5 × 8 = 40 = 28h (instead of SHL AX, 3).",
      "DX = 1234h.",
      "PUSH DX: 1234h to the stack (instead of PUSH 1234h); SP = FFFCh.",
      "BL = C8h.",
      "AL = BL.",
      "AH = 0: AX = 00C8h (instead of MOVZX AX, BL).",
    ],
  },
};
