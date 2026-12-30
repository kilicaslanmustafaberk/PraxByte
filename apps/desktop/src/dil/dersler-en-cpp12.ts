/**
 * C++ eğitiminin istisna, hata bildirme ve kapsayıcı derslerinin İngilizce anlatımı (0.9.5).
 * Koşullar dersler-en.ts ile aynıdır: yalnız dil denemesinde yüklenir, bir insan henüz gözden geçirmedi.
 */
import type { DersCevirisi } from "./dersCeviri.ts";

export const DERSLER_EN_CPP12: Record<string, DersCevirisi> = {
  "cpp.c15-istisnalar": {
    baslik: "Errors and exceptions",
    ozet: "Learn error handling with throw, try and catch, the std::exception family, stack unwinding and the noexcept promise.",
    neden:
      "Some errors cannot be solved where they happen: a division by zero, a record that is not found or a damaged file. The code that can catch the error and decide what to do is often a few functions above. Exceptions carry the error from where it happens to where it can be handled and make sure that the objects in between are destroyed properly.",
    kullanim:
      'Libraries report invalid arguments (std::invalid_argument), access out of range (std::out_of_range) and errors at run time (std::runtime_error) with exceptions. They are used for operations that "may go wrong", such as bank transactions, reading files and network communication.',
    giris: [
      [
        "throw",
        [
          'throw std::runtime_error("sifira bolme"); throws an exception. The rest of the function does not run; control jumps to the nearest catch block that can catch the exception.',
        ],
      ],
      [
        "try and catch",
        [
          "Code that can throw an exception is written in a try block. The block catch (const std::runtime_error& e) after it catches an exception of this type; e.what() returns the message given when it was thrown. The lines in try after the exception are skipped, and the program goes on after catch.",
          'In the step-by-step trace the second division throws an exception, and the line "bu satir yazilmaz" really is skipped.',
        ],
      ],
      [
        "The std::exception family",
        [
          "All standard exceptions are derived from std::exception. catch (const std::exception& e) catches the whole family. Exceptions should be caught by reference (const&); catching by value leads to slicing.",
        ],
        [
          ["Type", "Header", "When"],
          [
            "std::runtime_error",
            "<stdexcept>",
            "An error at run time that could not be foreseen",
          ],
          [
            "std::invalid_argument",
            "<stdexcept>",
            'An invalid argument (e.g. std::stoi("abc"))',
          ],
          [
            "std::out_of_range",
            "<stdexcept>",
            "Access out of range (e.g. metin.at(100))",
          ],
          [
            "std::exception",
            "<exception>",
            "The base of all standard exceptions",
          ],
        ],
      ],
    ],
    ayrinti: [
      [
        "Stack unwinding",
        [
          "While a caught exception moves up through the functions, the destructors of the local objects run in every scope that is left (stack unwinding). So files and memory held with RAII are released even if there is an exception.",
        ],
      ],
      [
        "Several catch blocks",
        [
          "catch blocks are tried from top to bottom; the first one that fits runs. That is why special types are written before the general std::exception. catch (...) catches every exception, whatever its type; if you write it, put it last. Writing only throw; in a catch block throws the caught exception again to the level above.",
        ],
      ],
      [
        "noexcept",
        [
          "A function marked noexcept promises not to let an exception out. If the promise is broken and an exception tries to leave such a function, the program ends at once with std::terminate; the catch blocks outside do not run. That is why noexcept is used only for functions that really do not throw (e.g. simple access functions, destructors).",
        ],
      ],
      [
        "Skipping a bad record and going on",
        [
          'The list of marks contains a record with the text "yok". std::stoi cannot turn it into a number and throws std::invalid_argument. The try is inside the loop, so only that round is cut short, and the loop goes on with the next record.',
          'If the try were outside the loop, the whole list would stay half done at the first bad record. When you decide where to write it, ask: "which work should be given up when there is an error?"',
        ],
      ],
    ],
    terimler: [
      "An object that interrupts the normal flow and carries the error upwards.",
      "The expression that starts an exception.",
      "A block that handles an exception of a particular type.",
      "Local objects are destroyed while the exception moves up.",
      "A promise that no exception leaves the function; if it is broken, the program ends.",
    ],
    hatalar: [
      [
        "Catching an exception by value: catch (std::exception e)",
        "The derived exception is copied to the base type (slicing); special information can be lost.",
        "Write catch (const std::exception& e).",
      ],
      [
        "Writing the general catch before the special one",
        "The first block that fits runs; the special block never does.",
        "Write the special types first and std::exception last.",
      ],
      [
        "Using exceptions for ordinary situations",
        "For frequent and expected situations, such as a wrong choice by the user, exceptions make the code hard to read.",
        "Handle expected situations with if or std::optional; leave exceptions for errors that are really unusual.",
      ],
      [
        "Silently swallowing a caught exception: catch (...) { }",
        "The error is hidden; the program goes on with wrong data.",
        "At least report or log it; if you cannot handle it, do not catch it.",
      ],
    ],
    gercek: [
      "In banking software situations such as a balance that is too low or a closed account are carried by exceptions from the transaction layer to the interface, and the user sees a clear message.",
      "Systems that keep records in files report damaged lines with std::runtime_error; the layer above skips the record and goes on with the others.",
    ],
    notlar: [
      "bol throws std::runtime_error if b is zero. main makes the calls in a try block.",
      "The first division works: 10 / 2 = 5.",
      'throw ran inside bol(1, 0). The return line was never reached; control left the try block and jumped to catch. "bu satir yazilmaz" was skipped.',
      "catch caught the exception of type runtime_error; e.what() gave the message.",
      "The error was handled; the program goes on normally after the catch block.",
    ],
  },
  "cpp.c15-hata-stratejileri": {
    baslik: "Ways to report an error",
    ozet: "Learn to choose between a return code, std::optional and an exception, and what std::expected in C++23 brings.",
    neden:
      "Not every failure is the same. Not finding a student is an ordinary result; a full disk is an unexpected error. The way an error is reported decides how the caller handles it. Choosing the right way makes code both readable and reliable.",
    kullanim:
      "Search functions return std::optional when they find nothing; old C libraries and operating system calls use return codes; unexpected errors are reported with exceptions. std::expected in C++23 carries both the result and the details of an error.",
    giris: [
      [
        "Return codes",
        [
          "The oldest way: the function returns a bool (or an error number) that says whether it succeeded and writes the result into a reference parameter. It is simple, but the caller can forget to check the return value; the compiler does not warn unless the function is marked [[nodiscard]].",
        ],
      ],
      [
        "std::optional",
        [
          'std::optional<int> (C++17, <optional>) either carries an int or is empty. For a value that is not found you write return std::nullopt;. The caller checks with has_value(), takes the value with *a or gives a replacement for an empty one with a.value_or(-1). The return type openly says "there may be no result".',
          "The step-by-step trace searches for two students, one who exists and one who does not.",
        ],
      ],
      [
        "Which one when?",
        [
          "std::optional if it is ordinary that there is no result; an exception if the error must be handled several levels above or in places that cannot return a value, such as constructors; a return code if you need to fit in with C libraries.",
        ],
        [
          ["Way", "Advantage", "Disadvantage"],
          [
            "Return code",
            "Simple, no extra cost",
            "Easy to forget the check; the cause of the error is lost",
          ],
          [
            "std::optional",
            '"No value" is visible in the type',
            "Does not say why there is none",
          ],
          [
            "Exception",
            "The error passes through the layers by itself",
            "The flow can be overlooked; heavy for ordinary situations",
          ],
          [
            "std::expected (C++23)",
            "Carries a value or the details of the error",
            "Needs C++23",
          ],
        ],
      ],
    ],
    ayrinti: [
      [
        "C++23: std::expected",
        [
          'std::expected<int, std::string> carries either an int or a string that explains the error; it also answers the question "why is there none?" that optional leaves open. This type came with C++23, so it does not compile in PraxByte\'s C++20 check; the snippet below is only for showing and is not run.',
        ],
      ],
      [
        "Reading the value of an empty optional",
        [
          "With an empty optional *a is undefined behaviour; a.value() throws the exception std::bad_optional_access. Check with has_value() before you use the value or use value_or.",
        ],
      ],
      [
        "Returning an expected error as a value",
        [
          'It is an ordinary situation that the user types "on" instead of an age in digits; you do not need to throw an exception for it. std::optional says "there is a value or there is none" and leads the caller to check the result.',
          'If the cause of the error matters too, optional is not enough, because it only carries the information "it did not work". In that case an error code or an exception fits better.',
        ],
      ],
    ],
    terimler: [
      "A return value that reports success or an error.",
      "A type that can carry a value or be empty.",
      "The value that stands for an empty optional.",
      "A type that carries either a value or the details of an error.",
    ],
    hatalar: [
      [
        "Not checking the return code",
        "Even though bol(4, 0, s) failed, s is used with its old value.",
        "Check the return value with if or return std::optional.",
      ],
      [
        "Reading an empty optional with *n",
        "It is undefined behaviour; you may see any value.",
        "Check with has_value() or use value_or(replacement).",
      ],
      [
        'Returning a special value such as -1 for "not found"',
        "-1 can be a valid value too (e.g. a temperature); the caller cannot tell the difference.",
        "Show in the type with std::optional that there may be no result.",
      ],
    ],
    gercek: [
      "In library systems searching for a book by its barcode returns std::optional; not finding the book is an ordinary result.",
      "Functions of the operating system and the C library (e.g. opening a file) still report errors with return codes; C++ wrappers turn them into exceptions or optional.",
    ],
    notlar: [
      "notBul returns the mark if it finds the name and std::nullopt if not. The return type is std::optional<int>.",
      "Ada is in the list: a carries the value 92.",
      "Can is not in the list: the loop ended and return std::nullopt; ran. b is empty.",
      "a is filled: value_or gives the value inside.",
      "b is empty: value_or gives the replacement -1.",
      "Not finding something was treated as a possible result and not as an error.",
    ],
  },
  "cpp.c16-vector": {
    baslik: "vector",
    ozet: "Learn arrays that can grow with std::vector, push_back and size, how [] differs from at, capacity and invalidated references.",
    neden:
      "When we write a program, we cannot know how many students a class will have or how many products will go into a basket. The size of a C array is fixed; std::vector is an array that grows as needed. The elements still lie next to each other, but the size can change at run time, and the vector manages its memory itself.",
    kullanim:
      'In C++ vector is the first choice when you need "a list of values": a shopping basket, measurements, lines read from a file, objects in a game. C++ Core Guidelines SL.con.2: use vector unless you have a reason not to.',
    giris: [
      [
        "Definition and initialisation",
        [
          "It comes with #include <vector>. std::vector<int> v; creates an empty vector of int, std::vector<int> v = {3, 1, 4}; one with three elements and std::vector<int> v(5, 0); one that contains five zeros. The type in angle brackets is the type of the elements.",
        ],
      ],
      [
        "push_back and size",
        [
          "v.push_back(x) adds an element at the end, v.size() gives the number of elements. v.back() returns the last element and v.front() the first; v.pop_back() removes the last one. The step-by-step trace adds three marks and sums them with a range-based for.",
        ],
      ],
      [
        "[] and at",
        [
          "v[i] and v.at(i) reach element i. The difference appears outside the bounds: v.at(10) throws the exception std::out_of_range, v[10] makes no check and is undefined behaviour. at is used when you need safety.",
        ],
      ],
    ],
    ayrinti: [
      [
        "Capacity",
        [
          "To avoid allocating memory at every insertion, a vector reserves somewhat more room than it needs: capacity() is always greater than or equal to size(). When the room is full, a larger block is allocated, the elements are moved there and the old one is released. If you know how many elements will come, you can reserve room in advance with v.reserve(n). The exact capacity depends on the library; so only the relation is printed below.",
        ],
      ],
      [
        "References that become invalid",
        [
          "When memory is allocated again, the elements move to another address. A reference or pointer taken earlier still points to the old address; using it is undefined behaviour. That is why the snippet below is not run. The safe way is to store the index instead of the element or to take the reference after all insertions are done.",
        ],
      ],
      [
        "Collecting the suitable ones in a new list",
        [
          "Removing elements from a vector while you go through it moves the indexes, and some elements are skipped. The simpler way is to add those that stay to a second vector.",
          "You do not need to know in advance how many will pass; gecen grows with every push_back. notlar stays as it is, and you can filter it again with another rule if you need to.",
        ],
      ],
    ],
    terimler: [
      "A type of the standard library that holds and manages several values.",
      "An array that can grow and keeps its elements next to each other.",
      "The number of elements that can be held without allocating memory again.",
      "An old reference, pointer or iterator becomes unusable when the container changes.",
    ],
    hatalar: [
      [
        "Using [] with an index out of bounds",
        "There is no check; undefined behaviour can spoil another variable.",
        "Check the index with size() or use at().",
      ],
      [
        "Comparing i < v.size() with an int i",
        "size() returns an unsigned type (std::size_t); the compiler may warn about a signed/unsigned comparison, and negative values give wrong results.",
        "Use a range-based for or std::size_t i.",
      ],
      [
        "Keeping references to earlier elements while you insert",
        "If push_back allocates memory again, the references become invalid.",
        "Store the index or take the reference after the insertions.",
      ],
      [
        "Calling back() or front() on an empty vector",
        "It is undefined behaviour.",
        "Check with empty() first.",
      ],
    ],
    gercek: [
      "In a shop app the basket is a std::vector of product records; it grows as products are added.",
      "Sensor software collects the measurements of a minute in a vector and calculates the average.",
    ],
    notlar: [
      "An empty vector: there are no elements.",
      "70 was added at the end.",
      "The size grew by itself.",
      "There are three marks.",
      "The range-based for copies the elements to n one after the other.",
      "toplam = 70.",
      "The second element.",
      "toplam = 155.",
      "The last element.",
      "toplam = 245; no elements are left and the loop ends.",
      "The number of elements was not kept by hand anywhere; the vector knows it.",
    ],
  },
  "cpp.c16-array-deque-list": {
    baslik: "array, deque and list",
    ozet: "Learn how std::array, std::deque and std::list work and which one to choose when.",
    neden:
      "vector is good for every job but not the best for each. std::array fits better for data whose size never changes, std::deque if you add and remove at both ends, and std::list if you often insert and remove in the middle and the elements must never move. Choosing the right container both explains the code and affects performance.",
    kullanim:
      "std::array for the seven days of the week, std::deque for a printer queue or a sliding window with the last N measurements, std::list for a playlist that is rearranged very often.",
    giris: [
      [
        "std::array",
        [
          "std::array<int, 7> is an array whose size is fixed at compile time (we met it in C06). Its elements lie next to each other as in a vector, but it cannot grow; it allocates no extra memory. It has size() and at(), and it is copied to another array by assignment.",
        ],
      ],
      [
        "std::deque",
        [
          "std::deque (double-ended queue) adds and removes quickly both at the front (push_front, pop_front) and at the back (push_back, pop_back); you can also reach elements by index with []. The step-by-step trace uses both ends of a deque.",
        ],
      ],
      [
        "std::list",
        [
          "std::list is a doubly linked list that keeps every element in its own node. Inserting and removing next to an element does not move the others; references to elements stay valid. In return there is no access by index with [], and because the elements are scattered in memory, going through them is slower than with a vector.",
        ],
      ],
    ],
    ayrinti: [
      [
        "How to choose",
        [
          "When in doubt, start with vector; change it if a measurement or a requirement points to another container.",
        ],
        [
          ["Container", "Size", "Fast insertion/removal", "Access by index"],
          ["std::array", "Fixed", "None", "Yes"],
          ["std::vector", "Grows", "At the end", "Yes"],
          ["std::deque", "Grows", "At the front and back", "Yes"],
          ["std::list", "Grows", "Everywhere (if the position is known)", "No"],
        ],
      ],
      [
        "No index in list",
        [
          "std::list has no operator [], so the program below does not compile.",
        ],
      ],
      [
        "Keeping the last three operations",
        [
          'An app keeps a list of "recently used" items. A new record is added at the end; when the limit is passed, the oldest one is removed from the front. Removing from the front of a vector moves all remaining items by one place; a deque is fast at both ends.',
        ],
      ],
      [
        "Removing while you go through",
        [
          "erase makes the iterator of the removed item invalid. If the loop increments that iterator, the behaviour is undefined. The right way is to use the iterator that erase returns: it points to the item after the removed one.",
          "That is why the increment is not written in the for line but only in the branch where nothing is removed. auto lets the compiler find the long iterator type of the variable it.",
        ],
      ],
    ],
    terimler: [
      "A container whose size is known at compile time and that does not grow.",
      "A container with fast insertion and removal at the front and the back.",
      "A container that keeps every element in its own node and has no access by index.",
      "The part of a linked list that holds the element and the links to the previous and next nodes.",
    ],
    hatalar: [
      [
        'Always choosing list because "insertion is fast"',
        "To find the position you have to go through the list from the start; because of scattered memory vector is faster for most workloads.",
        "Use vector by default; choose list when a measurement or the need for stable references calls for it.",
      ],
      [
        "Using a vector for data with a fixed size",
        "Unnecessary dynamic memory and the possibility of growing; the intention is not clear.",
        "Use std::array.",
      ],
      [
        "Calling front() or pop_front() on an empty deque",
        "It is undefined behaviour.",
        "Check with empty() first.",
      ],
    ],
    gercek: [
      "Sensor software uses a deque as a sliding window for the average of the last N measurements: a new one is added at the back and the oldest removed from the front.",
      "In weekly work schedules the fixed data of seven days is kept in a std::array<int, 7>.",
    ],
    notlar: [
      "An empty deque.",
      "A single element: 2 is both at the front and at the back.",
      "3 was added at the back: [2, 3].",
      "1 was added at the front: [1, 2, 3]. vector has no push_front for this.",
      "The 3 at the back was removed: [1, 2].",
      "front 1, back 2, size 2.",
    ],
  },
  "cpp.c16-map": {
    baslik: "map and unordered_map",
    ozet: "Learn to store values by key with std::map and std::unordered_map, searching, the side effect of [] and erasing.",
    neden:
      'In a phone book we look for a number by name and not by its position. In a dictionary we find the meaning by the word. std::map pairs every value with a key: rehber["Ece"] gives the number of Ece. So you do not have to go through the whole list to find a value.',
    kullanim:
      "It is used for stock by product code, records by student number, the number of repetitions by word and values by the name of a setting.",
    giris: [
      [
        "std::map",
        [
          "std::map<std::string, int> is a map whose key is a string and whose value is an int. Keys are unique, and map always keeps them sorted (from small to large, texts in the order of their character codes). For lowercase English letters this order is alphabetical; capital letters come before small ones, and letters outside the English alphabet come after z. Every record is a pair (std::pair): first is the key and second the value.",
        ],
      ],
      [
        "Adding and searching",
        [
          'stok["kalem"] = 10; adds the key if it does not exist and changes the value if it does. stok.contains("defter") (C++20) tells whether the key exists; stok.count("defter") returns 0 or 1. stok.at("kalem") gives the value and throws std::out_of_range if the key does not exist.',
          "The step-by-step trace builds a small stock table; notice that the keys come in alphabetical order. In the line for (const auto& kayit : stok), auto means that the compiler finds the type of the record (std::pair<const std::string, int>); const & only reads the record without copying it.",
        ],
      ],
      [
        "The side effect of []",
        [
          "Even when it is used for reading, map[] adds a key that does not exist with a default value (0 for int). If you only want to look, use contains, count or at.",
        ],
      ],
    ],
    ayrinti: [
      [
        "std::unordered_map",
        [
          "std::unordered_map does the same job with a hash table: a search takes constant time on average, while in map it is proportional to the logarithm of the number of elements. In return the keys are not sorted; the order when you go through them is unspecified and can differ from program to program. Choose unordered_map if you do not need an order and search a lot.",
        ],
      ],
      [
        "Removing",
        [
          "erase(key) removes the record and returns the number of removed records (0 or 1).",
        ],
      ],
      [
        "Counting votes and the trap of []",
        [
          "The line oy[ad]++ opens a new record with the value 0 when ad comes for the first time and makes it 1. This is very handy for counting.",
          'The same behaviour causes trouble when you read: if you write oy["Can"] only to look, Can is added to the list with 0 votes. To ask whether it exists, use contains or find. const auto& k in the loop reads every record without copying it; auto lets the compiler find the type and is covered in detail in module C20.',
        ],
      ],
    ],
    terimler: [
      "A container that pairs unique keys with values and is sorted by key.",
      "The unique information used to find a value.",
      "A type that keeps two values together, named first and second.",
      "A structure that goes directly to a position with a number calculated from the key; unordered_map uses it.",
    ],
    hatalar: [
      [
        "Using map[] to find out whether something exists",
        "If the key does not exist, it is added with a default value; the table silently grows.",
        "Use contains, count or at.",
      ],
      [
        "Relying on the order of an unordered_map",
        "The order is not specified; it can depend on the library, the order of insertion and the size.",
        "Use std::map if you need sorted output.",
      ],
      [
        "Trying to use [] on a const map",
        "[] can add records, so a const map does not have it; it does not compile.",
        "Use at().",
      ],
    ],
    gercek: [
      "Warehouse systems keep a map from product codes to amounts in stock.",
      "University systems use hash tables for fast access from the student number to the student record.",
    ],
    notlar: [
      "An empty map.",
      'The key "kalem" did not exist; it was added with the value 10.',
      "A second key.",
      "The key already exists: no new record was added, the value became 15.",
      'contains only looks; "defter" was not added, the size stayed 2.',
      'The loop took the first record: in the order of keys "kalem" comes first.',
      "The record was printed: first is the key, second the value.",
      'The next record is "silgi" (alphabetical).',
      "No records are left; the loop ends.",
      "Two records; there is no defter.",
    ],
  },
  "cpp.c16-set": {
    baslik: "set and other containers",
    ozet: "Learn unique values with std::set, last in first out with std::stack, first in first out with std::queue, and choosing a container.",
    neden:
      "We do not want repeated numbers among the students registered for an event; in a waiting line whoever comes first should be served first; with undo the last action is undone first. std::set, std::stack and std::queue put these rules into the container itself; you do not have to check them all over the code.",
    kullanim:
      "set for unique visitors or labels, queue for lines in banks and call centres, stack for undo in text editors and for checking brackets.",
    giris: [
      [
        "std::set",
        [
          "std::set keeps every value at most once and sorted. insert does not add an existing value a second time. You check membership with contains (C++20) or count. std::unordered_set does the same without an order and faster on average.",
          "The step-by-step trace tries to add 5 twice.",
        ],
      ],
      [
        "std::stack",
        [
          "std::stack works by the rule last in, first out (LIFO): push puts something on top, top shows the top element, pop removes it. Think of a pile of plates.",
        ],
      ],
      [
        "std::queue",
        [
          "std::queue works by the rule first in, first out (FIFO): push adds at the back, front shows the first element, pop removes it. It is like a line at a ticket office.",
        ],
      ],
    ],
    ayrinti: [
      [
        "Choosing a container",
        [
          "stack and queue are really wrappers built on another container (deque by default), called container adaptors; they only open the operations that fit the rule. The table below sums up the choices of this module.",
        ],
        [
          ["Requirement", "Container"],
          ["A list in order, access by index", "std::vector"],
          ["Fixed size", "std::array"],
          ["Adding and removing at both ends", "std::deque"],
          ["Value by key, sorted", "std::map"],
          ["Value by key, fastest search", "std::unordered_map"],
          ["Unique values", "std::set / std::unordered_set"],
          ["Last in, first out", "std::stack"],
          ["First in, first out", "std::queue"],
        ],
      ],
      [
        "You cannot go through a stack",
        [
          "A stack shows only the top element; you cannot go through it with a range-based for. This limit is on purpose, so that the rule is not broken.",
        ],
      ],
      [
        "Catching a repeated number",
        [
          "insert returns a pair: the second value says whether the item was really added. So there is no need to search with contains first and insert afterwards; a single search does both.",
        ],
      ],
      [
        "Matching brackets",
        [
          "Code editors find an unclosed bracket with a stack. An opening bracket is put on the stack. When a closing bracket comes, the top one must be its partner. If the stack is not empty at the end, an unclosed bracket is left.",
          'Comparing only the numbers is not enough: the text "([)]" has two brackets of each kind, but their order is wrong.',
        ],
      ],
    ],
    terimler: [
      "A container that keeps unique values sorted.",
      "A wrapper that works by the rule last in, first out (LIFO).",
      "A wrapper that works by the rule first in, first out (FIFO).",
      "A type that is built on another container and limits its operations.",
    ],
    hatalar: [
      [
        "Calling top() or pop() on an empty stack",
        "It is undefined behaviour.",
        "Check with empty() first.",
      ],
      [
        "Thinking that pop() returns the value it removes",
        "In stack and queue pop() is void; the value must be read before with top()/front().",
        "int x = y.top(); y.pop();",
      ],
      [
        "Searching the whole list in a vector at every insertion to avoid repetition",
        "The code gets longer and becomes slow for large lists.",
        "Use std::set or std::unordered_set.",
      ],
    ],
    gercek: [
      "The undo feature of text editors keeps the actions in a stack.",
      "Call centre software hands out waiting calls to the operators in order from a queue.",
    ],
    notlar: [
      "An empty set.",
      "5 was added.",
      "3 was added; the set keeps itself sorted: {3, 5}.",
      "5 already exists: nothing changed, the size stayed 2.",
      "{1, 3, 5}.",
      "You go through it from small to large; three elements are left from four insertions.",
    ],
  },
};
