/**
 * C++ eğitiminin ilk derslerinin İngilizce anlatımı, ikinci bölüm (0.9.5). Koşullar dersler-en.ts ile
 * aynıdır: yalnız dil denemesinde yüklenir, bir insan henüz gözden geçirmedi.
 */
import type { DersCevirisi } from "./dersCeviri.ts";

export const DERSLER_EN_CPP2: Record<string, DersCevirisi> = {
  "cpp.c00-problem-cozme": {
    baslik: "Problem solving and flow",
    ozet: "Learn to split a problem into parts, the sequence, decision and repetition structures, flowcharts and testing by hand with sample data.",
    neden:
      "Real problems are not solved in one step. Breaking a problem into small parts, drawing the flow of each part and testing it by hand with sample data lets you catch most mistakes before you write code.",
    kullanim:
      "Every system, such as a cash machine, a shop till or a parking machine, is first broken into parts; each part is designed with sequence, decision and repetition and then turned into code.",
    giris: [
      [
        "Breaking the problem into parts",
        [
          "The first thing to do with a large problem is to divide it into smaller subproblems that can be solved on their own. This is called decomposition.",
          "For example, the problem “find the average mark of the class” splits into three subproblems: reading the marks, adding them up and dividing the total by the number of students. Each part is easy; together they solve the original problem.",
        ],
        [
          ["Problem", "Subproblems"],
          [
            "Total of a shopping basket",
            "Price × quantity; add up the subtotals; apply a discount if there is one",
          ],
          [
            "Withdrawing money from a cash machine",
            "Check the PIN; decide whether the balance is enough; reduce the balance",
          ],
          [
            "Parking fee",
            "Find the length of the stay; round it to hours; multiply by the hourly fee",
          ],
        ],
      ],
      [
        "Sequence, decision, repetition",
        [
          "Every subproblem is written with three basic structures. Sequence: the steps are done once, in the order they are written. Selection: a different step is chosen depending on a condition. Iteration: the steps are repeated while the condition is true.",
          "In conditions, ≤ means “less than or equal to” and ≥ means “greater than or equal to”. Keyboards do not have these signs, so programming languages write <= and >=; you will see both forms in the lessons.",
          "The pseudocode below uses all three: it finds the sum of the numbers from 1 to n and prints a warning if the sum goes over 100.",
        ],
      ],
      [
        "Flowcharts",
        [
          "A flowchart draws an algorithm with shapes and arrows. Every shape has a meaning; the arrows show which step follows which.",
          "Two arrows leave the decision shape: one if the condition is true (Yes) and one if it is false (No). Repetition is drawn with an arrow that goes back to the decision shape.",
        ],
        [
          ["Shape", "Meaning", "Example"],
          ["Oval", "Start / end", "START"],
          ["Parallelogram", "Input / output", "READ price, PRINT total"],
          ["Rectangle", "Operation", "total ← total + price"],
          ["Diamond", "Decision (Yes / No)", "balance >= amount ?"],
        ],
      ],
      [
        "Testing by hand with sample data",
        [
          "After the algorithm is written, a small sample input is chosen and every step is entered in a table. The result is compared with the correct answer worked out by hand.",
          "The sum algorithm above goes like this with n = 4. Every row is one round of the repetition; the repetition ends when the condition is false.",
        ],
        [
          [
            "Round",
            "i (start of round)",
            "i ≤ n ?",
            "total (end of round)",
            "i (end of round)",
          ],
          ["1", "1", "Yes", "1", "2"],
          ["2", "2", "Yes", "3", "3"],
          ["3", "3", "Yes", "6", "4"],
          ["4", "4", "Yes", "10", "5"],
          ["–", "5", "No: the repetition ends", "10", "5"],
        ],
      ],
    ],
    ayrinti: [
      [
        "Testing with boundary values",
        [
          "Testing an algorithm only with an “average” input is not enough. The values exactly at the edge of a condition (for example 49, 50 and 51 if the pass mark is 50) are where most mistakes appear.",
          "The smallest input (n = 0, an empty list) and unusual inputs (all numbers negative) are tried too. If a “find the largest” algorithm starts the largest value at 0, it wrongly prints 0 when all the numbers are negative.",
        ],
      ],
      [
        "First the plan, then the code",
        [
          "Pseudocode and flowcharts do not depend on a language. The same plan can be written in C++, Python or another language. If the mistake is in the plan, the program works wrongly in every language.",
          "In later lessons the decision structure appears in C++ as if, and repetition as while and for. The pseudocode in this lesson prepares you for them.",
        ],
      ],
    ],
    terimler: [
      "Dividing a large problem into small parts that can be solved on their own.",
      "A drawing that shows an algorithm with shapes and arrows.",
      "Doing the steps once, in the order they are written.",
      "Choosing different steps depending on a condition.",
      "Repeating the steps while the condition is true.",
      "The input at the point where a condition turns from true to false.",
    ],
    hatalar: [
      [
        "Trying to solve the problem in one piece without dividing it",
        "When you think about all the steps at once, a step is easily forgotten and you cannot find where the mistake is.",
        "First write the subproblems as a list, then solve each one separately.",
      ],
      [
        "Forgetting to increase the counter of the repetition",
        "Without the line i ← i + 1, i always stays 1, the condition i ≤ n is never false and the repetition does not end.",
        "Trace by hand to check that every repetition has a step that brings it closer to the stopping condition.",
      ],
      [
        "One round too few or too many",
        "The difference between i < n and i ≤ n is one round. If you choose the wrong one, the last number is not added or an extra number is added.",
        "Fill in the table with a small n (for example 3) and look at which value of i is handled in the last round.",
      ],
      [
        "Testing only with easy input",
        "Mistakes usually appear at the edges (a mark of 50, a quantity of 0, negative numbers).",
        "Add boundary values and unusual inputs to your test list.",
      ],
    ],
    gercek: [
      "Parking machines charge a fixed fee for the first hour and add an extra fee for each following hour; this is a small algorithm made of one decision and one operation.",
      "Production counters in factories add one each time a product passes and give a warning when the target is reached; repetition and decision are used together.",
      "Software teams draw flowcharts while they plan a new feature, and testers try the boundary values separately.",
    ],
  },
  "cpp.c00-derleme": {
    baslik: "From source code to a running program",
    ozet: "Learn the jobs of the preprocessor, compiler and linker, and how compile, link, run-time and logic errors differ.",
    neden:
      "The C++ code you write does not run directly; it first passes through a series of tools and is translated into machine code. Knowing this path helps you understand which stage an error message comes from and how to fix it.",
    kullanim:
      "In every C++ project the code is compiled and linked. When an error appears, the first question is “is it compiling, linking, running or logic?”; the answer tells you where to look.",
    giris: [
      [
        "The computer does not know C++",
        [
          "The processor runs only machine code, that is, instructions written as numbers. The source code that we write is text for people to read, and it is kept in a file with the extension .cpp.",
          "The source code must first be translated into machine code before it can run. The set of tools that does this is called a toolchain; in everyday language we simply say “to compile”.",
        ],
      ],
      [
        "From source code to an .exe file",
        [
          "The translation happens in several stages. Each stage has a different tool, input and output. On Windows the result is an .exe file that you can double-click or start from the command line.",
        ],
        [
          ["Stage", "Tool", "Input", "Output"],
          [
            "Preprocessing",
            "Preprocessor",
            "program.cpp",
            "Source text with the #include files added",
          ],
          [
            "Compilation",
            "Compiler",
            "Preprocessed text",
            "Object file (program.obj)",
          ],
          [
            "Linking",
            "Linker",
            "Object files and libraries",
            "Executable file (program.exe)",
          ],
          [
            "Running",
            "Operating system",
            "program.exe",
            "Screen output, files",
          ],
        ],
      ],
      [
        "Four kinds of errors",
        [
          "Errors fall into four kinds, depending on when they appear and how they are noticed. Knowing the kind tells you where to look.",
        ],
        [
          ["Kind of error", "When", "Who notices it", "Example"],
          [
            "Compile error",
            "While compiling",
            "The compiler",
            "A missing semicolon, a misspelled name",
          ],
          [
            "Link error",
            "While linking",
            "The linker",
            "The main function cannot be found",
          ],
          [
            "Run-time error",
            "While the program runs",
            "Often nobody; the program crashes or behaves strangely",
            "Dividing a whole number by zero",
          ],
          [
            "Logic error",
            "While the program runs",
            "Only the person or the test that checks the result",
            "Writing the formula for the average wrongly",
          ],
        ],
      ],
      [
        "An example of a compile error",
        [
          "Line 4 of the program below has no semicolon at the end. The compiler does not produce the program and gives an error message. MSVC points to line 5 in this example and says “syntax error: missing ';' before 'return'”. So it reports the error on the next line, where it notices that something is missing.",
          "The form of the message depends on the compiler (MSVC, GCC, Clang), but all of them give the file name, the line number and the reason. While looking for the error, also check the line just above the one in the message.",
        ],
      ],
      [
        "C++ standards",
        [
          "The C++ language is defined by an international standard (ISO/IEC 14882) and a new version comes out about every three years. You can tell the compiler which version to follow.",
          "The main standard in this course is C++20. The option is /std:c++20 in MSVC and -std=c++20 in GCC and Clang. Features that came with C++23 are marked in the lessons, because not every compiler supports all of them yet.",
        ],
        [
          ["Standard", "Examples of what was new"],
          ["C++98/03", "The first ISO standard: classes, templates, STL"],
          ["C++11", "auto, lambda, nullptr, smart pointers, move"],
          ["C++14", "Small improvements, the ' separator in numbers"],
          [
            "C++17",
            "Structured bindings, std::optional, initialisation inside if",
          ],
          ["C++20", "Concepts, ranges, the <=> operator, modules, std::span"],
          ["C++23", "std::print, std::expected (marked separately)"],
        ],
      ],
    ],
    ayrinti: [
      [
        "What does the preprocessor do?",
        [
          "Lines that start with # (for example #include <iostream>) are directives for the preprocessor, not for the compiler. #include puts the contents of the named header file in place of that line.",
          "That is why there is no semicolon at the end of an #include line: the line is not a C++ statement.",
        ],
      ],
      [
        "Warnings matter too",
        [
          "Sometimes the compiler produces the program but gives a warning: “this code probably does not do what you want”. For example, it says that the fraction will be lost when a decimal number is assigned to a whole number.",
          "Keeping warnings on (/W4 in MSVC, -Wall -Wextra in GCC and Clang) and fixing the cause of each one is a good habit. Silencing a warning does not remove the mistake.",
        ],
      ],
      [
        "Compiling does not show that it is correct",
        [
          "The compiler checks only the rules of spelling and types. If the formula is wrong, or if the program divides a whole number by zero while running, it may still compile successfully.",
          "C++ does not define the result of some wrong operations at all; this is called undefined behaviour. In such a case the program may crash, give a wrong result or look as if it works. We will point out every undefined case in later lessons.",
        ],
      ],
      [
        "The difference from interpreted languages",
        [
          "In languages such as Python the code is usually read and run line by line by an interpreter. C++ is translated completely into machine code beforehand.",
          "This has two results: a compiled program usually runs fast, but it must be compiled again for another operating system or processor.",
        ],
      ],
      [
        "Compiling in this application",
        [
          "In the C++ lab you can compile and run the code that you write, without the internet. The lab uses the C and C++ compiler package. If the package is not installed, install it from the Components section in Settings; only this step needs a download.",
          "Your program runs in a separate area that cannot touch the other files on your computer. The questions about predicting output, calculating values and completing code can be solved without the compiler package too.",
        ],
      ],
    ],
    terimler: [
      "The program text that people read and write; a .cpp file for C++.",
      "The tool that checks the source code and translates it into machine code.",
      "The tool that handles directives starting with # (for example #include) before compilation.",
      "The tool that joins object files and libraries and produces an executable file.",
      "The compiled but not yet linked form of a single source file (.obj, .o).",
      "A program file that the operating system can start (.exe).",
      "The moment the program is compiled; errors found then are reported before the program is produced.",
      "The moment the program runs.",
      "An operation whose result the standard does not define; the result cannot be predicted.",
    ],
    hatalar: [
      [
        "Thinking that a program is correct because it compiled",
        "The compiler checks only the rules of spelling and types; it cannot see a mistake in the formula or the logic.",
        "Try the program with sample inputs whose answers you know and compare the result with the one you worked out by hand.",
      ],
      [
        "Starting from the last error message",
        "A single missing semicolon can cause error messages on the following lines too.",
        "Fix the first error message and compile again; most of the later messages disappear on their own.",
      ],
      [
        "Forgetting to compile again after a change",
        "The old .exe file does not contain the last change in the source code.",
        "Every time you change the code, compile first and then run.",
      ],
      [
        "Ignoring warnings",
        "A warning says that the program probably does something you do not want.",
        "Keep warnings on and remove them by fixing the cause.",
      ],
    ],
    gercek: [
      "Large C++ projects such as games, web browsers and databases are compiled separately for each operating system. Compiling the whole of a large project can take minutes or even hours.",
      "In software companies every code change is compiled and tested automatically (continuous integration). A change with a compile error is not accepted into the main code.",
    ],
  },
  "cpp.c01-ilk-program": {
    baslik: "The first C++ program",
    ozet: "Learn what #include, main, the braces, std::cout and return 0 each do.",
    neden:
      "Every C++ program starts with the same basic skeleton. If you know what each line of this skeleton does, you can focus only on the new part in later lessons.",
    kullanim:
      "Even the largest C++ application starts with a main function and adds libraries with #include. Printing to the screen is the most basic way to see what a program does.",
    giris: [
      [
        "The whole program",
        [
          "The program below prints a one-line greeting. Each of its six lines does a job; we will now look at them in order.",
        ],
      ],
      [
        "Line 1: #include <iostream>",
        [
          "A line that starts with # is a directive for the preprocessor, which runs before compilation. #include adds the contents of the named header file to the program.",
          "The <iostream> header (input/output stream) brings std::cout for printing to the screen and std::cin for reading from the keyboard. Without this line std::cout is not recognised.",
        ],
      ],
      [
        "Line 3: int main()",
        [
          "A function is a block of code that has a name and runs when it is called. main is a special function: when the program is started, the operating system calls main first. Every program has exactly one main.",
          "The int at the beginning says that main will return a whole number (integer) to the operating system when it finishes. The empty () after the name shows that main takes no data from outside here.",
        ],
      ],
      [
        "Curly braces { }",
        [
          "The part between { and } is a block. The body of main, that is, what the program does when it runs, is inside this block.",
          "Every opening brace must be closed. The compiler does not need the lines inside the block to be moved in by four spaces (indentation), but it makes reading much easier.",
        ],
      ],
      [
        'Line 4: std::cout << "...";',
        [
          "std::cout (character output) is the output stream that prints to the screen. The << operator sends the value on its right to the stream on its left: “print this on the screen”.",
          "The prefix std:: says that cout is in the namespace of the standard library. The :: operator is called the scope resolution operator. Namespaces keep the same names in different libraries from getting mixed up.",
          "The text inside double quotes is a string literal; the quotes are not printed. \\n looks like two characters but it is a single “new line” character. The semicolon at the end of the line shows that the statement is finished.",
        ],
      ],
      [
        "Line 5: return 0;",
        [
          "return ends the function and gives back a value. The 0 returned by main means by tradition “the program finished successfully”; another value can be used to report a problem.",
          "There is a special rule for main: if no return is written at the end, main counts as having returned 0. In these lessons we still write it to show the intention clearly.",
        ],
      ],
    ],
    ayrinti: [
      [
        "Why do we not write using namespace std;?",
        [
          "Many sources write using namespace std; at the top of the program, so that cout can be written instead of std::cout. This opens hundreds of names in the std namespace to the program and makes a clash with your own names more likely.",
          "In these lessons we write the std:: prefix. It is a little longer, but it shows where every name comes from. The C++ Core Guidelines also advise against using namespace in header files (SF.7).",
        ],
      ],
      [
        "Capital letters and spaces",
        [
          "C++ is case-sensitive: main, Main and MAIN are three different names. The program starts only from main written in lower case.",
          'Most spaces and line ends between names and operators do not matter to the compiler. But a space inside a name or a string literal does: you cannot write std::co ut, and "Mer haba" is printed with the space.',
        ],
      ],
      [
        "Another form of main",
        [
          "main can also be written as int main(int argc, char* argv[]) to take command-line arguments. This form makes sense after you learn pointers and arrays; for now int main() is enough.",
        ],
      ],
      [
        "A note on C++23: std::print",
        [
          'The C++23 standard brought the function std::print with the <print> header: std::print("Merhaba\\n"); It is more convenient for formatting.',
          "We use std::cout because the main standard of this course is C++20. std::print is not yet switched on by default in every compiler; C++23 features are covered separately at the advanced level.",
        ],
      ],
    ],
    terimler: [
      "A line that starts with # and is handled before compilation (for example #include).",
      "A file added with #include that contains ready definitions (for example <iostream>).",
      "A block of code that has a name and runs when it is called.",
      "The statements between { and }.",
      "A scope that groups names; the standard library is in the std namespace.",
      "Fixed text written inside double quotes.",
      "One step of the program; most statements end with a semicolon.",
      "The value a function gives to its caller when it finishes.",
    ],
    hatalar: [
      [
        "Forgetting the std:: prefix",
        "cout is inside the std namespace; without the prefix or a using declaration it is not recognised.",
        "Write std::cout.",
      ],
      [
        "Forgetting the semicolon at the end of a statement",
        "The compiler cannot tell where the statement ends. Clang (the compiler in PraxByte) points to the end of that line and MSVC points to the next line.",
        "End every statement with a semicolon. Do not put one on an #include line or after the closing } of a function.",
      ],
      [
        "Using a different mark instead of quotes",
        "Text is written with double quotes (\"). The “ ” quotes copied from a word processor are not valid in C++; single quotes (') are for a single character.",
        'Write the text with straight double quotes: "Merhaba".',
      ],
      [
        "Writing Main or MAIN",
        "C++ is case-sensitive; the program starts only from main.",
        "Write the function name main in lower case.",
      ],
    ],
    gercek: [
      "Command-line tools (for example the compiler itself) return an exit code to the operating system when they finish. Scripts read this code and decide whether to go on to the next step; 0 means success.",
      "main is short in large projects too: it usually only reads the settings and calls the functions that do the real work.",
    ],
    notlar: [
      "The program was started. The operating system calls the main function; there is nothing on the screen yet.",
      "std::cout prints the text. \\n moves to a new line; the quotes are not printed.",
      "return 0; ends main. The program ends with the value 0, that is, successfully.",
    ],
  },
  "cpp.c01-cout": {
    baslik: "Output with cout",
    ozet: "Learn to print text and numbers in order with <<, new lines and escape sequences.",
    neden:
      "Whatever a program calculates, the first way to see the result is to print it on the screen. Knowing exactly how the output is formed lets you show the result correctly and follow a mistake.",
    kullanim:
      "Command-line tools, exam solutions, printing values while debugging and simple reports all write to the screen with std::cout.",
    giris: [
      [
        "Printing in order with <<",
        [
          "The << operator can be used several times on the same line. The values go to the screen from left to right, in the order they are written. No space or new line is added between them automatically.",
          'That is why the spaces at the end of "Elma: " and at the start of " kg" matter; without them the output would be Elma:5kg.',
        ],
      ],
      [
        "Text and numbers",
        [
          'Everything inside quotes is text and is printed letter by letter: "3 + 4" appears on the screen as 3 + 4. Without quotes, 3 + 4 is an expression; it is calculated first and then its result (7) is printed.',
          'We write numbers without quotes: 5 is a whole number, while "5" is text with one character. They look the same on the screen but inside the program they have different types; only numbers can be used in calculations.',
        ],
      ],
      [
        "New line: \\n and std::endl",
        [
          "std::cout does not move to a new line on its own. Two separate std::cout statements also print on the same line if there is no new line character between them.",
          "To move to a new line you send either the \\n character or std::endl. Both move to a new line; std::endl also flushes the output buffer. This extra work is usually unnecessary and can slow the program down when many lines are printed; that is why the lessons use \\n.",
        ],
      ],
      [
        "Escape sequences",
        [
          "Some two-character forms that start with a backslash (\\) stand for a special character inside text. These are called escape sequences.",
        ],
        [
          ["Written as", "Meaning", "Example", "On the screen"],
          ["\\n", "New line", '"a\\nb"', "a and b on separate lines"],
          ["\\t", "Tab", '"a\\tb"', "a tab space between a and b"],
          ['\\"', "Double quote", '"\\"Hey\\""', '"Hey"'],
          ["\\\\", "Backslash", '"C:\\\\Ders"', "C:\\Ders"],
          ["\\'", "Single quote", "'\\''", "'"],
        ],
      ],
    ],
    ayrinti: [
      [
        "Printing decimal numbers",
        [
          "With the default settings, decimal numbers are printed with at most 6 significant digits and without unnecessary zeros: 2.50 appears as 2.5, 7.0 appears as 7, and 10.0 / 3 is printed as 3.33333.",
          "C++ uses a dot as the decimal separator; 2,5 is not one number but two separate values. Changing the number of digits (with <iomanip>) will be shown later.",
        ],
      ],
      [
        "When does the output reach the screen?",
        [
          "std::cout may first put what is written into a buffer and send it to the screen all at once. You do not notice this in a normal program: the buffer is flushed when the program ends or while it waits for input.",
          "std::endl flushes the buffer immediately. This is useful when you want to see what was printed up to a point where the program might crash; in other cases \\n is enough.",
        ],
      ],
      [
        "Single quotes and double quotes",
        [
          "'A' written with single quotes is a single character (char). \"A\" written with double quotes is text. std::cout prints both on the screen as A.",
          "Writing more than one character in single quotes ('AB') is not an error, but it produces a strange number and the compiler gives a warning. Always use double quotes for text.",
        ],
      ],
      [
        "How many digits after the decimal point?",
        [
          "std::cout writes a decimal number in a short form: 12.50 appears as 12.5. For values that need two digits, such as prices, first send std::fixed and then std::setprecision(2). Both stay in effect for the numbers that follow; setprecision needs <iomanip>.",
          "std::setw(8) reserves eight characters for the next value only and aligns it to the right. It is used to line up columns. These change only the look; the number itself stays the same.",
        ],
      ],
    ],
    terimler: [
      "The target that data is sent to; std::cout is the stream that prints to the screen.",
      "The << operator; it sends the value on its right to the stream.",
      "Something written that is calculated and produces a value (for example 3 + 4).",
      "A form starting with \\ that stands for a special character inside text (for example \\n).",
      "The area of memory where output collects before it is sent to the screen.",
      "Sending the output in the buffer to its target immediately.",
    ],
    hatalar: [
      [
        "Forgetting the space",
        "<< does not put a space between the values on its own.",
        'Write the space inside the text: "Yas: " << yas.',
      ],
      [
        "Forgetting the new line character",
        "Separate std::cout lines are not printed on separate screen lines automatically.",
        'Send "\\n" when the line is finished.',
      ],
      [
        "Putting an expression you want calculated inside quotes",
        "Everything inside quotes is text; it is not calculated.",
        'Send the text and the expression separately: "Toplam: " << 3 + 4.',
      ],
      [
        "Writing a single backslash (\\)",
        '\\ starts an escape sequence; the \\D in "C:\\Ders" is not a valid escape sequence.',
        "To see a backslash on the screen write \\\\.",
      ],
    ],
    gercek: [
      "Command-line programs print their results line by line; other programs read this output by looking at the line ends. That is why the rules about spaces and line ends matter.",
      "Developers print the values of variables with std::cout for a while when they look for a bug; to see what was printed close to a crash they use std::endl or std::cerr.",
    ],
    notlar: [
      "The program started; the screen is empty.",
      'Three values were sent in order: "Elma: ", 5 and " kg\\n". The spaces are in the output because they are inside the text.',
      "3 + 4 has no quotes, so it was calculated first; its result (7) went to the screen.",
      '"3 + 4" is inside quotes, so it was not calculated; the text was printed as it is.',
      "The program ended with return 0;.",
    ],
  },
};
