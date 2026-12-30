/**
 * C++ eğitiminin döngü, dizi, metin ve fonksiyon derslerinin İngilizce anlatımı (0.9.5). Koşullar
 * dersler-en.ts ile aynıdır: yalnız dil denemesinde yüklenir, bir insan henüz gözden geçirmedi.
 */
import type { DersCevirisi } from "./dersCeviri.ts";

export const DERSLER_EN_CPP6: Record<string, DersCevirisi> = {
  "cpp.c05-break-continue": {
    baslik: "break and continue",
    ozet: "Learn to end a loop in the middle (break), skip a pass (continue), read up to a sentinel and leave nested loops with a flag.",
    neden:
      "Sometimes it becomes clear in the middle of the body that the loop should end or that a round should be skipped: the item was found, an invalid value arrived. break and continue let you make these decisions from inside the loop.",
    kullanim:
      'Stopping a search when the product is found, skipping bad measurements, leaving a menu when the user chooses "exit" and reading data until 0 is entered are written with break and continue.',
    giris: [
      [
        "break: leave the loop",
        [
          "As soon as break runs, the loop that contains it ends; the program goes on with the line after the loop. The rest of the body and the update do not run.",
        ],
      ],
      [
        "continue: skip this round",
        [
          "continue skips the rest of the body and goes to the next round. In a for loop the update (i++) runs first, then the condition is checked. In a while loop it goes straight back to the condition.",
        ],
      ],
      [
        "Reading with a sentinel value",
        [
          'If you do not know how many values will come, a special value (e.g. 0) means "end of data"; this is called a sentinel. You read with while (true) and leave with break when the sentinel arrives. The step-by-step trace shows this program with the inputs 5, -3, 8, 0.',
        ],
      ],
    ],
    ayrinti: [
      [
        "break in nested loops",
        [
          "break ends only the innermost loop that contains it; the outer loop goes on. To leave two loops at once, a flag variable is used: in the inner loop bulundu = true is set before break, and the outer loop looks at bulundu and leaves too.",
        ],
      ],
      [
        "The continue trap in while",
        [
          "If the update in a while loop is at the end of the body and continue runs before it, the update is skipped; the loop may stay on the same value for ever. So when you use continue in a while, do the update before it. The piece below is wrong on purpose and is not run.",
        ],
      ],
      [
        "When to use break and continue?",
        [
          'Many break and continue statements make the flow of a loop hard to follow. If the condition can easily be written at the start of the loop, prefer that; keep break for clear cases such as "found it".',
        ],
      ],
      [
        "Is it prime? Stop when the answer is known",
        [
          "The question is whether 91 is prime. If the next divisor divides 91 exactly, the answer is known: it is not prime. There is no point in looking at the remaining divisors, so we leave with break.",
          "The divisor that was found is needed after the loop too, so it is kept in a separate variable. If bolen is still 0, the loop ended without finding a divisor.",
        ],
      ],
    ],
    terimler: [
      "A statement that ends the innermost loop (or switch) at once.",
      "A statement that skips the rest of the body and goes to the next round.",
      "A special value that marks the end of the input.",
      "A bool variable that records whether something has happened.",
    ],
    hatalar: [
      [
        "Thinking that break leaves all loops",
        "break ends only the innermost loop; the outer one goes on.",
        "Use a flag variable to leave the outer one as well.",
      ],
      [
        "continue before the update in a while",
        "The update is skipped and the loop runs for ever on the same value.",
        "Do the update before continue or use a for loop.",
      ],
      [
        "Mixing up break and continue",
        "continue does not end the loop, it only skips that round.",
        'break for "no more rounds", continue for "skip this one, go on".',
      ],
    ],
    gercek: [
      "A search program can stop scanning with break when it finds the first match.",
      "A program that processes sensor data skips unreadable measurements with continue.",
      "Till software reads product prices until the cashier enters 0; at 0 it closes the receipt.",
    ],
    notlar: [
      "5, -3, 8, 0 will be typed. Negatives will be skipped, and reading ends at 0.",
      "toplam = 0.",
      "sayi = 0.",
      "while (true): the condition is always true; the loop ends only with break.",
      "Round 1: 5 is read.",
      "5 == 0 is false; break does not run.",
      "5 < 0 is false; continue does not run.",
      "toplam = 0 + 5 = 5. The round ends and we return to the while line.",
      "Round 2.",
      "-3 is read.",
      "-3 == 0 is false.",
      "-3 < 0 is true.",
      "continue: the addition line is skipped and the next round starts.",
      "Round 3. toplam has not changed.",
      "8 is read.",
      "8 == 0 is false.",
      "8 < 0 is false.",
      "toplam = 5 + 8 = 13.",
      "Round 4.",
      "0 is read: the sentinel value.",
      "0 == 0 is true.",
      "break: the loop ends at once.",
      "The line after the loop. Since -3 was skipped, the total is 5 + 8 = 13.",
    ],
  },
  "cpp.c05-dongu-kaliplari": {
    baslik: "Loop patterns",
    ozet: "Learn the counter, accumulator, largest and smallest value and search patterns, the right starting value and computing an average.",
    neden:
      "Most problems solved with loops follow a few patterns: counting, adding up, finding the largest or smallest, and searching. Recognising these patterns lets you link a new problem to a known solution instead of starting from nothing.",
    kullanim:
      "The average mark, the number of students who passed, the highest temperature of the day, the first product that ran low and the monthly electricity total are calculated with these patterns.",
    giris: [
      [
        "The counter pattern",
        [
          "A counter holds how many values meet a condition. It starts from 0 before the loop and grows by 1 when the condition holds.",
        ],
      ],
      [
        "The accumulator pattern",
        [
          "An accumulator collects the total of the values. It starts from 0 for a sum and from 1 for a product. The average is the total divided by the count; for a decimal result convert to double before dividing.",
        ],
      ],
      [
        "Largest and smallest",
        [
          "To find the largest value, the largest one seen so far is kept in a variable; each new value is compared with it and takes its place if it is larger.",
          "The starting value matters: if you start with enBuyuk = 0 and all values are negative, you wrongly get 0. The safest way is to read the first value and use it as the start for both the largest and the smallest. The step-by-step trace shows this with 4 temperatures.",
        ],
      ],
      [
        "Searching and leaving early",
        [
          'In the search pattern the loop ends with break when the first value that meets the condition is found. Whether it was found is kept in a flag or in a value that means "not found" (e.g. -1).',
        ],
      ],
    ],
    ayrinti: [
      [
        "Combining patterns",
        [
          "Several patterns can be used in one loop: in the same round a total is collected, the largest is updated and the values that meet a condition are counted. Each needs the right starting value before the loop.",
        ],
      ],
      [
        "Those above the average",
        [
          'The question "how many students are above the average?" needs two passes: first the average is found from all marks, then the marks are walked through a second time and those above it are counted. To walk through the values twice you must store them somewhere; this is the main reason for using arrays, in the next module.',
        ],
      ],
      [
        "Empty data",
        [
          "If no value is read, the count stays 0 and the average divides by zero. For integers this is undefined behaviour. Check that adet > 0 before calculating the average.",
        ],
      ],
      [
        "Producing random numbers",
        [
          "The <random> header is used to roll a dice or to prepare test data. std::mt19937 is the engine that produces numbers, and std::uniform_int_distribution<int> zar(1, 6) spreads them between 1 and 6 with equal probability. zar(motor) gives a new number on every call.",
          "The starting value given to the engine is called the seed. With the same seed the engine always produces the same numbers, which helps when you test a program. How the distribution turns them into dice rolls depends on the library of the compiler, so another compiler may give different rolls. For different numbers on every run, take the seed from std::random_device. Do not use mt19937 for security work such as passwords.",
        ],
      ],
    ],
    terimler: [
      "A variable that holds the number of values that meet a condition.",
      "A variable that collects the sum (or product) of the values.",
      "Searching by looking at the values one by one from start to end.",
      "Ending the loop with break once the result is found.",
    ],
    hatalar: [
      [
        "Starting the largest value with 0",
        "If all values are negative, none is larger than 0 and the result is 0, which is not in the list.",
        "Read the first value and use it as the start.",
      ],
      [
        "Initializing the accumulator inside the loop",
        "If int toplam = 0; is in the body, it is reset in every round; in the end only the last value is left (and it cannot be reached after the loop).",
        "Define the accumulator before the loop.",
      ],
      [
        "Integer division in the average",
        "When toplam / adet are two ints, the fraction is dropped.",
        "Write static_cast<double>(toplam) / adet.",
      ],
      [
        "Forgetting break in a search",
        "After the first match the loop goes on, and the result may change to the last match.",
        'If you want the "first", leave with break as soon as it is found.',
      ],
    ],
    gercek: [
      "Weather stations update the lowest and highest temperature of the day with this pattern.",
      "An electricity company calculates monthly use by adding daily readings.",
      "Stock software finds the first product below the critical level with the search pattern.",
    ],
    notlar: [
      "4 temperatures will be read: 12, -3, 7, 20. The smallest, the largest and the average will be found.",
      "adet = 4 (it does not change).",
      "olcum = 0.",
      "The first measurement is read: 12.",
      "enBuyuk starts with the first measurement (not with 0).",
      "enKucuk starts with the first measurement too.",
      "toplam = 12.",
      "i = 2, 2 <= 4 is true → measurement 2.",
      "-3 is read.",
      "toplam = 12 + (-3) = 9.",
      "-3 > 12 is false; enBuyuk does not change.",
      "-3 < 12 is true.",
      "enKucuk = -3.",
      "i = 3, 3 <= 4 is true → measurement 3.",
      "7 is read.",
      "toplam = 9 + 7 = 16.",
      "7 > 12 is false.",
      "7 < -3 is false. The largest and the smallest did not change in this round.",
      "i = 4, 4 <= 4 is true → the last measurement.",
      "20 is read.",
      "toplam = 16 + 20 = 36.",
      "20 > 12 is true.",
      "enBuyuk = 20.",
      "20 < -3 is false.",
      "i = 5, 5 <= 4 is false: the loop ends.",
      "The average is 36 / 4.0 = 9. Output: smallest, largest, average.",
    ],
  },
  "cpp.c06-diziler": {
    baslik: "Arrays",
    ozet: "Learn to keep values of the same type in indexed arrays, go through them with a loop, std::array, and why out-of-bounds access is undefined behaviour.",
    neden:
      "Keeping the 30 marks of a class in 30 separate variables is tiring and cannot be processed with a loop. An array holds many values of the same type under one name with a number for each, so a loop can walk through them all.",
    kullanim:
      "Weekly temperatures, the marks of a class, the monthly sales of a shop, the cells of a game board and series of sensor readings are kept in arrays.",
    giris: [
      [
        "Array: numbered boxes",
        [
          "An array is a row of boxes of the same type, side by side. The line int puan[4]; creates an array of 4 int boxes. The number of boxes (the size) must be a constant known while compiling and does not change later.",
          "You reach each box with its number, the index: puan[0], puan[1], puan[2], puan[3]. The index starts at 0, so the last index of an array with 4 elements is 3.",
        ],
        [
          ["Index", "0", "1", "2", "3"],
          ["puan[index]", "70", "85", "60", "90"],
        ],
      ],
      [
        "Initialization rules",
        [
          "The values in braces go into the first boxes in order. If there are fewer values, the remaining boxes are 0: int a[5] = {3, 8}; contains 3, 8, 0, 0, 0. int a[5] = {}; sets all boxes to 0.",
          "A local array that is never initialized (int a[5];) holds indeterminate values; reading them is a mistake.",
        ],
      ],
      [
        "Walking through with a loop",
        [
          "The real power of arrays appears with loops. In for (int i = 0; i < 4; i++), i becomes 0, 1, 2, 3 in turn; puan[i] reaches the next element in every round. Note that the condition is i < 4, not i <= 4.",
          "The step-by-step trace shows an example with two passes: first all marks are added and the average is found, then the marks are walked through again and those above the average are counted. The second pass is possible because the values are stored in an array.",
        ],
      ],
      [
        "std::array",
        [
          "std::array in the C++ standard library is a safer wrapper around a C array. It knows its own size (size()), can be copied to another std::array with one assignment and is easily walked with a range-based for. Prefer std::array in new code.",
        ],
      ],
    ],
    ayrinti: [
      [
        "Out-of-bounds access",
        [
          "Writing puan[4] or puan[-1] for an array of 4 elements is out-of-bounds access. C++ does not check it: the program may read or damage the memory of another variable, crash, or go on with a wrong result. This is undefined behaviour; the result cannot be trusted in any way.",
          "The most common cause is writing <= instead of < in the loop condition. The piece below is wrong on purpose and is not run.",
        ],
      ],
      [
        "Checked access with at()",
        [
          "The at() member function of std::array checks the index: for an invalid index stok.at(5) throws an exception called std::out_of_range and the program stops in a controlled way. Square brackets (stok[5]) are unchecked, as in a C array. Exceptions are covered in a later module.",
        ],
      ],
      [
        "The size must be constant",
        [
          "In standard C++ the size of a C array must be known while compiling. Writing int a[n]; with a number entered by the user works in some compilers as an extension but is not standard; MSVC does not compile it. For a size decided while the program runs, use std::vector (in a later module).",
        ],
      ],
      [
        "The number of elements",
        [
          "Keeping the size in a constexpr constant keeps the loop limits in step with the array: constexpr int N = 4; int puan[N]; for (int i = 0; i < N; i++). std::size(puan) (from the <iterator> header) also gives the number of elements of a C array.",
        ],
      ],
    ],
    terimler: [
      "A fixed number of elements of the same type, side by side in memory.",
      "The number of an element in the array; it starts at 0.",
      "One of the boxes in an array.",
      "Reaching an element outside the valid index range; it is undefined behaviour.",
      "A case whose result the standard does not define; the program may do anything.",
    ],
    hatalar: [
      [
        "Mixing up the last index and the size",
        "The indexes of an array with N elements are between 0 and N - 1; a[N] is outside the array.",
        "Use i < N in the loop; reach the last element with a[N - 1].",
      ],
      [
        "Taking index 1 for the first element",
        "The index starts at 0; a[1] is the second element.",
        'For "element k" write a[k - 1].',
      ],
      [
        "Reading an array without initializing it",
        "The values in an uninitialized local array are indeterminate.",
        "Set it to zero with int a[5] = {}; or assign values first.",
      ],
      [
        "Trying to copy arrays with =",
        "C arrays cannot be assigned to each other; b = a; does not compile.",
        "Copy element by element with a loop or use std::array.",
      ],
    ],
    gercek: [
      "School software keeps the marks of a class in an array and finds the average and those above it in two passes.",
      "A weather app stores the 7-day forecast in an array of 7 elements.",
      "A game keeps the player's last 10 scores in an array and shows the highest.",
    ],
    notlar: [
      "The scores of 4 students are in an array. First the average, then the number of those above it will be found.",
      "The array puan is created: puan[0] = 70, puan[1] = 85, puan[2] = 60, puan[3] = 90.",
      "The accumulator starts from 0.",
      "i = 0, 0 < 4 is true. puan[0] = 70.",
      "toplam = 0 + 70 = 70.",
      "i = 1, 1 < 4 is true. puan[1] = 85.",
      "toplam = 70 + 85 = 155.",
      "i = 2, 2 < 4 is true. puan[2] = 60.",
      "toplam = 155 + 60 = 215.",
      "i = 3, 3 < 4 is true. puan[3] = 90.",
      "toplam = 215 + 90 = 305.",
      "i = 4, 4 < 4 is false: the loop ends. puan[4] is never read; that would be out-of-bounds access.",
      "ortalama = 305 / 4.0 = 76.25 (a decimal division thanks to 4.0).",
      "The counter starts from 0. The second pass begins.",
      "i = 0: puan[0] = 70.",
      "70 > 76.25 is false; it is not counted.",
      "i = 1: puan[1] = 85.",
      "85 > 76.25 is true.",
      "ustunde = 1.",
      "i = 2: puan[2] = 60.",
      "60 > 76.25 is false.",
      "i = 3: puan[3] = 90.",
      "90 > 76.25 is true.",
      "ustunde = 2.",
      "i = 4: the loop ends.",
      "The average is 76.25; 2 students are above it (85 and 90).",
    ],
  },
  "cpp.c06-string-temel": {
    baslik: "Text with string",
    ozet: "Learn to store text with std::string, join it, use size and indexing, compare in dictionary order and search with find and substr.",
    neden:
      "Texts such as names, addresses, e-mails and product names are among the data that programs process most. std::string safely holds text whose length can change and offers joining, comparing and searching ready to use.",
    kullanim:
      "Creating a user name, finding the @ in an e-mail address, sorting product names, separating a file extension and checking the length of a message are done with std::string.",
    giris: [
      [
        "std::string",
        [
          'std::string (the <string> header) is a type that holds a sequence of characters. Its value is written in double quotes: std::string sehir = "Izmir";. Unlike a character array it knows its own length and can grow when needed.',
          'Empty text is written as "". A std::string defined without a value is empty automatically.',
        ],
      ],
      [
        "Joining",
        [
          'The + operator joins two texts end to end; += adds to the end of an existing text. A string can also be joined with a single character or a text literal. But two literals cannot be added directly: "a" + "b" does not compile, because neither is a std::string.',
        ],
      ],
      [
        "size and index",
        [
          "s.size() gives the number of char values, that is bytes, in the text. For English letters this equals the number of letters; letters outside it, such as an accented e, take two bytes or more in UTF-8, so the result is larger than the number of letters. You reach characters with an index as in an array: s[0] is the first and s[s.size() - 1] the last. Using std::size_t for the index in a loop avoids the sign warning when comparing with size().",
        ],
      ],
      [
        "Comparing",
        [
          'The operators ==, !=, <, > compare texts character by character (dictionary order). The text whose first different character has the smaller code is "smaller". Capital letters have smaller codes than small letters, so "Zeytin" < "armut" is true.',
        ],
      ],
    ],
    ayrinti: [
      [
        "Substrings and searching",
        [
          's.substr(start, length) copies a piece of the text. s.find("x") gives the first position of the text you look for; if it is not found, it returns the special value std::string::npos. So always compare the result with npos.',
        ],
      ],
      [
        "Limits",
        [
          "s[i] does not check the index; if i > s.size() it is undefined behaviour. If i is exactly s.size(), you read the '\\0' character that marks the end of the text; it is not one of its letters. s.at(i) checks and throws an exception for an invalid index. In an empty text s[s.size() - 1] turns into a very large index because size() is 0; check s.empty() first.",
        ],
      ],
      [
        "std::string is a class",
        [
          "Operations called with a dot, such as size(), find() and substr(), are member functions. std::string itself is a class; classes are covered in the module Classes and objects.",
        ],
      ],
    ],
    terimler: [
      "A sequence of characters; the std::string type in C++.",
      "Joining two texts end to end.",
      "A piece taken from a text.",
      "Comparing texts character by character by their codes.",
      "The special value that find returns when nothing is found.",
    ],
    hatalar: [
      [
        "Adding two text literals with +",
        '"Ali" + " Can" are two character array literals; they are not std::string and it does not compile.',
        'Make at least one a std::string: std::string("Ali") + " Can".',
      ],
      [
        "Checking the result of find with -1 or 0",
        "find returns npos when nothing is found; 0 means it was found at the start of the text.",
        "Write if (p != std::string::npos).",
      ],
      [
        "Comparing int with size() in a loop",
        "size() returns an unsigned type; comparing it with int gives a warning and wrong results for negative values.",
        "Make the loop variable std::size_t.",
      ],
      [
        "Forgetting that case matters",
        '"Ankara" == "ankara" is false; the comparison goes by codes.',
        "Convert both texts to the same case before comparing.",
      ],
    ],
    gercek: [
      "E-mail programs split an address at the @ sign into user name and domain.",
      "A sign-up form checks the length of a user name made only of English letters and digits with size().",
      "A file manager looks for the last dot in a file name and separates the extension (e.g. .pdf).",
    ],
    notlar: [
      "A user name will be made from the first name and surname; its length and its first and last letters will be found.",
      "The text ad is created (3 characters).",
      "The text soyad is created (4 characters).",
      'ad + "." + soyad: three pieces are joined end to end.',
      "size(): 3 + 1 + 4 = 8 characters.",
      "kullanici[0] is the first character: 'e'.",
      "The last index is the length - 1 = 7: kullanici[7] = 'a'.",
      'The result is printed; no space was put between the first and last letters, so you see "ea".',
    ],
  },
  "cpp.c07-fonksiyon-temel": {
    baslik: "Functions",
    ozet: "Learn to define and call functions, void functions, why a prototype is needed and how execution jumps and returns.",
    neden:
      "As programs grow, writing the same job again and again is long and error-prone. A function lets you define a job once and call it by name as often as you like; it divides the program into parts that are easy to understand.",
    kullanim:
      "Repeated jobs such as printing the heading of a receipt, showing a menu, drawing the lines of a report or greeting the user go into functions. All large programs are built from functions.",
    giris: [
      [
        "Definition and call",
        [
          "A function definition consists of the return type, the name, parentheses and a body in braces: void selamla() { ... }. void means that the function returns no value.",
          "The definition alone runs nothing. The body runs when the function is called with its name and parentheses (selamla();). The same function can be called many times.",
        ],
      ],
      [
        "The order of calls",
        [
          "In a call the program jumps to the body of the function; when the body ends it returns to the line of the call and goes on from there. A function can call another function too; when each call ends, the program returns to the previous one.",
          "The step-by-step trace shows the jumps and returns in the chain main → baslik → cizgi.",
        ],
      ],
      [
        "Declaration (prototype)",
        [
          "The compiler reads the file from top to bottom; a function must at least be declared before it is called. If the definition is further down, a declaration (prototype) with only the heading and a semicolon is written above: void cizgi();.",
          'The declaration tells the compiler "there is such a function"; the definition says what it does.',
        ],
      ],
    ],
    ayrinti: [
      [
        "Without a declaration",
        [
          "Without a prototype, calling a function in main whose definition comes after main is a compile error: the compiler does not know the name at that point (MSVC: C3861 identifier not found).",
        ],
      ],
      [
        "Why functions?",
        [
          "They prevent repetition: a change is made in one place. They improve readability: a name such as hesaplaToplam() says more than the ten lines inside it. They make testing easier: a small part can be tried on its own.",
          "A good function does one job, and its name says which.",
        ],
      ],
      [
        "main is a function too",
        [
          "main is the starting function of the program, called by the operating system. It returns int; return 0; reports that the program ended successfully. Calling main from inside the program is forbidden in C++.",
        ],
      ],
    ],
    terimler: [
      "A block of code with a name that runs when it is called.",
      "Running a function by its name: ad();",
      "Only the heading of the function; it tells the compiler that the function exists.",
      "The function written together with its body.",
      "The type of the value the function gives back; void if there is none.",
    ],
    hatalar: [
      [
        "Forgetting the parentheses in a call",
        "selamla; is not a call; the function does not run (the compiler gives a warning).",
        "Always write selamla(); to call it.",
      ],
      [
        "Defining a function inside main",
        "In C++ a function cannot be defined inside another function.",
        "Write the definition outside main, preferably above it.",
      ],
      [
        "Forgetting the semicolon at the end of a prototype",
        "void yaz() alone is taken for the start of a definition and a body is expected.",
        "A declaration ends as void yaz();.",
      ],
    ],
    gercek: [
      "Till software calls the functions that print the heading and footer of the receipt at every sale.",
      "Games keep drawing the screen, reading input and updating the state in separate functions.",
      "A report program uses the same line and heading functions again on every page.",
    ],
    notlar: [
      "A program always starts from main. Functions run only when they are called.",
      "The first line of main runs.",
      "The call baslik(); the program jumps to the body of baslik. main remembers where to return.",
      "The heading is printed.",
      "cizgi is called from inside baslik: now we are in the body of cizgi. The stack holds main → baslik → cizgi.",
      "The line is printed. cizgi ends and we return to the place of the call, baslik.",
      "The line cizgi(); in baslik is complete; the body of baslik has ended too, and we return to main.",
      "The line baslik(); in main is complete.",
      "This time main calls cizgi directly: the same function runs again from another place.",
      "The line is printed again.",
      "We return to main.",
      "The last line of main. Although the definition of cizgi comes after baslik, baslik could call it thanks to the prototype at the start of the file.",
    ],
  },
  "cpp.c07-parametre-donus": {
    baslik: "Parameters and return values",
    ozet: "Learn parameters and arguments, that passing by value makes a copy, returning a result and using several returns.",
    neden:
      "A function that always did the same work with the same values would not be very useful. Parameters give the function input and the return value brings the result back, so the function can be used again with different values like a button on a calculator.",
    kullanim:
      "Discounted price, tax, average mark, the larger of two numbers and whether a number is prime are calculated with functions that take parameters and return a result.",
    giris: [
      [
        "Parameter and argument",
        [
          "The variables in the heading of a function are called parameters: the parameter of int kare(int x) is x. The value given in the call is called an argument: in kare(5) the argument is 5.",
          "Several parameters are separated by commas. Arguments are matched to parameters in order: the first argument to the first parameter, the second to the second.",
        ],
      ],
      [
        "Returning a value with return",
        [
          "A function whose return type is not void gives a value back with return. The call expression turns into this value: in int y = kare(5); 25 takes the place of kare(5). The function ends as soon as return runs.",
        ],
      ],
      [
        "Passing by value: a copy",
        [
          "By default a copy of the argument is put in the parameter (pass by value). Even if the function changes the parameter, the caller's variable does not change. To change the caller's variable you need a reference (in the lesson on references).",
        ],
      ],
    ],
    ayrinti: [
      [
        "More than one return",
        [
          "A function may have several return statements; it ends at the one that runs first. Every path of a function that returns a value must end with a return; otherwise the behaviour is undefined, and MSVC gives a warning (C4715).",
        ],
      ],
      [
        "Not using the return value",
        [
          "A call such as kare(5); whose return value is not used is valid, but the calculated value is lost. Assign the result to a variable or use it directly in an expression.",
        ],
      ],
      [
        "Type conversion",
        [
          "If the type of the argument differs from that of the parameter, it is converted: 5 given to a double parameter becomes 5.0. If 2.9 is given to an int parameter, the fraction is dropped and it becomes 2; the compiler warns about losing data.",
        ],
      ],
      [
        "Keeping calculation apart from printing",
        [
          "The function indirimli does not print the result, it returns it. So the same result can be printed and can also be the input of another calculation: in the second line the result of one call is passed to the other as an argument.",
          "First 20% and then 10% off do not make 30%. 200 lira goes down to 160 and then to 144. Calling the function twice shows this clearly.",
        ],
      ],
    ],
    terimler: [
      "An input variable defined in the heading of the function.",
      "The value given to a parameter in the call.",
      "The value the function gives back with return.",
      "Putting a copy of the argument in the parameter.",
    ],
    hatalar: [
      [
        "Mixing up the order of the arguments",
        "indirimli(15, 200) makes the price 15 and the percentage 200; the compiler does not warn because the types fit.",
        "Check the order of the parameters in the heading; use meaningful names.",
      ],
      [
        "Thinking that changing a parameter in the function changes the outside",
        "When passing by value, the parameter is a copy.",
        "Give the result back with return and assign it in the caller.",
      ],
      [
        "Forgetting return on one path",
        "If a function that must return a value ends without return on some path, the behaviour is undefined.",
        "Check that every if branch and the end of the function finish with return; take the warnings seriously.",
      ],
      [
        "Writing code after return",
        "return ends the function; later lines in the same block never run.",
        "Do the work before return.",
      ],
    ],
    gercek: [
      "A shopping site calculates the discounted price with a function that takes the price and the percentage.",
      "A payroll program uses a function that takes the gross salary and returns the net one.",
      "A map app keeps calling a function that returns the distance between two places.",
    ],
    notlar: [
      "The same discount function will be called for two different products.",
      "indirimli(200, 15): the arguments are copied in order; fiyat = 200, yuzde = 15.",
      "indirim = 200 × 15 / 100 = 30.",
      "return 200 - 30: the function ends with the value 170; fiyat, yuzde and indirim disappear.",
      "The call expression turns into 170: a = 170.",
      "The second call: this time fiyat = 80, yuzde = 50. The parameters are created anew.",
      "indirim = 80 × 50 / 100 = 40.",
      "40 is returned.",
      "b = 40.",
      "The two results are printed.",
    ],
  },
};
