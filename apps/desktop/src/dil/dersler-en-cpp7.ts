/**
 * C++ eğitiminin tablo, karakter, satır okuma ve ileri fonksiyon derslerinin İngilizce anlatımı (0.9.5). Koşullar
 * dersler-en.ts ile aynıdır: yalnız dil denemesinde yüklenir, bir insan henüz gözden geçirmedi.
 */
import type { DersCevirisi } from "./dersCeviri.ts";

export const DERSLER_EN_CPP7: Record<string, DersCevirisi> = {
  "cpp.c06-cok-boyutlu-diziler": {
    baslik: "Multidimensional arrays",
    ozet: "Learn two-dimensional arrays accessed by row and column, row and column totals with nested loops and row-by-row layout in memory.",
    neden:
      "Much data has the form of a table: the daily sales of branches, the seats in a cinema, a game board. A two-dimensional array is a table reached with a row number and a column number.",
    kullanim:
      "Game boards such as chess and minesweeper, weekly timetables, pixel grids and tables of sales by branch and day are kept in two-dimensional arrays.",
    giris: [
      [
        "Row and column",
        [
          "The definition int satis[2][3]; is a table of 2 rows and 3 columns: 6 elements in all. The first square bracket chooses the row, the second the column. satis[1][2] is the third element of the second row. Both indexes start at 0.",
          "When initializing, each row is written in its own braces.",
        ],
        [
          ["", "Column 0", "Column 1", "Column 2"],
          ["Row 0", "4", "7", "2"],
          ["Row 1", "5", "1", "6"],
        ],
      ],
      [
        "Walking through with nested loops",
        [
          "To walk through the whole table, nested loops are used: the outer loop goes over the rows, the inner loop over the columns of one row. In the step-by-step trace the total of each branch (row) is found separately.",
        ],
      ],
      [
        "Column totals",
        [
          "For column totals the order of the loops changes: the outer loop goes over the columns, the inner loop over the rows. Which index is on the outside decides what is added up.",
        ],
      ],
    ],
    ayrinti: [
      [
        "The layout in memory",
        [
          "Memory has one dimension; a two-dimensional array is placed in it row after row (row-major order). For int t[2][3] the order is t[0][0], t[0][1], t[0][2], t[1][0], t[1][1], t[1][2]. The element t[s][k] is s × 3 + k elements after the start.",
          "So walking row by row reads memory in order and is usually faster.",
        ],
        [
          ["Order in memory", "0", "1", "2", "3", "4", "5"],
          [
            "Element",
            "t[0][0]",
            "t[0][1]",
            "t[0][2]",
            "t[1][0]",
            "t[1][1]",
            "t[1][2]",
          ],
        ],
      ],
      [
        "Each index has its own limit",
        [
          "The row index must be between 0 and the number of rows - 1, the column index between 0 and the number of columns - 1. An access such as t[0][3] is out of bounds and undefined behaviour, even if it falls on t[1][0] in memory.",
        ],
      ],
      [
        "More dimensions",
        [
          "int k[2][3][4]; is a three-dimensional array (2 × 3 × 4 = 24 elements). As the number of dimensions grows, the code becomes hard to read; in real programs such data is mostly kept in structures and library types.",
        ],
      ],
      [
        "Looking for free places in a seating plan",
        [
          "Each row stands for a row of desks and each column for a place in it. 'X' is taken, '.' is free. The outer loop goes over the rows of desks, the inner loop over the places in one row.",
          "The counter bos is reset inside the outer loop; it is counted again for each row. If you defined it outside, the free places of the first row would be added to the result of the second.",
        ],
      ],
    ],
    terimler: [
      "An array in the form of a table, reached with a row index and a column index.",
      "Storing the table in memory row after row.",
      "A rectangular table of numbers.",
    ],
    hatalar: [
      [
        "Mixing up the row and column index",
        "Writing t[k][s] reads another element; if the table is not square it can also go out of bounds.",
        "The first index is the row, the second the column; use meaningful names (satir, sutun).",
      ],
      [
        "Resetting the accumulator in the wrong place",
        "For row totals, toplam must be reset in the outer loop; if it is reset before the loops, the rows are added to each other.",
        "If you want a separate total for each row, write toplam = 0 inside the outer loop.",
      ],
      [
        "Forgetting to write the number of columns",
        "int t[][] = {...}; does not compile; only the first dimension can be left empty.",
        "Write int t[][3] = {...}; or give both dimensions.",
      ],
    ],
    gercek: [
      "A cinema ticket system keeps whether each seat is taken (1) or free (0) in a table of rows × seats.",
      "An image file stores the colour values of the pixels in a table of height × width.",
      "A school timetable is a table of days × lessons.",
    ],
    notlar: [
      "The sales of 2 branches over 3 days are in the table. The total of each branch (row) will be found.",
      "The table is created: row 1 is 4, 7, 2; row 2 is 5, 1, 6.",
      "Outer loop: s = 0 → branch 1 (row 0).",
      "The total of each branch starts from 0.",
      "g = 0: satis[0][0] = 4.",
      "toplam = 0 + 4 = 4.",
      "g = 1: satis[0][1] = 7.",
      "toplam = 4 + 7 = 11.",
      "g = 2: satis[0][2] = 2.",
      "toplam = 11 + 2 = 13.",
      "g = 3, 3 < 3 is false: the inner loop ends.",
      "The total of branch 1 is printed.",
      "Outer loop: s = 1 → branch 2 (row 1).",
      "The total of each branch starts from 0.",
      "g = 0: satis[1][0] = 5.",
      "toplam = 0 + 5 = 5.",
      "g = 1: satis[1][1] = 1.",
      "toplam = 5 + 1 = 6.",
      "g = 2: satis[1][2] = 6.",
      "toplam = 6 + 6 = 12.",
      "g = 3, 3 < 3 is false: the inner loop ends.",
      "The total of branch 2 is printed.",
      "s = 2, 2 < 2 is false: the outer loop ends.",
    ],
  },
  "cpp.c06-karakterler": {
    baslik: "Characters",
    ozet: "Learn that char is a numeric code, character arithmetic, the <cctype> functions, escape sequences and the encoding limits for Turkish characters.",
    neden:
      "Working with text is built on single characters. To check whether a password contains a capital, to turn a letter into a capital or to convert the character '7' into the number 7, you need to know that the char type is really a numeric code.",
    kullanim:
      "Checking password rules, converting user input to capitals, telling letters from digits in codes such as number plates, and simple ciphers are done with character operations.",
    giris: [
      [
        "char is a numeric code",
        [
          "The char type holds a single character and is written in single quotes: 'A', 'z', '7', '!'. In memory it is really a number; the ASCII table decides which number stands for which character: 'A' = 65, 'a' = 97, '0' = 48.",
          "Letters and digits are in order in the table: 'B' = 'A' + 1, '9' = '0' + 9. This makes arithmetic with characters possible.",
        ],
      ],
      [
        "A digit character and a number",
        [
          "The character '7' and the number 7 are different: the code of the character '7' is 55. To convert a digit character into a number, '0' is subtracted: '7' - '0' = 55 - 48 = 7.",
        ],
      ],
      [
        "The functions of <cctype>",
        [
          "The <cctype> header contains functions that test and convert characters: std::isupper (is it a capital), std::islower, std::isdigit (is it a digit), std::isalpha (is it a letter), std::isspace (is it white space); std::toupper and std::tolower convert.",
          "The safe way is to give a char to these functions as static_cast<unsigned char>(c). toupper returns an int; use static_cast<char> to put it back into a char.",
        ],
      ],
      [
        "Escape sequences",
        [
          "Some characters cannot be written directly; escape sequences, which start with a backslash, are used: \\n new line, \\t tab, \\\\ backslash, \\' single quote, \\\" double quote.",
        ],
      ],
    ],
    ayrinti: [
      [
        "Why convert to unsigned char?",
        [
          "In some compilers char is signed; a byte outside ASCII (e.g. a part of a Turkish letter in UTF-8) can be a negative value. Giving the <cctype> functions a negative value other than EOF is undefined behaviour. static_cast<unsigned char> moves the value into the range 0–255.",
        ],
      ],
      [
        "Turkish characters and the limit of the encoding",
        [
          "ASCII covers only the English letters. Turkish letters with a dot, cedilla or breve take 2 bytes in UTF-8 and do not fit in a single char. So a character constant with such a letter does not work as expected, and std::toupper does not convert Turkish letters correctly (it does not know the capital dotted I either).",
          'In this lesson the output of the programs was kept in ASCII on purpose (such as "Carsamba"). Processing Turkish text needs libraries that know the encoding.',
        ],
      ],
      [
        "Printing numbers with char",
        [
          "std::cout writes a char as a character. To see its code, write static_cast<int>(c). The other way round, to print an int as a character, use static_cast<char>(65).",
        ],
      ],
    ],
    terimler: [
      "A single sign such as a letter, digit, punctuation mark or space.",
      "The number that stands for a character (e.g. 'A' = 65 in ASCII).",
      "A special way to write a character that starts with a backslash, such as \\n.",
      "The rule that decides how characters are turned into bytes (ASCII, UTF-8).",
    ],
    hatalar: [
      [
        "Using double quotes for a character",
        '"A" is a text (string), \'A\' is a single character; char c = "A"; does not compile.',
        "Use single quotes for a single character.",
      ],
      [
        "Taking the character '7' for the number 7",
        "The code of the character '7' is 55; '7' * 2 is 110.",
        "Write c - '0' to convert a digit to a number.",
      ],
      [
        "Printing the result of toupper and seeing a number",
        "std::toupper returns an int; cout writes it as a number (e.g. 75).",
        "Convert the result to char with static_cast<char>.",
      ],
      [
        "Thinking that Turkish letters are a single char",
        "In UTF-8 the letters that are special to Turkish take more than one byte.",
        "Limit character operations to ASCII or use a library that knows the encoding.",
      ],
    ],
    gercek: [
      "Registration forms check with character tests whether the password has at least one capital and one digit.",
      "A program that checks number plates separates the letter and digit parts with isalpha and isdigit.",
      'A system that converts user names to small letters recognises "Ali" and "ali" as the same account.',
    ],
    notlar: [
      "The number of capitals and digits of a password will be found: T, r, 2, 0, !",
      "The character array is created.",
      "buyuk = 0.",
      "rakam = 0.",
      "i = 0, 0 < 5 is true.",
      "c = sifre[0] = 'T'.",
      "'T' is a capital: isupper is true.",
      "buyuk goes up by one.",
      "i = 1, 1 < 5 is true.",
      "c = sifre[1] = 'r'.",
      "'r' is not a capital.",
      "'r' is not a digit either; both branches are skipped.",
      "i = 2, 2 < 5 is true.",
      "c = sifre[2] = '2'.",
      "'2' is not a capital.",
      "'2' is a digit: isdigit is true.",
      "rakam goes up by one.",
      "i = 3, 3 < 5 is true.",
      "c = sifre[3] = '0'.",
      "'0' is not a capital.",
      "'0' is a digit: isdigit is true.",
      "rakam goes up by one.",
      "i = 4, 4 < 5 is true.",
      "c = sifre[4] = '!'.",
      "'!' is not a capital.",
      "'!' is not a digit either; both branches are skipped.",
      "i = 5: the loop ends.",
      "The result is printed.",
    ],
  },
  "cpp.c06-getline": {
    baslik: "Reading lines with getline",
    ozet: "Learn to read lines with spaces using getline, solve the leftover newline after >> with std::ws and process input line by line.",
    neden:
      'The >> operator stops at a space; if "Ali Can" is entered, only "Ali" is read. To read input with spaces, such as a full name, an address or a sentence, you need std::getline, which takes the whole line.',
    kullanim:
      'Reading free text fields such as full name, address and notes, processing a file line by line and taking a task list until the user types "bitti" are done with getline.',
    giris: [
      [
        ">> stops at a space",
        [
          'std::cin >> ad; reads the line until it sees a space, a tab or the end of the line. If "Ali Can" is typed, only "Ali" goes into ad; "Can" waits in the input stream and turns up in the next read.',
        ],
      ],
      [
        "getline reads the whole line",
        [
          "std::getline(std::cin, metin) puts everything up to the end of the line (Enter), including spaces, into metin. The end-of-line character itself is dropped and not added to the text.",
        ],
      ],
      [
        "The end of line left after >>",
        [
          "If you first read a number with >> and then a line with getline, something unexpected happens: >> takes the number but leaves the Enter (\\n) that the user pressed in the stream. getline sees this \\n at once and reads an empty line.",
        ],
      ],
      [
        "The solution with std::ws",
        [
          "std::cin >> std::ws skips leading spaces and ends of lines. If you give std::cin >> std::ws to getline as the stream, the remaining \\n is dropped and the real line is read.",
        ],
      ],
    ],
    ayrinti: [
      [
        "Processing line by line",
        [
          'The loop while (std::getline(std::cin, satir)) reads every line until the input ends. When getline fails to read (the end of the input), it counts as false and the loop ends. The step-by-step trace shows a task list that leaves with break when "bitti" is typed.',
        ],
      ],
      [
        "std::ws also removes leading spaces",
        [
          "std::cin >> std::ws also drops the spaces at the start of the line. When the indentation at the start matters (e.g. the shape of a poem), you can skip only the remaining end of line with std::cin.ignore() instead.",
        ],
      ],
      [
        "Reading a number from a line",
        [
          'getline always reads text. If the line holds a number, it can be converted to int with std::stoi(satir); if the line does not start with a number, std::stoi throws an exception. From a line such as "42 TL" it takes the 42 and silently ignores the rest.',
        ],
      ],
      [
        "Splitting a line at commas",
        [
          "The third value of getline says where the reading stops. If you leave it out, it stops at the end of the line; if you write ',', each call gives the piece up to the next comma and drops the comma.",
          "std::istringstream (<sstream>) makes a text you already have readable like std::cin. So you can take the whole line first and then separate its pieces. A full name with a space in it stays in one piece, because the separator is the comma and not the space.",
        ],
      ],
    ],
    terimler: [
      "A function that reads all characters from the input up to the end of the line.",
      "The source from which characters coming from the keyboard or a file are read in order (std::cin).",
      "A manipulator that skips leading spaces and ends of lines in the stream.",
      "The character entered with the Enter key and written as \\n.",
    ],
    hatalar: [
      [
        "Reading text with spaces using >>",
        ">> stops at the first space; only the first name is read.",
        "Use std::getline for input that may contain spaces.",
      ],
      [
        "Using getline directly after >>",
        ">> leaves the end of line in the stream; getline reads an empty line.",
        "Write std::getline(std::cin >> std::ws, metin).",
      ],
      [
        "Giving getline a char array",
        "std::getline wants a std::string; it does not compile with a char array.",
        "Make the target variable a std::string.",
      ],
    ],
    gercek: [
      "A shipping app takes the address of the receiver, with its spaces, as one line using getline.",
      "Command-line tools read the command typed by the user as a line and then split it into pieces.",
      "Programs that read log files process the file line by line with getline.",
    ],
    notlar: [
      'The lines "Ekmek al", "Fatura ode" and "bitti" will be typed in this order. getline reads lines with spaces as a whole.',
      "satir starts empty (0 characters).",
      "sayac = 0.",
      'getline reads the line "Ekmek al": 8 characters including the space. The read succeeded → the loop is entered.',
      'satir is not "bitti".',
      "sayac = 1.",
      "It is printed with the task number.",
      '"Fatura ode" is read: 10 characters.',
      'It is not "bitti".',
      "sayac = 2.",
      "The second task is printed.",
      '"bitti" is read: 5 characters.',
      'satir == "bitti" is true.',
      'break: the loop ends; "bitti" does not count as a task.',
      "The total number of tasks is printed.",
    ],
  },
  "cpp.c07-kapsam-yasam-suresi": {
    baslik: "Scope and lifetime",
    ozet: "Learn block scope, local and global variables, shadowing and how a static local variable keeps its value between calls.",
    neden:
      "If a variable could be seen everywhere in the program, in large programs nobody could follow who changes what. Scope decides where a name can be seen, and lifetime how long a variable stays in memory. These two ideas are the key to understanding the cause of most mistakes.",
    kullanim:
      "Functions not disturbing each other's variables, loop counters not being used outside the loop by mistake and counting how many times a function was called all rely on the rules of scope and lifetime.",
    giris: [
      [
        "Block scope",
        [
          "Braces form a block. A variable defined in a block can be seen only in that block and in the blocks inside it; this is called scope. When the block ends, the variable disappears.",
          "A counter defined in the for line also exists only inside the loop.",
        ],
      ],
      [
        "Local and global variables",
        [
          "A variable defined inside a function is local: it is seen only in that function and is created anew in every call. Local variables with the same name in two functions are completely independent of each other.",
          "A variable defined outside all functions is global: it is seen everywhere and lives as long as the program. Since every function can change it, mistakes are harder to follow; it is avoided except for constants.",
        ],
      ],
      [
        "Shadowing",
        [
          "If a new variable is defined in an inner block with the same name as one outside, the new one hides the outer one in the inner block; this is called shadowing. The code is valid but confusing.",
        ],
      ],
      [
        "A static local variable",
        [
          "The lifetime of a normal local variable is automatic: it is created when the function is entered and disappears when it is left. A local variable written with static is initialized only in the first call and lives until the program ends; its value is kept between calls. Its scope is still only that function.",
          "The step-by-step trace shows the value of a static counter in three calls.",
        ],
      ],
    ],
    ayrinti: [
      [
        "A name outside its scope",
        [
          "Using a variable outside its scope is a compile error. The most common example is using the counter of a for loop after the loop.",
        ],
      ],
      [
        "Lifetime and scope are different",
        [
          "Scope belongs to compile time: where in the code the name can be written. Lifetime belongs to run time: when the object exists in memory. A static local variable has the scope of the function and the lifetime of the program.",
        ],
        [
          ["Kind of variable", "Scope", "Lifetime"],
          [
            "Local",
            "The block where it is defined",
            "While the block runs (automatic)",
          ],
          [
            "static local",
            "The block where it is defined",
            "From the first call to the end of the program (static)",
          ],
          [
            "Global",
            "The rest of the file after the definition",
            "The whole program (static)",
          ],
        ],
      ],
      [
        "Avoid shadowing",
        [
          "With MSVC /W4 you may get a warning when an inner variable shadows an outer one (C4456, C4457). Giving the inner variable a different, meaningful name removes both the warning and the confusion.",
        ],
      ],
    ],
    terimler: [
      "The part of the code where a name can be seen.",
      "A variable defined inside a function or block.",
      "A variable defined outside all functions.",
      "A variable in an inner scope hiding the outer one with the same name.",
      "The time during which an object exists in memory.",
    ],
    hatalar: [
      [
        "Using the loop counter after the loop",
        "The scope of a variable defined in the for ends with the loop.",
        "If you need the value later, define the variable before the loop.",
      ],
      [
        "Thinking that a function can see a variable in main",
        "The local variables of main are not visible in other functions.",
        "Pass the value you need as a parameter.",
      ],
      [
        "Communicating through a global variable",
        "Since every function can change it, you cannot follow which call spoiled the value.",
        "Pass values with parameters and return values; keep only constants global.",
      ],
      [
        "Thinking that a static local variable is reset in every call",
        "The static initialization happens only in the first call.",
        "Do not make a variable static if it must start from zero in every call.",
      ],
    ],
    gercek: [
      "In a game each enemy object keeps its own health locally; damage to one does not affect another.",
      "System logs can number their records with a static counter.",
      "Large code bases forbid global variables so that the source of mistakes can be followed.",
    ],
    notlar: [
      "Every call of sayac will return a number one higher. Since adet is static, it goes on living between calls.",
      "sayac is entered for the 1st time. The variables of main are not visible here.",
      "First call: adet is initialized with 0.",
      "adet = 1.",
      "1 is returned. adet does not disappear; a static local variable lives until the program ends.",
      "a = 1.",
      "sayac is entered for the 2nd time. The variables of main are not visible here.",
      "This time there is no initialization: adet keeps the value left by the previous call (1).",
      "adet = 2.",
      "2 is returned. adet does not disappear; a static local variable lives until the program ends.",
      "b = 2.",
      "sayac is entered for the 3rd time. The variables of main are not visible here.",
      "This time there is no initialization: adet keeps the value left by the previous call (2).",
      "adet = 3.",
      "3 is returned. adet does not disappear; a static local variable lives until the program ends.",
      "c = 3.",
      "The three calls returned 1, 2, 3. If adet were not static, every call would return 1.",
    ],
  },
  "cpp.c07-asiri-yukleme": {
    baslik: "Function overloading and default arguments",
    ozet: "Learn which of several functions with the same name is chosen, default arguments and why an ambiguous call does not compile.",
    neden:
      "Instead of giving separate names such as alanKare, alanDikdortgen and alanDaire to functions that do the same job with inputs of different types or numbers, C++ lets you give them all the same name. The compiler looks at the arguments in the call and chooses the right one.",
    kullanim:
      "The int and double versions of std::abs in the maths library, versions of printing functions for different types, and calculations with optional settings (e.g. the tax rate) are written with overloading and default arguments.",
    giris: [
      [
        "Same name, different parameters",
        [
          "Several functions with the same name can be defined in the same scope if their parameter lists differ; this is called overloading. The number or the types of the parameters must be different.",
          "In a call the compiler chooses the version that fits the arguments best, while compiling. The step-by-step trace shows which of three area functions is called.",
        ],
      ],
      [
        "Default arguments",
        [
          "A parameter can be given a default value: double kdvli(double tutar, double oran = 0.20). If that argument is missing in the call, the default value is used. Parameters with default values must be at the end of the list.",
        ],
      ],
      [
        "The rules of choice (introduction)",
        [
          "The compiler first looks for a version whose type matches exactly. If there is none, it prefers widening small types (char → int, float → double: promotion); after that it tries other conversions (such as int → double).",
          "So the argument 'a' chooses the int version out of int and double. The choice is made for each call by the types of the arguments, not by their values.",
        ],
      ],
    ],
    ayrinti: [
      [
        "An ambiguous call",
        [
          "If two versions fit equally well, the compiler cannot choose and reports an ambiguous call. For example the call f(5) when there are f(long) and f(double): 5 (int) fits both with one conversion.",
        ],
      ],
      [
        "If only the return type differs",
        [
          "Two functions that differ only in the return type, such as int al() and double al(), cannot be defined; the compiler could not tell which one a call means. The parameter list decides overloading.",
        ],
      ],
      [
        "Default arguments and overloading together",
        [
          "If void g(int a, int b = 0) and void g(int a) are defined together, the call g(1) is ambiguous. A default argument is in a sense a hidden overload; avoid mixing the two for the same name.",
        ],
      ],
    ],
    terimler: [
      "Defining functions with the same name and different parameter lists.",
      "The compiler choosing the version that fits the call best.",
      "The value of a parameter used when it is not given in the call.",
      "A call that several versions fit equally well and that does not compile.",
    ],
    hatalar: [
      [
        "Overloading by the return type only",
        "The return type is not used in choosing a version; the definition does not compile.",
        "Make the parameter list different or give another name.",
      ],
      [
        "Putting a default argument in the middle",
        "void f(int a = 1, int b) does not compile; defaults start from the end.",
        "Move parameters with default values to the end of the list.",
      ],
      [
        "Expecting a choice by the value of the argument",
        "alan(2.0) and alan(2) call different versions; the value is the same but the type differs.",
        "Give an argument whose type fits the version you want.",
      ],
    ],
    gercek: [
      "std::abs in the standard library is overloaded for different number types.",
      "An invoice program uses the default rate with kdvli(tutar) and a special rate with kdvli(tutar, oran).",
      "Graphics libraries offer functions with the same name, such as ciz(nokta), ciz(cizgi), ciz(daire).",
    ],
    notlar: [
      "There are three area functions: one takes an int, one two ints and one a double. In each call the one that fits the arguments is chosen.",
      "alan(4): a single int argument → alan(int kenar) is chosen.",
      "4 × 4 = 16 is returned.",
      "kare = 16.",
      "alan(3, 5): two arguments → the version with two parameters.",
      "3 × 5 = 15.",
      "dikdortgen = 15.",
      "alan(2.0): 2.0 is a double → the double version. (With alan(2) the int version would be chosen.)",
      "3.14 × 2 × 2 = 12.56.",
      "daire = 12.56.",
      "The three results are printed.",
    ],
  },
  "cpp.c07-ozyineleme": {
    baslik: "Recursion",
    ozet: "Learn the base case and the recursive step, the call stack step by step, stack overflow and how recursion differs from a loop.",
    neden:
      "Some problems contain a smaller copy of themselves: 5! = 5 × 4!, the size of a folder = its files + the size of its subfolders. Recursion means that a function solves such problems naturally by calling itself with a smaller input.",
    kullanim:
      "Walking through folder trees, turning mathematical definitions (factorial, Fibonacci) into code, sorting algorithms (merge sort) and searching possible moves in games are done with recursion.",
    giris: [
      [
        "The base case and the recursive step",
        [
          "A recursive function has two parts. The base case: the answer is known directly and the function ends without calling itself (1! = 1). The recursive step: the problem is made smaller and the function is called again (n! = n × (n - 1)!).",
          "Every call must come a little closer to the base case; otherwise the calls never end.",
        ],
      ],
      [
        "The call stack",
        [
          "Each call has its own parameters and local variables. Unfinished calls pile up on top of each other; this is called the call stack. fakt(3) waits for the result of fakt(2), and fakt(2) waits for fakt(1). When the base case returns, the waiting calls are completed from the last to the first.",
          "The step-by-step trace shows the value of n at each level of fakt(3) and the order of the returns.",
        ],
        [
          ["Stack (newest on top)", "Waiting operation"],
          ["fakt(1)", "Base case: returns 1"],
          ["fakt(2)", "waits for 2 × fakt(1)"],
          ["fakt(3)", "waits for 3 × fakt(2)"],
          ["main", "waits for s = fakt(3)"],
        ],
      ],
      [
        "The order of printing",
        [
          "If you print before the call, the values appear in the order of going down; if you print after the call, in the order of returning (reversed).",
        ],
      ],
    ],
    ayrinti: [
      [
        "Stack overflow",
        [
          "If there is no base case or it can never be reached, calls pile up for ever. The call stack has a limited size (1 MB by default on Windows); when it is full, the program crashes with a stack overflow. The piece below is wrong on purpose and is not run.",
        ],
      ],
      [
        "Comparison with a loop",
        [
          "Every recursive solution can also be written with a loop. A loop usually uses less memory and is faster; recursion can be much clearer for problems shaped like a tree.",
          "Fibonacci written directly with recursion calculates the same values many times: fib(30) makes more than a million calls. In such cases use a loop or store the earlier results.",
        ],
        [
          ["", "Loop", "Recursion"],
          ["Memory", "Constant", "Room on the stack for each level"],
          [
            "Suitable problems",
            "Plain repetition",
            "Trees, divide and conquer",
          ],
          ["Risk", "Endless loop", "Stack overflow"],
        ],
      ],
      [
        "Adding up digits",
        [
          "Reduce the large question to a smaller one of the same kind: the sum of the digits of 5283 is 3 plus the sum of the digits of 528. n % 10 gives the last digit and n / 10 the remaining number.",
          "The number gets one digit shorter in every call, so a single digit is always reached. That is the base case: the sum of a one-digit number is the number itself.",
        ],
      ],
    ],
    terimler: [
      "A function calling itself.",
      "The case that stops the recursion and gives the answer directly.",
      "The area of memory where unfinished calls are kept on top of each other.",
      "The call stack filling up and the program crashing.",
    ],
    hatalar: [
      [
        "Forgetting the base case",
        "The function calls itself for ever and the stack overflows.",
        "Write the base case first, then the recursive step.",
      ],
      [
        "Not making the problem smaller",
        "Calling f(n) inside f(n) never comes closer to the base case.",
        "Check that the argument changes towards the base case in every call (such as n - 1).",
      ],
      [
        "A step that jumps over the base case",
        "If the base case is n == 0 and the step is n - 2, odd numbers jump over 0.",
        "Write the base case with a range such as n <= 0.",
      ],
      [
        "Not using the result of the recursive call",
        "Writing fakt(n - 1); instead of return n * fakt(n - 1) loses the calculated value.",
        "Use the result of the inner call in the expression and return it.",
      ],
    ],
    gercek: [
      "File managers calculate the total size of a folder by going down into its subfolders recursively.",
      "Chess programs search the tree of possible moves recursively.",
      "Compilers parse expressions with nested parentheses recursively.",
    ],
    notlar: [
      "fakt(3) = 3 × 2 × 1 will be calculated. Each call has its own n.",
      "main calls fakt(3). Stack: main → fakt(n=3).",
      "3 <= 1 is false: not the base case.",
      "return 3 * fakt(2): before multiplying, fakt(2) must be calculated. A new call opens; in it n = 2. The n of the previous call (3) waits on the stack.",
      "2 <= 1 is false.",
      "fakt(1) is called. Stack: main → fakt(3) → fakt(2) → fakt(1).",
      "1 <= 1 is true: the base case.",
      "fakt(1) returns 1 and leaves the stack.",
      "fakt(2) goes on from where it stopped: it returns 2 × 1 = 2.",
      "fakt(3) goes on: it returns 3 × 2 = 6.",
      "We return to main: s = 6.",
      "The result is printed. There were 3 calls in all.",
    ],
  },
};
