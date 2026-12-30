/**
 * C++ eğitiminin iterator, lambda, ranges, şablon ve concept derslerinin İngilizce anlatımı (0.9.5).
 * Koşullar dersler-en.ts ile aynıdır: yalnız dil denemesinde yüklenir, bir insan henüz gözden geçirmedi.
 */
import type { DersCevirisi } from "./dersCeviri.ts";

export const DERSLER_EN_CPP13: Record<string, DersCevirisi> = {
  "cpp.c17-iterator": {
    baslik: "Iterators",
    ozet: "Learn to use iterators with begin and end, the half-open range, iterator categories and invalidation when the container changes.",
    neden:
      "vector, list, set and map keep their elements in memory in very different ways. Still, we want to go through all of them in the same way and apply the same algorithms (sorting, searching, counting). An iterator is an object that points to a position in a container and can move to the next one; it is the common language of containers.",
    kullanim:
      "The classic standard algorithms (std::sort, std::find, std::count) take iterators. The range-based for loop also uses the iterators begin() and end() behind the scenes. Selective removal and insertion in containers are done with iterators too.",
    giris: [
      [
        "begin and end",
        [
          'v.begin() is an iterator that points to the first element. v.end() points one past the last element; there is no element there, it is only the sign for "finished". *it reaches the element, ++it moves to the next one. Writing auto it = v.begin(); leaves the type to the compiler (std::vector<int>::iterator).',
          "The step-by-step trace goes through a vector with an iterator. Its position is shown as an index with it - v.begin().",
        ],
      ],
      [
        "Half-open range",
        [
          "The range [begin, end) is half-open: begin is included and end excluded. The advantages of this rule: in an empty range begin == end; the number of elements is end - begin; the loop condition always has the form it != end.",
        ],
      ],
    ],
    ayrinti: [
      [
        "Kinds of iterators",
        [
          "The iterators of different containers do not support the same operations. Those of vector and deque have random access: you can jump with it + 3. Those of list and set are bidirectional: they only have ++ and --. Algorithms ask for the kind they need; std::sort needs random access, so it does not work with std::list.",
        ],
        [
          ["Kind", "Operations", "Example containers"],
          ["Input / forward", "++, *", "std::forward_list, streams"],
          ["Bidirectional", "++, --, *", "std::list, std::set, std::map"],
          [
            "Random access",
            "++, --, +n, -n, [], <",
            "std::vector, std::deque, std::array",
          ],
        ],
      ],
      [
        "Becoming invalid",
        [
          "When an element is removed from a vector, iterators to the removed and all later positions become invalid. Writing v.erase(it) in a loop and then ++it is undefined behaviour (the snippet is not run). The right way is to use the new iterator that erase returns.",
        ],
      ],
      [
        "Removing correctly",
        [
          "erase returns a valid iterator that points to the element after the removed one; when something was removed, you do not use ++. In C++20 std::erase_if(v, kosul) does the same work in one line; the condition is a function that returns true for the elements to remove.",
        ],
      ],
      [
        "Same code, different containers",
        [
          "vector has an index, list does not. Iterators work in the same way for both: start with begin, move on with ++ and stop at end. If you change the container, you do not need to write the loop again.",
          "std::next(it) gives the next position without changing it. In an empty container begin equals end; check this before you read the value that begin points to.",
        ],
      ],
    ],
    terimler: [
      "An object that points to a position in a container and can move forward.",
      "A range [begin, end) that includes its start and excludes its end.",
      "An iterator that can jump with +n.",
      "An iterator that can no longer be used because the container has changed.",
    ],
    hatalar: [
      [
        "Reading *v.end()",
        "end is one past the last element; there is no element there. It is undefined behaviour.",
        "Use *(v.end() - 1) or v.back() for the last element; check first that the vector is not empty.",
      ],
      [
        "Using ++it after erase in a loop",
        "The iterator of the removed position is invalid.",
        "Use it = v.erase(it); and do not move on in that round.",
      ],
      [
        "Comparing iterators of different containers",
        "a.begin() != b.end() may never stop correctly; it is undefined behaviour.",
        "Both ends of the range must come from the same container.",
      ],
    ],
    gercek: [
      "Warehouse programs go through the list with an iterator and remove sold-out products with erase.",
      "The standard library of algorithms is built on iterator ranges; the same std::find is used with vector and list.",
    ],
    notlar: [
      "v = {4, 7, 1}.",
      "it starts at v.begin(): the first element is 4.",
      "The element was read with *it.",
      "++it moved to the next element.",
      "toplam = 11.",
      "The last element.",
      "toplam = 12.",
      "After ++it, it == v.end(): the condition is false and the loop ends. There is no element at end, so *it is not read any more.",
      "The range-based for does the same job behind the scenes.",
    ],
  },
  "cpp.c17-lambda": {
    baslik: "Lambda expressions",
    ozet: "Learn lambda syntax, capture by value and by reference, using lambdas with algorithms and the danger of dangling captures.",
    neden:
      'Algorithms often need a small rule: "count those greater than 50", "sort by price". Writing a separate function with a name for this moves the rule away from where it is used. A lambda expression is a small function without a name, written where it is used.',
    kullanim:
      "It is used for giving rules to algorithms such as std::count_if, std::sort and std::find_if, for defining reactions to events such as a button click and for short helper operations.",
    giris: [
      [
        "Writing a lambda",
        [
          "[](int x) { return x * x; } is a lambda: the square brackets are the capture list, the round brackets the parameters and the braces the body. If you write auto kare = [](int x) { return x * x; };, you call it with kare(4). The return type is deduced from the return statement.",
        ],
      ],
      [
        "Capturing",
        [
          "The body of a lambda can use local variables around it only if it captures them. [esik] copies the current value of esik (capture by value); if esik changes later, the copy of the lambda does not. [&toplam] keeps a reference to toplam (capture by reference); the lambda can change toplam. [=] captures everything that is used by value, [&] by reference. A copy captured by value cannot be changed in the body; if you need to change it, write mutable after the parameters.",
          "In the step-by-step trace esik is set to 90 after the lambda was created; the lambda still works with 50.",
        ],
      ],
    ],
    ayrinti: [
      [
        "Capture by reference",
        [
          "std::for_each applies the lambda to every element; [&toplam] updates the variable outside.",
        ],
      ],
      [
        "A sorting rule for an algorithm",
        [
          "The lambda given to sort must return true if a has to come before b. For equal elements it must return false; writing <= instead of < leads to undefined behaviour.",
        ],
      ],
      [
        "Dangling capture",
        [
          "If a lambda that captures by reference lives longer than the variable (e.g. because a function returns it), it holds a reference to a variable that is gone; using it is undefined behaviour. That is why the snippet below is not run. If the lambda leaves the scope, capture by value.",
        ],
      ],
      [
        "By value or by reference?",
        [
          "With [sinir] the lambda stores a copy of the value at the moment it is created. Even if sinir changes later, the lambda uses the old value. [&sinir] looks at the variable itself and sees its latest state.",
          "If the lambda will live longer than the variable, capturing by reference is dangerous; when the variable is gone, the lambda looks at an invalid place. Capture by value in such cases.",
        ],
      ],
    ],
    terimler: [
      "A function without a name, written where it is used.",
      "The part [ ] that states the outside variables a lambda will use.",
      "The lambda stores a copy of the variable at that moment.",
      "The lambda keeps a reference to the outside variable.",
      "A reference to an object that no longer exists.",
    ],
    hatalar: [
      [
        "Using an outside variable without capturing it",
        "[](int p) { return p >= esik; } does not compile for a local esik; it is not visible.",
        "Capture it with [esik] or [&esik].",
      ],
      [
        "Thinking that a variable captured by value will change later",
        "The copy is made at the moment the lambda is created.",
        "If you need the current value, capture by reference (and watch the lifetime).",
      ],
      [
        "Moving a lambda that captures by reference out of the scope",
        "When the local variable is gone, the reference dangles; undefined behaviour.",
        "Capture by value in lambdas that leave the scope.",
      ],
    ],
    gercek: [
      'In sales reports filters such as "orders above 1000 TL" are given to count_if and find_if as lambdas.',
      "In libraries for graphical interfaces a lambda defines what happens when a button is clicked.",
    ],
    notlar: [
      "The passing mark is 50.",
      "The lambda was created and copied the value of esik (50). gecti(60) is true.",
      "The esik outside became 90; the copy in the lambda is still 50. gecti(60) is true again.",
      "count_if applied the lambda to every score: 80, 60 and 95 passed.",
      "Capturing by value stores the value at the moment the lambda is created.",
    ],
  },
  "cpp.c17-ranges": {
    baslik: "Ranges (C++20)",
    ozet: "Learn the C++20 ranges algorithms, chaining with views::filter and transform, and lazy evaluation of views.",
    neden:
      'Writing std::sort(v.begin(), v.end()) is longer than needed for sorting a whole container, and you can take begin and end from different containers by mistake. C++20 Ranges let you give the container itself to algorithms and chain steps such as "filter, then transform" with |.',
    kullanim:
      "It is used for data processing (choose a city from the sales records, add the tax to the amount, take the first 10), reports and readable code that looks like a query.",
    giris: [
      [
        "ranges algorithms",
        [
          "The namespace std::ranges in the header <algorithm> has versions of the algorithms that take a range: std::ranges::sort(v), std::ranges::find(v, 50), std::ranges::count(v, 3). You give a single range instead of a pair of iterators, so begin and end cannot be mixed up.",
        ],
      ],
      [
        "views::filter and transform",
        [
          "The views in the header <ranges> offer a new way of looking at a range; they do not copy the data. std::views::filter(condition) shows only the elements that meet the condition, std::views::transform(f) shows every element after f. They are chained with the operator |: v | views::filter(...) | views::transform(...).",
        ],
      ],
      [
        "Lazy evaluation",
        [
          "Views are lazy: when the chain is built, nothing is calculated; the elements are calculated only when you go through them, as they are asked for. The step-by-step trace has a counter for how often transform runs: when the chain is built, it is 0.",
        ],
      ],
    ],
    ayrinti: [
      [
        "take and drop",
        [
          "views::take(n) shows the first n elements, views::drop(n) those after the first n.",
        ],
      ],
      [
        "A view does not own the data",
        [
          "Such a view only looks at the original container; if the container changes, the view shows the changed data, and if the container is gone, the view dangles. Do not let a view live longer than the container it looks at.",
        ],
      ],
      [
        "Building a report with a chain",
        [
          'You can read the sentence "the first two orders above 100 lira with a 10 percent discount" in the same order in the chain: filter, take the first two, transform.',
          "The order matters. If take(2) came before the filter, only 80 and 250 would be looked at, and a single order above 100 would be left. The array siparis does not change; the view calculates every value at the moment it is asked for.",
        ],
      ],
    ],
    terimler: [
      "Everything that has a begin and an end; containers are ranges too.",
      "A light object that gives a different look at a range without copying the data.",
      "Putting off the calculation until the result is asked for.",
      "The operator used to chain views.",
    ],
    hatalar: [
      [
        "Thinking that a view copies the data",
        "The view looks at the original container; if that changes, the result changes too.",
        "If you need a lasting result, copy the elements into a new vector.",
      ],
      [
        "Letting a view live longer than the container",
        "When the container is gone, the view dangles; undefined behaviour.",
        "Use the view inside the scope of the container.",
      ],
      [
        "Thinking that the lambda in filter/transform runs at once and once for every element",
        "Because of lazy evaluation it runs only when you go through the view, and it can run more than once.",
        "Avoid side effects in the lambdas of views.",
      ],
    ],
    gercek: [
      'Software for sales reports writes steps such as "choose the orders from one city, add VAT to the amount" readably with a chain of views.',
      "Sensor software skips invalid measurements with views::filter and transforms the rest.",
    ],
    notlar: [
      "ranges::sort took the vector itself: 2 4 6 7 9.",
      "We will count how often transform runs.",
      "The chain was built, but it is lazy: no element has been transformed yet, the counter is 0.",
      "The loop started: filter found the first even number (2), transform turned it into 4. The counter is 1.",
      "When the loop started, the first even number (2) was found and transformed: 4.",
      "The next even number, 4, was transformed.",
      "The next one: 4 → 16.",
      "The next even number is 6. The 7 and 9 will not pass the filter.",
      "6 → 36. 7 and 9 did not pass the filter; transform never ran for them.",
      "The calculation was done while going through the view and not when the chain was built.",
    ],
  },
  "cpp.c18-fonksiyon-sablonu": {
    baslik: "Function templates",
    ozet: "Learn to write functions that work with any type using template, type deduction, explicit types and template errors.",
    neden:
      "After writing a function that finds the larger of two ints, we want the same for double, string and dates. The body is the same every time; only the type changes. Writing four copies with overloading is repetition and a source of mistakes. A function template makes the type a parameter; the compiler generates the version needed for every type.",
    kullanim:
      "std::max, std::sort and std::swap in the standard library are templates. Functions for statistics (average, largest), swapping, searching and converting are written as templates so that they work with every suitable type.",
    giris: [
      [
        "Writing a template",
        [
          "The line template <typename T> says that T is a type parameter in the function that follows. In the body of T enBuyuk(T a, T b), T is used as if it were a real type. You can write class instead of typename; it means the same.",
        ],
      ],
      [
        "Type deduction",
        [
          "For the call enBuyuk(3, 7) the compiler looks at the arguments, deduces T = int (template argument deduction) and generates the version enBuyuk<int> (instantiation). For enBuyuk(2.5, 1.5) it also generates enBuyuk<double>. In the step-by-step trace three different functions come from the same template.",
        ],
      ],
      [
        "Giving the type explicitly",
        [
          'The type can also be given in angle brackets: enBuyuk<std::string>("elma", "armut"). It is necessary in this example: the texts in quotation marks are character arrays and not std::string; with deduction T would not lead to a comparison of texts. You also have to give the type when the arguments conflict (enBuyuk(3, 7.5): int or double?).',
        ],
      ],
    ],
    ayrinti: [
      [
        "Conflicting deduction",
        [
          "In the call below 3 gives T = int and 7.5 gives T = double; T must be a single type, so the program does not compile.",
        ],
      ],
      [
        "Template errors",
        [
          "A template expects its type to support every operation in the body. If enBuyuk is called with a type that has no operator >, the error is reported on a line inside the template, often with a long message. C++20 concepts (the last lesson of this module) shorten these messages and move the error to the place of the call.",
        ],
      ],
      [
        "Template or ordinary function?",
        [
          "If there is both a template and an ordinary function with the same name and the arguments fit the ordinary function exactly, the ordinary function is chosen.",
        ],
      ],
      [
        "One function that prints a list of any type",
        [
          "A template parameter can also appear inside another type. With const std::vector<T>& the compiler finds the element type of the given vector: in the first call T is int, in the second std::string.",
          "The only thing the body asks of T is that it can be printed with std::cout. It works with every type that meets this condition; with a type that does not, the error appears at compile time.",
        ],
      ],
    ],
    terimler: [
      "A pattern for a function or class in which the type is a parameter.",
      "The T in template <typename T>.",
      "The compiler finds T from the arguments.",
      "Generating a real function from the template for a particular type.",
    ],
    hatalar: [
      [
        "Calling it with arguments of different types: enBuyuk(3, 7.5)",
        "T cannot be both int and double; it does not compile.",
        "Write enBuyuk<double>(3, 7.5) or 3.0.",
      ],
      [
        "Giving text constants directly to the template",
        '"elma" is a character array; T becomes const char*, and > compares addresses and not the text.',
        "Use enBuyuk<std::string>(...) or std::string objects.",
      ],
      [
        "Thinking that the template works with every type",
        "For types that do not support the operations in the body (>, +) there is a compile error.",
        "Document the operations you need; in C++20 limit them with a concept.",
      ],
    ],
    gercek: [
      "std::max, std::min, std::swap and std::sort in the standard library are function templates.",
      "Measurement software uses the same statistics templates for temperatures (double) and counters (int).",
    ],
    notlar: [
      "enBuyuk is a template: it is not bound to any type yet. The compiler generates the version needed for every call.",
      "The arguments are int: T = int was deduced and enBuyuk<int> generated. 3 > 7 is false, 7 is returned.",
      "The arguments are double: a separate version, enBuyuk<double>.",
      'The type was given explicitly: the texts were compared alphabetically as std::string; "elma" > "armut".',
      "Three separate functions were generated from a single template.",
    ],
  },
  "cpp.c18-sinif-sablonu": {
    baslik: "Class templates",
    ozet: "Learn class templates, non-type template parameters and class template argument deduction (CTAD).",
    neden:
      'std::vector<int> and std::vector<std::string> are two uses of the same class: vector is a class template. We can also write our own containers, or structures such as "a value and its unit" or "a pair of two values", once with the type as a parameter instead of separately for every type.',
    kullanim:
      "The standard containers (vector, map, set), std::optional, std::pair and smart pointers are class templates. Structures that should work with every type, such as a store, a buffer for measurements or a cache, are written as templates too.",
    giris: [
      [
        "Class templates",
        [
          "After template <typename T> class Depo { ... };, Depo alone is not a type; Depo<int> and Depo<double> are. The compiler generates a separate class for each. When member functions are defined inside the class, you do not need to write anything else.",
          "The step-by-step trace uses two different stores from the same template.",
        ],
      ],
      [
        "Template parameters",
        [
          "A template parameter does not have to be a type: template <typename T, int N> class Tampon also takes an integer known at compile time. std::array<int, 5> has this form. Tampon<int, 3> and Tampon<int, 4> are different types.",
        ],
      ],
    ],
    ayrinti: [
      [
        "CTAD (C++17)",
        [
          "With class template argument deduction (CTAD) the type can be deduced from the values given to the constructor: std::vector v = {1, 2, 3}; becomes std::vector<int>, and std::pair p(3, 2.5); becomes std::pair<int, double>.",
        ],
      ],
      [
        "Every instantiation is a separate type",
        [
          "Depo<int> and Depo<double> cannot be assigned to each other; they are unrelated types. The program below does not compile.",
        ],
      ],
      [
        "Writing a template that takes a type and a number",
        [
          "A display should show only the last few measurements. How many values are stored is known at compile time, so N can be a template parameter. So the same class is used with double for temperatures and with int for steps.",
          "A new value is written in place of the oldest. The operation sira % N turns the position between 0 and N − 1. After four values have been added, the first one is no longer part of the sum.",
        ],
      ],
    ],
    terimler: [
      "A pattern for a class in which the type is a parameter.",
      "A compile-time value given to a template (e.g. int N).",
      "Deducing the template arguments from the arguments of the constructor.",
    ],
    hatalar: [
      [
        "Taking the name of the template for a type: Depo d;",
        "If nothing can be deduced from the constructor, a type argument is needed.",
        "Write Depo<int> d;.",
      ],
      [
        "Thinking that Depo<int> and Depo<double> are the same type",
        "Every instantiation is a separate class; they cannot be assigned and do not share static members.",
        "Write a function that converts if you need it.",
      ],
      [
        "Giving a run-time value to a non-type parameter",
        "For Tampon<int, n>, n must be known at compile time.",
        "Use a constant, or choose std::vector if the size will change.",
      ],
    ],
    gercek: [
      "In warehouse software stores that follow the same rules, such as Depo<Urun> and Depo<Yedek_Parca>, are generated from a single template.",
      "In embedded systems buffers of a fixed size are defined with non-type parameters such as Tampon<float, 64>; no dynamic memory is needed.",
    ],
    notlar: [
      "Depo<int>: the class with T = int was generated. ogeler is a std::vector<int>.",
      "3 was added.",
      "toplam() is 3 + 4 = 7.",
      "A second, independent class from the same template: Depo<double>.",
      "The double sum: 1.5 + 2.25. adet was not affected at all.",
      "The code was written once and used with two types.",
    ],
  },
  "cpp.c18-concepts": {
    baslik: "Concepts (C++20)",
    ozet: "Learn to constrain templates with C++20 concepts, the requires syntax, standard concepts and abbreviated templates.",
    neden:
      'A template can be called with any type; but its body makes sense only for some. If you write ortalama("a", "b"), the error appears inside the template with a long message that is hard to understand. C++20 concepts let you state openly which types a template accepts: if the rule is broken, the compiler reports the error at the call with a clearer message.',
    kullanim:
      "The ranges versions of the standard algorithms are limited by concepts. Templates for statistics, unit conversion and calculations use concepts so that they work only with number types, and templates for drawing only with types that have the member functions they need.",
    giris: [
      [
        "concept",
        [
          'A concept is a rule about a type that is true or false at compile time. template <typename T> concept Sayisal = std::integral<T> || std::floating_point<T>; defines Sayisal as "an integer or floating-point type". std::integral and std::floating_point are standard concepts from the header <concepts>.',
        ],
      ],
      [
        "Constrained templates",
        [
          "With template <Sayisal T>, T can only be a type that satisfies Sayisal. The same constraint can be written with requires: template <typename T> requires Sayisal<T>. In the step-by-step trace ortalama is called with int and double; watch the integer division.",
        ],
      ],
      [
        "Abbreviated templates",
        [
          "In C++20 you can write concept auto as the type of a parameter: void yaz(std::integral auto x) is the same as template <std::integral T> void yaz(T x). It makes short functions easier to read.",
        ],
      ],
    ],
    ayrinti: [
      [
        "Standard concepts",
        ["Often used ones from the header <concepts>:"],
        [
          ["Concept", "Meaning", "Types that satisfy it"],
          ["std::integral<T>", "Integer type", "int, long, char, bool"],
          ["std::floating_point<T>", "Floating-point type", "float, double"],
          [
            "std::same_as<T, U>",
            "T and U are the same type",
            "same_as<int, int>",
          ],
          [
            "std::totally_ordered<T>",
            "<, >, <=, >= and == make sense",
            "int, double, std::string",
          ],
        ],
      ],
      [
        "Your own concept with a requires expression",
        [
          'The expression requires (T t) { t.alan(); } says "it must be possible to write t.alan()". So you can expect particular member functions from classes; no inheritance is needed.',
        ],
      ],
      [
        "Choosing the right version by constraint",
        [
          "If two templates with the same name have different constraints, the compiler chooses the one that fits the type in the call. You do not need a chain of ifs to print integers and decimal numbers differently.",
          "The call yaz(true) also goes to the integer version, because bool satisfies std::integral. If you want a different behaviour for bool, you have to write it separately. For a text neither constraint is satisfied; the compiler reports the error on the line of the call with the name of the constraint.",
        ],
      ],
    ],
    terimler: [
      "A named rule about a type that is checked at compile time.",
      "A condition on a template parameter.",
      "A structure that defines which expressions must be possible with a type.",
      "A template defined by writing concept auto as the type of a parameter.",
    ],
    hatalar: [
      [
        "Thinking that char and bool are not std::integral",
        "Both are integer types; std::integral<char> and std::integral<bool> are true.",
        "If you want only particular types, write a narrower concept (e.g. with std::same_as).",
      ],
      [
        "Thinking that a concept is checked at run time",
        "Constraints are checked at compile time; they cost the running program nothing.",
        "If you need a check at run time, use if or an exception.",
      ],
      [
        "Assuming that a type that satisfies the constraint supports every operation in the body",
        "A concept checks only the rule you wrote; if the body uses other operations, you can still get a template error.",
        "Write the concept for the operations that the body really uses.",
      ],
    ],
    gercek: [
      "std::ranges::sort in the standard library asks with concepts for a range with random access whose items can be sorted.",
      "Libraries for measurement and statistics limit their templates so that they can be used only with number types.",
    ],
    notlar: [
      "Sayisal is a concept that accepts integer and floating-point types. ortalama can be called only with these types.",
      "T = int: std::integral<int> is true, the constraint is satisfied. (3 + 8) / 2 is 5 with integer division.",
      "T = double: std::floating_point<double> is true. 11.0 / 2 = 5.5.",
      'If it were called with std::string, the error "constraint not satisfied" would be reported on the line of this call and not inside the template.',
    ],
  },
};
