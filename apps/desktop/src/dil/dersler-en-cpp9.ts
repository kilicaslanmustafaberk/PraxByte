/**
 * C++ eğitiminin const, bellek, struct ve enum derslerinin İngilizce anlatımı (0.9.5). Koşullar dersler-en.ts ile
 * aynıdır: yalnız dil denemesinde yüklenir, bir insan henüz gözden geçirmedi.
 */
import type { DersCevirisi } from "./dersCeviri.ts";

export const DERSLER_EN_CPP9: Record<string, DersCevirisi> = {
  "cpp.c09-const-dogrulugu": {
    baslik: "const correctness",
    ozet: "Learn const objects, how a pointer to const differs from a const pointer, and const reference and pointer parameters in functions that only read.",
    neden:
      'References and pointers let you change an object from somewhere else; this is powerful but dangerous. const gives the compiler the promise "this object will not be changed from here". The compiler checks the promise, catches accidental writes during compilation and shows the reader your intention.',
    kullanim:
      "const guarantees that a function which prints a report does not spoil the data, protects fixed rates (such as a VAT rate) and lets you share large objects safely by const reference.",
    giris: [
      [
        "const objects",
        [
          "After the definition const int kdv = 20; no new value can be assigned to kdv; trying it is a compile error. A const object must be initialised when it is defined.",
        ],
      ],
      [
        "Pointer to const and const pointer",
        [
          "The place of const matters. The rule: const belongs to what is on its left; if there is nothing on its left, to what is on its right.",
          "const int* p (or int const* p): the int that p points to cannot be changed, but p can point to another object. int* const p: p itself cannot be changed (it always points to the same object), but the int can be changed. const int* const p: neither can be changed.",
        ],
        [
          ["Definition", "*p = 5", "p = &baska"],
          ["int* p", "Allowed", "Allowed"],
          ["const int* p", "Does not compile", "Allowed"],
          ["int* const p", "Allowed", "Does not compile"],
          ["const int* const p", "Does not compile", "Does not compile"],
        ],
      ],
      [
        "const reference parameters",
        [
          "Functions that only read should take their parameters as a const reference or a pointer to const. The C++ Core Guidelines (Con.3) recommend making this the default: if there is no need to change something, use const.",
          "The trace shows a function toplam that takes an array as const int* and only reads it.",
        ],
      ],
    ],
    ayrinti: [
      [
        "The compiler checks the promise",
        [
          "Trying to write through a pointer to const does not compile: MSVC gives an error such as C3892 (cannot assign to a const variable).",
        ],
      ],
      [
        "An object that is not const, a path that is",
        [
          "In the definition const int* p = &x; x itself is not const; it only cannot be changed through p. If x is changed directly, *p shows the new value.",
        ],
      ],
      [
        "The other direction is forbidden",
        [
          "The address of a const object cannot be given to a pointer without const: const int k = 1; int* p = &k; does not compile. Otherwise the const object could be changed through p.",
        ],
      ],
      [
        "What does a const parameter accept?",
        [
          'A function that takes const std::string& accepts both a variable and a temporary text. A reference without const binds only to a variable that can be changed; if you pass a ready text such as "merhaba", the program does not compile.',
          "So writing const for a parameter that is only read makes the function usable in more places. The second call below is valid only thanks to const.",
        ],
      ],
    ],
    terimler: [
      "The habit of marking with const everything that must not change.",
      "A pointer that cannot change the object it points to (const int*).",
      "A pointer that cannot be directed to another object (int* const).",
      "A reference that cannot change the object it is bound to.",
    ],
    hatalar: [
      [
        "Mixing up const int* and int* const",
        "One locks the object, the other the pointer itself.",
        'Read from right to left: int* const p = "p is a const pointer to int".',
      ],
      [
        "Forgetting const in a function that only reads",
        "The function cannot be called with const objects, and accidental writes are not caught.",
        "Make parameters that are only read const (Con.3).",
      ],
      [
        "Removing const with const_cast",
        "Changing an object that really is const is undefined behaviour.",
        "Correct the design; do not make an object const if it has to change.",
      ],
    ],
    gercek: [
      "Most library functions that only read (for example std::string::size) are const; they can be called with const objects too.",
      "In financial software, rates and rules are defined as const; accidental changes are caught during compilation.",
    ],
    notlar: [
      "The function toplam takes the array as const int*: it can read it but not change it.",
      "adet is a constant that cannot change; it can be used as the size of an array.",
      "An array of three marks.",
      "toplam(notlar, adet) is called. d receives the address of notlar[0]; a write such as d[i] = 0 would not compile.",
      "The local sum.",
      "i = 0 < 3.",
      "d[0] is only read: t = 70.",
      "i = 1 < 3.",
      "d[1] is only read: t = 155.",
      "i = 2 < 3.",
      "d[2] is only read: t = 215.",
      "i = 3: the loop ends.",
      "The sum is returned; the array never changed.",
      "The result arrived in main.",
      "70 + 85 + 60 = 215.",
    ],
  },
  "cpp.c10-bellek-bolgeleri": {
    baslik: "Memory regions",
    ozet: "Learn automatic, static and dynamic lifetime, how the stack differs from the heap and how a static local variable keeps its value.",
    neden:
      "Every variable has a lifetime: when it comes into being and when it disappears. A programmer who does not know this accesses a variable that is gone or expects a value to be kept. The areas of memory are the key to most pointer errors and performance problems.",
    kullanim:
      "To count how many times a function was called, to hold large data without a stack overflow and to return a result safely from a function, you have to know in which area a variable lives.",
    giris: [
      [
        "Automatic lifetime",
        [
          "Ordinary variables defined in a function or in a { } block have an automatic lifetime: they come into being on the line where they are defined and disappear by themselves at the end of the block. They are created again every time the function is called.",
          "These variables usually live in an area of memory called the stack. The stack is fast but small: on Windows it is about 1 MB by default.",
        ],
      ],
      [
        "Static lifetime",
        [
          "Global variables and local variables defined with the keyword static have a static lifetime: they live as long as the program. A static local variable is initialised only once, when it is first reached; in later calls it keeps its previous value.",
          "The trace shows how an automatic and a static variable in the same function behave differently over two calls.",
        ],
      ],
      [
        "Dynamic lifetime",
        [
          "Objects created with new have a dynamic lifetime: they live until the programmer deletes them with delete, and they do not disappear when the block ends. These objects lie in a large area called the heap (free store). It is used for data whose size is known only at run time or that is very large; the details come in the next lesson.",
        ],
        [
          [
            "Kind",
            "Example",
            "When is it created?",
            "When does it disappear?",
            "Usually where?",
          ],
          [
            "Automatic",
            "int x = 0; (inside a function)",
            "On the line of the definition",
            "At the end of the block",
            "Stack",
          ],
          [
            "Static",
            "int sayac; (global), static int n;",
            "At the start of the program / when first reached",
            "At the end of the program",
            "Static data area",
          ],
          [
            "Dynamic",
            "new int(5)",
            "When new runs",
            "When delete runs",
            "Heap",
          ],
        ],
      ],
    ],
    ayrinti: [
      [
        "Stack and heap",
        [
          "The C++ standard defines the lifetimes; stack and heap are the way the compiler and the operating system carry them out. The stack is an area of memory that grows as functions are called and shrinks as they return; taking and giving back memory is almost free. Taking memory from the heap is slower, but its size limit is much larger.",
          "Putting a large array on the stack (int dev[1000000]; about 4 MB) or recursion that never ends causes a stack overflow, and the program crashes.",
        ],
      ],
      [
        "Disappearing at the end of the block",
        [
          "A variable in an inner block disappears when the block ends; it cannot be used from outside.",
        ],
      ],
      [
        "The price of global variables",
        [
          "A global variable can be changed from everywhere, so when an error appears it is hard to find who changed it. For small jobs such as a counter, a static local variable or values passed as parameters are preferred.",
        ],
      ],
    ],
    terimler: [
      "The period during which an object exists.",
      "A lifetime that starts and ends with the block.",
      "A lifetime that lasts as long as the program.",
      "A lifetime that starts with new and ends with delete.",
      "The areas of memory where automatic and dynamic objects usually live.",
    ],
    hatalar: [
      [
        "Expecting a local variable to keep its value",
        "An automatic variable is created again in every call.",
        "If you need a value between calls, use a static local variable or a parameter.",
      ],
      [
        "Putting a very large array on the stack",
        "The stack is small; if it overflows, the program crashes.",
        "Use std::vector for large data (its data is on the heap).",
      ],
      [
        "Making everything a global variable",
        "Nobody can follow who changes what.",
        "Define a variable in the narrowest scope where it is used.",
      ],
    ],
    gercek: [
      "Web servers use automatic variables for each request; when the request ends, the memory is cleaned up by itself.",
      "Games keep the data of a level on the heap; the stack cannot hold data of this size.",
    ],
    notlar: [
      "toplamCagri is a global variable: it is created before the program starts and lives until the program ends.",
      "First call: the static local kendi is initialised with 0 once.",
      "gecici has an automatic lifetime: it is created again in every call and becomes 0.",
      "kendi = 1.",
      "gecici = 1.",
      "toplamCagri = 1.",
      "11 is returned. When the function ends, gecici disappears; kendi and toplamCagri live on.",
      "a = 11.",
      "Second call: kendi is not initialised again; its previous value (1) is kept.",
      "gecici has an automatic lifetime: it is created again in every call and becomes 0.",
      "kendi = 2.",
      "gecici = 1.",
      "toplamCagri = 2.",
      "21 is returned. When the function ends, gecici disappears; kendi and toplamCagri live on.",
      "b = 21.",
      "gecici started again every time; kendi and toplamCagri accumulated between the calls.",
    ],
  },
  "cpp.c10-dinamik-bellek": {
    baslik: "new and delete",
    ozet: "Learn to allocate memory with new and delete, matching new[] with delete[], ownership and why std::vector and std::unique_ptr are preferred.",
    neden:
      "Arrays of fixed size require you to know the size when you write the program. How many marks the user will enter is known only at run time. new takes memory at run time and delete gives it back. Understanding this mechanism helps you see inside tools such as std::vector and find the source of memory errors.",
    kullanim:
      "Dynamic memory is used to make room for as many records as are read from a file, to create new enemies during a game and for objects that must live on after a function ends. Modern C++ mostly does this with std::vector and smart pointers.",
    giris: [
      [
        "new and delete",
        [
          "new int(5) creates an int on the heap, initialises it with 5 and returns its address. When you are done with this object, delete p; gives the memory back. If delete is not called, the memory stays occupied for nothing until the program ends: this is called a memory leak.",
        ],
      ],
      [
        "new[] and delete[]",
        [
          "new int[n] takes memory for an array of n elements; n may be known only at run time. The array is given back with delete[]. What is taken with new must be given back with delete, and what is taken with new[] with delete[]; mixing them is undefined behaviour.",
          "The trace makes room for marks whose number is read from the user, calculates their sum and gives the memory back correctly.",
        ],
      ],
      [
        "Ownership",
        [
          "It must be clear who deletes a dynamic object: this is called ownership. An object has a single owner, and only the owner deletes it. If two places delete the same object you get a double delete, and if no place does, a leak.",
        ],
      ],
    ],
    ayrinti: [
      [
        "Why is it avoided?",
        [
          "The C++ Core Guidelines (R.11) recommend not calling new and delete directly. If a function leaves with return or an exception before it reaches delete, the memory leaks. Instead, tools that manage memory by themselves are used: std::vector for arrays and std::unique_ptr for a single object. They give the memory back on their own when they leave their scope.",
          "The auto in the code lets the compiler work out the type of p (std::unique_ptr<int>) from the expression on the right. std::vector is covered in detail in module C16 and smart pointers in C19; here just notice that they do not need a delete written by hand.",
        ],
      ],
      [
        "Returning dynamic memory from a function",
        [
          "If a function returns an array it created with new, the ownership passes to the caller, and deleting it is the caller's job. This responsibility is easily forgotten; returning a std::vector is safer.",
        ],
      ],
      [
        "Deleting nullptr",
        [
          "delete nullptr; does nothing and is safe. So setting the pointer to nullptr after deleting makes an accidental second delete harmless.",
        ],
      ],
    ],
    terimler: [
      "Taking memory from the heap at run time.",
      "Giving memory taken with new back to the operating system or the allocator.",
      "Memory that was taken is never given back.",
      "The responsibility for deleting an object.",
      "A pointer that deletes the object it points to by itself when it leaves its scope.",
    ],
    hatalar: [
      [
        "Forgetting delete",
        "The memory is not given back until the program ends; programs that run for a long time run out of memory.",
        "Use std::vector or std::unique_ptr; if you wrote new by hand, make sure that there is a delete on every way out.",
      ],
      [
        "Deleting with delete what was taken with new[]",
        "Forms that do not match are undefined behaviour.",
        "new ↔ delete, new[] ↔ delete[].",
      ],
      [
        "Using the pointer after deleting",
        "The pointer still holds the old address, but that place is no longer valid.",
        "Set the pointer to nullptr after deleting.",
      ],
    ],
    gercek: [
      "Text editors take more memory as the document grows; std::vector and std::string do this inside with new and delete.",
      "On servers that run for a long time even a small leak fills the memory within days; so teams restrict writing new by hand.",
    ],
    notlar: [
      "The number of marks is not known when the program is written; it is read at run time. Input: 3.",
      "n is an automatic variable.",
      "n = 3 was read.",
      "new int[3] takes room for 3 ints from the heap and returns the address of the first element. The pointer notlar is on the stack, the array it points to on the heap.",
      "i = 0 < 3.",
      "notlar[0] = 20.",
      "i = 1 < 3.",
      "notlar[1] = 40.",
      "i = 2 < 3.",
      "notlar[2] = 60.",
      "The array is full.",
      "The sum will be calculated.",
      "i = 0.",
      "toplam = 20.",
      "i = 1.",
      "toplam = 60.",
      "i = 2.",
      "toplam = 120.",
      "Reading is done.",
      "Memory taken with new[] is given back with delete[]. notlar still holds the old address, but that place can no longer be used.",
      "notlar is emptied so that no dangling pointer is left.",
      "One delete[] ran for every new[]: there is no leak.",
    ],
  },
  "cpp.c10-bellek-hatalari": {
    baslik: "Memory errors and undefined behaviour",
    ozet: "Learn to recognise and avoid memory leaks, dangling pointers, double deletes, out-of-bounds access and uninitialised variables.",
    neden:
      "C++ leaves memory to the programmer; in return, some errors are not caught by the compiler and lead to undefined behaviour. These errors are often silent: the program works on one computer and crashes on another. Knowing the kinds of errors and how to prevent them is the basis of writing safe C++.",
    kullanim:
      "An important part of all security holes comes from memory errors such as writing out of bounds and using deleted memory. Browsers, operating systems and game engines search for these errors with special tools.",
    giris: [
      [
        "Undefined behaviour",
        [
          "Undefined behaviour (UB) is a case about whose result the C++ standard says nothing. The program may look correct, give a wrong result, crash or behave unexpectedly because of compiler optimisation. The most dangerous thing is that it works today and breaks tomorrow. So programs with UB are not run in these lessons; they are shown only as pieces.",
        ],
      ],
      [
        "Five common memory errors",
        [
          "The table below sums up the errors and how to prevent them. All of them except the leak are undefined behaviour.",
        ],
        [
          ["Error", "What happens?", "Prevention"],
          [
            "Memory leak",
            "Memory that was taken is not given back",
            "std::vector, std::unique_ptr",
          ],
          [
            "Dangling pointer",
            "An object that was deleted or is gone is accessed",
            "nullptr after deleting; do not return a reference to a local variable",
          ],
          [
            "Double delete",
            "The same object is deleted twice",
            "A single owner; nullptr after deleting",
          ],
          [
            "Out-of-bounds access",
            "Reading or writing outside the array",
            "A boundary with <; .at() or std::span",
          ],
          [
            "Uninitialised variable",
            "An indeterminate value is read",
            "Initialise every variable when you define it",
          ],
        ],
      ],
      [
        "A safe pattern",
        [
          "The trace shows a case where two pointers point to the same object: the memory is deleted once and then both pointers are emptied. Deleting nullptr is harmless, so the second delete does nothing.",
        ],
      ],
    ],
    ayrinti: [
      [
        "Pieces with errors",
        [
          "The pieces below are wrong on purpose and are not run. Under each one it is written why it is wrong.",
        ],
      ],
      [
        "Finding the errors",
        [
          "/W4 warnings show some errors during compilation, such as an uninitialised variable (C4700) and returning a reference to a local variable (C4172). Others appear at run time: AddressSanitizer in MSVC (/fsanitize=address) catches and reports out-of-bounds access, use of deleted memory and double delete while the program runs. The call stack in the debugger shows where the error came from.",
          "The best way is not to make the error at all: std::vector and std::unique_ptr instead of new/delete by hand, a range-based for instead of an index, and initialising every variable.",
        ],
      ],
      [
        "Access with a bounds check",
        [
          "The function at() of std::vector checks the bounds; if you give an index outside them, it throws a std::out_of_range exception instead of causing undefined behaviour. Exceptions are covered in detail later.",
        ],
      ],
    ],
    terimler: [
      "A case whose result the standard does not define and where anything can happen.",
      "A pointer to an object that no longer exists.",
      "Giving the same memory back twice.",
      "Accessing memory that was given back.",
      "A compiler tool that catches memory errors at run time.",
    ],
    hatalar: [
      [
        'Accepting UB because "it works on my machine"',
        "Undefined behaviour gives a different result on another computer, with another compiler or in a Release build.",
        "Always fix UB; test with AddressSanitizer.",
      ],
      [
        "Forgetting a copy of the pointer",
        "Setting one pointer to nullptr does not empty the other copies that point to the same object.",
        "Decide on a single owner; use std::unique_ptr if possible.",
      ],
      [
        "Writing <= at the boundary of a loop",
        "In the last round one element past the array is accessed.",
        "i < n; or a range-based for.",
      ],
      [
        "Leaving a variable uninitialised",
        "The first value of a local variable is indeterminate.",
        "Always initialise it, as in int toplam = 0;.",
      ],
    ],
    gercek: [
      "An important part of the serious security holes reported in large browser and operating system projects are memory safety errors.",
      "Game studios and banks test with AddressSanitizer in continuous integration and catch these errors before they reach the user.",
    ],
    notlar: [
      "Two pointers will point to the same dynamic object. The aim: delete once and leave no dangling pointer.",
      "a points to the new int on the heap.",
      "b = a copies the address; there is a single object.",
      "A change made through b is seen through a as well.",
      "The object is 6.",
      "The object was deleted. a and b still hold the old address: both are dangling pointers. Reading *a or *b is now undefined behaviour, so they are not read from here on.",
      "a was emptied.",
      "b was emptied too. If b were forgotten, a later delete b; would be a double delete.",
      "a is nullptr, so this delete does nothing; it is safe.",
      "Both pointers are empty (1 = true). The memory was given back once and no dangling pointer is left.",
    ],
  },
  "cpp.c11-struct": {
    baslik: "struct",
    ozet: "Learn to group related data in one type with struct, access members, use aggregate initialisation, arrays of structs and pass structs to functions properly.",
    neden:
      "Things in the real world consist of several pieces of information: a student has a name, a midterm mark and an exam mark. Keeping them in separate variables is confusing and makes it hard to pass them to functions. A struct collects information that belongs together in a single type.",
    kullanim:
      "Every data model, such as a student record, a product card, a coordinate, a date or a game character, starts with a struct. Records read from files and messages from the network are usually put in structs as well.",
    giris: [
      [
        "Defining a struct",
        [
          "struct Ogrenci { std::string ad; int vize; int sinav; }; defines a new type. What is inside the braces are its members. The semicolon at the end of the definition is required.",
          "Once the type is defined, it is used like int: Ogrenci a; creates a variable, and a contains three members named ad, vize and sinav.",
        ],
      ],
      [
        "Member access and aggregate initialisation",
        [
          'Members are reached with the dot operator: a.vize = 70;. When a variable is created, its members can be given in order in braces: Ogrenci a = {"Ece", 70, 85}; This is called aggregate initialisation.',
          "The trace creates two students, updates a mark of one of them and finds the one with the higher average.",
        ],
      ],
      [
        "Arrays of structs",
        [
          "Many records of the same type can be kept in an array: Ogrenci sinif[30]; Every element is an Ogrenci: sinif[2].ad.",
        ],
      ],
    ],
    ayrinti: [
      [
        "Copying",
        [
          "Ogrenci b = a; copies all members; the two are separate objects. So a function that takes a struct by value works on a copy. Use a const reference for reading and a reference for changing.",
        ],
      ],
      [
        "Access through a pointer: ->",
        [
          "To reach a member through a pointer to a struct, you write p->x, which is short for (*p).x.",
        ],
      ],
      [
        "Default values for members",
        [
          "Members can be given default values in the definition: struct Ayar { int ses = 50; bool acik = true; }; When you write Ayar a;, ses is 50. An int member without a default value stays uninitialised in a local variable.",
        ],
      ],
      [
        "Keeping together what changes together",
        [
          "If you keep the name, price and quantity of products in three separate arrays, you may sort one and forget to sort the others; from then on the prices belong to the wrong products. A struct makes these three pieces a single object and always moves them together.",
          "Passing const Urun& to a function avoids copying and also shows that the function will not change the product.",
        ],
      ],
    ],
    terimler: [
      "A user-defined type that collects data that belongs together.",
      "A variable inside a struct.",
      "Giving the members in order in braces.",
      "Access to a member through a pointer.",
    ],
    hatalar: [
      [
        "Forgetting the ; at the end of the definition",
        "A struct definition is a declaration and ends with a semicolon; otherwise you get confusing errors on the next line.",
        "End it with };.",
      ],
      [
        "Taking a struct by value and expecting it to change",
        "A struct passed by value is a copy; the change does not reach the caller.",
        "Use Ogrenci& to change it and const Ogrenci& to read it.",
      ],
      [
        "Mixing up the order in aggregate initialisation",
        "The values are matched with the order of the members in the definition.",
        "Check the order of the members or assign them one by one.",
      ],
    ],
    gercek: [
      "Navigation apps keep every position in a struct with the members latitude and longitude.",
      "In games every bullet is a struct with a position, a speed and a damage value; thousands of them are updated in an array.",
    ],
    notlar: [
      "The type Ogrenci has three members. The function ortalama takes the student by const reference: it neither copies nor changes it.",
      "Aggregate initialisation: the members are filled in the order of the definition.",
      "The second student.",
      "Only the member sinav of b changed.",
      "Ece: 70 × 0.4 + 85 × 0.6 = 79. Can: 90 × 0.4 + 70 × 0.6 = 78. iyi is bound to a.",
      "Ece has the higher average.",
    ],
  },
  "cpp.c11-enum": {
    baslik: "enum and enum class",
    ozet: "Learn how an unscoped enum differs from enum class, the underlying type, assigning values and using enum values with switch in state machines.",
    neden:
      "If a variable can take only one of a few fixed values (a traffic light, the state of an order, the day of the week), keeping them as numbers such as 0, 1, 2 is hard to read and open to wrong values. An enum gives these values names; an enum class also lets the compiler catch wrong mixtures.",
    kullanim:
      "The states of an order (Hazirlaniyor, Kargoda, Teslim), the states of a game character (Bekliyor, Kosuyor, Zipliyor) and the options of a menu are expressed with an enum; together with switch it is the basis of state machines.",
    giris: [
      [
        "Unscoped enum",
        [
          "In the definition enum Gun { Pazartesi, Sali, Carsamba }; the values are 0, 1, 2 in order. In this old form the names spread into the surrounding scope (you can write Pazartesi directly) and the values turn into int by themselves; so they can be mixed up with numbers by accident.",
        ],
      ],
      [
        "enum class",
        [
          "enum class Isik { Kirmizi, Sari, Yesil }; is a scoped enumeration: the values are written Isik::Kirmizi, do not turn into int by themselves and cannot be mixed with another enum. The C++ Core Guidelines (Enum.3) recommend enum class instead of a plain enum.",
          "If you really need the number, you convert it explicitly with static_cast<int>(i).",
        ],
      ],
      [
        "Using it with switch",
        [
          "Enum values work very well with switch: you write one case for each state. The trace moves a traffic light to its next state three times.",
        ],
      ],
    ],
    ayrinti: [
      [
        "Assigning values and the underlying type",
        [
          "Values can be given by hand: enum class Hata { Yok = 0, Ag = 10, Disk = 20 }; A name without a value is one more than the previous one. The underlying type can be chosen too: with enum class Renk : unsigned char { ... }; every value takes 1 byte.",
        ],
      ],
      [
        "An enum class does not become int by itself",
        [
          "The program below does not compile: a value of an enum class is not converted to int implicitly.",
        ],
      ],
      [
        "Moving between states",
        [
          'A traffic light changes in a fixed order. The enum class defines only these three states, so a meaningless value such as "light number 4" cannot be written by accident.',
          "There is no default in the switch on purpose. If a fourth state is added later, the compiler can point out the forgotten one when warnings are on. The return on the last line is there so that every path returns a value.",
        ],
      ],
    ],
    terimler: [
      "A type that is a set of named constant values.",
      "An enum whose names stay inside the type and that does not turn into int by itself.",
      "The integer type in which the enum values are kept in memory.",
      "A model that works with fixed states and the moves between them.",
    ],
    hatalar: [
      [
        "Printing a value of an enum class directly",
        "std::cout << Isik::Sari does not compile; an enum class does not turn into int by itself.",
        "Print it with static_cast<int>(deger) or write a function that returns its name.",
      ],
      [
        "Writing a value of an enum class without its scope",
        "Sari is not defined on its own; you must write Isik::Sari.",
        "Put the name of the type in front.",
      ],
      [
        "Keeping states as numbers",
        "Meaningless values such as durum = 7 are easily entered.",
        "Use an enum class so that only valid values are possible.",
      ],
    ],
    gercek: [
      "In parcel tracking systems the state of every parcel is an enum value, and the moves are checked with switch.",
      "Network libraries return the kinds of errors as an enum class, so error codes do not get mixed up with other numbers.",
    ],
    notlar: [
      "The traffic light is in one of three states. The values of an enum class are not integers; to print them you need static_cast<int>. Kirmizi = 0, Sari = 1, Yesil = 2.",
      "Start: Kirmizi.",
      "adim = 0.",
      "switch chooses the state: the new state is Yesil (2).",
      "The number is printed.",
      "adim = 1.",
      "switch chooses the state: the new state is Sari (1).",
      "The number is printed.",
      "adim = 2.",
      "switch chooses the state: the new state is Kirmizi (0).",
      "The number is printed.",
      "adim = 3: the loop ends. The light went Kirmizi → Yesil → Sari → Kirmizi.",
    ],
  },
};
