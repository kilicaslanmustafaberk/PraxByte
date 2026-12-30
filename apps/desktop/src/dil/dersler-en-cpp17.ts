/**
 * C++ eğitimine 0137'de eklenen üç dersin İngilizce anlatımı. Koşullar dersler-en.ts ile aynıdır:
 * yalnız dil denemesinde yüklenir, bir insan henüz gözden geçirmedi.
 */
import type { DersCevirisi } from "./dersCeviri.ts";

export const DERSLER_EN_CPP17: Record<string, DersCevirisi> = {
  "cpp.c07-ad-alanlari": {
    baslik: "Namespaces",
    ozet: "Learn how a namespace prevents name clashes, how to use :: and using, and why an ambiguous call does not compile.",
    neden:
      "As a program grows, two people want the same name for different jobs: both the shipping part and the invoice part want to call their function ucret (fee). Instead of making the names longer, you give each part its own namespace. The std:: you have been writing from the start is such a namespace.",
    kullanim:
      "All names of the standard library are in std. Large libraries and teams put their code in their own namespace so that its names do not clash with others.",
    giris: [
      [
        "Namespace",
        [
          "If there are two people called Deniz in a class, you call one of them by the surname. A namespace gives names such a surname. A function ucret written inside namespace kargo { ... } has the full name kargo::ucret from outside.",
          "The :: sign is called the scope resolution operator. The name on the right is looked up in the namespace on the left. In the step-by-step trace two functions with the same name stand side by side and never get mixed up.",
        ],
      ],
      [
        "Shorter names with using",
        [
          "using kargo::ucret; makes only this one name usable in its short form in the block where it stands. using namespace kargo; opens all names of the namespace.",
          "The first is safe, because it is clear which name you took. The second is fine for a small experiment; if you open two namespaces at once, equal names can clash.",
        ],
      ],
    ],
    ayrinti: [
      [
        "An ambiguous call does not compile",
        [
          "Below, both namespaces are open and both have a ucret with the same parameter. The compiler cannot know which one you want; instead of guessing it stops with “ambiguous”. The solution is to write the full name.",
        ],
      ],
      [
        "Do not write using namespace in a header",
        [
          "Every file that includes the header also gets the using namespace line in it. All names are opened without the author of that file noticing, and an ambiguous call appears in a completely different place. That is why full names are written in headers.",
          "This is also why we write std:: in the lessons: the name gets longer, but every line shows where it comes from.",
        ],
      ],
      [
        "Nested and unnamed namespaces",
        [
          "Namespaces can be nested. Since C++17 you can write namespace magaza::stok { ... } in one line; a name in it becomes magaza::stok::adet. A long name can get a short alias with namespace ms = magaza::stok;.",
          "Names in a namespace { ... } block without a name are visible only in that source file. Even if another file has a helper function with the same name, they do not clash when linking.",
        ],
      ],
    ],
    terimler: [
      "A named region that groups names and prevents clashes.",
      "The :: sign; it says in which region the name on the right is looked up.",
      "A line that lets you use a single name of a namespace in its short form in the current scope.",
      "A call that does not compile because several candidates fit equally well.",
    ],
    hatalar: [
      [
        "Writing using namespace std; in a header file",
        "All names in std are opened in every file that includes the header, and the clash shows up somewhere else.",
        "Write the full name in the header, such as std::string.",
      ],
      [
        "Thinking that using namespace makes a copy",
        "This line produces no code; it only changes how names are looked up.",
        "Decide by readability, not by worrying about speed.",
      ],
      [
        "Thinking that the end of a namespace needs a ;",
        "The struct definition you will see later ends with ;, a namespace does not.",
        "Write only }; in long blocks add a comment that says which namespace closes.",
      ],
    ],
    gercek: [
      "Google Test uses the namespace testing and Boost uses boost; both live in the same program without trouble.",
      "Companies often split their code into nested namespaces such as company::product::module.",
    ],
    notlar: [
      "Both namespaces have a function called ucret. Their full names differ: kargo::ucret and fatura::ucret.",
      "The ucret in kargo was called: 40 + 4 × 5 = 60.",
      "This time the ucret in fatura was called: 4 × 12 = 48.",
      "The same name, two different jobs. std::cout is also the object cout in the namespace std.",
    ],
  },
  "cpp.c16-oncelikli-kuyruk": {
    baslik: "Priority queue",
    ozet: "Learn to get the largest or most important item first with std::priority_queue, to change the order and to give priority to your own type.",
    neden:
      "In an emergency room the order is set by urgency, not by the time of arrival. queue gives the first to come, stack the last; neither answers the question “which one is the most important?”. std::priority_queue always keeps the item with the highest priority ready.",
    kullanim:
      "Task schedulers, shortest path search in map applications, finding the k largest values and simulations that run in event order use a priority queue.",
    giris: [
      [
        "std::priority_queue",
        [
          "push adds an item, top shows the largest item, pop removes it. The order in which you add does not matter. This type is in the header <queue>.",
          "The structure behind it is called a heap. It does not keep all items sorted; it only makes sure that the largest is at the top. That is why adding and removing take O(log n) and looking at the largest takes O(1). In the step-by-step trace 8 is added second but comes out first.",
        ],
      ],
      [
        "Smallest first",
        [
          "The default order puts the largest first. If you want the smallest, you write three template arguments: the item type, the container that holds the items and the comparison. std::greater<int> comes from the header <functional>.",
        ],
      ],
    ],
    ayrinti: [
      [
        "Giving priority to your own type",
        [
          "priority_queue compares items with <. If you write operator< for your own type, it decides the priority: “less” means a lower priority.",
          "You cannot rely on which of two items with equal priority comes out first. If the order of arrival matters too, add a sequence number to the struct and look at it when the priorities are equal.",
        ],
      ],
      [
        "Which structure gives what?",
        [
          "If you only need the front item, a priority queue is enough. If you want to go through all items in order or remove from the middle, use std::multiset: it is sorted like set, but it also keeps equal values.",
        ],
        [
          ["What you want", "Structure"],
          ["Last added first", "std::stack"],
          ["First added first", "std::queue"],
          ["Highest priority first", "std::priority_queue"],
          ["Repeated values, all sorted", "std::multiset"],
        ],
      ],
      [
        "Finding the three largest values",
        [
          "To find the top three of a million scores you do not have to sort them all. You keep only three items in a queue that has the smallest at the top. When a fourth comes in, the smallest goes out; the three largest always remain.",
        ],
      ],
    ],
    terimler: [
      "A structure that always gives the item with the highest priority first.",
      "A tree that keeps the largest (or smallest) item at the root. It shares only its name with the memory region called heap.",
      "A container that keeps items sorted and allows equal values.",
    ],
    hatalar: [
      [
        "Calling top() or pop() on an empty queue",
        "It is undefined behaviour; no exception is thrown.",
        "Check with empty() first.",
      ],
      [
        "Thinking that std::greater puts the largest first",
        "The queue puts the item that comes “last” by the comparison at the top. std::less brings the largest to the front, std::greater the smallest.",
        "Use the default for the largest and std::greater for the smallest.",
      ],
      [
        "Relying on items of equal priority coming out in order of arrival",
        "No promise is made about this order.",
        "Add a sequence number to the item and look at it in operator< when the priorities are equal.",
      ],
    ],
    gercek: [
      "The path finding algorithm of map applications (Dijkstra) takes the next closest point from a priority queue.",
      "Timers in servers keep the job whose time runs out first at the top.",
    ],
    notlar: [
      "An empty queue. top is not called in this state.",
      "There is one item, so it is also the largest.",
      "8 is larger, so it rose to the top.",
      "5 was added, but the largest is still 8.",
      "The value with the highest priority was read; the queue did not change.",
      "8 was removed; 5, the largest of the rest, came to the top.",
      "The order of adding was 3, 8, 5; the value decided the order of coming out.",
    ],
  },
  "cpp.c17-fonksiyon-nesneleri": {
    baslik: "Function pointers, function objects and std::function",
    ozet: "Learn to keep a job in a variable, to write an object with operator() that remembers things, and to choose std::function for callbacks.",
    neden:
      "With a lambda you can write a job in place and give it to an algorithm. But what is its type if you want to keep this job in a variable, put it in a list or hand it to another class as “do this when the button is pressed”? The function pointer, the function object and std::function are three answers to this question.",
    kullanim:
      "Button and event libraries keep the job to be called in a std::function. Types such as std::greater that are given to standard algorithms are function objects. C libraries ask for a function pointer.",
    giris: [
      [
        "Function pointer",
        [
          "Functions have an address in memory too. int (*islem)(int, int) holds the address of a function that takes two ints and returns an int. The parentheses are required; without them you declare a function that returns int*.",
          "islem(6, 3) runs whichever function it points to at that moment. A lambda that captures nothing can also be converted to a function pointer.",
        ],
      ],
      [
        "Function object",
        [
          "If you write operator() for a class, its object is called like a function. This is called a function object (functor). The difference is that it can keep information in its members.",
          "A lambda is really the short form of this: for every lambda the compiler generates an unnamed class with operator(), and the captured variables become its members. In the step-by-step trace the object counts inside itself how many times it was called.",
        ],
      ],
    ],
    ayrinti: [
      [
        "std::function: one type for everything callable",
        [
          "std::function<int(int)> stores anything that takes an int and returns an int: a function, a lambda or a function object. So you can keep three jobs of different types in the same vector.",
        ],
      ],
      [
        "An empty std::function",
        [
          "A std::function with nothing in it is empty. Calling it while it is empty throws the exception std::bad_function_call. If you keep an optional callback, check it with if before the call.",
        ],
      ],
      [
        "Which one should you choose?",
        [
          "std::function is flexible but has a price: the call is indirect and it may allocate extra memory for large objects. If you write a function that only takes the job and uses it at once, a template parameter is enough; std::sort does the same.",
          "Watch the lifetime when you store a lambda that captures by reference. If the captured variable is gone before the lambda is called, the behaviour is undefined.",
        ],
        [
          ["Situation", "Choice"],
          ["The job is used at once", "A template parameter or auto"],
          ["The job is stored and its type may change", "std::function"],
          ["The job keeps information inside", "A function object or a lambda"],
          ["A C library asks for it", "A function pointer"],
        ],
      ],
    ],
    terimler: [
      "A pointer that holds the address of a function with a certain signature.",
      "An object that can be called like a function because it defines operator().",
      "A job given to other code so that it is called later.",
      "The standard wrapper that can store anything callable with the same signature.",
    ],
    hatalar: [
      [
        "Writing int *islem(int, int); and expecting a function pointer",
        "This declares a function called islem that returns int*.",
        "Put the star in parentheses together with the name: int (*islem)(int, int).",
      ],
      [
        "Looking at the counter of the original object after a call that copies the function object",
        "std::function and most algorithms take a copy of the object; the counter grows in the copy.",
        "Pass it with std::ref or use the object that the algorithm returns.",
      ],
      [
        "Calling an empty std::function",
        "std::bad_function_call is thrown; if it is not caught, the program ends.",
        "Check with if (is) before the call.",
      ],
    ],
    gercek: [
      "In interface libraries the job to do “when the button is pressed” is stored as a callback.",
      "qsort in the C standard library takes the comparison as a function pointer; std::sort accepts anything callable.",
    ],
    notlar: [
      "f is an ordinary object; it has not been called yet.",
      "f(5) means f.operator()(5): the counter grew and 10 was returned.",
      "The object remembers the earlier call: the counter became 2.",
      "An ordinary function could keep this number only in a static or global variable.",
    ],
  },
};
