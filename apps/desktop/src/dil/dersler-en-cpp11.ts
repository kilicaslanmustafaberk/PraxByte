/**
 * C++ eğitiminin çok biçimlilik, soyut sınıf, işleç aşırı yükleme, karşılaştırma ve dosya derslerinin İngilizce
 * anlatımı (0.9.5). Koşullar dersler-en.ts ile aynıdır: yalnız dil denemesinde yüklenir, bir insan henüz gözden
 * geçirmedi.
 */
import type { DersCevirisi } from "./dersCeviri.ts";

export const DERSLER_EN_CPP11: Record<string, DersCevirisi> = {
  "cpp.c13-cok-bicimlilik": {
    baslik: "Polymorphism and virtual functions",
    ozet: "Learn polymorphism with virtual and override, why a virtual destructor is needed, and object slicing.",
    neden:
      "A payroll program wants to go through clerks, engineers and managers in a single list; but the salary of each is calculated differently. Polymorphism makes the same call (maas()) behave differently depending on the real type of the object. So the payroll code does not change when a new kind of employee is added.",
    kullanim:
      "Payroll systems, different payment methods (card, transfer, cash on delivery), reading different kinds of sensors and the different behaviour of enemies in games are written with polymorphism.",
    giris: [
      [
        "virtual",
        [
          "If you write virtual before a function in the base class, a call through a pointer or reference to the base class runs the version of the object's real type. Even though liste[i] is a const Calisan*, Yonetici::maas runs if it points to a Yonetici.",
          "Without virtual the call would be chosen by the type of the pointer (Calisan), and the bonus of the manager would be lost.",
        ],
      ],
      [
        "override",
        [
          "Writing int maas() const override in the derived class says that this function overrides the virtual function of the base. If the name, the parameters or const do not match, the compiler gives an error; so a typing mistake does not silently create a new function.",
          "The step-by-step trace adds the salaries of two kinds of employees with the same loop.",
        ],
      ],
      [
        "Virtual destructor",
        [
          "If an object is deleted through a pointer to the base class, the destructor of the base class must be virtual. If it is not, the behaviour is undefined; typically only the destructor of the base part runs and the resources of the derived part are not cleaned up. C++ Core Guidelines C.35: the destructor of a base class should be either public and virtual or protected.",
        ],
      ],
    ],
    ayrinti: [
      [
        "The correct version: a virtual destructor",
        [
          "When the destructor is virtual, deleting through a pointer to the base runs both destructors in the right order.",
        ],
      ],
      [
        "Object slicing",
        [
          'If a derived object is copied by value into a variable of the base type, only the base part is copied; the derived part is "sliced off" (slicing). The copy is now really a Calisan, and the virtual call runs the version of Calisan too. For polymorphism you must use a pointer or a reference.',
        ],
      ],
      [
        "Code that does not change when a new type is added",
        [
          "toplamAlan does not know whether the shapes in the array are rectangles or squares; it only asks for alan(). Every object answers with its own calculation.",
          "If you add a class Ucgen tomorrow, you do not need to touch toplamAlan. In code that asks for the type with if, you would have to find and extend that if for every new type. This is the real gain of polymorphism.",
        ],
      ],
    ],
    terimler: [
      "The same call behaves differently depending on the real type of the object.",
      "A function whose version of the real type is chosen when it is called through a pointer or reference.",
      "The derived class gives its own version of a virtual function.",
      "A destructor that makes deleting through a pointer to the base safe.",
      "A derived object is copied by value to the base type and loses its derived part.",
    ],
    hatalar: [
      [
        "Forgetting to write virtual",
        "The call is chosen by the type of the pointer; the derived version never runs.",
        "Make functions that derived classes will change virtual in the base.",
      ],
      [
        "Not writing override",
        "If the signature is different (e.g. const was forgotten), a new and unrelated function is created; the mistake stays silent.",
        "Write override every time you override a function.",
      ],
      [
        "Deleting through a pointer to the base without a virtual destructor",
        "It is undefined behaviour; resources of the derived part may leak.",
        "Write virtual ~Taban() = default; in polymorphic base classes (C.35).",
      ],
      [
        "Copying the object by value",
        "Slicing happens; the derived behaviour is lost.",
        "Pass polymorphic objects by pointer or reference.",
      ],
    ],
    gercek: [
      "Online shops call card, transfer and cash on delivery through a shared interface Odeme.",
      "Industrial monitoring software reads different kinds of sensors in one loop through a shared base Sensor.",
    ],
    notlar: [
      "Calisan::maas is virtual and Yonetici overrides it. liste holds two pointers; both have the type const Calisan*.",
      "The list is ready: one points to a Calisan, the other to a Yonetici.",
      "liste[0] points to Ali; the real type is Calisan.",
      "Calisan::maas ran: 30000.",
      "liste[1] points to Ece; the type of the pointer is Calisan*, but the object is a Yonetici.",
      "Thanks to virtual, Yonetici::maas ran: 40000 + 15000.",
      "i = 2: the loop ends.",
      "The same line (liste[i]->maas()) called two different functions. Without virtual the total would be 70000.",
    ],
  },
  "cpp.c13-soyut-sinif": {
    baslik: "Abstract classes and interfaces",
    ozet: "Learn pure virtual functions, abstract classes and writing a program against an interface.",
    neden:
      'There is no concrete thing called "shape"; there are squares and circles. But we want to say that every shape has an area. An abstract class defines the operations that its subclasses must provide and keeps you from creating objects of the class itself. So the compiler checks the rule "every shape has a function alan()".',
    kullanim:
      "Payment methods, ways of storing data (file, database), sensor drivers and plug-in systems follow a shared interface (an abstract class); the program knows only the interface.",
    giris: [
      [
        "Pure virtual functions",
        [
          "In the line virtual double alan() const = 0; the = 0 says that the function is pure virtual: the base class does not have to give a body, and concrete derived classes must give one.",
        ],
      ],
      [
        "Abstract classes",
        [
          "A class with at least one pure virtual function is abstract: you cannot create an object of it directly. Sekil s; does not compile. But Sekil* and const Sekil& can be used; they refer to concrete objects such as Kare or Daire.",
          "If a derived class does not override all pure virtual functions, it stays abstract too.",
        ],
      ],
      [
        "Designing an interface",
        [
          "A class that consists only of pure virtual functions (and a virtual destructor) is used as an interface. The program is written against the interface; to add a new shape you only write a new class, and the code that adds up the areas never changes.",
          "The step-by-step trace adds the areas of a square and a circle in the same loop.",
        ],
      ],
    ],
    ayrinti: [
      [
        "A missing override",
        [
          "Ucgen does not override alan(), so it is abstract too; Ucgen u; does not compile.",
        ],
      ],
      [
        "An interface as a function parameter",
        [
          "A function that takes a const Sekil& works with every type derived from Sekil.",
        ],
      ],
      [
        "Code that does not change when a new type is added",
        [
          "A shop sends its customers e-mails and text messages. The function duyur knows only the interface Bildirim; it does not know which channel is used. If a notification inside the app is added tomorrow, a new class is written and duyur stays the same.",
          "Notice the virtual destructor. If the object is later deleted through a pointer to the base class, the destructor of the derived class runs only thanks to it.",
        ],
      ],
    ],
    terimler: [
      "A virtual function marked with = 0 that derived classes must define.",
      "A class with at least one pure virtual function; no objects of it can be created.",
      "A class whose functions are all defined and of which objects can be created.",
      "An abstract class that only defines which operations must be provided.",
    ],
    hatalar: [
      [
        "Trying to create an object of an abstract class",
        "The pure virtual function has no implementation; the object would be incomplete.",
        "Create an object of a concrete derived class; use the abstract type as a pointer or reference.",
      ],
      [
        "Forgetting to override a pure virtual function",
        "The derived class stays abstract too, and no object of it can be created.",
        "Implement all pure virtual functions with override.",
      ],
      [
        "Not giving the interface a virtual destructor",
        "Deleting through a pointer to the base becomes undefined behaviour.",
        "Add virtual ~Arayuz() = default;.",
      ],
    ],
    gercek: [
      "In systems that store records, DosyaKaydedici and BellekKaydedici follow the interface Kaydedici; tests use the version in memory.",
      "In warehouse software different kinds of products calculate stock and prices through a shared interface Urun.",
    ],
    notlar: [
      "Sekil is abstract: alan() is pure virtual. Kare and Daire implement it. The array s holds two pointers to Sekil.",
      "The total area starts at 0.",
      "s[0] is a Kare: 3 × 3 = 9.",
      "t = 9.",
      "s[1] is a Daire: 3.14 × 2 × 2 = 12.56.",
      "t = 21.56.",
      "The loop is over.",
      "The loop did not know which shape has which type; it used only the interface Sekil.",
    ],
  },
  "cpp.c14-operator-asiri-yukleme": {
    baslik: "Operator overloading",
    ozet: "Learn operator functions, member and non-member operators, printing with << and keeping the expected meaning of operators.",
    neden:
      "When we define our own types such as fractions, amounts of money or positions, being able to write a + b instead of a.topla(b) makes the code as readable as maths. Operator overloading lets us define what operators such as +, == and << do for our own classes.",
    kullanim:
      "It is used for calculations with money and fractions, two-dimensional position and velocity vectors, date and time types and for printing objects with std::cout. Joining std::string with + in the standard library is an overloaded operator too.",
    giris: [
      [
        "Operator functions",
        [
          "An operator is an ordinary function whose name starts with operator. Once Kesir operator+(const Kesir& o) const is defined, the compiler turns the expression a + b into the call a.operator+(b). The left operand is the object itself, the right operand the parameter.",
          "operator+ should not change its operands: it returns a new Kesir and is a const member function. The step-by-step trace shows the sum 1/2 + 1/3.",
        ],
      ],
      [
        "Printing with <<",
        [
          'To write std::cout << c you define std::ostream& operator<<(std::ostream& os, const Kesir& k). The left operand is std::cout, so this function cannot be a member of Kesir; it is written outside the class as a non-member function. Because it returns os, chains such as std::cout << a << " " << b are possible.',
        ],
      ],
    ],
    ayrinti: [
      [
        "Member and non-member operators",
        [
          "In a member operator the left operand is always an object of the class. For v * 2 the member operator*(int) is enough; but for 2 * v the left operand is an int, so the non-member operator*(int, const Vektor&) is needed.",
        ],
      ],
      [
        "Keeping the expected meaning",
        [
          "An operator should do what the reader expects. + does not change its operands and returns a new value; += changes the left operand and returns a reference to it (*this); == and != must be opposites. A + that subtracts or prints compiles but misleads everyone who reads the code.",
        ],
      ],
      [
        "An operator that is not defined",
        [
          "If an operator is not defined, the compiler does not generate it by itself: operator- was not written for Kesir, so a - b does not compile.",
        ],
      ],
      [
        "A type for money: + and <<",
        [
          "When you add lira and kurus, 100 kurus must become 1 lira. If you write this rule once inside operator+, a + b works correctly everywhere.",
          "operator<< takes the stream by reference and returns it again; that is how the chain std::cout << a << b is built. The meaning of the operator must be the expected one: + should add and not hide another job.",
        ],
      ],
    ],
    terimler: [
      "Defining what an operator does for user-defined types.",
      "A function whose name starts with operator and that implements an operator.",
      "A function defined outside the class that takes both operands as parameters.",
      "The type of std::cout; the target when you print with <<.",
    ],
    hatalar: [
      [
        "Changing the left operand inside operator+",
        "Nobody expects a to change after c = a + b; the mistake can stay hidden for a long time.",
        "Make operator+ const and return a new object; for the version that changes, write operator+=.",
      ],
      [
        "Trying to write operator<< as a member",
        "In a member operator the left operand is the object of the class, but in std::cout << k it is std::cout.",
        "Write operator<< outside the class with the parameters (std::ostream&, const T&).",
      ],
      [
        "Using std::cout instead of os inside operator<< and not returning os",
        "Printing to other streams (e.g. a file) breaks, and chains do not work.",
        "Write to os and end with return os;.",
      ],
      [
        "Not returning a reference from operator+=",
        "The chain (a += b) += c changes a temporary copy, and a grows less than expected.",
        "T& operator+=(...) { ...; return *this; }",
      ],
    ],
    gercek: [
      "In financial software amounts of money are represented by a class that holds kurus instead of a floating-point number, and calculated with + and +=.",
      "In game and simulation engines position, velocity and force vectors are added and scaled with + and *.",
    ],
    notlar: [
      "In the class Kesir operator+ is defined as a member function and operator<< as a non-member function outside the class.",
      "a = 1/2.",
      "b = 1/3.",
      "a + b becomes the call a.operator+(b). Inside the function pay = 1 × 3 + 1 × 2 = 5 and payda = 2 × 3 = 6 are calculated, and a new Kesir is returned.",
      "c = 5/6. a and b did not change; operator+ is const, so it could not have changed a.",
      'std::cout << c is the call operator<<(std::cout, c); "\\n" is printed with the std::cout that it returns.',
    ],
  },
  "cpp.c14-karsilastirma-uzay-gemisi": {
    baslik: "Comparison and <=> (C++20)",
    ozet: "Learn the C++20 rule for ==, the <=> operator, = default comparisons, and strong versus partial ordering.",
    neden:
      "To sort dates, version numbers or student records you need all of the operators <, <=, >, >=, == and !=. Writing all six one by one is long and easy to get wrong. With the three-way comparison operator <=> (spaceship operator) of C++20 and = default you get all of them in a single line.",
    kullanim:
      "It is used for sorting records by date, comparing version numbers (1.4.2 < 1.10.0), defining types that will be used as keys and checking in tests whether two objects are equal.",
    giris: [
      [
        "== and !=",
        [
          "When bool operator==(const T&) const is defined, the compiler in C++20 writes a != b by itself as !(a == b); no separate function is needed for !=. If you write bool operator==(const T&) const = default;, the compiler generates an equality that compares the members one after the other.",
        ],
      ],
      [
        "The operator <=>",
        [
          "a <=> b tells all three cases with a single comparison: if the result is less than 0, a < b; if it equals 0, they are equal; if it is greater than 0, a > b. The line auto operator<=>(const Tarih&) const = default; generates an order that compares the members in the order of their declaration (first yil, then ay, then gun). A <=> with = default also declares the default ==; so all six operators can be used.",
          "The step-by-step trace compares two dates. bool values are printed by std::cout as 1 and 0.",
        ],
      ],
    ],
    ayrinti: [
      [
        "Using the result directly",
        [
          "The result of <=> is compared with 0. For ints the type of the result is std::strong_ordering. auto lets the compiler find the type, so you do not have to write this long name.",
        ],
      ],
      [
        "strong and partial ordering",
        [
          'For types in which all values can be compared with each other (int, char, std::string) the order is strong (std::strong_ordering). In double, NaN (not a number) is neither less than, greater than nor equal to any number; so the result of <=> for types that contain a double is std::partial_ordering, and a fourth result, "unordered", is possible.',
        ],
        [
          ["Types of the members", "Result of the default <=>", "Meaning"],
          [
            "int, char, std::string",
            "std::strong_ordering",
            "Any two values can be compared; equal ones cannot be told apart.",
          ],
          [
            "double, float",
            "std::partial_ordering",
            "Because of NaN some values cannot be compared.",
          ],
        ],
      ],
      [
        "Your own operator <=>",
        [
          "If you want to sort by one field only, you write <=> yourself: return maas <=> o.maas;. In this case == is not generated by itself; a == b does not compile. If you need equality too, define it separately.",
        ],
      ],
    ],
    terimler: [
      "A comparison that gives less, equal and greater in a single operation.",
      "An operator generated by the compiler with = default that compares the members in order.",
      "An order in which any two values can be compared.",
      "An order in which some values (e.g. NaN) cannot be compared.",
      "An order in which the first member that differs decides the result.",
    ],
    hatalar: [
      [
        "Ignoring the order in which members are declared",
        "The default <=> compares the members in the order of declaration; if gun is declared first, dates are sorted wrongly.",
        "Declare the most important field first (yil, ay, gun).",
      ],
      [
        "Thinking that == comes along when you write your own <=>",
        "Only a <=> with = default also declares equality.",
        "If you have your own <=>, define bool operator==(...) const as well (with = default if it fits).",
      ],
      [
        "Taking the result of <=> for -1, 0, 1",
        "The result is not a number but an ordering type; it can only be compared with 0.",
        "Use it in the form (a <=> b) < 0.",
      ],
      [
        "Not adding #include <compare>",
        "The ordering types (std::strong_ordering) are defined in this header.",
        "Add #include <compare> in files that use <=>.",
      ],
    ],
    gercek: [
      "Package managers find updates by comparing version numbers (major, minor, patch) in order.",
      "Student information systems sort records by class, surname and number; such an order over several fields is written in one line with the default <=>.",
    ],
    notlar: [
      "In Tarih <=> is defined with = default; the members are compared in the order yil, ay, gun.",
      "a = 15.03.2026.",
      "b = 02.11.2026.",
      "The years are equal, so ay decides: 3 < 11. gun is not looked at (even though 15 > 2).",
      "== exists too, thanks to the default <=>; the months differ, so it is false.",
      "bool values are printed as 1 and 0.",
    ],
  },
  "cpp.c15-dosya-islemleri": {
    baslik: "Working with files",
    ozet: "Learn to write with ofstream, read with ifstream, check that a file opened, read line by line and close the file with RAII.",
    neden:
      "When a program closes, everything in its variables is lost. To find marks, stock records or settings again at the next run, the data must be written to a file. In C++ files are read and written with streams, which are used in the same way as std::cout and std::cin.",
    kullanim:
      "Notebooks, saved games, logs of sensor measurements, settings files and simple CSV tables are read and written with file streams.",
    giris: [
      [
        "Writing with ofstream",
        [
          'std::ofstream (output file stream) from #include <fstream> writes to a file. std::ofstream yaz("notlar.txt"); opens the file (creates it if it does not exist, clears its content if it does). Then yaz << 70 << "\\n"; is used just like std::cout.',
        ],
      ],
      [
        "Reading with ifstream and checking that it opened",
        [
          "std::ifstream (input file stream) reads from a file and is used like std::cin: oku >> puan reads a number. If the file is not found or cannot be opened, the stream goes into a failed state; so check with if (!oku) right after opening it.",
          "The loop while (oku >> puan) goes on as long as reading succeeds; it stops when the file ends or something comes that is not a number. The step-by-step trace writes three marks and reads them back.",
        ],
      ],
      [
        "Closing and RAII",
        [
          "When the stream object goes out of scope, its destructor closes the file by itself and writes out the data in the buffer. Tying a resource to the lifetime of an object is called RAII (Resource Acquisition Is Initialization). The { } block in the trace is there to close the output stream before reading. If needed, you can close it earlier with yaz.close().",
        ],
      ],
    ],
    ayrinti: [
      [
        "Reading line by line",
        [
          "std::getline(stream, text) keeps spaces and returns the stream. In a condition a failed read counts as false. If the last line has no line ending, the text that was read is still processed. If the stream has already failed, no new read starts and the text is kept. If a read starts but reaches the end of the file at once, the text has been cleared. Do not assume after the loop that the text is empty.",
          "The examples assume an empty working folder that can be written to and successful file operations. In a real program check the results of opening, writing and closing. In text mode the way line endings are stored on disk can depend on the operating system.",
        ],
      ],
      [
        "Appending",
        [
          'By default std::ofstream writes the file from scratch. To add to the end of existing content, give the mode std::ios::app: std::ofstream ek("gunluk.txt", std::ios::app);',
        ],
      ],
      [
        "A file that does not exist",
        [
          "Trying to read from a file that could not be opened gives no error message, but nothing is read; without a check the program silently produces a wrong result.",
        ],
      ],
    ],
    terimler: [
      "A channel from which data is read or to which it is written in order; std::cout, std::cin and file streams.",
      "The stream used for writing to a file.",
      "The stream used for reading from a file.",
      "Writing by adding to the end of the file.",
      "Taking a resource with an object and releasing it in the destructor.",
    ],
    hatalar: [
      [
        "Not checking whether the file was opened",
        "With a wrong name or missing rights the read fails silently; the results stay zero or old.",
        "Check with if (!akis) right after opening and tell the user.",
      ],
      [
        "Reading with while (!oku.eof())",
        "eof becomes true only after a read has reached the end; the last value may be processed twice.",
        "Use while (oku >> x) or while (std::getline(oku, satir)).",
      ],
      [
        "Opening an ofstream in the default mode when you want to append",
        "The default mode empties the file; the old records are deleted.",
        "Use the mode std::ios::app.",
      ],
      [
        "Reading the same file while the output stream is still open",
        "The data may be waiting in the buffer; the read may see incomplete content.",
        "Close the output stream (end its scope or call close()) and read after that.",
      ],
    ],
    gercek: [
      "Warehouse programs write stock records to text files with one product per line and read them at the start.",
      "Sensor boards add measurements with a time stamp to the end of a log file (ios::app).",
    ],
    notlar: [
      "First three marks are written to the file inside a block; when the block ends, the output stream is closed. Then the same file is read.",
      "The marks are written to the file and not to the screen; nothing appears on the screen.",
      "The block is over: the destructor of yaz closed the file (RAII).",
      "The file was opened, and the check if (!oku) was passed.",
      "The first number was read: 70.",
      "It was added to the sum.",
      "The second number: 85.",
      "toplam = 155.",
      "The third number: 90.",
      "toplam = 245.",
      "The fourth read hit the end of the file; oku >> puan was false and the loop ended.",
      "245 / 3 = 81 (integer division).",
    ],
  },
};
