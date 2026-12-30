/**
 * C++ eğitiminin hata bulma, referans ve pointer derslerinin İngilizce anlatımı (0.9.5). Koşullar dersler-en.ts ile
 * aynıdır: yalnız dil denemesinde yüklenir, bir insan henüz gözden geçirmedi.
 */
import type { DersCevirisi } from "./dersCeviri.ts";

export const DERSLER_EN_CPP8: Record<string, DersCevirisi> = {
  "cpp.c08-derleyici-iletileri": {
    baslik: "Reading compiler messages",
    ozet: "Learn to find the file, line, code and reason in a message, tell errors from warnings, start with the first error and see hidden mistakes shown by warnings.",
    neden:
      "Every programmer sees compiler messages all the time. Someone who can read a message finds the place of the error in seconds; someone who cannot changes the code at random. Warnings do not stop compilation, but they are hints that very often report a real error.",
    kullanim:
      "Fixing a compile error, catching hidden errors from warnings and following the rule of code without warnings (/WX) in team projects all rest on these skills.",
    giris: [
      [
        "Errors and warnings",
        [
          "The compiler gives two kinds of message. An error: the code does not follow the rules of C++, and no program is produced. A warning: the code is valid but very likely does something you do not want, and a program is produced.",
          "Ignoring a warning can leave you with a program that runs but gives a wrong result. All examples in these lessons were tested at the highest recommended level (/W4).",
        ],
      ],
      [
        "The parts of a message",
        [
          "An MSVC message looks like this: file(line): error C2065: 'toplm': undeclared identifier. In order, you see the file name, the line number in parentheses, the kind and code of the message and finally the description. If you look up the code (C2065) in the documentation, you find a detailed explanation and examples.",
          "The program below does not compile: toplm was written instead of toplam. The message points to line 6 and to the undeclared name.",
        ],
        [
          ["Part", "Example", "Meaning"],
          ["File", "main.cpp", "The file that contains the error"],
          ["Line", "(6)", "The line where the compiler noticed the problem"],
          [
            "Kind and code",
            "error C2065",
            "Error or warning; the code to look up",
          ],
          [
            "Description",
            "'toplm': undeclared identifier",
            "A short description of the problem",
          ],
        ],
      ],
      [
        "Start with the first error",
        [
          "A single mistake can produce many messages in a row: a missing semicolon or brace makes the compiler misunderstand the following lines too. So always fix the first error at the top of the list and compile again; most of the others disappear by themselves.",
          "The line number does not always show the error itself but the place where the compiler noticed it. For a missing semicolon Clang points to the end of that line and MSVC to the next line; also look just before the line in the message.",
        ],
      ],
    ],
    ayrinti: [
      [
        "Warning levels",
        [
          "In MSVC /W0 turns warnings off, and /W1 to /W4 show more and more of them; /W4 is recommended for new projects. /Wall also turns on many warnings that are only for information. /WX treats all warnings as errors; teams use it to require code without warnings.",
          "Fix the cause of a warning instead of silencing it: writing an explicit static_cast for C4244 tells both the compiler and the reader that the conversion is on purpose.",
        ],
      ],
      [
        "Common messages",
        [
          "These are the messages beginners meet most often. The English texts are shown the way MSVC prints them; if the compiler is set to another language, the same code appears in that language.",
        ],
        [
          ["Code", "Message", "Likely cause"],
          [
            "error C2065",
            "'toplm': undeclared identifier",
            "undeclared name: most likely a typing mistake or a use outside the scope",
          ],
          [
            "error C2143",
            "syntax error: missing ';' before '}'",
            "the semicolon at the end of the previous line is missing",
          ],
          [
            "error C3861",
            "'yaz': identifier not found",
            "the function has not been declared yet where it is called",
          ],
          [
            "error C2440",
            "'initializing': cannot convert from 'const char [4]' to 'int'",
            "the value cannot be converted to the type of the variable",
          ],
          [
            "warning C4700",
            "uninitialized local variable 'x' used",
            "a variable is read before it has a value",
          ],
          [
            "warning C4244",
            "'=': conversion from 'double' to 'int', possible loss of data",
            "a decimal value is put in an integer; the fraction may be lost",
          ],
          [
            "warning C4706",
            "assignment used as a condition",
            "= may have been written instead of == in the condition",
          ],
          [
            "warning C4100",
            "'adet': unreferenced parameter",
            "the parameter is never used in the function",
          ],
        ],
      ],
      [
        "The messages you will see in PraxByte (Clang)",
        [
          "PraxByte compiles your code with Clang. Clang writes a message as file:line:column: error: description and does not use codes such as C2065. For example, main.cpp:6:18: error: use of undeclared identifier 'toplm' points to character 18 of line 6. The note lines below it are not errors; they give a suggestion such as \"did you mean 'toplam'?\" or show a related line.",
          "The square brackets at the end of a warning hold its name, such as [-Wparentheses]. You can search for this name instead of a code. The way to read the line, the kind and the description is the same for both compilers.",
        ],
        [
          ["Clang message", "MSVC counterpart", "Likely cause"],
          [
            "error: use of undeclared identifier 'toplm'",
            "C2065, C3861",
            "the name is misspelled or not declared",
          ],
          [
            "error: expected ';' at end of declaration",
            "C2146, C2143",
            "the semicolon at the end of the line is missing",
          ],
          [
            "error: cannot initialize a variable of type 'int' with an lvalue of type 'const char[6]'",
            "C2440",
            "a text was put in an integer variable",
          ],
          [
            "warning: using the result of an assignment as a condition without parentheses [-Wparentheses]",
            "C4706",
            "= was written instead of == in the condition",
          ],
          [
            "warning: implicit conversion from 'double' to 'int' changes value from 3.7 to 3 [-Wliteral-conversion]",
            "C4244",
            "the fraction of a decimal value is lost",
          ],
        ],
      ],
      [
        "A program that gives a warning but runs",
        [
          'The program below compiles and runs, but = is an assignment, not a comparison: sayi becomes 0, and the value of the condition is 0 too, that is, false. So "sifir" is never printed, and the value 5 is lost as well. /W4 gives warning C4706 for this line; reading the warning lets you find the error without running the program.',
        ],
      ],
    ],
    terimler: [
      "A message saying that the code breaks the rules of the language; it prevents the program from being produced.",
      "A message about code that is valid but suspicious; the program is still produced.",
      "How detailed the warnings of the compiler are (/W0 to /W4).",
      "Every warning stops the compilation.",
    ],
    hatalar: [
      [
        "Starting with the last message",
        "The later messages are often a side effect of the first error.",
        "Fix the first message and compile again.",
      ],
      [
        "Not caring about warnings",
        "Warnings such as C4700 or C4706 often point to a real error.",
        "Aim at compiling without warnings; understand the cause of each one.",
      ],
      [
        "Looking only at the line shown",
        "With errors such as a missing ; or } the compiler may notice the problem later; a missing } is often reported at the end of the file.",
        "Look just before the line shown as well.",
      ],
    ],
    gercek: [
      "Software companies compile with /WX on their continuous integration servers and do not accept a change that leaves a warning.",
      "In large projects a single missing header leads to hundreds of messages; a developer who finds the first one solves the problem in minutes.",
    ],
  },
  "cpp.c08-hata-ayiklayici": {
    baslik: "Following a program with a debugger",
    ozet: "Learn to narrow down where a mistake is by observation: breakpoints, single steps, watching variables and the call stack.",
    neden:
      "When a compiled program gives a wrong result, the compiler cannot help. A debugger stops the program at the line you want and shows the values of the variables at that moment, so you narrow down the place of the error by observing instead of guessing.",
    kullanim:
      "With a debugger you find the line where an invoice goes wrong, see why a loop runs one round too few and learn in which chain of functions a program crashed.",
    giris: [
      [
        "Breakpoints",
        [
          "A breakpoint is a line where the program will stop while it runs. In Visual Studio and VS Code you set one by clicking the space to the left of the line number or with F9. When the program is started with the debugger (F5) and reaches that line, it stops before the line runs.",
          "Once it has stopped, you can see the current values of all local variables. Put the breakpoint just before the area where you suspect the error.",
        ],
      ],
      [
        "Going step by step",
        [
          "After it stops, the program is moved forward line by line. Step Over (F10) runs the current line and goes to the next one; if the line contains a function call, it finishes the call in one step. Step Into (F11) enters the called function. Step Out (Shift+F11) runs the rest of the current function and returns to the caller. Continue (F5) goes on until the next breakpoint.",
        ],
        [
          ["Command", "Shortcut (Visual Studio)", "What does it do?"],
          ["Step Over", "F10", "Run the line; do not enter the calls"],
          ["Step Into", "F11", "Enter the call on the line"],
          [
            "Step Out",
            "Shift+F11",
            "Finish the function and return to the caller",
          ],
          ["Continue", "F5", "Run until the next breakpoint"],
        ],
      ],
      [
        "Watching variables",
        [
          "The Locals window shows the variables of the current function, and the Watch window the expressions you type (for example toplam, i < n). Values that change in a step are highlighted. This is the same as the step by step tables in the lessons; the only difference is that the program itself shows the values.",
          "The trace in this lesson takes a faulty program: the sum from 1 to 4 should be 10, but the program prints 6. By watching the values you find that the error is in the loop condition.",
        ],
      ],
    ],
    ayrinti: [
      [
        "The call stack window",
        [
          "The Call Stack window shows the chain of functions that led to the point where the program stopped: the running function is at the top and its callers are below. Double-clicking a line shows the variables of that function. At the moment of a crash, the call stack is the most valuable information about where the error comes from.",
        ],
      ],
      [
        "A method for narrowing down an error",
        [
          "1) Find a small input that repeats the error every time. 2) Work out the correct result by hand. 3) Put a breakpoint in the middle of the program and compare the values: if they are correct, the error comes later; if not, it comes earlier. 4) Halve the range until you reach the line where the first wrong value appears.",
          "Without a debugger the same method works with temporary output lines (std::cerr << ...); delete these lines when you are done.",
        ],
      ],
      [
        "Debug builds",
        [
          "For variables and lines to appear correctly in the debugger, the program is compiled with debug information and without optimisation: the Debug configuration in Visual Studio, /Zi and /Od on the MSVC command line. In a Release build some variables may not be visible and lines may seem to be skipped.",
        ],
      ],
    ],
    terimler: [
      "A tool that stops the program, runs it step by step and shows the values.",
      "The line where the program will stop.",
      "Running the line in one step / entering the called function.",
      "A window that shows the values of the chosen expressions.",
      "The list of function calls that are waiting at that moment.",
    ],
    hatalar: [
      [
        "Changing the code by guessing",
        "A change made without knowing the cause adds new errors and can hide the real one.",
        "Observe first: find the line where the first wrong value appears.",
      ],
      [
        "Diving into library code with Step Into",
        "Entering calls such as std::cout gets you lost in hundreds of unrelated lines.",
        "Use F11 for your own functions and F10 for the others; if you enter by mistake, press Shift+F11.",
      ],
      [
        "Debugging a Release build",
        "Because of optimisation, variables are not visible and lines seem to run out of order.",
        "Compile with the Debug configuration.",
      ],
    ],
    gercek: [
      "In banking software a wrong interest calculation is found by putting a breakpoint in the calculating function and watching the values in between.",
      "Game developers catch the moment when a character walks through a wall with a conditional breakpoint (for example when konum.x > 100).",
    ],
    notlar: [
      "Expected result: 1 + 2 + 3 + 4 = 10. The program prints 6. A breakpoint is put on the for line and we go step by step.",
      "n = 4.",
      "toplam = 0. The values are correct so far.",
      "Breakpoint: i = 1, and in the Watch window i < n is true.",
      "F10: toplam = 1. Correct.",
      "i = 2.",
      "toplam = 3. Correct.",
      "i = 3.",
      "toplam = 6. Correct. Next, 4 should be added.",
      "i = 4, but i < n, that is 4 < 4, is false: the loop ends! 4 will never be added. The error is here: the condition should be i <= n.",
      "The program prints 6. By watching the values we found that the error is in the loop condition and not in the line that adds.",
    ],
  },
  "cpp.c08-assert-ve-test": {
    baslik: "assert and simple tests",
    ozet: "Learn to check assumptions with assert, write tests that compare expected and actual results, and catch mistakes with boundary values.",
    neden:
      "A program that works for a few inputs does not necessarily work for every input. Checking your assumptions with assert and testing functions with chosen inputs lets you find errors before the user does.",
    kullanim:
      'It is used to show that a function that calculates an invoice behaves correctly for a zero amount, the highest discount and a negative input, and to write down assumptions such as "the list cannot be empty at this point".',
    giris: [
      [
        "assert",
        [
          'assert(kosul), from the <cassert> header, does nothing if the condition is true. If it is false, it prints the file name, the line and the condition and stops the program at once. So an assumption of the kind "this must always be true here" is noticed the moment it breaks.',
          "assert is not for catching the mistakes of the user but for catching the programmer's own mistakes.",
        ],
      ],
      [
        "A failing assert",
        [
          "If the condition is false, MSVC prints a message like this and the program ends abnormally: Assertion failed: adet > 0, file main.cpp, line 6. The program below stops on purpose, so it is not run in the lesson.",
        ],
      ],
      [
        "Expected and observed",
        [
          "A test has three parts: the input, the expected result (worked out by hand) and the observed result (given by the program). If the two are the same, the test passes. Putting the tests in a table and running them with a loop makes it easy to try them all again after every change.",
          "The trace catches an error in an absolute value function with a boundary test.",
        ],
      ],
    ],
    ayrinti: [
      [
        "Boundary values",
        [
          'Most errors hide at the edges of ranges: mixing up < and <=, 0, an empty list, the largest value. So for every condition you test just below the boundary, the boundary itself and just above it. For the rule "18 and over", 17, 18 and 19 are good choices; 5 and 40 do not reveal a boundary error.',
        ],
        [
          ["Rule", "Good test inputs"],
          ["puan >= 50 passes", "49, 50, 51"],
          ["valid from 0 to 100", "-1, 0, 100, 101"],
          ["Sum of a list", "empty list, one element, many elements"],
        ],
      ],
      [
        "NDEBUG",
        [
          "If the NDEBUG macro is defined (usually /DNDEBUG in Release builds), all asserts are removed from the code and nothing is checked. So never write something the program needs inside assert: assert(++sayac < 10) does not increase sayac at all in Release.",
        ],
      ],
      [
        "static_assert",
        [
          'static_assert(kosul, "message") is checked during compilation; if the condition is false, the program does not compile at all. It works only with values known at compile time: static_assert(sizeof(int) == 4, "int must be 4 bytes").',
        ],
      ],
    ],
    terimler: [
      "Checking in the program a condition that must be true.",
      "Giving an input and comparing the observed result with the expected one.",
      "The values at and right around the point where a condition changes.",
      "A condition checked during compilation.",
    ],
    hatalar: [
      [
        "Doing work inside assert",
        "When NDEBUG is defined, assert and the work inside it disappear completely.",
        "Do the work on a separate line first and check its result with assert.",
      ],
      [
        "Checking user input with assert",
        "A wrong input is not a programmer's error; the program must warn, not crash.",
        "Check user input with if and give a clear message.",
      ],
      [
        "Testing only with easy inputs",
        "Boundary errors do not show up with values in the middle.",
        "Also test the boundary of every condition, zero and the extreme values.",
      ],
      [
        "Taking the expected result from the program",
        'If you write the output of the program down as "expected", you accept the error as correct too.',
        "Work out the expected value by hand or in another way.",
      ],
    ],
    gercek: [
      "Software teams run thousands of automatic tests for every change; if one fails, the change is not accepted.",
      "Game engines use assert heavily in development builds; these checks are turned off in the released version.",
      "Payment systems test their amounts at boundaries such as 0, rounding to the smallest coin and the highest amount.",
    ],
    notlar: [
      "The function mutlak will be tested with four inputs. They include boundary values: 0 and -1.",
      "The test table is ready: inputs and expected values.",
      "Test 1: input 5, expected 5.",
      "Observed: mutlak(5) = 5.",
      "Expected and observed are the same.",
      "The test passed.",
      "Test 2: input 0, expected 0.",
      "Observed: mutlak(0) = 0.",
      "Expected and observed are the same.",
      "The test passed.",
      "Test 3: input -1, expected 1.",
      "Observed: mutlak(-1) = -1.",
      "-1 ≠ 1: the test failed.",
      "The else branch is entered.",
      "The failed test is printed with its details: the condition in the function is x < -1, which leaves -1 out; it should be x < 0.",
      "Test 4: input -7, expected 7.",
      "Observed: mutlak(-7) = 7.",
      "Expected and observed are the same.",
      "The test passed.",
      "All tests are done.",
      "Summary. Tested only with 5 and -7, the error would never have been seen; the boundary value -1 caught it.",
    ],
  },
  "cpp.c09-referanslar": {
    baslik: "References",
    ozet: "Learn that a reference is a second name for an object, passing by reference, const references and the danger of dangling references.",
    neden:
      "Functions work with copies of their arguments; they cannot change the caller's variable, and copying large objects takes time. A reference gives an existing variable a second name, so the function can work with the original variable instead of a copy.",
    kullanim:
      "Functions that swap two values, update the balance of an account or read a large text without copying it use reference parameters.",
    giris: [
      [
        "Defining a reference",
        [
          "The line int& r = a; does not create a new variable; it gives a a second name (an alias). From then on everything done to r is done directly to a: writing r = 10 makes a 10.",
          "A reference must be bound to a variable when it is defined and cannot be bound to another one later. Writing r = b does not bind r to b; it copies the value of b into a.",
        ],
      ],
      [
        "Passing by reference",
        [
          "If & is added to the type of the parameter (int& x), the function takes the caller's variable without copying it. Changing x inside the function changes the caller's variable. When you pass by value (int x), the function changes only its own copy.",
          "The trace shows how the function takas changes a and b in main thanks to references.",
        ],
      ],
      [
        "const references",
        [
          "A parameter such as const std::string& metin reads the text without copying it but does not allow changing it. It is the best way to only read large objects: it is fast, and it guarantees that the function will not spoil the object.",
        ],
      ],
    ],
    ayrinti: [
      [
        "A reference must be initialised",
        ["A reference without a variable to bind to does not compile."],
      ],
      [
        "Dangling references",
        [
          "Returning a reference to a local variable of the function is a serious error: when the function ends, the local variable disappears and the reference points to an object that no longer exists (a dangling reference). Using it is undefined behaviour; the program sometimes looks correct and sometimes crashes. MSVC gives warning C4172 in this case. The piece below is wrong on purpose and is not run.",
        ],
      ],
      [
        "Which one, and when?",
        ["A short set of rules solves most cases."],
        [
          ["Aim", "Form of the parameter", "Example"],
          ["Read a small value", "By value", "int x, double fiyat"],
          ["Read a large object", "const reference", "const std::string& ad"],
          ["Change the caller's variable", "Reference", "int& sayac"],
        ],
      ],
      [
        "Getting two results from a function",
        [
          "return gives a single value. A call that asks how many hours and minutes 135 minutes make wants two results. The variables for the results are passed by reference, and the function writes directly to them.",
          "toplam is only read, so it is taken by value. When you look at the call, you cannot see which variable will change: in cevir(135, saat, dakika) only the header of the function tells you. So choose clear parameter names.",
        ],
      ],
    ],
    terimler: [
      "A second name for an existing object.",
      "The function takes the caller's variable without copying it.",
      "The function works with a copy of the variable.",
      "A reference that is still bound to an object that no longer exists.",
    ],
    hatalar: [
      [
        "Forgetting the &",
        "void artir(int x) changes only the copy; the caller's variable stays the same.",
        "Write the parameter that must change the variable as int&.",
      ],
      [
        "Trying to bind a reference again",
        "r = b does not bind r to b; it copies the value of b into the variable r is bound to.",
        "If you need another object, define a new reference.",
      ],
      [
        "Returning a reference to a local variable",
        "The local variable disappears when the function ends, and the reference dangles.",
        "Return the value itself (int, std::string).",
      ],
      [
        "Taking a large object by value when it is only read",
        "The whole object is copied in every call.",
        "Use a const reference: const std::string& ad.",
      ],
    ],
    gercek: [
      "In games, the function that lowers a player's health takes the player object by reference; lowering the health of a copy has no effect.",
      "Functions that handle a long document take the text by const reference and so avoid copying millions of characters.",
    ],
    notlar: [
      "main will create two variables and call the function takas.",
      "a = 3.",
      "b = 8.",
      "takas(a, b) is called. x is now a second name for a, and y for b; no value is copied.",
      "gecici keeps the value of x (that is, of a): 3.",
      "Writing to x is writing to a: a is now 8.",
      "Writing to y is writing to b: b is now 3. The function ends.",
      "The variables in main really changed places. With the parameters int x, int y only the copies would change, and you would see 3 8 on the screen.",
    ],
  },
  "cpp.c09-pointer-mantigi": {
    baslik: "How pointers work",
    ozet: "Learn addresses, pointer definitions, the & and * operators, checking for nullptr and how pointers differ from references, step by step with symbolic addresses.",
    neden:
      'Every object in memory has an address. A pointer is a variable that holds this address: it lets you change at run time which object you work with, show that there is "no object yet" and move through arrays. It is the basis of memory management in C++ and of many libraries.',
    kullanim:
      'Pointers are used to point to an element found in a list, to report "not found" with nullptr and to access memory directly in code that talks to the operating system and the hardware.',
    giris: [
      [
        "Addresses",
        [
          "You can think of memory as a long row of numbered boxes. Every variable sits in one of these boxes (or in several in a row); the number of the box is the address of the variable. The expression &puan gives the address of the variable puan.",
          "Addresses can change every time the program is run. Addresses shown in this lesson, such as 0x0019FF3C, are only examples: they explain the idea, and in a real run you will see other numbers.",
        ],
        [
          ["Address (example)", "Variable", "Value"],
          ["0x0019FF3C", "puan", "40"],
          ["0x0019FF30", "p", "0x0019FF3C"],
        ],
      ],
      [
        "Defining a pointer, & and *",
        [
          "The line int* p = &puan; defines a pointer named p that holds the address of an object of type int, and gives it the address of puan. Now p points to puan.",
          'Placed before a pointer, the operator * reaches the object it points to (dereference): writing *p = 55 makes puan 55. In short: & means "take the address", * means "go to the object at the address".',
          "Careful: * has two meanings in two places. In a definition (int* p) it is part of the type; in an expression (*p) it goes to the object at the address.",
        ],
      ],
      [
        "nullptr",
        [
          'nullptr is the pointer value that points to no object. It means "there is no object yet" or "what you are looking for was not found". Going through a pointer that is nullptr with * is undefined behaviour and usually crashes the program, so check if (p != nullptr) before you use it.',
          "The trace shows how a variable changes through a pointer and how nullptr is checked. The value of the pointer itself (the address) is only an example and is not measured.",
        ],
      ],
    ],
    ayrinti: [
      [
        "The difference between pointers and references",
        ["Both let you reach another object, but their rules are different."],
        [
          ["Property", "Reference (int& r)", "Pointer (int* p)"],
          ["Initialisation", "Required", "Optional (but it should be done)"],
          ["Can it be empty?", "No", "Yes: nullptr"],
          ["Can it move to another object?", "No", "Yes: p = &baska"],
          ["Access to the object", "r", "*p"],
          [
            "Recommended use",
            "Parameters, aliases",
            "Links that can be empty or change",
          ],
        ],
      ],
      [
        "Changing the pointer and changing the object",
        [
          "p = &b; changes the pointer itself: now it points to b, and a is not affected. *p = 7; changes the object it points to. Mixing up these two is the most common pointer error.",
        ],
      ],
      [
        "Uninitialised pointers",
        [
          "After the definition int* p; the pointer holds a random address. Writing *p = 5 writes to an unknown place in memory: this is undefined behaviour. A pointer must always start with the address of an object or with nullptr. The piece below is wrong on purpose and is not run.",
        ],
      ],
    ],
    terimler: [
      "The place of an object in memory.",
      "A variable that holds the address of an object.",
      "The operator that gives the address of an object.",
      "Reaching the object that the pointer points to.",
      "The pointer value that points to no object.",
    ],
    hatalar: [
      [
        "Using an uninitialised pointer",
        "int* p; holds a random address; *p is undefined behaviour.",
        "Start it with int* p = nullptr; or int* p = &x;.",
      ],
      [
        "Using * without checking for nullptr",
        "Going through an empty pointer can crash the program.",
        "Check with if (p != nullptr).",
      ],
      [
        "Mixing up p = 5 and *p = 5",
        "p = ... changes the pointer; *p = ... changes the object it points to. Assigning 5 to an int* p does not even compile.",
        "Use *p to change the object.",
      ],
      [
        "Thinking that an address is fixed",
        "Addresses can change in every run.",
        "Do not base calculations or records on addresses; rely only on the relations between pointers.",
      ],
    ],
    gercek: [
      "Search functions return the address of the object they find, or nullptr if there is none.",
      "Data structures such as linked lists and trees consist of nodes that point to each other.",
      "In embedded systems the hardware registers are reached through pointers to certain addresses.",
    ],
    notlar: [
      "A variable and a pointer to it will be used. The addresses are examples.",
      "puan = 40.",
      "p holds the address of puan. *p is puan itself: 40.",
      "Writing to *p is writing to puan.",
      "puan became 60; the address that p holds did not change.",
      "puan and *p are the same object.",
      "p points to no object any more; !p (is p empty?) is true. puan is still there; only the pointer changed.",
      "A check before use: p is empty.",
      "The empty pointer was not followed with *; the program ended safely.",
    ],
  },
  "cpp.c09-pointer-dizi": {
    baslik: "Pointers and arrays",
    ozet: "Learn how an array name turns into a pointer, pointer arithmetic, the one-past-the-end rule and that out-of-bounds access is undefined behaviour.",
    neden:
      "An array is a row of elements that stand next to each other in memory; a pointer holds an address. Together they let you move through an array without an index and understand how passing an array to a function really works. You also see here where out-of-bounds errors come from.",
    kullanim:
      "Code that works on C libraries, network packets and file buffers moves through the data with a pair of pointer and length. The iterators of std::vector and the other containers rest on the same idea.",
    giris: [
      [
        "From an array to a pointer",
        [
          "In most expressions the name of an array turns into the address of its first element: with int* p = d; the pointer p points to d[0]. When you pass an array to a function, it is this address that is passed; so the function cannot know the length of the array, and the length is passed separately.",
        ],
        [
          ["Address (example)", "Element", "Value"],
          ["0x1000", "d[0]", "7"],
          ["0x1004", "d[1]", "2"],
          ["0x1008", "d[2]", "9"],
          ["0x100C", "d[3]", "4"],
        ],
      ],
      [
        "Pointer arithmetic",
        [
          "p + 1 is the address of the next element. The address moves forward not by one byte but by the size of one element: if int has 4 bytes, it goes from the example address 0x1000 to 0x1004. *(p + i) is the same as p[i]; writing d[i] in fact means *(d + i).",
          "The difference of two pointers in the same array (son - p) gives the number of elements between them. p++ moves the pointer forward by one element.",
        ],
      ],
      [
        "Bounds and undefined behaviour",
        [
          "A pointer one past the last element (d + 4) can be calculated and used in a comparison, but it cannot be read with *. Calculating further or reading outside the bounds is undefined behaviour: the program may read a wrong value, spoil another variable or crash.",
          "The trace moves through the array with a pointer, finds the largest element and shows how the loop stops at the boundary.",
        ],
      ],
    ],
    ayrinti: [
      [
        "Passing an array to a function",
        [
          "void yaz(const int d[], int n) and void yaz(const int* d, int n) mean the same. Inside the function sizeof(d) gives the size of the pointer and not of the array (8 bytes on x64 Windows, 4 bytes in the 32-bit WebAssembly environment). This is why the length is a separate parameter.",
        ],
      ],
      [
        "An out-of-bounds example",
        [
          "Because of <= the loop below reads d[4], which is outside the array. This piece is wrong on purpose and is not run.",
        ],
      ],
    ],
    terimler: [
      "The name of an array turning into the address of its first element.",
      "Adding an integer to a pointer or subtracting one; it moves by the size of an element.",
      "The address right after the last element; it can be compared but not read.",
      "Reading or writing memory outside the array.",
    ],
    hatalar: [
      [
        "Thinking that p + 1 moves forward by one byte",
        "Pointer arithmetic works with the size of an element.",
        'Read p + 1 as "the next element".',
      ],
      [
        "Using <= at the boundary of a loop",
        "p <= d + n reads outside the array in the last round.",
        "Use p < d + n or p != son.",
      ],
      [
        "Finding the length of an array with sizeof in a function",
        "An array that comes as a parameter is a pointer; sizeof gives the size of the pointer.",
        "Pass the length as a separate parameter.",
      ],
      [
        "Subtracting pointers into different arrays",
        "The difference has a meaning only for pointers in the same array; otherwise it is undefined.",
        "Compare only elements of the same array.",
      ],
    ],
    gercek: [
      "A packet that comes from the network card is an array of bytes; drivers read its headers with pointer arithmetic.",
      "Image processing code keeps the pixels of a picture as one long array and jumps to the start of each row with a pointer.",
      "Many security holes come from writing out of bounds; this is why modern C++ recommends std::span and the containers.",
    ],
    notlar: [
      "We move through the array with a pointer instead of an index. The measured value is p - d: how many elements p is away from the start of the array.",
      "The name of the array turns into the address of its first element: p points to d[0].",
      "son points one past the last element. This address can be used in a comparison but cannot be read with *.",
      "Start: the first element.",
      "p ≠ son: the round goes on, *p = 7.",
      "7 > 7 is false.",
      "p moves to the next element: the address moves forward by one int (4 bytes).",
      "p ≠ son: the round goes on, *p = 2.",
      "2 > 7 is false.",
      "p moves to the next element: the address moves forward by one int (4 bytes).",
      "p ≠ son: the round goes on, *p = 9.",
      "9 > 7: a new largest value.",
      "enBuyuk = 9.",
      "p moves to the next element: the address moves forward by one int (4 bytes).",
      "p ≠ son: the round goes on, *p = 4.",
      "4 > 9 is false.",
      "p points to the same place as son.",
      "p == son: the loop ends. *p is not read here; it is outside the array.",
      "The largest element is 9.",
    ],
  },
};
