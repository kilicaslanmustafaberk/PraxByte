/**
 * C++ eğitiminin union, sınıf, kurucu, kapsülleme, static ve kalıtım derslerinin İngilizce anlatımı (0.9.5).
 * Koşullar dersler-en.ts ile aynıdır: yalnız dil denemesinde yüklenir, bir insan henüz gözden geçirmedi.
 */
import type { DersCevirisi } from "./dersCeviri.ts";

export const DERSLER_EN_CPP10: Record<string, DersCevirisi> = {
  "cpp.c11-union-variant": {
    baslik: "union and std::variant",
    ozet: "Learn the active member rule of union, type-safe alternatives with std::variant, and a first look at index, holds_alternative, get and std::visit.",
    neden:
      "Sometimes a value can have one of several types: a cell is a number or a text, a result is a value or an error. A union does this while saving memory but leaves it to the programmer to keep track of which type is stored. std::variant does the same job safely: it knows which type it holds.",
    kullanim:
      "Cells of a spreadsheet, values in settings files (number, text, true/false) and different kinds of network messages are modelled with variant. You meet union in embedded systems and old C libraries.",
    giris: [
      [
        "union",
        [
          "A union is a type whose members all share the same memory. Its size is at least that of its largest member. Only one member is active at a time (active member): the one written last.",
        ],
      ],
      [
        "The rule of the active member",
        [
          "Reading a member that is not active is undefined behaviour: after writing s.ondalik = 2.5; you cannot read s.tam. A union does not store which member is active; keeping track of it is the programmer's job. The snippet below is wrong on purpose and is not run.",
        ],
      ],
      [
        "std::variant",
        [
          "std::variant<int, std::string> from the header <variant> holds either an int or a std::string and knows which one. index() gives the position of the type it holds (starting from 0), and std::holds_alternative<T>(v) tells whether it holds a particular type. std::get<T>(v) takes the value; if you ask for the wrong type, the exception std::bad_variant_access is thrown instead of undefined behaviour.",
          "The step-by-step trace follows one variant that first holds an int and then a text.",
        ],
      ],
    ],
    ayrinti: [
      [
        "std::visit (introduction)",
        [
          "std::visit runs the code that fits the type that the variant holds. The example below uses a lambda (a small function defined in place); lambdas are covered in detail later. The auto parameter lets the lambda work with every type.",
        ],
      ],
      [
        "union or variant?",
        [
          "In new code std::variant is preferred. A union is used only under very tight memory limits or for compatibility with C, with the active member tracked in a separate field.",
        ],
        [
          ["Property", "union", "std::variant"],
          [
            "Which type does it hold?",
            "The programmer keeps track",
            "index() knows",
          ],
          [
            "Reading the wrong type",
            "Undefined behaviour",
            "Exception (std::bad_variant_access)",
          ],
          ["Members such as std::string", "Need manual handling", "No problem"],
          [
            "Size",
            "The largest member",
            "The largest member + type information",
          ],
        ],
      ],
      [
        "A setting can be a number or a text",
        [
          "In a settings file the size is a number and the theme a text. std::variant<int, std::string> stores exactly one of these two types and knows which one it is.",
          "std::get_if gives the address if the wanted type is active and nullptr if not. Asking for the wrong type with std::get throws the exception std::bad_variant_access.",
        ],
      ],
    ],
    terimler: [
      "A type whose members share the same memory and of which only one is active at a time.",
      "The member of the union that was written last.",
      "A union that knows which type it holds.",
      "Running the code that fits the type held by the variant.",
    ],
    hatalar: [
      [
        "Reading the member of a union that is not active",
        "It is undefined behaviour; the bytes in memory are interpreted as another type.",
        "Keep the active member in a separate variable or use std::variant.",
      ],
      [
        "Asking for the wrong type with std::get",
        "The exception std::bad_variant_access is thrown; if it is not caught, the program ends.",
        "Check first with std::holds_alternative<T>(v) or index().",
      ],
      [
        "Mixing up the order of index()",
        "The order is the one in which the types are written in the template, starting from 0.",
        "For std::variant<int, std::string>, int = 0 and std::string = 1.",
      ],
    ],
    gercek: [
      "JSON readers keep a value in variant-like types that can be a number, a text, an array or an object.",
      "Compilers process the different kinds of nodes in a syntax tree with variant and visit.",
    ],
    notlar: [
      "deger can hold an int or a std::string. int has position 0, std::string position 1.",
      "42 is an int: index() = 0.",
      "The type held is int, so std::get<int> works safely.",
      "Now it holds a text: index() = 1. The old int value is gone; sayi is a separate copy, so it stays 42.",
      "tur = 1.",
      "If std::get<int>(deger) were asked for here, std::bad_variant_access would be thrown.",
    ],
  },
  "cpp.c12-sinif-nesne": {
    baslik: "Classes and objects",
    ozet: "Learn how a class differs from an object, member functions, the this pointer and how each object carries its own data.",
    neden:
      'A struct brings data together; but the operations on that data stay in separate functions. A class joins the data and the functions that work on it in one structure. So the idea "account" contains both the balance and the operations for paying in and taking out; the code resembles ideas of the real world.',
    kullanim:
      "Everything with behaviour, such as a bank account, a game character, a shopping basket, a file or a network connection, is modelled with a class. std::string and std::vector of the C++ standard library are classes too.",
    giris: [
      [
        "Class definitions and objects",
        [
          "class Sayac { ... }; defines a new type: a class is a pattern. Sayac a; creates an object from this pattern. You can make as many objects from a class as you like; the data of each object is its own.",
          "The label public: says that the members after it can be used from outside the class. The access rules are covered in detail in the lesson on encapsulation.",
        ],
      ],
      [
        "Member functions",
        [
          "A function defined inside the class is a member function (method). In the call a.artir(3) the function works for the object a; deger inside it is the member deger of a. When the same function is called with b.artir(5), it works with the data of b.",
          "The step-by-step trace shows how two separate Sayac objects change separately through the same member function.",
        ],
      ],
      [
        "this",
        [
          "Every member function contains a hidden pointer called this: it points to the object for which the function was called. Writing deger really means this->deger. You write this explicitly when a parameter has the same name as a member or when you need to return the object itself.",
        ],
      ],
    ],
    ayrinti: [
      [
        "The difference between struct and class",
        [
          "In C++ struct and class are almost the same; the only important difference is the default access: the members of a struct are public by default, those of a class private. By convention struct is used for simple types that only carry data and class for types with rules and behaviour.",
        ],
      ],
      [
        "Defining a member function outside the class",
        [
          "In large classes the function is declared inside the class and its body is written outside in the form Sinif::fonksiyon. The operator :: states which class the function belongs to.",
        ],
      ],
      [
        "Every object has its own data",
        [
          "Two counters are made from the same class, but their values of adet are separate. giris.artir() changes only the object giris; cikis is not affected.",
          "The code of the function, however, is written once. The name to the left of the dot decides which object's adet it uses.",
        ],
      ],
    ],
    terimler: [
      "A user-defined type that joins data and operations; the pattern for objects.",
      "A concrete value created from a class.",
      "A function that belongs to a class and is called through an object.",
      "A pointer to the object for which the member function was called.",
    ],
    hatalar: [
      [
        "Taking the class for an object",
        "A class is only a pattern; the data exists once an object is created.",
        "Reach it through an object, a.deger and not Sayac::deger.",
      ],
      [
        "Calling a member function without an object",
        "artir(3) does not say which object will change; it does not compile.",
        "Call it in the form a.artir(3).",
      ],
      [
        "Forgetting the ; after the class definition",
        "As with struct, a class definition ends with };.",
        "Put a semicolon after the closing brace.",
      ],
    ],
    gercek: [
      "In game engines every enemy is an object of a class; all of them run the same movement function with their own positions.",
      "std::string is a class: the call s.size() gives the length of the object s.",
    ],
    notlar: [
      "Sayac is a class (a pattern). a and b are two separate objects made from it; each has its own member deger.",
      "a was created; deger is 0 by default.",
      "b was created; it is independent of a.",
      "a.artir(3): inside the function deger is the member deger of a (this->deger).",
      "Only a changed.",
      "b.artir(5): the same function, but this time deger is the member of b.",
      "b = 5.",
      "a.artir(2): the value of a goes from 3 to 5.",
      "The two objects reached the same number in different ways.",
      "Every object carries its own data; a member function works with the data of the object through which it was called.",
    ],
  },
  "cpp.c12-constructor-destructor": {
    baslik: "Constructor and destructor",
    ozet: "Learn constructors and destructors, the member initialiser list, the default constructor rule and the order in which objects are created and destroyed.",
    neden:
      "An object must be in a valid state as soon as it is created: mistakes such as an uninitialised balance or an empty name start here. A constructor sets the object up when it is created; a destructor cleans up when it goes away. This pair is the basis of how C++ manages resources (memory, files, connections) safely.",
    kullanim:
      "A class that opens a file opens it in the constructor and closes it in the destructor; when the object goes out of scope, the file is closed and never forgotten. std::vector and std::unique_ptr give memory back by themselves in this way.",
    giris: [
      [
        "Constructor",
        [
          'A constructor is a special member function that has the same name as the class and no return type. It runs by itself when an object is created: the line Kayit x("A"); calls the constructor Kayit(const std::string&).',
        ],
      ],
      [
        "The member initializer list",
        [
          "The part : ad(isim) after the parameter list of a constructor is the member initializer list. The members are set up directly here before the body runs. Using the list instead of assigning in the body is often more efficient, and it is required for const and reference members.",
          "Members are initialised in the order in which they are declared in the class and not in the order of the list.",
        ],
      ],
      [
        "Destructor and the order of lifetimes",
        [
          "A destructor is written as ~ClassName(); it has no parameters and no return type. It runs by itself when the object goes away: at the end of the block for an automatic object, with delete for a dynamic one.",
          'Objects created in the same block are destroyed in the reverse order of their creation. The step-by-step trace shows this with the outputs "+" and "-".',
        ],
      ],
    ],
    ayrinti: [
      [
        "Default constructor",
        [
          "A constructor that can be called without arguments is a default constructor. If the class has no constructor at all, the compiler generates one. But as soon as you write a constructor with parameters, this stops: Nokta p; no longer compiles. If you need it, add Nokta() = default; or your own constructor without parameters.",
        ],
      ],
      [
        "Several constructors",
        [
          "Constructors can be overloaded too; one of them is chosen by the arguments in the call.",
        ],
      ],
      [
        "RAII",
        [
          "Taking a resource in the constructor and releasing it in the destructor is called RAII (Resource Acquisition Is Initialization). No matter how the object goes away (normal end, early return, a caught exception), the destructor runs; the resource is not forgotten. This is the basic idea that removes the need to write delete by hand in C++.",
        ],
      ],
    ],
    terimler: [
      "A special member function that runs when an object is created and brings it into a valid state.",
      "A clean-up function that runs when an object goes away.",
      "The part : x(a), y(b) that sets up members before the body of the constructor.",
      "A constructor that can be called without arguments.",
      "The principle of tying the lifetime of a resource to that of an object.",
    ],
    hatalar: [
      [
        "Writing a return type for a constructor",
        "void Kayit(...) is not a constructor but an ordinary (and wrong) function.",
        "A constructor has no return type.",
      ],
      [
        "Adding a constructor with parameters and writing Nokta p;",
        "The compiler no longer generates a default constructor.",
        "Add Nokta() = default; or give arguments.",
      ],
      [
        "Relying on the order of the initializer list",
        "Members are initialised in the order of their declaration in the class; what comes first in the list is not set up first.",
        "Write the list in the order of declaration; be careful when one member depends on another.",
      ],
      [
        "Calling the destructor by hand",
        "The destructor runs by itself; calling it by hand destroys the object twice.",
        "Control the lifetime of the object with its scope or with delete.",
      ],
    ],
    gercek: [
      "std::ifstream opens the file in the constructor and closes it in the destructor: you cannot forget to close the file.",
      "Database libraries tie a connection to an object; when the object goes out of scope, the connection is closed.",
    ],
    notlar: [
      'When a Kayit object is created the constructor prints "+ad", when it goes away the destructor prints "-ad". So the lifetime can be seen in the output.',
      'Kayit x("A"): the constructor runs. The member initializer list (: ad(isim)) sets up ad before the body.',
      "x is ready.",
      "y is created in the inner block.",
      "The work inside the block.",
      "The block is over: y has automatic lifetime, and the destructor runs by itself.",
      "x is still alive.",
      "x goes away when main ends. Objects are destroyed in the reverse order of their creation.",
    ],
  },
  "cpp.c12-kapsulleme": {
    baslik: "Encapsulation",
    ozet: "Learn to hide data with public and private, protect an invariant with access functions, and const member functions.",
    neden:
      "The balance of a bank account must never be negative. If the balance is a variable that anyone can change, this rule has to be checked everywhere separately, and it breaks when one place is forgotten. Encapsulation hides the data and lets it be changed only through functions that check the rule.",
    kullanim:
      "Libraries hide their inner details and offer only a safe interface; so the code that uses them does not break when the inside changes. All data with rules, such as a bank account, a stock list or a game score, is encapsulated.",
    giris: [
      [
        "public and private",
        [
          "Members after the label private: can be reached only by the member functions of the class itself; those after public: can be used from everywhere. A line such as h.bakiye = -500; does not compile, because bakiye is private.",
        ],
      ],
      [
        "Access functions and the invariant",
        [
          'Public functions are offered for changing the data: yatir and cek. They check the rule before every change. A rule that must always stay true is called an invariant: "the balance is never negative".',
          "C++ Core Guidelines C.2: use class (and private data) if the class has an invariant; otherwise struct is enough.",
          "The step-by-step trace shows how a request to take out money is refused because it would break the rule.",
        ],
      ],
      [
        "const member functions",
        [
          "The const in the function int bakiyeGetir() const { ... } says that the function will not change the object. The compiler checks this and allows only const functions to be called through const objects (or const references). Every member function that only reads should be const.",
        ],
      ],
    ],
    ayrinti: [
      [
        "Getters and setters",
        [
          'A function that reads a member is called a getter, one that changes it a setter. Blindly writing a getter and a setter for every private member makes encapsulation pointless. Setters should check the rule; if possible, offer meaningful operations such as "yatir" instead of "setBakiye".',
        ],
      ],
      [
        "const objects",
        [
          "A member function that is not const cannot be called through a const object.",
        ],
      ],
      [
        "Protecting the rule in one place",
        [
          "The balance must not go below zero. If bakiye were public, this rule would have to be checked again in every corner of the program, and somewhere it would be forgotten. When it is private, the only ways to change it are cek and yatir; the rule is written only there.",
          "cek returns a bool. The caller learns whether the operation took place, and the object stays valid in every case.",
        ],
      ],
    ],
    terimler: [
      "Hiding data and allowing changes only through controlled operations.",
      "A label that decides who can reach the members.",
      "A rule that the object must always satisfy.",
      "A member function that promises not to change the object.",
      "Access functions that read / change a member.",
    ],
    hatalar: [
      [
        "Making all members public",
        "The rule can be broken from everywhere; you cannot find the source of the error.",
        "Make the data private; offer the operations as public functions.",
      ],
      [
        "Writing a setter without a check",
        "setBakiye(-500) still breaks the rule; the encapsulation is only for show.",
        "Check the rule in the setter or offer meaningful operations (yatir, cek).",
      ],
      [
        "Not making a function that reads const",
        "It cannot be called through const objects and const references.",
        "Add const at the end of every member function that does not change the object.",
      ],
    ],
    gercek: [
      "The inner array and the size of std::vector are private; it is used only through functions such as push_back and size, and it always stays consistent.",
      "In games the health value is kept private; the function for taking damage does not let it fall below 0.",
    ],
    notlar: [
      "bakiye is private: from outside it can be reached only with yatir, cek and bakiyeGetir. The invariant: bakiye ≥ 0.",
      "A new account: the balance is 0.",
      "yatir(100): the amount is positive, accepted.",
      "a = true.",
      "cek(150): 150 > 100, the rule would be broken, so it returns false; the balance does not change.",
      "b = false. There is no way to make the balance -50 from outside.",
      "cek(30): it fits the rule.",
      "c = true.",
      "bool values are printed as 1 and 0. The balance was never negative.",
    ],
  },
  "cpp.c12-statik-uyeler": {
    baslik: "static members",
    ozet: "Learn static data members that belong to the class, inline static initialisation and static member functions called without an object.",
    neden:
      "Some information belongs not to a single object but to the whole class: how many tickets were sold, the next customer number, the interest rate for all accounts. Keeping it separately in every object leads to inconsistency and wastes memory. static members keep a single copy that belongs to the class.",
    kullanim:
      "Object counters, unique identifiers, shared settings and helper functions that can be called without an object (e.g. converting units) are written with static members.",
    giris: [
      [
        "static data members",
        [
          "A data member declared static in the class has a single copy for all objects. It exists even if no object is created; it has static lifetime. You reach it with the name of the class: Bilet::satilan.",
          "The step-by-step trace shows how every new Bilet increases the shared counter and takes a number for itself.",
        ],
      ],
      [
        "inline static",
        [
          "Since C++17 a static member can be initialised directly inside the class with inline static int satilan = 0;. In the old way it is only declared in the class (static int satilan;) and defined once in a .cpp file: int Bilet::satilan = 0;",
        ],
      ],
      [
        "static member functions",
        [
          "A static member function is called without an object: Bilet::kalan(10). It has no this pointer, so on its own it can reach only static members; it cannot read members that belong to an object, such as no.",
        ],
      ],
    ],
    ayrinti: [
      [
        "A static function cannot reach the members of an object",
        [
          "The program below does not compile: the static function has no way of knowing whose member no it should read.",
        ],
      ],
      [
        "When should you not use it?",
        [
          "static data is a global variable at the level of the class; the problems of global variables (they can change from anywhere, they make testing hard) exist here too. Use it only for information that all objects really share, and keep it private if possible.",
        ],
      ],
      [
        "Counting open connections",
        [
          "The constructor increases the counter and the destructor decreases it. The counter is static, so all objects see the same number. When the inner scope ends, the object there is destroyed and the number goes down by itself.",
          "If an object is copied, the constructor of the copy does not increase this counter, but its destructor decreases it; the number becomes wrong. That is why copying is switched off here.",
        ],
      ],
    ],
    terimler: [
      "A member with a single copy that all objects of the class share.",
      "A member function without this that is called without an object.",
      "A static member that can be initialised inside the class (C++17).",
      "The operator that states which class or namespace a name belongs to.",
    ],
    hatalar: [
      [
        "Thinking that a static member is separate in every object",
        "There is a single copy; changing it through one object affects all.",
        "Keep information of a single object in a member that is not static.",
      ],
      [
        "Using a member of an object in a static function",
        "A static function has no this.",
        "Pass the object as a parameter or do not make the function static.",
      ],
      [
        "Forgetting the definition in the old way",
        "static int sayac; is only a declaration; without a definition you get a linker error.",
        "Use inline static or write int Sinif::sayac = 0; in a .cpp file.",
      ],
    ],
    gercek: [
      "Order systems give every new order a unique number from a static counter.",
      "Classes for maths and unit conversion offer operations that need no object as static functions.",
    ],
    notlar: [
      "satilan belongs to the class; it exists even when there is no object, and it is 0.",
      "The constructor makes the shared counter 1; a.no = 1.",
      "The same counter is now 2; b.no = 2. a.no did not change: no belongs to each object.",
      "c.no = 3.",
      "Bilet::kalan(10) was called without an object: 10 − 3 = 7.",
    ],
  },
  "cpp.c13-kalitim": {
    baslik: "Inheritance",
    ozet: "Learn base and derived classes, protected access, the order of construction and destruction, and inheritance versus composition.",
    neden:
      "In a car rental system, cars, vans and motorcycles all have a number plate and a daily price; each also has information of its own. Writing the shared information again in every class means repetition and inconsistency. Inheritance collects the shared part in a base class and lets the other classes take it over.",
    kullanim:
      'It is used in models with an "X is a Y" relation, such as kinds of vehicles, employees (clerk, engineer, manager), bank accounts (current, savings) and products in a shop.',
    giris: [
      [
        "Base and derived classes",
        [
          "The line class Otomobil : public Arac { ... }; says that Otomobil is derived from Arac. Arac is the base class and Otomobil the derived class. An Otomobil object contains all members of Arac and adds its own.",
          'The question of inheritance is: "Is a car a vehicle?" If the answer is yes, inheritance is suitable. public inheritance expresses this "is-a" relation.',
        ],
      ],
      [
        "The order of construction",
        [
          "When a derived object is created, first the base part is set up, then the members of the derived class, and last the body of the derived constructor runs. If the base class has a constructor with parameters, it is called in the initializer list of the derived constructor: Otomobil(...) : Arac(p), koltuk(k).",
          "Destruction happens in exactly the reverse order. The step-by-step trace shows this order with the output on the screen.",
        ],
      ],
      [
        "protected",
        [
          "Not even a derived class can reach private members. protected members are closed to the outside, but derived classes can reach them. Still, use them with care: protected data lets derived classes break the rule of the base class. It is usually safer to keep the data private and offer protected or public functions.",
        ],
        [
          ["Access", "The class itself", "Derived class", "Outside"],
          ["public", "Yes", "Yes", "Yes"],
          ["protected", "Yes", "Yes", "No"],
          ["private", "Yes", "No", "No"],
        ],
      ],
    ],
    ayrinti: [
      [
        "When inheritance and when composition?",
        [
          'Inheritance is an "is-a" relation, composition a "has-a" relation. A car is a vehicle: inheritance. A car has an engine: composition, that is a member of type Motor. Choosing inheritance only to reuse code creates wrong relations; when in doubt, prefer composition.',
        ],
      ],
      [
        "The private members of the base class cannot be reached",
        [
          "The program below does not compile: bakiye is private in Hesap, so VadeliHesap cannot change it directly.",
        ],
      ],
    ],
    terimler: [
      "A class takes over the members of another class.",
      "The class whose members are taken over.",
      "The class that inherits from the base class.",
      "Access that is open only to the class itself and to derived classes.",
      "A class has a member of the type of another class (has-a).",
    ],
    hatalar: [
      [
        "Using inheritance only to share code",
        'Wrong is-a relations such as "a stack is a list" open every operation of the base class to the derived class.',
        'Use composition for a "has-a" relation.',
      ],
      [
        "Forgetting to call the constructor of the base class",
        "If the base class has no default constructor, the derived constructor does not compile.",
        "Call Taban(...) in the initializer list.",
      ],
      [
        "Thinking of the order of construction the wrong way round",
        "When the body of the derived constructor runs, the base is already ready; in destruction the derived part goes first.",
        "Construction is base → derived, destruction derived → base.",
      ],
    ],
    gercek: [
      "In car rental systems Otomobil, Kamyonet and Motosiklet are derived from the shared class Arac.",
      "In university systems LisansOgrencisi and YuksekLisansOgrencisi inherit from the shared class Ogrenci.",
    ],
    notlar: [
      "Otomobil is an Arac: it takes over the member plaka from Arac and adds koltuk itself. The constructors and destructors print when they run.",
      "When an Otomobil is created, the base class (Arac) is set up first. Arac(p) in the initializer list calls this constructor.",
      "Once the base is ready, the members of the derived class are set up and its body runs.",
      "The object is complete. o.plaka is a member taken over from Arac.",
      "Both members are in the same object.",
      "When main ends, destruction starts in reverse order: first the destructor of the derived class.",
      "Then the destructor of the base class. Construction: base → derived; destruction: derived → base.",
    ],
  },
};
