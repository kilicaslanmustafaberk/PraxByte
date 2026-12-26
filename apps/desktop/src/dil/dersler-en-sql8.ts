/**
 * SQL eğitiminin güvenli değişiklik ve tablo tasarımı derslerinin İngilizce anlatımı (0.9.5). Koşullar dersler-en.ts
 * ile aynıdır: yalnız dil denemesinde yüklenir, bir insan henüz gözden geçirmedi.
 */
import type { DersCevirisi } from "./dersCeviri.ts";

export const DERSLER_EN_SQL8: Record<string, DersCevirisi> = {
  "tsql.t09-where-unutmanin-sonucu": {
    baslik: "What happens when you forget WHERE",
    ozet: "See the accident that changes the whole table and use a safe order of steps.",
    neden:
      "The statement UPDATE Calisan SET Maas = 50000; gives no error. It makes the salary of all employees the same. One of the most expensive mistakes in a database is a forgotten WHERE.",
    kullanim: "Every change made by hand in a live database.",
    giris: [
      [
        "No WHERE means the whole table",
        [
          "SQL Server gives no warning and asks for no confirmation. The statement is valid and changes all six rows.",
        ],
      ],
      [
        "The safe order for a change",
        [
          "1. Run a SELECT with the same WHERE and count the rows. 2. Open a transaction with BEGIN TRANSACTION. 3. Run the UPDATE or DELETE. 4. Compare the number of rows affected. 5. If it is right, write COMMIT, otherwise ROLLBACK.",
        ],
      ],
    ],
    ayrinti: [
      [
        "An incomplete condition is just as dangerous",
        [
          "It is not enough that there is a WHERE. The condition below does not delete order 101 but the rows of all orders greater than 101.",
        ],
      ],
      [
        "The primary key is the safest condition",
        [
          "If you change a single record, write the primary key in the condition. With AdSoyad you may change two people with the same name at once.",
        ],
      ],
      [
        "If no transaction is open",
        [
          "By default SQL Server confirms every statement by itself. Writing ROLLBACK after the statement has finished brings nothing back; you have to return to a backup.",
        ],
      ],
      [
        "Look with the same condition before deleting",
        [
          "Outgoing movements of Ayran that were entered by mistake will be deleted. Before you write DELETE, you run a SELECT with the same WHERE. If you see two rows, DELETE will remove two rows as well.",
          "Then you change only the first line: DELETE is written instead of SELECT …, and FROM and WHERE stay as they are. You do not write the condition again, so a mistake in between is less likely.",
        ],
        [
          ["HareketId", "UrunId", "Miktar"],
          ["2", "1", "-4"],
          ["7", "1", "-6"],
        ],
      ],
    ],
    terimler: [
      "Running a SELECT with the same condition before a change.",
      "Statements that are confirmed or undone together.",
      "Cancelling the changes in an open transaction.",
    ],
    hatalar: [
      [
        "Selecting and running only the first lines of a script",
        "The editor runs the selected text.",
        "If WHERE is outside the selection, the whole table changes. Select the whole statement, and write BEGIN TRANSACTION first.",
      ],
      [
        "Not looking at the number of rows affected",
        "If there is no error, the job is thought to be right.",
        "Compare it with the number you counted with SELECT.",
      ],
      [
        "Not trying an UPDATE with SELECT first",
        "The WHERE condition looks right, so it seems unnecessary.",
        "Run a SELECT with the same WHERE, look at the rows, then turn the SELECT line into UPDATE. Make important changes inside a transaction.",
      ],
    ],
    gercek: [
      "Teams have a second person read a statement that changes live data.",
      "Before critical changes a backup or a copy of the affected rows is made.",
    ],
  },
  "tsql.t09-output-ve-truncate": {
    baslik: "OUTPUT and TRUNCATE",
    ozet: "See the old and new state of the affected rows; compare two ways to empty a table.",
    neden:
      "You updated a thousand records. Instead of querying separately which ones changed and what their old values were, you can ask the statement itself. OUTPUT does this. TRUNCATE empties a table in one go.",
    kullanim:
      "Change logs, reading the identity numbers that were given and emptying test tables.",
    giris: [
      [
        "See the old and the new value together",
        [
          "deleted is the row before the statement, inserted the row after it. With UPDATE both are filled, with INSERT only inserted and with DELETE only deleted.",
        ],
      ],
      [
        "Empty the table",
        [
          "TRUNCATE TABLE removes all rows and sets the IDENTITY counter back to the start. You cannot write WHERE.",
        ],
      ],
    ],
    ayrinti: [
      [
        "The difference between DELETE and TRUNCATE",
        ["Both can empty a table, but they behave differently."],
        [
          ["Property", "DELETE", "TRUNCATE TABLE"],
          ["WHERE", "Can be written", "Cannot be written"],
          [
            "IDENTITY counter",
            "Goes on from where it was",
            "Returns to the start value",
          ],
          ["DELETE trigger", "Runs", "Does not run"],
          [
            "A table that a foreign key points to",
            "Deleted if there is no connected row",
            "Cannot be used",
          ],
          ["ROLLBACK in a transaction", "Undone", "Undone"],
        ],
      ],
      [
        "Storing the output",
        [
          "With OUTPUT … INTO you can write the affected rows to another table. This way you keep a log of changes.",
        ],
      ],
      [
        "Where is OUTPUT written?",
        [
          "In INSERT before VALUES, in UPDATE after SET, in DELETE after FROM and before WHERE.",
        ],
      ],
      [
        "Seeing the old price while raising it",
        [
          "Prices of basic food are raised by 10 percent. After the statement the old price is no longer in the table. OUTPUT gives the old value, which is about to disappear, from deleted and the new one from inserted at the same time.",
          "The number of rows is a check as well. If you expect two products and see eight rows, you forgot the WHERE condition.",
        ],
        [
          ["Ad", "Eski", "Yeni"],
          ["Pirinç", "64.90", "71.39"],
          ["Makarna", "21.50", "23.65"],
        ],
      ],
    ],
    terimler: [
      "The part that returns the rows affected by the statement as a result.",
      "Pseudo tables that show the new and the old state of a row.",
      "A statement that removes all rows of a table and does not accept WHERE.",
    ],
    hatalar: [
      [
        "Thinking that TRUNCATE cannot be undone",
        "It is very fast, so people say that it is not logged.",
        "Inside an open transaction ROLLBACK undoes it. Without a transaction it cannot be undone.",
      ],
      [
        "Using inserted in a DELETE",
        "The two names are mixed up.",
        "Use deleted for the deleted row; it has no new state.",
      ],
      [
        "Trying to write WHERE with TRUNCATE",
        "It is a deleting statement like DELETE.",
        "TRUNCATE removes all rows of the table and takes no condition. To delete a part use DELETE … WHERE.",
      ],
    ],
    gercek: [
      "An app gets the new numbers of orders added in bulk with OUTPUT inserted.SiparisId.",
      "A transfer that runs at night empties a staging table with TRUNCATE and fills it again.",
    ],
  },
  "tsql.t10-create-table": {
    baslik: "CREATE TABLE",
    ozet: "Create a new table with its columns, types and keys.",
    neden:
      "Before you store data, you prepare a place for it. Which columns will there be, which may stay empty and which identifies the row? A well-built table stops most wrong data on the way in.",
    kullanim:
      "When you set up the database of a new app and when you add a new part to an existing system.",
    giris: [
      [
        "Column, type and emptiness",
        [
          "Every line defines a column: its name, its type and whether it accepts NULL. A PRIMARY KEY column must be both unique and filled.",
        ],
      ],
      [
        "Choose the type by the data",
        [
          "The type decides what can go into the column and how much room it takes. Do not use float for money; small rounding errors add up.",
        ],
        [
          ["Data", "Suitable type", "Why?"],
          ["Quantity, number", "int", "Integer"],
          ["Money", "decimal(10,2)", "Stores decimals exactly"],
          ["Turkish text", "nvarchar(n)", "Stores all letters"],
          ["Only the day", "date", "Carries no time"],
          ["Date and time", "datetime2", "Wide range, exact time"],
          ["Yes/no", "bit", "0, 1 or NULL"],
        ],
      ],
    ],
    ayrinti: [
      [
        "What follows the name of the type",
        [
          "IDENTITY(1,1) lets SQL Server give the numbers, starting at 1 and going up by one. UNIQUE prevents the same value from being written a second time. DEFAULT sets the value to use if INSERT gives none. CHECK rejects a value that does not meet the condition in the parentheses. You will see constraints in detail in the next lesson.",
        ],
      ],
      [
        "Creating a database",
        [
          "Tables live in a database. USE chooses the database in which the next statements run. GO is not a T-SQL statement; it tells tools such as SSMS to send the statements up to here as a single batch.",
        ],
      ],
      [
        "Adding a foreign key",
        [
          "REFERENCES requires that the value in the column exists in another table. The table it points to must be created first. If you give the constraint a name, it is easier to read the error message and to change the constraint later.",
        ],
      ],
      [
        "A primary key with two columns",
        [
          "In junction tables two columns together can identify the row: PRIMARY KEY (OgrenciNo, DersId). Then the same student cannot be registered twice for the same course.",
        ],
      ],
      [
        "Product tags: a pair is written once",
        [
          "A product can have many tags and a tag many products. It is not a single column that must not repeat but the pair itself. That is why the primary key is made of two columns.",
          "Number 1 occurs twice and \"soğuk\" occurs twice, and that is no problem. Adding the pair (1, N'soğuk') once more, however, gives a primary key error.",
        ],
        [
          ["UrunId", "Etiket"],
          ["1", "soğuk"],
          ["1", "yöresel"],
          ["7", "soğuk"],
        ],
      ],
    ],
    terimler: [
      "Statements that create, change and delete structures such as tables.",
      "A namespace that groups objects. The default one is dbo.",
      "A column that numbers itself with IDENTITY(start, step).",
    ],
    hatalar: [
      [
        "Making a phone number an int",
        "It consists of digits and is taken for a number.",
        "The leading 0 is lost and long numbers do not fit. Use nvarchar(20); digits you do not calculate with are text.",
      ],
      [
        "Using nvarchar(max) for all texts",
        "Setting a limit seems like extra work.",
        "Choose a sensible upper limit. The limit stops wrong data and makes it easier to create an index.",
      ],
      [
        "Making an amount of money a float",
        "float seems good enough for a number with decimals.",
        "float cannot store many decimal values exactly, and the total may be off by a cent. Choose an exact type such as decimal(10,2) for money.",
      ],
    ],
    gercek: [
      "An events app starts with tables for events, halls and tickets.",
      "Developers keep the table scripts in the source code of the project; the same structure is created again on every computer.",
    ],
  },
  "tsql.t10-check-unique-ve-default": {
    baslik: "CHECK, UNIQUE and DEFAULT",
    ozet: "Let the table itself reject wrong data.",
    neden:
      "A bug in an app may write a negative stock or two members with the same e-mail address. If the rule is in the table, wrong data cannot get in, no matter which program writes it.",
    kullanim: "Price limits, unique e-mail addresses and starting values.",
    giris: [
      [
        "Write the rule in the table",
        [
          "The code cannot repeat, and the price must be greater than zero. If the stock is not given, 0 is used.",
        ],
      ],
      [
        "If a rule is broken",
        [
          "The statement gives an error and none of its rows is written. If you give the constraint a name, you see that name in the message: CONSTRAINT CK_Malzeme_Fiyat CHECK (Fiyat > 0).",
        ],
      ],
    ],
    ayrinti: [
      [
        "CHECK and NULL",
        [
          "CHECK rejects only a row whose result is false. NULL > 0 is unknown, so it is accepted. To prevent an empty value too, add NOT NULL.",
        ],
      ],
      [
        "UNIQUE and NULL",
        [
          "In SQL Server a UNIQUE column accepts only a single NULL. Many other databases allow more than one. If you need several empty e-mail addresses, a filtered unique index is used.",
        ],
      ],
      [
        "When is DEFAULT used?",
        [
          "If the column is not in the list, or if the word DEFAULT is written. If you write NULL explicitly, the default is not used.",
        ],
      ],
      [
        "A rule that looks at more than one column",
        [
          'Rules such as "the end must not be before the start" are written at the level of the table: CONSTRAINT CK_Izin_Tarih CHECK (Bitis >= Baslangic).',
        ],
      ],
      [
        "Three rules in one table",
        [
          "The code of a discount coupon must not repeat, the number of uses left must not become negative, and it counts as 1 if it is not given. When you put the rules in the table, they hold no matter which program adds a record.",
          "In the first row Kalan was not given, so the default value 1 was used. Writing -1 for Kalan breaks the rule CK_Kupon_Kalan, and writing the same code again breaks UQ_Kupon_Kod. You gave them names, so the message shows which rule was broken.",
        ],
        [
          ["KuponId", "Kod", "Kalan"],
          ["1", "KIS10", "1"],
          ["2", "OKUL", "50"],
        ],
      ],
    ],
    terimler: [
      "A condition that the row must meet.",
      "Prevents the same value from being in two rows.",
      "The value written when none is given.",
    ],
    hatalar: [
      [
        "Thinking that CHECK (Fiyat > 0) prevents an empty price as well",
        "The rule is thought to apply to all values.",
        "NULL is accepted. Add NOT NULL.",
      ],
      [
        "Checking the rule only in the app",
        "The form already checks it.",
        "Imports and statements run by hand do not go through the form. Put the constraint in the table too.",
      ],
      [
        "Thinking that DEFAULT also works when NULL is sent",
        "It is seen as giving no value.",
        "NULL is a value given explicitly and is written as it is. DEFAULT is used only if the column is not mentioned in the INSERT at all or DEFAULT is written.",
      ],
    ],
    gercek: [
      "A booking table uses CHECK to prevent a departure date before the arrival date.",
      "The same e-mail address cannot be registered a second time.",
    ],
  },
  "tsql.t10-alter-table-ve-drop": {
    baslik: "ALTER TABLE and DROP",
    ozet: "Change the structure of a table with data without losing any.",
    neden:
      "As an app grows, its tables change too: a phone column is added, a field is widened, an old table is removed. You have to do this without losing the data inside.",
    kullanim: "Updating the database when moving to a new version.",
    giris: [
      [
        "Add a column",
        [
          "Existing rows get NULL in the new column. If you add a NOT NULL column to a table with rows, you must give a DEFAULT as well.",
        ],
      ],
      [
        "DELETE, TRUNCATE and DROP",
        [
          "DELETE deletes rows. TRUNCATE removes all rows. DROP TABLE destroys the table together with its definition; a later SELECT cannot find it.",
        ],
        [
          ["Statement", "Rows", "Table definition"],
          ["DELETE", "Those that meet the condition go", "Stays"],
          ["TRUNCATE TABLE", "All go", "Stays"],
          ["DROP TABLE", "All go", "Goes"],
        ],
      ],
    ],
    ayrinti: [
      [
        "Changing the type of a column",
        [
          "ALTER COLUMN defines the type and the rule for NULL again. Write NULL or NOT NULL explicitly. If the existing data does not fit the new type, the statement gives an error.",
        ],
      ],
      [
        "Adding and removing constraints",
        [
          "If one of the existing rows breaks the rule, the constraint cannot be added; you correct the data first.",
        ],
      ],
      [
        "Deleting a connected table",
        [
          "If a foreign key of another table points to this table, DROP TABLE gives an error. First the table that points to it or the foreign key is removed.",
          "DROP TABLE IF EXISTS Deneme; passes without an error if the table does not exist. It is handy in test scripts.",
        ],
      ],
      [
        "Adding a column to a table with rows",
        [
          "A phone column is added to the table Uye, which has three records. Nobody knows the phone numbers of the existing records, so the column must accept NULL. If you write NOT NULL without a default value, SQL Server rejects the statement: it cannot know what to write in the old rows.",
          'There is a GO between the statement that adds the column and the query that uses it. SQL Server checks the column names before it runs a batch; if both were in the same batch, you would get an "invalid column name" error.',
        ],
        [
          ["UyeId", "AdSoyad", "Telefon"],
          ["1", "Burak Ak", "NULL"],
          ["2", "Selma Ok", "NULL"],
          ["3", "İlker Su", "NULL"],
        ],
      ],
    ],
    terimler: [
      "The statement that changes the columns or constraints of an existing table.",
      "Deletes a table, column or constraint together with its definition.",
      "A script that changes the structure of the database between versions.",
    ],
    hatalar: [
      [
        "Adding a NOT NULL column without a default to a table with rows",
        "The idea is to fill it in new rows.",
        "Old rows break the rule. Give a DEFAULT, or first add it as NULL, fill it and then make it NOT NULL.",
      ],
      [
        "Running DROP TABLE in the wrong database",
        "A table with the same name exists in the test environment too.",
        "First check where you are with SELECT DB_NAME();.",
      ],
      [
        "Shortening a column without thinking: nvarchar(10) instead of nvarchar(100)",
        "New records will be short anyway.",
        "If there is a longer value, ALTER COLUMN gives an error and nothing changes. First find the longest value with MAX(LEN(Ad)).",
      ],
    ],
    gercek: [
      "The migration script that comes with a new version adds a column to the table and fills the old rows.",
      "On a large table a change of type is made during maintenance hours; the table may be locked meanwhile.",
    ],
  },
  "tsql.t10-iliski-turleri-ve-er": {
    baslik: "Relationship types and ER diagrams",
    ozet: "Recognise one-to-one, one-to-many and many-to-many relationships and put the key in the right place.",
    neden:
      "A student has many courses, and a course has many students. You cannot store this correctly with two tables. If you first decide on the kind of relationship on paper, it becomes clear by itself which key goes into which table.",
    kullanim:
      "When you design a new database and when you read an existing schema.",
    giris: [
      [
        'One-to-many: the key goes to the "many" side',
        [
          "A department has many students, and a student is in a single department. That is why the column BolumId is in the table Ogrenci.",
        ],
      ],
      [
        "Many-to-many: create a junction table",
        [
          "DersKaydi stands between student and course. Every row is a match of one student with one course. Information that belongs only to this match, such as the mark, is written in the junction table too.",
        ],
      ],
    ],
    ayrinti: [
      [
        "One-to-one",
        [
          "If an employee has a single company card, the two tables have a one-to-one relationship. UNIQUE is added to the foreign key column, so a second card cannot be written for the same employee. Often one table is enough; reasons for splitting can be privacy or fields that are rarely used.",
        ],
      ],
      [
        "Optional or required?",
        [
          "If the foreign key accepts NULL, the relationship is optional: a sale at the till may have no customer. If it is NOT NULL, every row must be connected to a main record.",
        ],
      ],
      [
        "Reading the diagram",
        [
          'In an ER diagram every box is a table. The "many" end of a line is usually shown with a sign that looks like a crow\'s foot, the "one" end with a short line.',
        ],
      ],
      [
        "Reading the junction table from two sides",
        [
          'DersKaydi is a single table but answers two questions: "Which courses does this student take?" and "How many students take this course?". Below the second one is asked.',
          "Because of the LEFT JOIN the course Sanat Tarihi, which has no registration, stays in the list with 0. If you wrote COUNT(*), the number of this course would be 1, because a course without a match is also a row in the result.",
        ],
        [
          ["Kod", "OgrenciSayisi"],
          ["BIL101", "3"],
          ["MAT101", "4"],
          ["MIM201", "2"],
          ["SEC110", "0"],
        ],
      ],
    ],
    terimler: [
      "A diagram that shows the tables and the relationships between them.",
      "A main record has many children, and every child has a single main record.",
      "Both sides have more than one partner; a junction table is needed.",
    ],
    hatalar: [
      [
        "Adding the columns Ders1, Ders2, Ders3 to the table Ogrenci",
        "Three courses are thought to be enough.",
        "With a fourth course the table changes, and searching for a course becomes hard. Create a junction table.",
      ],
      [
        'Putting the foreign key on the "one" side',
        "It is confused which table is the main one.",
        "Only one number fits in a cell. The key is written on the side that has a single partner (the many side).",
      ],
      [
        "Not preventing the same pair from being written twice in the junction table",
        "Two foreign keys are thought to be enough.",
        "A foreign key only checks that the record exists. To prevent the same student from being registered twice for a course, make the two columns together a primary key or UNIQUE.",
      ],
    ],
    gercek: [
      "Authors and books have a many-to-many relationship; books written together need a junction table.",
      "SiparisDetay between orders and products also carries the quantity and the selling price.",
    ],
  },
  "tsql.t10-normallestirme": {
    baslik: "Normalisation",
    ozet: "Keep each piece of information in one place: 1NF, 2NF and 3NF.",
    neden:
      "If the customer's address is written next to every order, you correct ten separate rows when the customer moves. If you forget one, the database gives two different addresses. Normalisation keeps every piece of information in a single place.",
    kullanim:
      "Moving from a spreadsheet to a database and cleaning up repeated columns.",
    giris: [
      [
        "First step: a single value in a cell (1NF)",
        [
          'A cell such as "Ayran, Makarna" is not a single value. Every product is written in its own row.',
        ],
        [
          ["SiparisId", "Urunler (wrong)", "Correct"],
          ["101", "Ayran, Makarna", "101 – Ayran"],
          ["", "", "101 – Makarna"],
        ],
      ],
      [
        "Second and third step",
        [
          "2NF: columns must depend on the whole key. In a table with the key (SiparisId, UrunId) the product name depends only on UrunId; it goes to the table Urun.",
          "3NF: a column that is not a key must not determine another column. The name of the department in the table Ogrenci is determined by BolumId; it goes to the table Bolum.",
        ],
      ],
    ],
    ayrinti: [
      [
        "An example step by step",
        ["A sales list in a single table is split in three steps."],
        [
          ["Step", "Problem", "Solution"],
          [
            "Start",
            "More than one product in a cell",
            "A separate row for every product",
          ],
          ["1NF", "UrunAd depends only on UrunId", "Table Urun"],
          ["2NF", "MusteriSehir depends on MusteriId", "Table Musteri"],
          [
            "3NF",
            "Every piece of information is in one place",
            "Siparis, SiparisDetay, Urun, Musteri",
          ],
        ],
      ],
      [
        "Why is the selling price still in the detail?",
        [
          "SiparisDetay.BirimFiyat looks like a repetition, but it is not today's price of the product. It is the price at the moment of that sale and must not change when the price of the product changes.",
        ],
      ],
      [
        "Repeating on purpose",
        [
          "In reporting tables some information can be repeated on purpose for speed (denormalisation). This is a decision made after building the correct design first and then looking at measurements.",
        ],
      ],
      [
        "Bringing separated information together again",
        [
          "When the tables are split, the single list that the cashier wants to see is not lost; a JOIN builds it whenever you want. The name of the customer is in one place and the name of the product in another, but in the result they appear side by side.",
          "The name Ayla Demir is written in two rows. This looks like a repetition, but it is repeated only in the result and not in the table. To correct the name, it is enough to change a single row in the table Musteri.",
        ],
        [
          ["SiparisId", "AdSoyad", "Urun", "Adet"],
          ["101", "Ayla Demir", "Ayran", "4"],
          ["101", "Ayla Demir", "Makarna", "2"],
          ["102", "Kaan Yurt", "Pirinç", "1"],
          ["102", "Kaan Yurt", "Ayran", "2"],
        ],
      ],
    ],
    terimler: [
      "Splitting information into the right tables to reduce repetition.",
      "The same information changes in one place and stays old in another.",
      "One value determines another; for example the product number determines the product name.",
    ],
    hatalar: [
      [
        "Putting every column in a separate table",
        "More tables are thought to be better.",
        "Columns that depend on the same key stay together. The aim is to remove repetition and not to increase the number of tables.",
      ],
      [
        "Deleting the price at the moment of sale and using the product price",
        "The price is written in two places.",
        "They are different pieces of information. Old invoices must not change with today's price.",
      ],
      [
        "Keeping a total that can be calculated in a separate column and updating it by hand",
        "Summing it every time seems unnecessary.",
        "If an item changes and the total does not, the two contradict each other. Calculate the total in the query; if you store it for speed, add a rule that keeps it up to date.",
      ],
    ],
    gercek: [
      "An order list kept in a spreadsheet is moved to a database by splitting it into tables for customers and products.",
      "Three different spellings of a city name (Izmir, İzmir, IZMIR) are avoided with a separate table Sehir.",
    ],
  },
};
