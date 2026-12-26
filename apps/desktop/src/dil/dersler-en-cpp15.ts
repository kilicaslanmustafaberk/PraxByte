/**
 * C++ eğitiminin constexpr, görünüm, C++23 ve temel veri yapıları derslerinin İngilizce anlatımı (0.9.5).
 * Koşullar dersler-en.ts ile aynıdır: yalnız dil denemesinde yüklenir, bir insan henüz gözden geçirmedi.
 */
import type { DersCevirisi } from "./dersCeviri.ts";

export const DERSLER_EN_CPP15: Record<string, DersCevirisi> = {
  "cpp.c20-constexpr-consteval": {
    baslik: "constexpr and consteval functions",
    ozet: "Have a table size checked at compile time. Decide whether the same calculation is also needed at run time.",
    neden:
      "Have the size of a table checked at compile time. Decide separately whether the same calculation is needed at run time too.",
    kullanim:
      "You can test the length of a fixed packet header with static_assert and catch a wrong configuration before the application starts.",
    giris: [
      [
        "Constant expressions",
        [
          "Some results are known before the program runs: a week always has 168 hours. The compiler can do such calculations in advance. The program finds the result ready, and a wrong value can be caught at compile time before it reaches the user.",
          "A constexpr function can be used at compile time with suitable inputs. consteval requires constant evaluation at an ordinary place of call.",
        ],
      ],
      [
        "Main example: a table prepared at compile time",
        [
          "If a sensor program does an expensive calculation such as a square root for every measurement, writing the results into a table beforehand speeds it up. Filling the table by hand invites mistakes. With constexpr the compiler calculates the table, and it is ready when the program starts.",
          "The function kareler is an ordinary C++ function with a loop and a local variable. Its result is assigned to a constexpr variable, so it runs at compile time. static_assert proves it: if the condition were false, the program would never be built.",
          "A constexpr function can also be called at run time. consteval does not allow this; the function dakika can be used only with values known at compile time. If you write dakika(kullaniciGirdisi), the compiler rejects it.",
        ],
      ],
    ],
    ayrinti: [
      [
        "Principles",
        [
          "In C++20 constinit requires static initialization of a variable with static or thread lifetime; it does not prevent writing. const only restricts changes. An ordinary int parameter of a function does not become a constant expression in the body by itself, even if the caller passed a constant.",
        ],
      ],
      [
        "When is the size known?",
        [
          "The first function multiplies x by two. For 6 the result is 12. In the second function paket(2) produces 6 at compile time. The final sum is 12 + 6. This sum may be calculated at run time.",
          "To double a number that comes from a sensor, iki can be used. paket, which calculates the fixed header size of the packet, asks for a constant input here. If you wrote paket(x), the compiler would reject the call, because the ordinary function parameter x is not a constant expression. Seeing 6 on the screen does not change this rule.",
        ],
      ],
      [
        "Short experiment: run time",
        ["A constexpr function can be called with an ordinary parameter."],
      ],
      [
        "Short experiment: fixed header",
        [
          "The consteval call adds four to the constant two. The final sum can be an ordinary expression.",
        ],
      ],
      [
        "Short experiment: check",
        [
          "static_assert checks the condition at compile time. The output is decided by the return expression.",
        ],
      ],
      [
        "Catching an error at compile time",
        [
          "static_assert does not let the program compile if the condition is false. Together with a constexpr function you can test your rule without running the program. The check below passes, so the program compiles and does no extra work while it runs.",
          "If the check had 80 instead of 90, the compiler would show that line and stop. A constexpr function can be called with run-time values too; consteval runs only at compile time.",
        ],
      ],
    ],
    terimler: [
      "An expression whose value can be calculated at compile time.",
      "The moment when the program is not running and the compiler translates the code; constant expressions can be calculated here.",
      "A function written with consteval; every call must give its result at compile time.",
    ],
    hatalar: [
      [
        "All constexpr calls must be made at compile time.",
        'constexpr is summed up as "runs at compile time".',
        "constexpr allows it but does not force it. If you want a constant result, write it to a constexpr variable or make the function consteval.",
      ],
      [
        "Everything done later with a consteval result must be constant.",
        "The restriction of consteval is thought to carry over to the lines that use the result.",
        "Only the call itself must be constant. The returned value is an ordinary number; it can be added to a run-time x.",
      ],
      [
        "static_assert prints the result of the condition in every run.",
        "The word assert in its name is confused with the assert that checks at run time.",
        "static_assert is checked at compile time and adds no instruction to the program. For values known at run time use if or assert.",
      ],
    ],
    gercek: [
      "In embedded systems checksum tables are calculated at compile time with constexpr. The device spends no time at start-up; the table is in memory as ready data.",
    ],
    notlar: [
      "Two functions will be called one after the other.",
      "Store the starting value.",
      "A constexpr function can be called with an ordinary parameter.",
      "The consteval call adds four to the constant two. The final sum can be an ordinary expression.",
      "First the value in between is printed, then the final one.",
    ],
  },
  "cpp.c20-span-string-view": {
    baslik: "std::span and std::string_view",
    ozet: "Work on only part of an array or text without copying it. Keep track of who stores the data.",
    neden:
      "Process only a part of an array or text without copying it. Keep track separately of who stores the data.",
    kullanim:
      "When you read the header of a network packet, show the receiver only that range of bytes.",
    giris: [
      [
        "Views",
        [
          "To show a single sentence of a long text you do not have to write it again; you point to its start and end with your finger. A view is the same: it does not store the data, it knows where it starts and how long it is. If the text disappears, the place you point to loses its meaning too.",
          "std::span accesses neighbouring items and std::string_view characters without owning them. Copying the view does not copy the data.",
        ],
      ],
      [
        "Main example: splitting a log line without copying",
        [
          'A server writes millions of log lines a day. Creating a new string to separate the level of each line means allocating memory every time. string_view carries only the information "start at this letter and read this much".',
          "The function duzey returns the part of the line up to the first space; no letter is copied. enYuksek applies the same idea to numbers: a span accepts both a vector and an ordinary array and carries its own size.",
          "A view is valid as long as the data it looks at lives. Using the result of duzey after satir is gone is undefined behaviour. If you want to store the result, convert it to std::string.",
        ],
      ],
    ],
    ayrinti: [
      [
        "Principles",
        [
          "If you return a view of a local string from a function, the view dangles once the source is destroyed. If a vector allocates new memory, an old span becomes invalid too. In C++20 you check the limits of the index yourself. A range that starts with string_view.data() does not have to end with a zero character.",
        ],
      ],
      [
        "How long does a view live?",
        [
          "The first array holds 6 and 2. The span looks at the same memory, so adding through s[0] makes the first element of the array 8. The second array holds 1, 8 and 3. subspan(1) leaves the first element out. The first value of the remaining view is 8.",
          "You can separate the date of a log line with string_view. If the memory that holds the line is released, the view becomes invalid. If you will use the date later too, create your own string copy. In the same way, do not return a span that looks at a local array from a function.",
        ],
      ],
      [
        "Short experiment: array",
        ["Assigning through a writable span changes the source array."],
      ],
      [
        "Short experiment: subrange",
        ["The subview starts at index one, counted from zero."],
      ],
      [
        "Short experiment: text",
        [
          "After the prefix is removed, four characters are left in the view. The text constant does not change.",
        ],
      ],
      [
        "One function, three different sources",
        [
          "A function that takes std::span accepts every source whose elements lie side by side in memory: a plain array, std::array and std::vector. No copy is made, and the size travels along.",
          "Writing span<const int> says that the function will not change the elements. Do not forget const in functions that only read.",
        ],
      ],
    ],
    terimler: [
      "A light object that looks at a part of the data without owning or copying it (std::span, std::string_view).",
      "Reading or writing data without storing it; the original data must live longer than the view.",
      "The part of a view that starts at a particular index; the data is not copied.",
    ],
    hatalar: [
      [
        "When a span is created, an independent copy of the elements is made.",
        "span is used like a vector, so it is thought to store the data too.",
        "span holds a start address and a length; writing to an element changes the original array. If you need an independent copy, create a vector.",
      ],
      [
        "subspan(1) always shows the first element.",
        'The 1 in the parameter is read as "first element".',
        "The number says how many elements to skip. subspan(1) skips one element and starts with the second.",
      ],
      [
        "remove_prefix deletes the source characters from memory.",
        "The word remove suggests deleting.",
        "remove_prefix only moves the start of the view forward. The source text stays the same; check that it is long enough before you cut.",
      ],
    ],
    gercek: [
      "Text parsers read a large file once and keep a string_view for every word. There are no copies, so it is fast; in return the text of the file must live longer than the views.",
    ],
    notlar: [
      "Two functions will be called one after the other.",
      "Store the starting value.",
      "Assigning through a writable span changes the source array.",
      "The subview starts at index one, counted from zero.",
      "First the value in between is printed, then the final one.",
    ],
  },
  "cpp.c20-cpp23": {
    baslik: "Useful features that came with C++23",
    ozet: "Recognise which standard library an example needs. The working equivalents here use C++20.",
    neden:
      "Recognize which standard library an example needs. The working equivalents here use C++20.",
    kullanim:
      "A logging application that supports both old and new toolchains can choose its output method at compile time.",
    giris: [
      [
        "Feature-test macros",
        [
          "The C++ standard is renewed every three years. To use a new feature, both the compiler and the standard library must support it. In this lesson you meet two new tools and see how the same job is done with C++20.",
          "In C++23 std::print is for formatted output and std::expected<T,E> for carrying a value or an error. C++20 does not provide these two tools.",
        ],
      ],
      [
        "Main example: reading a setting without losing the error",
        [
          'Returning 0 when a setting cannot be read is misleading: 0 could be a valid setting too. optional says "there is no value" but not why. std::expected in C++23 carries both: either the value or the reason why there is none.',
          "The #if line at the start of the program chooses expected if the library has it, and otherwise a small structure that does the same job. The compiler of the application works with C++20, so the second way is used here. sesOku and main do not know which way was chosen; they do not have to change when you move to the new version.",
          "The caller first checks the result with if (ses) and then reaches the value with *ses and the error with ses.error(). Reading *ses without checking is undefined behaviour, as with an empty optional.",
        ],
      ],
    ],
    ayrinti: [
      [
        "Principles",
        [
          'In C++23 mode you can use std::print("{}", n) with <print> and std::expected<int, Hata> with <expected>. Compare the values __cpp_lib_print and __cpp_lib_expected from <version> with the version you need. The language mode alone does not prove library support. In the C++20 equivalents use cout. To collect text without printing it there is std::ostringstream from <sstream>; you write with << and read with str(). If you need details about the error, separate the types with variant.',
        ],
      ],
      [
        "Empty result and error information",
        [
          "This trace runs with C++20. Converted to text, 6 has a single character. The next function gets 1. It is odd, so the optional stays empty and value_or(1) gives the replacement value. With the input 42 there would be two characters, the even number 2 would be stored and the result would be 2.",
          "When you read a setting from a file, it is sometimes enough to know that there is no value. If you want different messages for a missing file and a broken number, carry the reason for the error too. For this, expected in C++23 stores a value or an error. The replacement value here does not explain by itself which case occurred.",
        ],
      ],
      [
        "Short experiment: format",
        [
          "The digits of the positive number written to the stream are counted. print is not needed for this.",
        ],
      ],
      [
        "Short experiment: empty result",
        [
          "An even number is stored. An empty optional only chooses the replacement value.",
        ],
      ],
      [
        "Short experiment: error type",
        [
          "The active alternative is Hata, so the code can be read. variant keeps the alternatives apart.",
        ],
      ],
    ],
    terimler: [
      "A preprocessor name that says whether the compiler or library supports a feature (for example __cpp_lib_print).",
      "Either holds a value or is empty; it does not say why there is no value.",
      "The value used when there is no real one; it is given with value_or.",
    ],
    hatalar: [
      [
        "std::print is part of the C++20 standard.",
        "std::format came with C++20, so print is thought to be in the same version.",
        "std::print is C++23. In C++20 write the result of std::format with std::cout and check the macro you need.",
      ],
      [
        "An empty optional carries a detailed error object inside.",
        "The reason for being empty is thought to be stored too.",
        'optional only says "there is no value". To pass on the reason, use variant or std::expected from C++23.',
      ],
      [
        "In C++20 you absolutely need expected to separate an error from a value.",
        "The new feature is presented as the only way.",
        "In C++20 std::variant<Deger, Hata> makes the same separation. expected is a shorter, ready form of this pattern.",
      ],
    ],
    gercek: [
      "Libraries that support several compilers look at macros such as __cpp_lib_expected. If the feature exists they use it, otherwise their own replacement type.",
    ],
    notlar: [
      "Two functions will be called one after the other.",
      "Store the starting value.",
      "The digits of the positive number written to the stream are counted. print is not needed for this.",
      "An even number is stored. An empty optional only chooses the replacement value.",
      "First the value in between is printed, then the final one.",
    ],
  },
  "cpp.c21-bagli-liste": {
    baslik: "Linked list",
    ozet: "In a history list that often adds at the front, change a link without shifting the elements.",
    neden:
      "In a history list that often gets new records at the front, change a link instead of shifting elements.",
    kullanim:
      "When you add a song after the selected one in a playlist, you may want to keep the addresses of the other records.",
    giris: [
      [
        "Nodes",
        [
          "In a treasure hunt every note tells you where the next one is; to reach the tenth note you have to read the first nine. A linked list works like this. Putting a new note in between is easy, only two directions change. Jumping directly to a particular position is not possible.",
          "In a singly linked list every node holds a value and a link to the next one. An empty link is the end of the chain.",
        ],
      ],
      [
        "Main example: your own playlist",
        [
          "You want to add a new song right after another one in a playlist. If the songs were in an array, all those behind would move by one. In a linked list only two links change.",
          "The order of the two lines in arkasinaEkle matters. First the new node becomes the owner of the old rest; then the selected node is linked to the new one. If you swap them, the rest of the list loses its owner and is deleted.",
          "The links are unique_ptr, so you do not write delete: when the head is deleted, the chain is deleted to the end. The p used for going through the list is an ordinary pointer that only looks; it owns no node.",
        ],
      ],
    ],
    ayrinti: [
      [
        "Principles",
        [
          "Start at the head pointer and move on until the link is empty. Adding or removing after a known predecessor has a constant cost; finding the predecessor can be linear. In an array you reach an index directly. std::list is linked in both directions. In your own singly linked chain, own the head and the next nodes with unique_ptr. Borrow with get() while you go through it, and do not use a deleted node.",
        ],
      ],
      [
        "Adding to the front without losing the links",
        [
          "First bas becomes the only owner of the node with the value 6. The new node holds 2. When the old ownership is handed over to the field ileri of the new node, the chain becomes 2 → 6. The two values are added, which gives 8.",
          "In the second function the list starts with 1 → 8 → 3. When the first node goes, the new head is 8. To show the next song of a playlist, first check that the list is not empty. If you have removed the last song too, calling front is invalid.",
        ],
      ],
      [
        "Short experiment: adding to the front",
        ["The old head moves behind the new node. Both values can be reached."],
      ],
      [
        "Short experiment: removing",
        ["The first node is deleted. The second becomes the new head."],
      ],
      [
        "Short experiment: going through",
        [
          "The range-based loop visits every node once. Repeated values are counted separately.",
        ],
      ],
      [
        "Reversing a list",
        [
          "This is the best exercise for understanding the links of nodes. When you turn the arrow of a node around, you have to store the next node first; otherwise the only way to the rest of the list is lost.",
          "Three pointers are enough: the previous, the current and the next node. When the loop ends, the current one is empty and the previous one is the new head. The nodes are local objects here, so they do not have to be deleted.",
        ],
      ],
    ],
    terimler: [
      "A part of a linked data structure that holds a value and a link to other nodes.",
      "A sequence of nodes in which every item points to the next one; there is no direct access by index.",
      "The first node of the list; the whole chain is reached from here.",
    ],
    hatalar: [
      [
        "To add to the front, the old head must be deleted.",
        "The new head is thought to replace the old one.",
        "The old head is not deleted but handed over to the next link of the new node. Link the new node to the old one first, then update bas.",
      ],
      [
        "pop_front deletes the last node.",
        "pop is thought to take out the last one added, as in a stack.",
        "front is the head: pop_front deletes the first node, pop_back the last. If you need the value, read it with front() before you delete.",
      ],
      [
        "A list merges equal values automatically.",
        "It is confused with the behaviour of a set.",
        "A list keeps every addition as a separate node. If you do not want repeats, use a set, or sort it and call unique().",
      ],
    ],
    gercek: [
      "Caches that keep the most recently used items (LRU) are built with lists. A used record is moved to the front with splice: no element is copied, only links change.",
    ],
    notlar: [
      "Two functions will be called one after the other.",
      "Store the starting value.",
      "The old head moves behind the new node. Both values can be reached.",
      "The first node is deleted. The second becomes the new head.",
      "First the value in between is printed, then the final one.",
    ],
  },
  "cpp.c21-yigin-kuyruk": {
    baslik: "Stack and queue",
    ozet: "Decide whether jobs are handled in order of arrival or starting from the newest.",
    neden:
      "Decide whether jobs are processed in the order in which they arrive or starting with the newest.",
    kullanim:
      "The undo command chooses the last edit, the printer queue the document that has waited longest.",
    giris: [
      [
        "Stack and queue",
        [
          "From a pile of plates you take the one you put down last. At a supermarket checkout the first to come is served first. The first is a stack, the second a queue. One question decides which to choose: is the next job the newest or the oldest?",
          "A stack takes out the last item first (LIFO). A queue takes out the first item first (FIFO). Both get a new item with push.",
        ],
      ],
      [
        "Main example: do the brackets match?",
        [
          'Your code editor shows an unclosed bracket at once. It does this with a stack: the bracket opened last must be closed first. The rule "last in, first out" arises here by itself.',
          "When an opening bracket comes, the closing one expected is put on the stack. When a closing bracket comes, it is compared with the top of the stack. Three errors are caught separately: a closing bracket while the stack is empty, one that does not match the top, and brackets left on the stack when the text ends.",
          "The check with empty() comes before the call of top(). Calling top() on an empty stack is undefined behaviour; the program often crashes and sometimes gives a wrong result. With a queue the text ([)] would count as correct, because the first one opened would be the first one closed.",
        ],
      ],
    ],
    ayrinti: [
      [
        "Principles",
        [
          "For std::stack top shows the next item, for std::queue front does. pop removes the item and returns no value. First check with empty, copy the value you need and then remove it. Do not take a reference and read it after deleting the item.",
        ],
      ],
      [
        "Undo and the printer queue",
        [
          "In an editor you did operation 6 first and then 7. The first one to undo is 7 at the top of the stack. Now document 7 comes to the printer first and then 3. At the front of the queue is 7. The two results are the same, but the reasons for the choice are different.",
          "If you add 6 and then 7 to both structures, you see the difference. top gives 7, added last, and front gives 6, added first. To use an item and remove it, copy its value first and then call pop. After that 6 is left in the stack and 7 in the queue.",
        ],
      ],
      [
        "Short experiment: undo",
        [
          "The operation added last is at the top. top shows it without removing it.",
        ],
      ],
      [
        "Short experiment: printer",
        ["The first record stays at the front. The new one joins at the back."],
      ],
      [
        "Short experiment: back in line",
        [
          "The value taken out goes to the end. There are two different records at the two ends.",
        ],
      ],
      [
        "Calling the next customer",
        [
          "The pattern of a loop that empties a queue is always the same: if it is not empty, take the front and then remove it. pop returns no value, so you have to read the name with front first.",
          "Only two people can be served before closing time. The loop depends on two conditions: somebody must be waiting and there must be time left. size gives the number of people still in the queue.",
        ],
      ],
    ],
    terimler: [
      "A stack is a data structure that takes out the last item first, a queue one that takes out the first item first.",
      "An order in which the item added last is taken out first; a stack works like this.",
      "An order in which the item added first is taken out first; a queue works like this.",
    ],
    hatalar: [
      [
        "top gives the oldest record.",
        'The words "top" and "front" are confused.',
        "In a stack the last in is the first out; top() gives the newest record. If you need the oldest, use a queue and read front().",
      ],
      [
        "A queue sorts by numeric size.",
        "It is confused with a priority queue (priority_queue).",
        "queue only keeps the order of arrival. If the largest or most urgent record should come out first, choose priority_queue.",
      ],
      [
        "pop empties the whole queue.",
        "pop returns no value, so it is unclear what it does.",
        "pop takes out a single element and does not give its value. First read it with front() or top(), then call pop(); call none of them when it is empty.",
      ],
    ],
    gercek: [
      "Function calls work with a stack: the one called last ends first. Servers put requests in a queue; the first to come is processed first.",
    ],
    notlar: [
      "Two functions will be called one after the other.",
      "Store the starting value.",
      "The operation added last is at the top. top shows it without removing it.",
      "The first record stays at the front. The new one joins at the back.",
      "First the value in between is printed, then the final one.",
    ],
  },
  "cpp.c21-agac-temelleri": {
    baslik: "Tree and binary search tree",
    ozet: "Learn the condition for ruling out a whole subtree with one comparison when searching ordered data.",
    neden:
      "Learn the condition under which a single comparison rules out a subtree when you search sorted data.",
    kullanim:
      "In a dictionary a sorted map is suitable for listing the records between two keys in order.",
    giris: [
      [
        "Binary search tree",
        [
          'When you guess a number that somebody is thinking of, and the answers are "larger" or "smaller", every question rules out some of the possibilities. A binary search tree builds these questions into the data: at every node you go left or right and never look at the other side.',
          "The root is the starting node, a leaf has no children. With unique keys all values on the left are smaller than the node and those on the right larger.",
        ],
      ],
      [
        "Main example: calculating the size of a folder",
        [
          "The folders on your computer are a tree: every folder contains files and other folders. To know the size of a folder you also have to know the size of the folders inside. The definition uses itself, so recursion is the natural solution.",
          "The function boyut first takes the folder's own files and then calls itself for every subfolder. A node without subfolders is a leaf; there the loop never runs and the chain of calls starts to return.",
          "The variable derinlik in the function yaz holds the distance from the root and decides the indentation. The root has depth 0. A binary search tree is a special case: every node has at most two children, with the smaller ones on the left and the larger ones on the right.",
        ],
      ],
    ],
    ayrinti: [
      [
        "Principles",
        [
          "To add 3 to the root 8 go left; to add 6 go left first and then right. Searching for 6 follows the same path. The order left, root, right gives 3 6 8. If the root is visited first you get 8 3 6, if last 6 3 8. Adding in sorted order can create a chain in a structure that does not balance itself, and the search becomes linear. std::map offers a logarithmic search for keys and does not prescribe a particular form of tree.",
        ],
      ],
      [
        "A search from the root to a leaf",
        [
          "The root is 6 and the new value 8. It is larger, so the right link points to the new node and the first result is 8. The second function puts the value 7 to the left of the root 8. The left child is smaller than the root.",
          "If you search for a product number, the root is 8 and the target 7, go left. If the target were 9, you would look on the right. If there is no link in that direction, the search ends without a result. When you report that the record was not found, do not try to read the field deger through an empty link.",
        ],
      ],
      [
        "Short experiment: placing",
        [
          "The new value is larger. The right link points to a local node that is still alive.",
        ],
      ],
      [
        "Short experiment: searching",
        [
          "The target is smaller than the root. The left leaf is equal, and the loop stops.",
        ],
      ],
      [
        "Short experiment: dictionary",
        ["The first key in the default order of a map is the smallest."],
      ],
      [
        "Printing a search tree in order",
        [
          "In a binary search tree the values on the left are smaller and those on the right larger. If you print the left branch first, then the node and then the right branch, the values come out from small to large by themselves.",
          "The first line of the function is the condition for stopping: at an empty branch it returns. Without this line the program would try to use an empty pointer.",
        ],
      ],
    ],
    terimler: [
      "A binary tree in which every node has smaller keys on its left and larger ones on its right.",
      "The node at the top of the tree, which has no parent.",
      "A node without children.",
    ],
    hatalar: [
      [
        "A larger key is always added on the left.",
        "Left and right look like mere positions in the drawing.",
        "The direction is a rule: a smaller key goes left, a larger one right. If the rule is broken, the search cannot find a record that exists.",
      ],
      [
        "A search goes through both subtrees completely every time.",
        "The branches of a tree suggest looking at all of them.",
        "Every comparison rules out a subtree, and a single path is followed. The gain is large when the tree is balanced; if you add in sorted order, the tree turns into a list.",
      ],
      [
        "A map always keeps the record added first at the front.",
        "It is thought to keep the order of insertion like a vector.",
        "A map is sorted by key; begin() gives the smallest key. If you need the order of insertion, keep the records in a vector.",
      ],
    ],
    gercek: [
      "Database indexes are sorted trees too. Every node holds many keys; among millions of rows the record is reached in a few steps.",
    ],
    notlar: [
      "Two functions will be called one after the other.",
      "Store the starting value.",
      "The new value is larger. The right link points to a local node that is still alive.",
      "The target is smaller than the root. The left leaf is equal, and the loop stops.",
      "First the value in between is printed, then the final one.",
    ],
  },
};
