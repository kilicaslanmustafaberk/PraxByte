/**
 * C++ temel derslerinin İngilizce anlatımı (0.9.5). Koşullar dersler-en.ts ile aynıdır: yalnız dil
 * denemesinde yüklenir, bir insan henüz gözden geçirmedi.
 */
import type { DersCevirisi } from "./dersCeviri.ts";

export const DERSLER_EN_CPP: Record<string, DersCevirisi> = {
  "cpp.c01-calisma-sirasi": {
    baslik: "Order of execution",
    ozet: "Follow statements running from top to bottom, the semicolon and comment lines.",
    neden:
      "To predict what a program will do, you need to know the order in which its lines run. The first step of debugging is also the question “where is the program now?”.",
    kullanim:
      "You use the rules of execution order and comments every day: while reading code, while adding explanations and while switching off a line for a moment.",
    giris: [
      [
        "From top to bottom",
        [
          "When main is called, the statements in its body run from top to bottom, in the order they are written. The next statement does not start before the current one ends.",
          "Decision and loop structures (if, while) can change this order; you will see them in later lessons. For now every statement runs once and in order.",
        ],
      ],
      [
        "Statements and semicolons",
        [
          "A semicolon marks the end of a statement; the end of the line does not. So two statements can be written on one line, and one statement can spread over several lines.",
          "Writing one statement per line is a good habit because it is easier to read.",
        ],
      ],
      [
        "Comments",
        [
          "A comment is an explanation written for people; the compiler ignores it. Everything from // to the end of the line is a comment. Everything between /* and */ is a comment too, even when it covers several lines.",
          "Comments are used to explain why the code is written that way, or to switch off a line for a moment. Code inside a comment does not run.",
        ],
      ],
      [
        "After return 0;",
        [
          "The return statement ends main. Statements written after it never get their turn. You will see this in the step-by-step trace below.",
        ],
      ],
    ],
    ayrinti: [
      [
        "// inside text is not a comment",
        [
          'The marks // and /* inside double quotes are part of the text and do not start a comment. The line std::cout << "http://ornek.com"; prints the whole address.',
        ],
      ],
      [
        "/* */ cannot be nested",
        [
          "A /* comment ends at the first */ mark. If you write a second /* ... */ inside it, the first */ closes the outer comment and the remaining text is taken as code; you get a compile error.",
          "To switch off a block of code for a moment, putting // at the start of every line is safer; most editors do this with one shortcut.",
        ],
      ],
      [
        "A good comment",
        [
          "A good comment does not repeat what the code does; it says why. x = x + 1; // add one to x is unnecessary; // Update the number of items in the till is meaningful.",
          "Writing the code with clear names is often better than a comment. C++ Core Guidelines: let the code speak, use comments for intent (NL.1, NL.2).",
        ],
      ],
    ],
    terimler: [
      "One step of the program; most statements end with a semicolon.",
      "Explanatory text that the compiler ignores (// or /* */).",
      "The order in which statements run; from top to bottom unless something changes it.",
      "The space at the start of the lines inside a block; it is there for readability.",
    ],
    hatalar: [
      [
        "Expecting code in a comment to run",
        "The compiler ignores the whole of a line that starts with //.",
        "Cross out the comment lines while you predict the output.",
      ],
      [
        "Thinking that every line is a separate statement",
        "The semicolon ends a statement; one line can hold several statements and one statement can take several lines.",
        "Count the semicolons to separate the statements.",
      ],
      [
        "Nesting /* */ comments",
        "The first */ closes the outer comment and the remaining text is taken as code.",
        "Use // to switch lines off for a moment.",
      ],
    ],
    gercek: [
      "Teams read code together; short comments that explain a function and consistent indentation make it faster to understand a program written by someone else.",
      "While looking for a bug, putting the suspicious line inside a comment for a moment is a quick way to see whether the problem comes from it.",
    ],
    notlar: [
      "main started. Line 4 is a comment; the compiler ignores it, so the first statement that runs is on line 5.",
      "The first statement ran.",
      "Lines 6 and 7 are inside a /* */ comment and were skipped. The first statement on line 8 ran.",
      "The second statement on the same line ran. The semicolon separates the statements.",
      "return 0; ended main. Line 10 never gets its turn.",
    ],
  },
  "cpp.c02-veri-turleri": {
    baslik: "Basic data types and value ranges",
    ozet: "Learn int, double, char and bool, how sizes depend on the platform, unsigned numbers and overflow.",
    neden:
      "Not every value is stored in the same way: whole numbers, decimal numbers, characters and true/false information are kept in different types. Choosing the right type decides how correct the result is and which values fit.",
    kullanim:
      "Payment systems choose the type on purpose for amounts, games for positions and sensor software for measurements. A wrong type can cause rounding errors or overflow.",
    giris: [
      [
        "Why do we need types?",
        [
          "A type decides how a value is stored in memory, which range it can have and which operations can be done with it. In C++ the type of every variable is written when it is defined and does not change later.",
        ],
      ],
      [
        "Basic types",
        [
          "The types you will use most at the beginning are below. The size column is for Windows x64 and MSVC; the standard only sets the minimum limits.",
        ],
        [
          [
            "Type",
            "What it holds",
            "Example",
            "Guaranteed by the standard",
            "Windows x64 (MSVC)",
          ],
          [
            "int",
            "Whole number",
            "42, -7",
            "At least 16 bits",
            "4 bytes (32 bits)",
          ],
          [
            "long long",
            "Large whole number",
            "8000000000",
            "At least 64 bits",
            "8 bytes",
          ],
          [
            "double",
            "Decimal number",
            "3.14, -0.5",
            "As precise as float or more",
            "8 bytes, about 15-16 significant digits",
          ],
          [
            "float",
            "Less precise decimal",
            "2.5f",
            "–",
            "4 bytes, about 6-7 significant digits",
          ],
          [
            "char",
            "A single character",
            "'A', '7'",
            "Exactly 1 byte",
            "1 byte",
          ],
          ["bool", "True/false", "true, false", "–", "1 byte"],
        ],
      ],
      [
        "The size depends on the platform",
        [
          'The sizeof operator gives how many bytes a type takes. The output below was produced with MSVC on Windows x64. On 64-bit Linux, long is usually 8 bytes with GCC or Clang; so the assumption that "long is the same everywhere" is wrong.',
          "When an exact width is needed, types such as std::int32_t and std::int64_t from the <cstdint> header are used.",
          "Environment difference: in environments that use WebAssembly (the 32-bit wasm32 target) the values in this table stay the same, but a pointer and std::size_t are 4 bytes instead of 8. Measure with sizeof instead of memorising sizes.",
        ],
      ],
      [
        "Value range and overflow",
        [
          "Every integer type has a smallest and a largest value. std::numeric_limits in the <limits> header gives these limits. A 32-bit int holds values between -2147483648 and 2147483647.",
          "When a signed integer such as int goes past its limit (overflow), the behaviour is undefined: you cannot know the result, and the compiler may change the code by assuming that overflow never happens. Use long long for large values.",
        ],
      ],
      [
        "Signed and unsigned",
        [
          "Unsigned types such as unsigned int do not hold negative values; with the same number of bits they reach larger positive values (between 0 and 4294967295 with 32 bits).",
          "When an unsigned type goes past its limit the result is defined: the value wraps around (modular arithmetic). In a 32-bit unsigned int, 0 - 1 gives 4294967295. This is defined but usually not what you want; the C++ Core Guidelines recommend signed types for arithmetic (ES.102).",
        ],
      ],
    ],
    ayrinti: [
      [
        "bool and char are really numbers",
        [
          "By default a bool value is printed as 1 (true) or 0 (false); if you send std::boolalpha, true and false are printed. When a number is converted to bool, 0 becomes false and every other value becomes true.",
          "A char stores a character as its number code. In the common encoding (ASCII) 'A' is 65, 'a' is 97 and '0' is 48. That is why 'A' + 1 gives 66.",
        ],
      ],
      [
        "Decimal numbers are not stored exactly",
        [
          "A double is stored in base two; many decimal numbers such as 0.1 cannot be shown exactly, so the nearest value is stored. That is why the comparison 0.1 + 0.2 == 0.3 gives false (0). Do not compare decimal numbers with ==; check whether the difference is very small (in the lesson on decisions).",
        ],
      ],
      [
        "C++20 and two's complement",
        [
          "With C++20, storing signed integers in two's complement form became part of the standard; older standards also allowed other forms. This change did not make overflow defined: int overflow is undefined behaviour in C++20 too.",
        ],
      ],
      [
        "The sign of char and other details",
        [
          "Whether plain char is signed or unsigned depends on the compiler (signed in MSVC). Use int instead of char to hold numbers.",
          "The standard does not fix the size of bool and double; on common systems bool is 1 byte and double is 8 bytes. Portable code does not rely on these values; it asks with sizeof when needed.",
        ],
      ],
    ],
    terimler: [
      "The property that decides how a value is stored, its range and its operations.",
      "A number without a fractional part; int, long long.",
      "A decimal number; double, float.",
      "An integer type that does not hold negative values.",
      "A value going past the range of its type; undefined behaviour for signed types.",
      "Behaviour that the standard leaves to the compiler and the compiler documents (for example the size of long).",
    ],
    hatalar: [
      [
        "Assuming that int is 4 bytes everywhere",
        "The standard only guarantees at least 16 bits; long is 4 bytes on Windows and usually 8 bytes on 64-bit Linux.",
        "If you need an exact width use std::int32_t or std::int64_t; ask for the size with sizeof.",
      ],
      [
        "Keeping a large result in an int",
        "int overflow is undefined behaviour; values such as populations over 2 billion or milliseconds do not fit in an int.",
        "Use long long for large whole numbers.",
      ],
      [
        "Trying to go below zero with an unsigned type",
        "When an unsigned value goes below 0 it wraps around and becomes a very large number.",
        "Use int for values that can be negative.",
      ],
      [
        "Comparing decimal numbers with ==",
        "Values such as 0.1 are not stored exactly; small differences break the equality.",
        "Check whether the absolute value of the difference is below a very small threshold.",
      ],
    ],
    gercek: [
      "Banking software often keeps amounts as whole numbers of cents instead of double; this way rounding differences such as 0.1 + 0.2 do not add up.",
      "In 1996 the first flight of the Ariane 5 rocket failed because of a software error: a 64-bit decimal value did not fit when it was converted to a 16-bit signed integer. The choice of type and range is critical in real systems.",
    ],
    notlar: [
      "Variables of four different types will be defined.",
      "adet is a whole number (int).",
      "fiyat is a decimal number (double). The decimal separator is a dot.",
      "harf is a single character (char); it is written with single quotes.",
      "indirim is a true/false value (bool).",
      "adet * fiyat: an int multiplied by a double gives a double (37.5). The char is printed as a letter and the bool as 1.",
      "The program ended.",
    ],
  },
  "cpp.c02-sabitler": {
    baslik: "Constants",
    ozet: "Define values that do not change with const and constexpr; avoid magic numbers.",
    neden:
      "Some values must not change while the program runs: a tax rate, the number of hours in a day, the capacity of a class. Defining them as constants keeps them from being changed by mistake and makes the code readable.",
    kullanim:
      "In real programs tax rates, conversion factors, array sizes and limits are defined as constants in one place; when they have to change, a single line is edited.",
    giris: [
      [
        "Literals",
        [
          "Values written directly in the code are called literals. The way each one is written shows its type.",
        ],
        [
          ["Written as", "Type", "Note"],
          ["42", "int", "Whole number"],
          ["3.14", "double", "Decimal number written with a dot"],
          ["2.5f", "float", "The f at the end makes it a float"],
          ["'A'", "char", "Single quotes, one character"],
          ['"Merhaba"', "string literal", "Double quotes"],
          ["true, false", "bool", "True, false"],
          ["10u", "unsigned int", "The u at the end makes it unsigned"],
          ["1'000'000", "int", "Since C++14, ' separates the digits"],
        ],
      ],
      [
        "const",
        [
          "A variable defined with const (constant) cannot be given a new value after its first value; trying to assign is a compile error. That is why a const variable must be initialised when it is defined.",
          "A const value can be decided while the program runs: for example a value that is calculated from a number the user enters and never changes again can be const.",
        ],
      ],
      [
        "constexpr",
        [
          "The value of something defined with constexpr (constant expression) must be known at compile time. It is the best choice for constants that are known for certain, such as constexpr int GUN_SAATI = 24; the compiler can use the value directly in calculations.",
          "Short rule: use constexpr if the value is known while you write the program; use const if it is decided at run time but does not change afterwards. C++ Core Guidelines Con.5 recommends this distinction.",
        ],
      ],
      [
        "Avoid magic numbers",
        [
          "Someone who reads the line fiyat * 1.20 cannot know what 1.20 is. Numbers whose meaning is not written are called magic numbers.",
          "Writing the same number as a named constant (constexpr double KDV_CARPANI = 1.20;) explains the code; if the rate changes, only one line is edited.",
        ],
      ],
    ],
    ayrinti: [
      [
        "constexpr cannot be initialised with a run-time value",
        [
          "A constexpr variable cannot be initialised with something whose value cannot be calculated during compilation. In the example below n is an ordinary variable, so the constexpr line gives a compile error; with const it would compile.",
        ],
      ],
      [
        "Naming habits",
        [
          "There are two common ways to write constants: ALL_CAPITALS (KDV_ORANI) or camel case with a leading k (kKdvOrani). What matters is using one habit consistently in a project. These lessons use capitals.",
        ],
      ],
      [
        "The old way: #define",
        [
          "In old C and C++ code you may see preprocessor macros such as #define KDV 0.20. A macro has no type, does not follow scope rules and makes error messages confusing. Modern C++ uses const or constexpr for constants (Core Guidelines ES.31).",
        ],
      ],
      [
        "The type of an integer literal",
        [
          "If an integer literal does not fit in an int, the compiler chooses a larger type that fits: 3000000000 becomes long long on Windows. Even so, define a variable that holds large values as long long explicitly.",
        ],
      ],
    ],
    terimler: [
      "A value written directly in the code (42, 3.14, 'A').",
      "A name whose value does not change after it is initialised (const, constexpr).",
      "An expression whose value can be calculated at compile time.",
      "A number buried in the code without its meaning.",
      "A preprocessor substitution defined with #define; it has no type.",
    ],
    hatalar: [
      [
        "Defining a const variable without initialising it",
        "A const variable cannot be assigned later; its first value must be given in the definition.",
        "Define it as const int LIMIT = 100;.",
      ],
      [
        "Initialising constexpr with a run-time value",
        "The value of a constexpr must be known during compilation.",
        "Use const if the value is decided while the program runs.",
      ],
      [
        "Writing the same number in many places",
        "When the value changes it is easy to forget one place, and the meaning of the number is not visible.",
        "Define the number once as a named constant and use its name everywhere.",
      ],
      [
        "Separating digits with dots",
        "In C++ a dot is the decimal separator; 1.000.000 is not a valid number.",
        "Use ' to separate digits: 1'000'000 (C++14 and later).",
      ],
    ],
    gercek: [
      "When the tax rate changes, a well-written invoice program updates a single constant. In programs where the rate is buried as a number in hundreds of places, some places are forgotten and wrong invoices are issued.",
      "In embedded systems (for example the controller of a washing machine) timeouts and pin numbers are defined as constexpr constants; the compiler puts them directly into the machine code.",
    ],
    notlar: [
      "The program started.",
      "SAAT_UCRETI is a constexpr constant; its value is known during compilation and cannot be changed.",
      "The second constant.",
      "gun is an ordinary variable; it can change.",
      "150 * 8 * 5 = 6000. The names of the constants show clearly what the calculation multiplies.",
      "The result was printed.",
      "The program ended.",
    ],
  },
  "cpp.c02-cin": {
    baslik: "User input with cin",
    ozet: "Learn to read numbers and characters from the keyboard with cin and >>, and the effect of spaces and bad input.",
    neden:
      "A program that works only with fixed values gives the same result every time. Taking data from the user lets the same program solve different problems with different inputs.",
    kullanim:
      "Calculators, command-line tools and exam systems read data from the keyboard or from the output of another program. In programming contests the input is almost always read with std::cin.",
    giris: [
      [
        "Reading from the keyboard",
        [
          "std::cin (character input) is the input stream that comes from the <iostream> header. The >> operator (extraction operator) reads a value from the stream and writes it to the variable on its right: std::cin >> yas;",
          "When the program reaches this line it stops and waits for the user to type a value and press Enter. Writing a prompt that tells the user what to type before reading is a good habit.",
        ],
      ],
      [
        "What you see and what the program prints",
        [
          "In a real console the 16 and the Enter that you type also appear on the screen. The “Screen output” boxes in the lessons show only what the program itself prints; what is typed on the keyboard is given in a separate box. In the questions that ask you to predict the output, you also write only what the program prints.",
        ],
      ],
      [
        "More than one value",
        [
          "Several values can be read in one line: std::cin >> a >> b; The values go to the variables from left to right, in the order they are written.",
          "Before it starts to read, >> skips spaces, tabs and line ends. So the result is the same whether the user types “3 8”, or types 3, presses Enter and then types 8.",
        ],
      ],
      [
        "Why the type matters",
        [
          "The text that is read is interpreted by the type of the variable. If 7.5 is typed while reading an int, only 7 is read; the .5 part stays in the stream and goes to the next read. In the example below b reads the remaining .5 as 0.5; the 2 typed by the user is never read.",
        ],
      ],
    ],
    ayrinti: [
      [
        "If a letter is typed where a number is expected",
        [
          "If abc is typed where an int is expected, the read fails. Since C++11, 0 is written to the variable in this case and std::cin enters the fail state. Later reads from a stream in the fail state do nothing; the variables keep their old values.",
          "That is why you should check whether the input was read successfully. You will see this in the lesson on decisions with the form if (std::cin >> sayi).",
        ],
      ],
      [
        "Reading a character",
        [
          "When a char variable is read with >>, spaces are skipped and the first character that is not a space is read. To read text that contains spaces, or a whole line, you need std::string and std::getline; they are covered in the module on arrays and text.",
        ],
      ],
      [
        "Input arrives line by line",
        [
          "What is typed in the console is sent to the program all at once when Enter is pressed. If the user types extra values on one line, the rest waits in the stream and the next >> reads it.",
        ],
      ],
    ],
    terimler: [
      "The source that data is read from; std::cin reads from the keyboard.",
      "The >> operator; it reads a value from the stream and writes it to a variable.",
      "The message that tells the user what to enter.",
      "Space, tab and line end; >> skips them before reading.",
      "The state a stream enters after a failed read; it stops later reads.",
    ],
    hatalar: [
      [
        "Using << with std::cin",
        "<< is the output operator; it cannot be used with std::cin and gives a compile error.",
        "While reading, the arrow points to the variable: std::cin >> x;",
      ],
      [
        "Using the value before reading it",
        "The lines of the program run in order; a calculation before the reading line uses the old value of the variable.",
        "Read first, then calculate.",
      ],
      [
        "Assuming that the input is always correct",
        "The user may type a letter or a decimal number; the read fails or stops halfway.",
        "Later we will check the read with if; for now write clearly in the prompt what is expected.",
      ],
      [
        "Not writing a prompt",
        "The program waits but the user does not know what to type; the program looks frozen.",
        "Write a short prompt before every read.",
      ],
    ],
    gercek: [
      "In programming contests and automatic grading systems the input is sent from a file to the standard input of the program; the program reads with std::cin and answers with std::cout. Even an extra prompt can make the answer count as wrong.",
      "Cashier screens, ticket machines and terminal applications catch a wrong input and ask again when they take numbers from the user; reading without a check can lead to a transaction with the wrong amount.",
    ],
    notlar: [
      "The program started. The user will type 12 30 and press Enter.",
      "saat was initialised with 0 (so that it has a safe value even before reading).",
      "dakika was initialised with 0 too.",
      "The prompt was printed; the user knows what to enter.",
      "The program waited here. 12 was read into saat, and after skipping the space, 30 into dakika.",
      "toplam = 12 * 60 + 30 = 750.",
      "The result was printed.",
      "The program ended.",
    ],
  },
};
