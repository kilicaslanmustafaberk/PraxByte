/**
 * C++ eğitiminin karma tablo, arama, sıralama, karmaşıklık, çoklu dosya ve tanımsız davranış derslerinin İngilizce
 * anlatımı (0.9.5). Koşullar dersler-en.ts ile aynıdır: yalnız dil denemesinde yüklenir, bir insan henüz gözden
 * geçirmedi.
 */
import type { DersCevirisi } from "./dersCeviri.ts";

export const DERSLER_EN_CPP16: Record<string, DersCevirisi> = {
  "cpp.c21-karma-tablo": {
    baslik: "How a hash table works",
    ozet: "Reach the stock record without looking for a product code one by one in an array. Tell apart two codes that fall into the same bucket.",
    neden:
      "Reach the stock record of a product code without searching an array item by item. Tell two codes apart that fall into the same bucket.",
    kullanim:
      "When you count events per ID in logs, you can keep the counters in an unordered_map.",
    giris: [
      [
        "Hash functions",
        [
          "Think of a hotel where every key is put into the pigeonhole with its room number; you reach the right place without looking at all of them. A hash table also calculates a place from the key and looks there directly. If two keys fall into the same place, the records there are told apart by their keys.",
          "The hash value is calculated from the key. The table chooses a bucket from this value. In a collision the equality of the keys separates the records.",
        ],
      ],
      [
        "Main example: writing a small hash table",
        [
          "unordered_map is fast because it calculates the place of a key instead of searching for it. Once you have written a small one, it stops being magic.",
          "We have five buckets. The remainder of the student number divided by 5 gives the bucket of the record: 102 and 107 fall into the same bucket, number 2. This is called a collision and is not an error. Among the records of the same bucket the right one is found by looking at the real key.",
          "The function bul looks at only one bucket; the other four are never read. If all numbers fell into the same bucket, the speed advantage would be lost and the search would become a plain list. That is why real tables increase the number of buckets when they fill up.",
        ],
      ],
    ],
    ayrinti: [
      [
        "Principles",
        [
          "In an example table the bucket number can be the remainder of the key divided by 5. This formula is not guaranteed by the standard library. The load factor is the number of elements divided by the number of buckets. Iterators can become invalid when the table is rehashed. A search costs constant time on average and linear time in the worst case. Equal keys must give the same hash value.",
        ],
      ],
      [
        "A key and a bucket are not the same",
        [
          "The key 7 does not exist in the first table yet. m[7] creates an int value and starts it with zero. First 6 is added, then the value is increased by one. In the second table the hash function gives zero for every key. Still 1 and 2 are separate keys. Their values are 7 and 3, so the sum is 10.",
          "If you use square brackets to see whether a product has a record, you may add the missing product with zero stock. In C++20 contains checks membership without changing the table. If many keys fall into the same bucket, the right answer can still be found, but the search takes longer.",
        ],
      ],
      [
        "Short experiment: counter",
        [
          "For a missing key the square brackets start the int value with zero. The two operations change the same counter.",
        ],
      ],
      [
        "Short experiment: collision",
        [
          "A constant hash makes all keys collide. Separate keys hold separate values.",
        ],
      ],
      [
        "Short experiment: asking",
        [
          "contains returns false without adding the missing record. The extra value is zero.",
        ],
      ],
      [
        "Finding the first repeated value",
        [
          'Card numbers are read in order, and we want the first number that comes a second time. Comparing every new number with all earlier ones gets slower as the list grows. std::unordered_set keeps those already seen and answers "have I seen this?" in constant time on average.',
          'If you only ask "is it there?", use a set; if you also store a value with the key, use a map. The number 15 also appears twice but is not in the result; the loop stops at the first repeat.',
        ],
      ],
    ],
    terimler: [
      "A function that produces a number from a key; the table uses it to choose the bucket of the record.",
      "The part that holds the records whose hash value falls into the same place.",
      "Different keys fall into the same bucket; the records are told apart by the equality of their keys.",
    ],
    hatalar: [
      [
        "Square brackets always throw an exception for a missing key.",
        "An index out of range is an error in an array, so the same is expected.",
        "m[k] adds the missing key with 0. The function that throws is at(); to look without adding, use contains or find.",
      ],
      [
        "The same hash value means the same key.",
        "The hash value is thought of as an ID number.",
        "Different keys can produce the same hash value. The table also compares the keys in a bucket with ==.",
      ],
      [
        "contains adds the key it looks for to the table.",
        "[] adds, so every access is thought to add.",
        "contains only looks and returns true or false. It is [] that makes the table grow.",
      ],
    ],
    gercek: [
      "Counting words in a text takes a single line: ++sayac[sozcuk]. A missing word is first added with 0 and becomes 1 right away.",
    ],
    notlar: [
      "Two functions will be called one after the other.",
      "Store the starting value.",
      "For a missing key the square brackets start the int value with zero. The two operations change the same counter.",
      "A constant hash makes all keys collide. Separate keys hold separate values.",
      "First the value in between is printed, then the final one.",
    ],
  },
  "cpp.c22-arama": {
    baslik: "Search algorithms",
    ozet: "Compare search costs for a single query and for queries repeated often.",
    neden:
      "Compare the cost of searching for a single query and for queries that are often repeated.",
    kullanim:
      "Scan the lines of a short unsorted receipt. In a sorted price list that is searched often, find the lower bound.",
    giris: [
      [
        "Lower bound",
        [
          "If you look for a document in a mixed pile, you look at them one by one. In an alphabetical dictionary you open the middle and rule out half at once, depending on whether your word comes before or after. Whether the data is sorted decides which way you can use.",
          "In ascending order lower_bound gives the first item that is not smaller than the target, or the end if there is none. binary_search only reports whether an equivalent item exists.",
        ],
      ],
      [
        "Main example: watching a binary search",
        [
          "When you look up a word in a dictionary, you do not read from the start; you open it somewhere in the middle and see whether the word lies before or after. Binary search does the same and halves the remaining part with every look.",
          'sol and sag are the two ends of the range in which the number can be. If the value in the middle is smaller, sol moves to one right of the middle; if it is larger, sag moves to one left of it. If this "one" is forgotten, the range does not shrink and the loop may never end.',
          "When the range is empty, that is when sol passes sag, the number is not in the list. Binary search works only on sorted data. For an unsorted list you get no error message; you silently get a wrong result.",
        ],
      ],
    ],
    ayrinti: [
      [
        "Principles",
        [
          "A linear search moves on one by one from the start. When a binary search looks for 5 in the array 2 5 8 9, compare with 8 first and rule out the right half, then match 5. Sorting with the same comparison provides the necessary partition for every target. In an array the number of comparisons is logarithmic. With a forward iterator the number of moves can be linear.",
        ],
      ],
      [
        "The position or only whether it exists?",
        [
          "The values of the first array are 1, 6 and 7. For the target 6 index 0 is ruled out first. When index 1 matches, the loop stops. The next function takes this index as a number and looks for 2 in the array 1, 3, 5. There is no match, so it returns 0.",
          "A 0 from the first function can mean that the first element was found. The 0 of the second function means false. If you only ask whether a product exists in the catalogue, binary_search is suitable. If you need its position, find the candidate with lower_bound in a sorted range and check both the end and the equality.",
        ],
      ],
      [
        "Short experiment: scanning",
        ["The scan stops at the first match. The index starts at zero."],
      ],
      [
        "Short experiment: membership",
        [
          "The number looked for lies between the first two records. Being close is not a match.",
        ],
      ],
      [
        "Short experiment: insertion point",
        [
          "The first value that is not smaller than the target is the second item. The end is checked before the access.",
        ],
      ],
      [
        "How many steps for a million items?",
        [
          "Binary search halves the remaining range in every step. If you halve a million again and again, you reach a single item after about 20 steps. In the worst case a linear search looks at a million items.",
          "The program counts how many halvings are needed at most for the given size. When the size becomes a thousand times larger, the number of steps grows only by about 10. If the data is not sorted, binary search cannot be used; if you search only once, sorting first is mostly more expensive.",
        ],
      ],
    ],
    terimler: [
      "The position of the first item in a sorted range that is not smaller than the target.",
      "Looking at the items one by one from start to end; it does not need sorted data.",
      "Searching a sorted range by halving it in every step.",
    ],
    hatalar: [
      [
        "Linear search works only on a sorted array.",
        "The condition of binary search is carried over to all searches.",
        "Linear search looks at every element, so it needs no order. Sorted data is required for binary search, which skips half.",
      ],
      [
        "binary_search returns the index of the nearest element.",
        "A search function is expected to return a position.",
        "binary_search only says yes or no. For the position call lower_bound, then check that the value found equals the target.",
      ],
      [
        "lower_bound always gives the end if there is no exact match.",
        "It is confused with find, which gives the end when it finds nothing.",
        "lower_bound gives the first place that is not smaller than the target. It returns the end only if all elements are smaller.",
      ],
    ],
    gercek: [
      "The bisect command of Git finds the change that introduced an error with binary search. For a thousand changes about ten tries are enough.",
    ],
    notlar: [
      "Two functions will be called one after the other.",
      "Store the starting value.",
      "The scan stops at the first match. The index starts at zero.",
      "The number looked for lies between the first two records. Being close is not a match.",
      "First the value in between is printed, then the final one.",
    ],
  },
  "cpp.c22-siralama": {
    baslik: "Sorting algorithms",
    ozet: "While arranging mixed records, follow which part stays sorted in each pass.",
    neden:
      "When you put mixed records in order, watch which part stays sorted in every round.",
    kullanim:
      "If people with equal scores must keep their earlier order in a table of scores, choose stable_sort.",
    giris: [
      [
        "Sorted prefix",
        [
          "When you arrange the playing cards in your hand, you probably use a method: taking a new card and putting it into the right gap is insertion sort, finding the smallest of the rest and placing it next is selection sort. In this lesson you follow two methods step by step and meet the ready std::sort used in real programs.",
          "Selection sort takes the smallest remaining value to the front. Insertion sort places the next value into the sorted part on the left.",
        ],
      ],
      [
        "Main example: seeing bubble sort round by round",
        [
          "Think of a class lining up by height: if two people next to each other are in the wrong order, they swap. After one pass from start to end the tallest has reached the end. This is exactly bubble sort.",
          "The array is printed after every round; you can see the finished part at the end grow by one. That is why the outer loop looks at one element less in every round.",
          "The flag degisti makes it possible to stop early. If a round changed nothing, the array is sorted and the remaining rounds would be wasted. So one round is enough for an array that is already sorted. In a real program use std::sort; this example is there to show how sorting works.",
        ],
      ],
    ],
    ayrinti: [
      [
        "Principles",
        [
          "On 3 1 2 selection gives 1 3 2 in the first round and 1 2 3 in the second. With insertion 3 first shifts to the right and 1 comes to the front. Then 3 shifts again for 2. Merge sort sorts two halves and takes the smaller of the two fronts in turn. Quicksort splits around a pivot and processes the parts. Unbalanced splits can lead to quadratic cost. std::sort does not prescribe a particular method and does not guarantee the order of equivalent items.",
        ],
      ],
      [
        "Short experiment: selection",
        [
          "In every round the smallest remaining value moves to the next place.",
        ],
      ],
      [
        "Short experiment: insertion",
        [
          "Larger values are shifted to the right. Writing the temporary value fills the place in the middle.",
        ],
      ],
      [
        "Short experiment: library",
        [
          "The end of the range is not included. The largest of the three elements is in the last position.",
        ],
      ],
      [
        "Counting comparisons",
        [
          "Selection sort does not care how ordered the array is: for n items it always makes n × (n − 1) / 2 comparisons. Insertion sort stops at once at an item that is already in place. So it does much less work on data that is almost sorted.",
          "The program below sorts two arrays of eight items with insertion sort and counts the comparisons. Selection sort would make 28 comparisons for both.",
        ],
      ],
      [
        "Sorting by two criteria",
        [
          "Equal values are common in real lists. If you do not decide in which order two students with the same score come, std::sort makes no promise. Adding a second criterion to the comparison function makes the result definite.",
          'The function answers the question "should a come before b?". If the scores differ, the higher one comes first; if they are equal, the name that is earlier in the alphabet.',
        ],
      ],
    ],
    terimler: [
      "The part from the start of the array that is already sorted while the sorting goes on.",
      "Sorting that keeps the original order of items that count as equal; std::sort does not guarantee this.",
      "Exchanging the values of two items.",
    ],
    hatalar: [
      [
        "In selection sort only neighbouring items can be compared.",
        "The swap of neighbours in bubble sort is generalized.",
        "Selection sort looks for the smallest in the whole remaining part and then swaps once. Comparing neighbours is typical of bubble sort.",
      ],
      [
        "With insertion there is no need to store the next value before shifting to the right.",
        "The value is in the array, so it is thought to be safe.",
        "The first shift overwrites that place. Take the value into a temporary variable first and put it into the gap at the end.",
      ],
      [
        "std::sort always sorts stably.",
        "Equal elements stay in place in small experiments, and this is generalized.",
        "std::sort promises nothing about the order of equal items. If the earlier order matters, use std::stable_sort.",
      ],
    ],
    gercek: [
      "When you sort a table by name first and then by department, the order of names within a department is kept thanks to stable sorting.",
    ],
    notlar: [
      "3, 1, 2 will be sorted from small to large. Neighbours are compared; if the left one is larger, they swap.",
      "The array starts as 3 1 2.",
      "First round: the largest value will move to the end.",
      "Elements 1 and 2 will be compared: 3 and 1.",
      "3 > 1 is true: they have to swap.",
      "gecici = 3. If it is not stored, this value is lost on the next line.",
      "The smaller one, 1, is written on the left. The array has two 1s now.",
      "The stored 3 is written on the right; the swap is complete.",
      "Elements 2 and 3 will be compared: 3 and 2.",
      "3 > 2 is true: they have to swap.",
      "gecici = 3. If it is not stored, this value is lost on the next line.",
      "The smaller one, 2, is written on the left. The array has two 2s now.",
      "The stored 3 is written on the right; the swap is complete.",
      "The first round is over: the largest value (3) is in the last place.",
      "Second round. The last element is in place, so one comparison is enough.",
      "Elements 1 and 2 will be compared: 1 and 2.",
      "1 > 2 is false: the order is already right, nothing is touched.",
      "The comparison of this round is over.",
      "tur became 2; the outer loop ends. The array was sorted in two rounds.",
      "The sorted array is printed.",
    ],
  },
  "cpp.c22-karmasiklik": {
    baslik: "Basic complexity analysis",
    ozet: "Work out how the number of operations grows when the data doubles.",
    neden:
      "Calculate how the number of operations grows when the data doubles.",
    kullanim:
      "Compare the time of a report that tests all pairs of records with one that makes a single pass.",
    giris: [
      [
        "Asymptotic upper bound",
        [
          "One person who shakes hands with everybody in the class shakes twice as many hands when the class doubles. If everybody shakes hands with everybody, the number becomes about four times as large. Complexity does not say how many seconds a program takes but how the work grows as the data grows.",
          "Big O gives an upper bound for the cost while the size of the input grows. 3n + 2 grows linearly. This notation does not measure seconds.",
        ],
      ],
      [
        "Main example: counting steps",
        [
          "Is there a repeated number in a list? Let us write two solutions and count steps instead of time. Time depends on the computer; how the number of steps grows does not.",
          "ciftler compares every number with all those after it. When the list doubles, the work becomes about four times as large: this is O(n²). kume looks at every number once; when the list doubles, the work doubles too: O(n).",
          "For a small list the difference does not matter, and you can choose the simpler one. A thousand elements need 499,500 steps against 1,000, and a million elements about 500 billion against one million. The set has its price too: it uses extra memory.",
        ],
      ],
    ],
    ayrinti: [
      [
        "Principles",
        [
          "Access to a vector by index costs O(1), a scan O(n), an operation for every pair O(n²) and halving O(log n). Appending is linear when memory is allocated again, but over a long sequence the amortized cost per operation is constant. The average case depends on a distribution of inputs. The worst case takes the most expensive input of the same size. A single counter needs constant extra space, while a copy of n items needs linear space.",
        ],
      ],
      [
        "If the input doubles",
        [
          "If you print a label for each row of a list with 6 rows, the counter becomes 6. If you match every row with each of six columns, you do 6 × 6 = 36 operations. In the second loop the inner counter starts from zero in every outer round.",
          "With 12 rows there are 12 labels and 144 cells in the square table. With linear growth the number of operations doubled, with quadratic growth it became four times as large. If the inner loop always went through only three columns, the total would be 3n. Seeing two nested loops does not prove quadratic growth by itself.",
        ],
      ],
      [
        "Short experiment: one pass",
        [
          "One operation is counted in every round. The upper limit is left out.",
        ],
      ],
      [
        "Short experiment: pairs",
        [
          "In every round of the outer loop the inner loop runs from start to end. The numbers of rounds are multiplied.",
        ],
      ],
      [
        "Short experiment: halving",
        [
          "Dividing positive integers drops the fraction. It stops when one is left. The sequence 9, 4, 2, 1, for example, contains three divisions.",
        ],
      ],
    ],
    terimler: [
      "A notation that shows how fast the number of operations grows at most as the input grows; it does not measure seconds.",
      "The input that needs the most operations among inputs of the same size.",
      "The share of a single operation in the total cost of a long sequence of operations.",
    ],
    hatalar: [
      [
        "Using a single counter always means constant time.",
        "The memory used is confused with the work done.",
        "A single counter is constant memory; if the loop runs x times, the time grows with x. Count the two separately.",
      ],
      [
        "Two nested full scans always cost the same as two scans one after the other.",
        "Two loops are written in both cases.",
        "Loops one after the other are added: n + n. Nested ones are multiplied: n × n. For 1000 elements it is 2 thousand against 1 million.",
      ],
      [
        "With halving the number of rounds is always half of the starting value.",
        'Halving is understood as "half the work".',
        "The value halves in every round, and the number of rounds grows with the logarithm. 1024 reaches 1 in ten rounds and not in 512.",
      ],
    ],
    gercek: [
      "A screen tried with a thousand records looks fast. When there are a hundred times as many records, the work of a nested scan grows ten thousand times; the problem is often first noticed with real data.",
    ],
    notlar: [
      "Two functions will be called one after the other.",
      "Store the starting value.",
      "One operation is counted in every round. The upper limit is left out.",
      "In every round of the outer loop the inner loop runs from start to end. The numbers of rounds are multiplied.",
      "First the value in between is printed, then the final one.",
    ],
  },
  "cpp.c23-coklu-dosya": {
    baslik: "Programs with several files",
    ozet: "Separate how a function is called from its body, so that different source files can use the same declaration.",
    neden:
      "Separate how a function is called from its body. Then different source files can use the same declaration.",
    kullanim:
      "You can link a module for fees both to the program of the cash desk and to the test program.",
    giris: [
      [
        "Translation units",
        [
          'If a whole program is in a single file, it becomes hard to find things and to work with two people. The code is split into files: a header file says "this function exists and is called like this", a source file contains the function itself. The compiler translates the files separately, and the linker joins them at the end.',
          "A source file together with its headers is compiled separately after preprocessing. The linker joins definitions and uses in the units.",
        ],
      ],
      [
        "Main example: a program split into three files",
        [
          "When a program grows, declarations go into a header file (.h) and bodies into a source file (.cpp). The code below appears in one file, but the comment lines say which part goes into which file.",
          'main.cpp sees only the declaration in the header: the name of the function, its parameters and its return type. This is enough to compile the call. It is the linker that finds the body in another file. If the body was never written, compiling succeeds and linking stops with an error. The text of the message depends on the tool: "undefined reference" in GNU tools, "unresolved external symbol" in MSVC.',
          '#pragma once prevents the header from being read twice in the same translation unit. inline is for a function whose body is in a header: when two .cpp files include the same header, the linker does not report "multiple definition".',
        ],
      ],
    ],
    ayrinti: [
      [
        "Principles",
        [
          'To split the example, put the declaration int ucret(int); into ucret.hpp and protect it with #ifndef UCRET_HPP, #define UCRET_HPP and #endif at the end. Put #include "ucret.hpp" at the start of ucret.cpp and main.cpp. Keep the body of ucret only in ucret.cpp. In the MSVC developer terminal build it with cl /std:c++20 /EHsc main.cpp ucret.cpp. The guard prevents including the header twice in the same unit. #pragma once is a common extension. The one definition rule (ODR) asks for a single definition in the whole program for an ordinary function with external linkage. inline functions and templates can be defined in several units under certain conditions. C++20 modules offer an interface with export and import; the order of compilation depends on the support of the tools. Here the version joined in a single unit is run.',
        ],
      ],
      [
        "At which stage does an error appear?",
        [
          "For 6 pieces the function ucret produces 18. ek adds 2 to this amount and returns 20. To compile the call, the declaration of the function is enough. To build the program, the linker must also reach the definition of ucret.",
          "If you change a price list by keeping the parameter type in the header and making the factor in the body 4, the results are 24 and 26. If you leave the file with the body out of the build, linking can fail even though the declaration is visible. In the single-file example of this lesson the two parts stand side by side.",
        ],
      ],
      [
        "Short experiment: declaration",
        [
          "The declaration gives the parameter type. Multiplying by three is done in the body.",
        ],
      ],
      [
        "Short experiment: header helper",
        [
          "The body of the inline function adds two to the amount. The call does not have to be expanded in place.",
        ],
      ],
      [
        "Short experiment: joining",
        [
          "The result of the inner call is passed to the outer one. Splitting into files does not change this calculation.",
        ],
      ],
    ],
    terimler: [
      "A source file together with the headers it includes, preprocessed and compiled on its own.",
      "A file that holds declarations and is added with #include.",
      "It asks for a single definition of an ordinary function in the whole program.",
    ],
    hatalar: [
      [
        "A plain function declaration that ends with a semicolon also provides the body.",
        "When compiling succeeds, the function is thought to be complete.",
        'A declaration only introduces the form of the call. If the body is in no file, the linker reports that it cannot find the definition ("undefined reference" or "unresolved external symbol"); add the .cpp file with the definition to the build.',
      ],
      [
        "inline always removes the call from the machine code.",
        "The old meaning of the word is an improvement of speed.",
        "inline allows the same definition to be in several units. The compiler decides whether to expand the call in place.",
      ],
      [
        "A header guard prevents all double definitions in different units.",
        'The guard is explained as "included once" without saying where.',
        "The guard works within a single translation unit. Make the function definition in the header inline, or move its body to a single .cpp file.",
      ],
    ],
    gercek: [
      "In large projects, when a single .cpp changes, only that file is compiled again and linked. If a header used in many places changes, all files that include it are compiled.",
    ],
    notlar: [
      "Two functions will be called one after the other.",
      "Store the starting value.",
      "The declaration gives the parameter type. Multiplying by three is done in the body.",
      "The body of the inline function adds two to the amount. The call does not have to be expanded in place.",
      "First the value in between is printed, then the final one.",
    ],
  },
  "cpp.c23-tanimsiz-davranis": {
    baslik: "Undefined behaviour and safe code",
    ozet: "Tell apart a program that gave the expected result once from one whose behaviour the standard defines.",
    neden:
      "Tell apart a program that gave the expected result once and one whose behaviour is defined by the standard.",
    kullanim:
      "In a packet decoder check the length field against the real limit of the buffer before you use it.",
    giris: [
      [
        "Undefined behaviour",
        [
          'For some errors C++ does not say at all what will happen. The program crashes, gives a wrong result, or works today and breaks tomorrow; all three follow the rules. So it is not enough to say "I tried it and it worked". You protect yourself by checking the condition before you do such an operation.',
          "The standard puts no requirement on the result in this case. Access outside an array, overflow of a signed integer and reading an object whose lifetime has ended are examples.",
        ],
      ],
      [
        "Main example: a safe basket total",
        [
          'With undefined behaviour the compiler promises nothing: the program may crash, give a wrong result, or work on your computer and break on the customer\'s. So "it works for me" is no proof.',
          "Three common sources are closed below. The price array is read only if the index is valid. If the multiplication could overflow, this is checked before the operation; checking after the overflow does not help, because the undefined behaviour has already happened. The variable toplam has a starting value too.",
          "The check for overflow uses division: if adet > EN_COK / fiyat, the product does not fit. Writing adet * fiyat > EN_COK is wrong; the multiplication has already overflowed.",
        ],
      ],
    ],
    ayrinti: [
      [
        "Principles",
        [
          "With unspecified behaviour it does not have to be documented which of the allowed options is chosen. For example, the order in which independent function arguments are evaluated can vary. Implementation-defined behaviour is documented, such as whether plain char is signed. Look at the warnings of MSVC with /W4. In a supported environment search for memory errors with /fsanitize=address. A clean run does not prove all paths. The programs below check before they make a risky access.",
        ],
      ],
      [
        "Why does the expression that is not chosen matter?",
        [
          "The array has three elements. The valid indexes are 0, 1 and 2. With the input 6 the second part of the condition is false. The conditional operator evaluates only the chosen expression. So 0 is obtained without touching the array. The next call adds 1 to it.",
          "With the input 2, 6 would be read from the array and the final value would be 7. With the input −1 the first comparison would fail and the safe branch would be chosen. In the same way check the limit before you add 1 to the largest signed number. Letting it overflow first and testing the result later is not safe.",
        ],
      ],
      [
        "Short experiment: index",
        [
          "The conditional expression evaluates only the chosen branch. With three elements the last valid index is two.",
        ],
      ],
      [
        "Short experiment: overflow",
        [
          "At the upper limit the addition is skipped. The small inputs of this example increase by one.",
        ],
      ],
      [
        "Short experiment: null pointer",
        [
          "For an odd input the address is valid. For an even input zero is chosen without reading the pointer.",
        ],
      ],
    ],
    terimler: [
      "An operation whose result the standard does not define; the program can behave unpredictably.",
      "The standard allows several results and does not say which one is chosen.",
      "The choice is made and documented by the compiler, such as whether char is signed.",
    ],
    hatalar: [
      [
        "The number of elements is a valid index too.",
        'The 3 in "there are three elements" is taken for the last index.',
        "Indexes start at 0; with three elements the last index is 2. Write the condition as i < boyut and not as i <= boyut.",
      ],
      [
        "By the standard, overflow of a signed int always wraps around.",
        "In experiments it often seems to return to the smallest value.",
        "Signed overflow is undefined; the compiler may assume that it never happens. Check the limit before you add.",
      ],
      [
        "Reading the value a null pointer points to safely gives zero.",
        "nullptr is confused with the number 0.",
        "Reading through a null pointer is undefined; in most environments the program crashes. Check with if (p) before you read.",
      ],
    ],
    gercek: [
      "The compiler removes code by assuming that undefined behaviour does not happen. That is why the check if (x + 1 < x), written after the overflow, can disappear in a release build.",
    ],
    notlar: [
      "Two functions will be called one after the other.",
      "Store the starting value.",
      "The conditional expression evaluates only the chosen branch. With three elements the last valid index is two.",
      "At the upper limit the addition is skipped. The small inputs of this example increase by one.",
      "First the value in between is printed, then the final one.",
    ],
  },
  "cpp.c23-kod-duzeni": {
    baslik: "",
    ozet: "",
    neden:
      "Express a business rule with its name. A reader should find the decision about the calculation in a single place.",
    kullanim:
      "Calculating the total of an invoice separately, without printing it, lets you use the same rule in the test and at the cash desk.",
    giris: [
      [
        "A single task",
        [
          "Code is written once and read many times. If you find it hard to understand your own code after six months, the problem is mostly in the names and in functions that do several jobs. The C++ Core Guidelines are an open list of recommendations written by experienced developers.",
          "Say in a short sentence what a function does. Separate calculation, input and presentation if they can change independently.",
        ],
      ],
      [
        "Main example: the same program in a readable form",
        [
          "This line works correctly: double h(double a, int b) { return b > 3 ? a * b * 0.9 : a * b; } But what does a count, and where do 3 and 0.9 come from? After six months you will not remember it yourself.",
          "The program below does the same calculation. The numbers were moved to named constants, the function says with its name what it returns, and the units (days, TL) appear in the names. When the rule changes, there is a single place to edit.",
          'Writing const for variables that will not change tells the reader "you do not have to follow this one". Separating two jobs, calculating and printing, also makes it possible to test the calculation without looking at the screen.',
        ],
      ],
    ],
    ayrinti: [
      [
        "Principles",
        [
          "In the Core Guidelines F.2 is about a single logical operation and F.3 about short and simple functions. NL.1 recommends avoiding comments that repeat clear code. Documenting why a price is kept in kurus, for example, is useful. Think about names together with their scope. In a small loop i is enough, while adet is clearer in an outside interface. Read the reasons and exceptions of the rules too.",
        ],
      ],
      [
        "The right number can be in the wrong unit",
        [
          "If each of 6 products costs 3 kurus, the amount is 18 kurus. In the trace this 18 goes into the function indirimKurus, which expects a number of pieces. Both 18 and 6 are above the threshold, so the result is 2. This single test hides the confusion of units.",
          "Calculate again with 2 pieces. The amount is 6 kurus. If you pass 6 to the function, you get a discount of 2 kurus, although 2 pieces are below the threshold. At a real cash desk pass the number of products directly to indirimKurus. Test both sides of the threshold too. With 4 pieces the discount is 0, with 5 pieces it is 2 kurus.",
        ],
      ],
      [
        "Short experiment: unit",
        [
          "The name says that the result is in kurus. The number of pieces is multiplied by the unit price.",
        ],
      ],
      [
        "Short experiment: threshold",
        [
          "Equality is part of the condition. For five and more the discount is two kurus.",
        ],
      ],
      [
        "Short experiment: net amount",
        [
          "Two values in kurus from separate functions come together in the subtraction.",
        ],
      ],
    ],
    terimler: [
      "The principle that a function or class is responsible for only one job.",
      "A name that says what the value is and in which unit, such as tutarKurus.",
      "The value at which the result of a condition changes; both sides of the threshold are tested separately.",
    ],
    hatalar: [
      [
        "A variable name with a unit converts money automatically.",
        "The name carries a meaning, so it is thought to have an effect too.",
        "A name only informs the reader. To convert lira to kurus, write the line that multiplies by 100 explicitly.",
      ],
      [
        "There is no need to test the boundary values of a short function.",
        "When code is short, looking at it seems to be enough.",
        "Most errors appear at the threshold. If the discount starts at 5 pieces, test 4, 5 and 6 separately.",
      ],
      [
        "Every function that calculates should also print its result.",
        "A line added to see the result stays in the function.",
        "Let the function that calculates return the value and the caller print it. Then the same calculation can be used in tests and on other screens.",
      ],
    ],
    gercek: [
      "It is common to keep amounts of money as whole kurus instead of double: 0.1 + 0.2 is not exactly 0.3 in binary fractions, and small differences add up in totals.",
    ],
    notlar: [
      "Two functions will be called one after the other.",
      "Store the starting value.",
      "The name says that the result is in kurus. The number of pieces is multiplied by the unit price.",
      "Equality is part of the condition. For five and more the discount is two kurus.",
      "First the value in between is printed, then the final one.",
    ],
  },
};
