/**
 * C++ eğitiminin RAII, akıllı pointer, taşıma, sıfır/üç/beş kuralı, auto ve yapısal bağlama derslerinin İngilizce
 * anlatımı (0.9.5). Koşullar dersler-en.ts ile aynıdır: yalnız dil denemesinde yüklenir, bir insan henüz gözden
 * geçirmedi.
 */
import type { DersCevirisi } from "./dersCeviri.ts";

export const DERSLER_EN_CPP14: Record<string, DersCevirisi> = {
  "cpp.c19-raii": {
    baslik: "RAII",
    ozet: "If you write the code that closes a file or releases a lock at every exit by hand, you may miss one on an early return. Tie the clean-up to the lifetime of an object.",
    neden:
      "If you write the code that closes a file or releases a lock by hand at every exit, you can forget one path in an early return. Tie the clean-up to the lifetime of an object.",
    kullanim:
      "In a connection pool every borrowed slot must come back even if the operation fails. Here x is the number of free slots.",
    giris: [
      [
        "Acquiring a resource",
        [
          "You can forget to return a book to the library. If the book went back to the shelf by itself when you left the room, there would be nothing to forget. In C++ an object can do this: it takes the resource when it is created and gives it back when its lifetime ends. A resource can be memory, a file, a lock or, as here, a free slot.",
          "With RAII the constructor acquires the resource. When the scope of the automatic object ends, the destructor releases it.",
        ],
      ],
      [
        "Main example: a store whose door never stays open",
        [
          "The person who opens the door of a store may forget to close it after the work. Every path that leaves early is a new chance to forget. It is the same in a program: an opened file, a lock or allocated memory must be given back on every way out.",
          "The object KapiNobetcisi opens the door when it is created and closes it when it is destroyed. The function teslimAl has three exits, but none of them contains a line that closes the door. When the object goes out of scope, the destructor runs by itself.",
          "Notice in the output that every delivery starts with the door being opened and ends with it being closed. The text of the result comes after the closing: the return value is calculated, the local objects are destroyed, and only then does control go back to the caller.",
        ],
      ],
    ],
    ayrinti: [
      [
        "Principles",
        [
          "Yer is created only with a positive counter and is bound to the counter by reference. The counter must live longer than all Yer objects. We switch off copying because a second destructor would give the same slot back again. When an exception travels to its handler, completed local objects are destroyed in reverse order. If a constructor fails, the destructor of the object itself is not called; the members that were already created are cleaned up. Do not let an exception escape from a destructor.",
        ],
      ],
      [
        "Short experiment: scope",
        [
          "In the inner block the counter goes down by one. At the closing brace a is destroyed and the slot comes back.",
        ],
      ],
      [
        "Short experiment: early return",
        [
          "The value of x is copied for the return first. The destructor increases the counter afterwards; the copy stays the same.",
        ],
      ],
      [
        "Short experiment: exception",
        [
          "a is destroyed while the stack unwinds. The handler counts the returned slot too and adds one to the result.",
        ],
      ],
      [
        "In which order do destructors run?",
        [
          "Objects in the same scope are destroyed in the reverse order of their creation. The reason is dependency: an object created later may use an earlier one, so it must go first.",
          "Before you read the program, guess the last three lines of the output. The object in the inner scope ends before those outside.",
        ],
      ],
      [
        "What is forgotten without RAII?",
        [
          "If a function has three separate return statements, code that releases the resource by hand must be written in three places. A fourth return added later easily misses it. With RAII the release is in the destructor; it runs no matter which way you leave.",
          "Most types of the standard library use this method. Before you write your own class, see whether there is a ready one:",
        ],
        [
          ["Resource", "Ready type", "What the destructor does"],
          [
            "Array whose size changes",
            "std::vector",
            "Destroys the items, releases the memory",
          ],
          ["Single object", "std::unique_ptr", "Deletes the object"],
          ["File", "std::ofstream", "Writes out waiting data, closes the file"],
          ["Lock", "std::lock_guard", "Releases the lock"],
        ],
      ],
    ],
    terimler: [
      "Taking a resource in the constructor of an object and releasing it in the destructor; the clean-up happens by itself when the scope ends.",
      "A function called by itself when the lifetime of the object ends; with RAII it gives the resource back.",
      "The local objects in between are destroyed in reverse order on the way to the exception handler.",
    ],
    hatalar: [
      [
        "a lives until the main function ends even if the inner block is over.",
        "Braces are thought to be only visual grouping.",
        "Every block is a scope of its own. If the resource must be released early, create the object in an inner block; the destructor runs at the closing brace.",
      ],
      [
        "Local objects are always destroyed before the return expression is calculated.",
        "The return line looks like the last job of the function.",
        "First the return value is prepared, then the local objects are destroyed. Do not expect a change made by the destructor in the return value.",
      ],
      [
        "throw always skips the destructors of automatic objects.",
        "An exception skips the remaining lines, so the clean-up is thought to be skipped too.",
        "For a caught exception the completed local objects of the scopes in between are destroyed. Write the clean-up in the destructor and not in catch.",
      ],
    ],
    gercek: [
      "std::lock_guard takes a lock in its constructor and releases it in its destructor. No matter on which line the function is left, the lock is never forgotten.",
    ],
    notlar: [
      "There are 2 free places in the car park. A Yer object reserves a place when it is created and gives it back when it goes away.",
      "bos = 2.",
      "The first request starts.",
      "y is created: the constructor reserves a place, bos becomes 1.",
      "The first request will be given up halfway.",
      "continue skips the rest of the body. We did not write a line that gives the place back; the destructor of y will do it.",
      "y went away when the body was left, and the place was given back: bos is 2 again. Now the second request starts.",
      "A new y is created, and again a place is reserved.",
      "istek is not 1, so this block is not entered.",
      "While the work is done, 1 place is free.",
      "This time the body ended normally; y went away again and the place came back. The loop ends.",
      "The reserved place was not forgotten on either way out. This is the benefit of RAII.",
    ],
  },
  "cpp.c19-akilli-pointerlar": {
    baslik: "Smart pointers",
    ozet: "Show with a type who destroys an object. If one owner is enough, choose unique_ptr.",
    neden:
      "Show with the type who will destroy an object. If a single owner is enough, choose unique_ptr.",
    kullanim:
      "In a scene drawing objects can share a texture. If a cache only watches it, it should not extend the lifetime of the texture.",
    giris: [
      [
        "Weak pointer",
        [
          'Somebody has to delete every object created with new. If it is not written down who, the object is either never deleted or deleted twice. Smart pointers write this responsibility into the name of the type: unique_ptr says "I am the only owner", shared_ptr "we own it together", weak_ptr "I am only looking".',
          "std::weak_ptr does not keep the shared object alive. Take a temporary shared_ptr with lock() and check that it is not empty before you use it.",
        ],
      ],
      [
        "Main example: team and project",
        [
          "In a company the team owns the project; when the team breaks up, the project ends too. A person who works on it knows the team but does not keep it in existence. If both directions counted as ownership, the two would keep each other in memory forever.",
          "The team holds its members with shared_ptr. A member looks at the team with weak_ptr: it does not increase the counter, so it does not keep the object alive. To reach the team you call lock(). If the team still exists, you get a usable shared_ptr; if it has broken up, an empty one.",
          "After the team was reset, the member is still alive, because it has another owner called ada. That is why use_count goes from 2 to 1. If shared_ptr were written in the member instead of weak_ptr, the team would not break up and the memory would not be given back.",
        ],
      ],
    ],
    ayrinti: [
      [
        "Principles",
        [
          "make_unique creates a single owner. A unique_ptr cannot be copied, because a copy would be a second owner; ownership is handed over with std::move(p), and p is empty afterwards (details in the next lesson). A raw pointer taken with get() is borrowed; do not call delete on it. make_shared starts shared ownership. The object is destroyed when the last strong owner leaves. If A and B hold each other with shared_ptr, the counters do not reach zero even when all outside links are gone. Make the link back a weak_ptr. use_count gives information about a moment and is no lock for concurrent access.",
        ],
      ],
      [
        "Short experiment: single owner",
        [
          "The star reaches the stored number. The increase is applied to the object.",
        ],
      ],
      [
        "Short experiment: shared texture",
        [
          "q shares the same object. Even if p lets go, q keeps the object alive.",
        ],
      ],
      [
        "Short experiment: cache",
        [
          "The last strong owner has left, so lock returns an empty pointer and the replacement value is chosen.",
        ],
      ],
      [
        "Giving ownership to a function",
        [
          'A function with a std::unique_ptr parameter says "give me the responsibility for this object". The caller agrees openly with std::move. After that the caller\'s pointer is empty; check it before you use it.',
          "If the function only looks at the object, it should not ask for ownership. In that case the parameter is const Belge&, and the caller writes *p.",
        ],
      ],
      [
        "Which one should you choose?",
        [
          'The first question should be "who will delete this object?". In most programs there is a single answer, and unique_ptr is enough. Choosing shared_ptr because you are not sure makes it unclear when the object goes away.',
        ],
        [
          ["Situation", "Choice"],
          [
            "The object lives only in this scope",
            "No pointer, write a local object",
          ],
          [
            "There is one owner, ownership can be handed over",
            "std::unique_ptr",
          ],
          [
            "A shared object that the last user should delete",
            "std::shared_ptr",
          ],
          [
            "Watching a shared object without keeping it alive",
            "std::weak_ptr",
          ],
          ["Only using it and not deleting it", "Reference or raw pointer"],
        ],
      ],
    ],
    terimler: [
      "A smart pointer that watches a shared object without keeping it alive (std::weak_ptr); check it with lock() before use.",
      "The object has only one owner; it cannot be copied, but ownership can be moved.",
      "Several owners hold the same object; it is destroyed when the last one lets go.",
    ],
    hatalar: [
      [
        "Copying a unique_ptr creates two independent owners.",
        "Raw pointers can be copied, so the same is expected.",
        "A unique_ptr cannot be copied; trying to do so does not compile. Hand over ownership with std::move, and choose shared_ptr if you really need to share.",
      ],
      [
        "reset empties all partners at the same time.",
        "The name reset reads as if it reset the object itself.",
        "reset only lets go of the pointer on which it is called. The object is destroyed when the last shared_ptr owner lets go.",
      ],
      [
        "A weak_ptr alone keeps the object alive.",
        "weak_ptr also points to the object, so it is taken for an owner.",
        "weak_ptr only watches. Call lock() before use and check whether the returned shared_ptr is empty.",
      ],
    ],
    gercek: [
      "In trees a parent holds its child with shared_ptr and the child its parent with weak_ptr. If both were shared_ptr, they would keep each other alive and the memory would never be released.",
    ],
    notlar: [
      "An integer will first have one owner and then two.",
      "make_shared allocates the value 5. The only owner is a.",
      "The number of owners is printed.",
      "b points to the same object. The value is not copied; only the number of owners grows.",
      "A value written through b can be seen through a too, because there is only one object.",
      "There are two owners.",
      "When the block ended, b went away but the object was not deleted; a still owns it. When main ends, the last owner goes too and the object is deleted by itself.",
    ],
  },
  "cpp.c19-tasima": {
    baslik: "Copying and moving (move semantics)",
    ozet: "When you hand a large buffer to another object, decide whether you need a second store.",
    neden:
      "When you give a large buffer to another object, decide whether you need a second store.",
    kullanim:
      "When you pass a packet to a message queue, you can hand over ownership instead of allocating the data again.",
    giris: [
      [
        "Moving",
        [
          "You can give a folder to a friend in two ways: you photocopy all pages, or you hand over the folder itself. Photocopying is a copy, handing over is a move. Moving is fast because the content is not duplicated; in return you no longer have the folder.",
          "A copy constructor usually takes const T&. A move constructor takes T&& and can take over what is inside the source.",
        ],
      ],
      [
        "Main example: a photo album",
        [
          "When you move house, you do not buy all your furniture again and throw the old away; you take it to the new house. Copying is the first way, moving the second.",
          'The class Album counts how often it is copied. The first push_back gets the album itself; the original will be used later, so a copy is made. In the second, std::move says "you may take what is inside": the memory held by the vector changes hands, and the photos are not copied one by one.',
          "The object that was moved from is still valid and can be given a new value, but you cannot rely on what is left inside. That is why the program does not read tasinan again. The reserve line was written on purpose too: if there were not enough room and the vector grew, the old elements would be transferred to the new place as well.",
        ],
      ],
    ],
    ayrinti: [
      [
        "Principles",
        [
          "A named variable as an expression is an lvalue, that is an expression with an identity; std::move presents it as an xvalue. This conversion alone transfers nothing. The call chooses the suitable overload. An ordinary T&& cannot bind to a const source, so a copy may be chosen. Unless stated otherwise, a standard library object that was moved from is in a valid but unspecified state. For example, a moved-from string cannot be assumed to be empty. A vector moved into another vector by the move constructor and a moved-from unique_ptr are guaranteed to be empty.",
        ],
      ],
      [
        "Which object owns the resource?",
        [
          "In the first call the 6 in the vector a is copied into b. When the number in b becomes 7, a still holds 6. In the second call a unique_ptr owns the object with the value 6. When b is created, ownership is handed over and a is empty. So the condition chooses the branch *b + 2 and the result is 8.",
          "If a picture editor needs the original pixels for undo, take an independent copy. If you only want to leave a finished picture to the saving job, you can hand over ownership. With the input 9 the first call would give 9 and the second 11. Do not apply the guarantee of emptiness that you know from unique_ptr to all types.",
        ],
      ],
      [
        "Short experiment: copy",
        [
          "The copy of the vector holds its own elements. a is kept while b changes.",
        ],
      ],
      [
        "Short experiment: handing over",
        [
          "Ownership passes when b is created. Because a is empty, the second branch is chosen.",
        ],
      ],
      [
        "Short experiment: conversion",
        [
          "Binding a reference does not create a new owner. bak and a name the same pointer object.",
        ],
      ],
    ],
    terimler: [
      "Handing over the resource held by an object to another object instead of copying it.",
      "Written as T&&; it binds to an object whose content may be taken over.",
      "Creates the new object by taking over what is inside the source.",
    ],
    hatalar: [
      [
        "Copies of a vector necessarily share the first element.",
        "In other languages assigning a list often gives the same list a second name.",
        "In C++ assigning a vector copies the elements. If you want a second name for the same data, use a reference: auto& b = a;",
      ],
      [
        "A unique_ptr that was moved from still owns the same object.",
        "The source variable is still in scope, so its value is thought to be there.",
        "It becomes empty, that is nullptr. Use the new owner after the move; check the old one before you read it.",
      ],
      [
        "std::move alone releases memory.",
        "The word move in its name suggests that work is done.",
        'std::move is only a conversion that says "you may move from here". The move is done by the constructor or assignment that receives the result.',
      ],
    ],
    gercek: [
      "When a vector grows, it transfers its elements to a new place. If the move constructor is noexcept, it moves them; if not and the type can be copied, it copies them for safety.",
    ],
    notlar: [
      "Two functions will be called one after the other.",
      "Store the starting value.",
      "The copy of the vector holds its own elements. a is kept while b changes.",
      "Ownership passes when b is created. Because a is empty, the second branch is chosen.",
      "First the value in between is printed, then the final one.",
    ],
  },
  "cpp.c19-sifir-uc-bes": {
    baslik: "The rules of zero, three and five",
    ozet: "Before adding a custom destructor to a class, decide what copying and moving do to the resource.",
    neden:
      "Before you add a destructor of your own to a class, decide what copying and moving will do to the resource.",
    kullanim:
      "If you keep the points of a drawing in a vector member, the container takes care of copying and cleaning up.",
    giris: [
      [
        "The rule of zero",
        [
          "Five special functions decide what a class does when it is copied, moved and destroyed. In most classes you never write them; the compiler looks at the members and generates the right ones. If you have to write one by hand, you should think about the other four too. The numbers zero, three and five in this lesson are the number of these functions written by hand.",
          "Leave the resource to a ready owner type. The outer class then mostly needs no special code for copying, moving or destroying.",
        ],
      ],
      [
        "Main example: a correct class without special members",
        [
          "The rules of three and five are for classes that manage a resource by hand. Most classes do not need them: if the members manage their own resources, the copying and destruction generated by the compiler are already right. This is what the rule of zero says.",
          "The class Tarif has no new, no delete, no destructor and no copy constructor. string and vector manage their own memory, so the copy of a recipe is really independent: an ingredient added to the copy does not change the original.",
          "If the class held an array allocated with new instead of a vector, the default copy would copy only the address. Two recipes would change the same array, and in the end the same memory would be released twice. The easiest way to follow the rule is to leave the resource to a library type.",
        ],
      ],
    ],
    ayrinti: [
      [
        "Principles",
        [
          "In the rule of three the destructor, the copy constructor and the copy assignment are considered together. A shallow copy of an owning raw address can lead to a double delete. The rule of five adds the move constructor and the move assignment. A destructor declared by the user prevents the automatic generation of moves. Ask for the suitable operations with = default and close the forbidden ones with = delete. These are design principles.",
        ],
      ],
      [
        "Editing a copy of a document",
        [
          "Do not confuse six points with a single point. Belge a{{6}} creates a vector with one element. When the first point of the new document b becomes 7, the original point stays 6. In the second function b already exists. The assignment replaces the value 1 with 6, and the return expression adds 1 to it.",
          "Imagine that you store a file handle instead of points. Closing the same handle twice is an error. First try to leave the resource to an owner class. If a copy makes no sense, close the copy constructor and the copy assignment. If you allow moving, the destructor of the old owner must be able to run safely too.",
        ],
      ],
      [
        "Short experiment: creation",
        ["The new b uses the copy constructor. The vectors are independent."],
      ],
      [
        "Short experiment: assignment",
        [
          "b already exists, so an assignment is made member by member. The old point is replaced.",
        ],
      ],
      [
        "Short experiment: transfer",
        [
          "The automatic move hands over the vector. The source can be given a new value again.",
        ],
      ],
    ],
    terimler: [
      "The principle of leaving resources to ready types and writing no special code for copying, moving and destroying.",
      "The address is copied and the data stays shared; two owners may try to delete the same memory.",
      "If one of destructor, two copy and two move operations is written by hand, think about all five together.",
    ],
    hatalar: [
      [
        "Every declaration with an equals sign is a copy assignment.",
        "The same = sign is written for creation and for assignment.",
        "Belge b = a; creates a new object and calls the copy constructor. The copy assignment runs when b = a; is written for a b that already exists.",
      ],
      [
        "Copy assignment appends to the end of the target vector.",
        "If the target has data, the new data is thought to keep it.",
        "Assignment replaces the old content of the target. To append, use insert or push_back.",
      ],
      [
        "A vector that was moved from cannot be given a new value.",
        'The warning "do not touch an object that was moved from" is read too broadly.',
        "It is valid, but you cannot rely on its content. You can assign a new value or empty it with clear().",
      ],
    ],
    gercek: [
      "If a class that wraps a file handle is copied, two objects try to close the same file. In such classes copying is deleted and only moving is defined.",
    ],
    notlar: [
      "Two functions will be called one after the other.",
      "Store the starting value.",
      "The new b uses the copy constructor. The vectors are independent.",
      "b already exists, so an assignment is made member by member. The old point is replaced.",
      "First the value in between is printed, then the final one.",
    ],
  },
  "cpp.c20-auto": {
    baslik: "auto and type deduction",
    ozet: "Create a local variable without repeating a long type name. First predict the deduced type and the cost of the copy.",
    neden:
      "Create a local variable without repeating a long type name. First guess the deduced type and the cost of a copy.",
    kullanim:
      "The iterator type of a search in a map is long. auto it = tablo.find(k) keeps the intention clear here.",
    giris: [
      [
        "Type deduction",
        [
          "Some type names are long and already clear from the right-hand side. With auto the compiler finds the type and you do not write it. This does not mean that the type is unclear or can change later: it is decided once at compile time and stays that way.",
          "auto deduces a static type from the starting expression. The variable does not change its type in later assignments.",
        ],
      ],
      [
        "Main example: why was the discount not applied?",
        [
          "The two loops below are almost the same; the only difference is a single &. The first does not change the prices, the second does. In real programs this difference leads to hours of searching for an error.",
          "auto finds the type of the value but drops the reference. With auto f, f is a copy of the price in the basket in every round; the discount is applied to the copy and is lost when the round ends. auto& f is the price in the basket itself.",
          "If you only read, use const auto&: no copy is made, and you cannot change anything by mistake. Writing the type explicitly on the last line is a deliberate choice: with 0 auto would choose the type int and the fractions would be lost.",
        ],
      ],
    ],
    ayrinti: [
      [
        "Principles",
        [
          "Plain auto does not carry over a top-level const or a reference. auto& binds to the original object, const auto& prevents changes through this name. decltype(x) gives the declared type of a plain variable, while decltype((x)) gives a reference for an lvalue. If the return type of a function is not obvious, writing the unit and the expected type can make reading easier.",
        ],
      ],
      [
        "Do two names stand for the same number?",
        [
          "In the first function write the value x and its copy a in two separate boxes. Both are 6 at the start. After the increase a is 7 and x is 6, and the sum is 13. In the second function give both names x and a to a single box that starts with 13. After the increase both read 14, and the sum is 28.",
          "When you go through a price list and update every price, you use auto&. When you only calculate a reduced label and want to keep the original price, a copy of the number is useful. With the input 2, for example, the first sum is 5 and the second 12.",
        ],
      ],
      [
        "Short experiment: copy",
        ["a is a separate integer. Only a increases."],
      ],
      [
        "Short experiment: second name",
        ["The increase through the reference changes the value of x too."],
      ],
      [
        "Short experiment: brackets",
        ["The expression with double brackets gives int&."],
      ],
      [
        "auto, auto& and const auto& in a loop",
        [
          "auto finds the type but does not add the reference by itself. for (auto x : v) takes a copy of every item; changing the copy does not affect the list. To change the item itself write auto&.",
          "If you only read, const auto& is a good habit: no copy is made, and a change by mistake does not compile. For small types such as int plain auto is fine too.",
        ],
      ],
    ],
    terimler: [
      "The compiler finds the type of a variable from its starting expression; the type does not change later.",
      "A type that is known at compile time and does not change; auto gives such a type too.",
      "An operator that gives the type of a name or expression without calculating its value.",
    ],
    hatalar: [
      [
        "auto always deduces a reference.",
        "If the right-hand side is a reference, auto is thought to keep it.",
        "Plain auto drops the reference and the outermost const and makes a copy. To bind to the original object write auto&.",
      ],
      [
        "auto& stores its own independent copy.",
        "A new name looks like a new variable.",
        "auto& is a second name for an existing object; if you change it, the original changes. If you only read, use const auto&.",
      ],
      [
        "decltype((x)) gives int in every case.",
        "The extra brackets are thought to have no effect, as in arithmetic.",
        "decltype(x) gives the type with which the variable was declared, decltype((x)) the type of the expression. If x is an int variable, the second is int&.",
      ],
    ],
    gercek: [
      "for (auto satir : tablo) copies every row. For thousands of long texts, const auto& removes these copies; a small difference in the code can save a measurable amount of time.",
    ],
    notlar: [
      "Two functions will be called one after the other.",
      "Store the starting value.",
      "a is a separate integer. Only a increases.",
      "The increase through the reference changes the value of x too.",
      "First the value in between is printed, then the final one.",
    ],
  },
  "cpp.c20-structured-binding": {
    baslik: "Structured bindings",
    ozet: "If an operation returns more than one result, choose meaningful local names instead of first and second.",
    neden:
      "If an operation returns more than one result, choose meaningful local names instead of first and second.",
    kullanim:
      "In a stock list, for (const auto& [urun, adet] : stok) makes the key and value of every record readable.",
    giris: [
      [
        "Structured binding",
        [
          "When a function returns two pieces of information, you reach them with p.first and p.second; the names do not say which is which. A structured binding gives meaningful names to these parts in a single line.",
          "auto [a, b] names the components of a pair in order. The names are bound to the members of an object created behind the scenes.",
        ],
      ],
      [
        "Main example: the busiest stop",
        [
          "Sometimes a function has to return two pieces of information together: the busiest stop and the number of people waiting there. Returning a std::pair and writing .first and .second works, but whoever reads the code has to think every time about which is which.",
          "A structured binding names these parts in one line. In the loop [durak, kisi] are the key and value of the map. [ad, bekleyen] in main are the two fields of the returned structure. Names are matched by order; if you swap them, the compiler does not warn as long as the types fit.",
          "const auto& avoids a copy. If you wanted to change the value while going through the map, you would write auto&; the key could still not be changed, because the order of the map depends on it.",
        ],
      ],
    ],
    ayrinti: [
      [
        "Principles",
        [
          "auto [a,b] = p works on a copy. auto& [a,b] = p binds to the source. The key of a map item is const, so it cannot be changed even in the second form. When you split the accessible data members of a class, watch the order of declaration and the number of names.",
        ],
      ],
      [
        "The order of the fields and the effect of a copy",
        [
          "The fields of the first pair are 6 and 3. The structured binding is made on a copy, so a becomes 9 while p.first stays 6. The sum is 15. In the next step a is bound directly to the field satir. When the column value 2 is added, the row becomes 17.",
          "When you move a cursor one row down in a table, you want to change only the row. Changing the names in the binding does not change the order of the fields. If you remove the & in the second example, the copy changes and the function returns the original row, that is 15.",
        ],
      ],
      [
        "Short experiment: pair",
        [
          "The pair is copied. The first number appears twice in the sum and the second once.",
        ],
      ],
      [
        "Short experiment: coordinate",
        [
          "a is bound to the first member. The increase by b is written directly to the row.",
        ],
      ],
      [
        "Short experiment: stock list",
        ["The key stays the same while the value grows by the key."],
      ],
      [
        "Meaningful names for going through a map",
        [
          "Every item of a map is a pair. The names first and second do not say what is what. With const auto& [urun, adet] the body of the loop reads like a plain sentence.",
          "To change the value you need &. auto [urun, adet] makes a copy; a value written to adet does not reach the map.",
        ],
      ],
    ],
    terimler: [
      "Giving separate names to the items of a pair, structure or array in a single line: auto [a, b] = ...",
      "A ready type with two members named first and second; the items of a map are pairs too.",
    ],
    hatalar: [
      [
        "A name made with plain auto always changes the original pair.",
        "The new names look bound to the members of the pair.",
        "auto [a, b] = p; copies p first, and the names are the members of the copy. To change the original write auto& [a, b] = p;.",
      ],
      [
        "The alphabetical order of the local names decides the binding.",
        "Meaningful names are thought to be bound to the right member by themselves.",
        "The binding only looks at the order: the first name takes the first member. Check the order of declaration; with two members of the same type the compiler does not show the mistake.",
      ],
      [
        "In a map item the value is always read-only too.",
        "The key cannot be changed, so the whole record is thought to be read-only.",
        "In a map only the key is const. With auto& [k, v], v can be changed; with const auto& both are read-only.",
      ],
    ],
    gercek: [
      "insert, which adds to a map, returns two pieces of information: the position and whether it was added. auto [yer, eklendi] = m.insert(...) makes it harder to forget the second.",
    ],
    notlar: [
      "Two functions will be called one after the other.",
      "Store the starting value.",
      "The pair is copied. The first number appears twice in the sum and the second once.",
      "a is bound to the first member. The increase by b is written directly to the row.",
      "First the value in between is printed, then the final one.",
    ],
  },
};
