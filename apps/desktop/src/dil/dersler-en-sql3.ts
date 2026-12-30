/**
 * SQL eğitiminin tür, anahtar, süzme ve sıralama derslerinin İngilizce anlatımı (0.9.5). Koşullar dersler-en.ts
 * ile aynıdır: yalnız dil denemesinde yüklenir, bir insan henüz gözden geçirmedi. Tablodaki ürün ve şehir
 * adları veridir, çevrilmez.
 */
import type { DersCevirisi } from "./dersCeviri.ts";

export const DERSLER_EN_SQL3: Record<string, DersCevirisi> = {
  "tsql.t00-veri-turleri": {
    baslik: "Data types",
    ozet: "Choose the right type for money, text and dates; write constants correctly.",
    neden:
      "The type of a column decides what can be written there. With the wrong type, money loses its cents, Turkish letters are damaged or dates are not sorted correctly.",
    kullanim:
      "When you design a new table, when you try to understand why a value cannot be written to a column, and when you write a comparison.",
    giris: [
      [
        "Every column has a type",
        [
          "Below, under each column name you see its type and whether it may stay empty. For Fiyat, decimal(10,2) was chosen: 10 digits in total, 2 of them after the point. That is why the value 30 appears as 30.00.",
        ],
      ],
      [
        "Types that are enough to start with",
        ["SQL Server has many types. In the basic lessons we will use these:"],
        [
          ["Type", "What for?", "Example"],
          ["int", "Whole number: id, quantity", "40"],
          ["decimal(10,2)", "Exact number with decimals: money", "12.50"],
          [
            "nvarchar(40)",
            "Text of up to 40 units; Turkish letters are kept",
            "N'Çamaşır suyu'",
          ],
          ["date", "Date only", "'2027-01-15'"],
          ["bit", "0, 1 or NULL: is it there or not?", "1"],
        ],
      ],
    ],
    ayrinti: [
      [
        "The letter N before text",
        [
          "The N in N'Şişe' says that the text is Unicode. Without N the text is first converted to the code page of the database; letters that are not in this code page may change. Make a habit of writing N when you work with an nvarchar column.",
          "Text is written in single quotes. If there is an apostrophe inside the text, it is written twice: N'Ali''nin defteri'.",
        ],
      ],
      [
        "Why not float for money?",
        [
          "float holds an approximate value; it may not be able to store a number like 0.1 exactly. decimal stores the given digits exactly. Use decimal for values that must be exact, such as money, averages and rates.",
        ],
      ],
      [
        "The limits of the integer types",
        [
          "A small type takes less space, but its range is narrow too. If you are not sure, int is a good start.",
        ],
        [
          ["Type", "Range"],
          ["tinyint", "0 to 255"],
          ["smallint", "-32,768 to 32,767"],
          ["int", "about -2.1 billion to 2.1 billion"],
        ],
      ],
      [
        "Not everything made of digits is a number",
        [
          "When you choose the type, ask yourself: will I add these values or take their average? If the answer is no, the value can be text even though it consists of digits.",
          "A postcode is a good example. If you write 06100 to an int column, the zero at the start is lost and 6100 is left.",
        ],
        [
          ["Information", "Suitable type", "Why?"],
          [
            "Postcode",
            "nchar(5)",
            "The zero at the start is kept, no calculation",
          ],
          ["Phone", "nvarchar(20)", "May contain + and spaces"],
          ["Number of products", "int", "Added and counted"],
          ["Price", "decimal(10,2)", "Cents are stored exactly"],
          ["Date of birth", "date", "Sorted correctly, days can be counted"],
          ["Is the membership active?", "bit", "Two states are enough"],
        ],
      ],
    ],
    terimler: [
      "A rule that says which values a column accepts.",
      "The number of digits after the point in a decimal.",
      "The total number of digits in a decimal.",
      "A value written directly in the query: 25, N'Süt', '2027-01-15'.",
    ],
    hatalar: [
      [
        "Writing a date without quotes: 2027-01-15",
        "SQL Server takes this as two subtractions: 2027 minus 1 minus 15.",
        "Write a date in single quotes in year-month-day order: '2027-01-15'.",
      ],
      [
        "Making a money column int",
        "An integer type cannot store cents.",
        "Choose a type with a fixed number of decimals, such as decimal(10,2).",
      ],
      [
        "Using a comma as the decimal separator: 12,50",
        "Turkish uses a comma, but in T-SQL a comma separates values.",
        "Always use a point in a query: 12.50.",
      ],
    ],
    gercek: [
      "A phone number consists of digits but is stored as text: the 0 at the start would be lost in a number, and nobody adds up phone numbers.",
      "If birthdays are kept as text, “3.12.2004” and “14.1.2003” are sorted letter by letter, not by date. The date type has no such problem.",
    ],
  },
  "tsql.t00-birincil-anahtar": {
    baslik: "Primary key",
    ozet: "Identify each row on its own without mixing up two records with the same name.",
    neden:
      "Two students may have the same name. To correct the mark of one without damaging the other, you need a value that points to each row alone.",
    kullanim:
      "A student number, an order number and a product code act as a primary key. Updating, deleting and connecting tables rely on this value.",
    giris: [
      [
        "Which one is it?",
        [
          "Two students in the table have the same first name. So the Ad column cannot point to one student alone. OgrenciNo is different in every row; when we say 106, only one student is meant.",
          "The PK label shows that the OgrenciNo column is the primary key.",
        ],
      ],
      [
        "The two rules of a primary key",
        [
          "The value of a primary key cannot repeat and cannot be NULL. SQL Server enforces the rule: if you try to add a second student with number 103, the record is refused.",
          "A table has only one primary key. This key may consist of a single column or of several columns that are unique together.",
        ],
      ],
    ],
    ayrinti: [
      [
        "A key made of several columns",
        [
          "Think of order lines: one order has many products, and one product is in many orders. SiparisId repeats on its own, and so does UrunId. The two together (SiparisId, UrunId) do not repeat. These two columns together can be the primary key.",
        ],
        [
          ["SiparisId (PK)", "UrunId (PK)", "Adet"],
          ["1", "3", "2"],
          ["1", "7", "1"],
          ["2", "3", "5"],
        ],
      ],
      [
        "A number or a real property?",
        [
          "Most tables use a number without meaning (such as UrunId). An e-mail or phone number can also be unique, but it may change. Since the primary key is also written in other tables, choosing a value that does not change makes things easier.",
          "When a primary key is defined, SQL Server also creates a unique index for these columns. That is why searching by key is fast.",
        ],
      ],
    ],
    terimler: [
      "The column or columns that identify each row of a table. It cannot repeat and cannot be NULL.",
      "The same value not appearing a second time.",
      "A key formed by several columns together.",
    ],
    hatalar: [
      [
        "Choosing the Ad column as key because there are no repeats in today's data",
        "The rule is chosen for all rows that may be added later, not for today's rows.",
        "Ask: could a second record with the same name come tomorrow? If so, that column cannot be the key.",
      ],
      [
        "Giving a deleted number to a new record",
        "People think the numbers must have no gaps.",
        "Gaps are not a problem. The old number may appear in other records or reports.",
      ],
      [
        "Making a national id or phone number the primary key",
        "It looks suitable because everyone has a different one.",
        "These values are personal, sometimes unknown and sometimes change. Choose a number without meaning and keep the phone in a separate column.",
      ],
    ],
    gercek: [
      "A tracking number points to one parcel; the recipient's name does not, because the same person may receive many parcels.",
      "Customer service asks for your order number, not your name; that is how it finds the one row it is looking for.",
    ],
  },
  "tsql.t00-yabanci-anahtar": {
    baslik: "Foreign keys and relationships",
    ozet: "Follow which record of another table a number in a row points to.",
    neden:
      "A student's department is written in the Ogrenci table only as a number. The foreign key makes sure that this number points to a department that really exists.",
    kullanim:
      "In the links between order and customer, product and category, book and the member who borrowed it.",
    giris: [
      [
        "Follow the number",
        [
          "BolumId in the Ogrenci table is a foreign key. Its value is looked up in the BolumId column of the Bolum table. Walk through the students with the “Next row” button and see which department is shown on the right.",
        ],
      ],
      [
        "One department, many students",
        [
          "Computer Engineering is one row, but three students point to it. This is called a one-to-many relationship. No student points to the Philosophy department yet; that is a valid state too.",
          "The foreign key is in the table on the “many” side: each student row has room for a single department number.",
        ],
      ],
    ],
    ayrinti: [
      [
        "What does SQL Server check?",
        [
          "If the foreign key rule is defined, a student with BolumId = 9 cannot be added, because there is no department 9. With the default setting, a department that has students cannot be deleted either.",
          "If the foreign key column accepts NULL, it can be left empty. In the Urun table the KategoriId of the row “Bez çanta” is NULL: the product exists, but its category has not been set.",
        ],
      ],
      [
        "Many-to-many relationship",
        [
          "A student takes many courses, and a course is taken by many students. This cannot be built with two tables; a third table is added, in which every row says “this student takes this course”. This table has two foreign keys.",
        ],
        [
          ["OgrenciNo (FK)", "DersKodu (FK)"],
          ["101", "MAT101"],
          ["101", "BIL102"],
          ["103", "MAT101"],
        ],
      ],
      [
        "Four requests, four decisions",
        [
          "MusteriId in the Siparis table points to the Musteri table and accepts NULL. For every request SQL Server looks at one thing: would a number be left pointing to nothing after the operation?",
          "Customer 1 has orders, customer 4 has none. That is why the two delete requests end differently.",
        ],
        [
          ["Request", "Decision", "Why?"],
          ["Add an order with MusteriId = 99", "Refused", "There is no 99"],
          [
            "Add an order with MusteriId = NULL",
            "Accepted",
            "It may be left empty",
          ],
          ["Delete customer 1", "Refused", "It has orders"],
          ["Delete customer 4", "Accepted", "No row points to it"],
        ],
      ],
    ],
    terimler: [
      "A column that points to the key in another table.",
      "Two tables being linked by a common value.",
      "Many rows in one table being linked to a single row in the other.",
    ],
    hatalar: [
      [
        "Thinking that a foreign key cannot repeat",
        "It is mixed up with the rule of the primary key.",
        "A primary key is unique in its own table. A foreign key may repeat: three students have the same department.",
      ],
      [
        "Writing the department name again in every student row",
        "It looks easier to read.",
        "Keep the number and leave the name in the Bolum table. You will see how to show both tables together in the topic JOIN.",
      ],
      [
        "Trying to delete a department with students first",
        "The department looks like an independent row in its own table.",
        "SQL Server refuses, because the student rows would be left without an owner. First move the students to another department or remove their links.",
      ],
    ],
    gercek: [
      "In an online shop an order row holds the customer's number, not the name. When the customer changes their surname, old orders show the new name too.",
      "A library gets an error when it tries to delete a member who still has books; so there is never a book nobody can trace.",
    ],
  },
  "tsql.t00-sql-ve-araclar": {
    baslik: "SQL, T-SQL, SQL Server, SSMS and MySQL",
    ozet: "Tell the language, the server and the tool apart; recognise a query written for MySQL.",
    neden:
      "The names SQL, T-SQL, SQL Server, SSMS and MySQL are often mixed up. If you know which is a language and which is a program, you look at the right documentation and use the right syntax.",
    kullanim:
      "When you want to know why a query from the internet does not work, when you read a job advert, or when you install software.",
    giris: [
      [
        "Language, server and tool",
        [
          "SQL is a language. T-SQL is the form of SQL that SQL Server understands. SQL Server is the server that runs the query. SSMS is the window in which you write the query and see the result.",
          "A comparison: SSMS is the telephone, T-SQL the language you speak, and SQL Server the clerk at the other end. If you change the telephone, the clerk and the language stay the same.",
        ],
        [
          ["Name", "What is it?", "What does it do?"],
          ["SQL", "Standard language", "Sets the general rules of a query"],
          [
            "T-SQL",
            "Microsoft dialect",
            "The language you will write in these lessons",
          ],
          [
            "SQL Server",
            "Database management system",
            "Stores the data, runs the query",
          ],
          [
            "SSMS",
            "Tool",
            "Connects to the server, sends the query, shows the result",
          ],
          ["MySQL", "Another management system", "Uses its own SQL dialect"],
        ],
      ],
      [
        "The first query",
        [
          "Below are a T-SQL query and its expected result. It reads “show the Ad column from the Kategori table”. You will learn the syntax piece by piece in the next module.",
        ],
      ],
    ],
    ayrinti: [
      [
        "Common differences between MySQL and SQL Server",
        [
          "The basic syntax is the same in both: SELECT names the columns, FROM the table, WHERE the row condition and ORDER BY the order. You do not need to memorise these now; each has its own lesson. The differences are mostly in the helper syntax. If you see LIMIT or a backtick (`) in a query from the internet, it was probably written for MySQL.",
        ],
        [
          ["Job", "SQL Server (T-SQL)", "MySQL"],
          [
            "Taking the first 3 rows",
            "SELECT TOP (3) Ad …",
            "SELECT Ad … LIMIT 3",
          ],
          ["A name with a space", "[Son Kullanma]", "`Son Kullanma`"],
          [
            "Official documentation",
            "Microsoft Learn",
            "MySQL Reference Manual",
          ],
        ],
      ],
      [
        "What does PraxByte do?",
        [
          "The tables and results in the lessons were prepared for the lesson. The SQL lab uses SQLite and points out where it differs from T-SQL. If SQL Server LocalDB is installed on your computer, you can also try your queries on a real SQL Server; PraxByte does not install it for you.",
        ],
      ],
    ],
    terimler: [
      "The standard language for writing queries to relational databases.",
      "The SQL dialect used in Microsoft products; it contains features beyond the standard.",
      "A program for connecting to SQL Server, writing queries and managing it.",
      "The form of a language that belongs to one product.",
    ],
    hatalar: [
      [
        "Thinking that installing SSMS installs SQL Server",
        "Their names are very similar.",
        "SSMS is only the tool that connects. It needs a SQL Server to connect to.",
      ],
      [
        "Running a query written for MySQL in SQL Server",
        "Both are called “SQL” for short.",
        "Use TOP instead of LIMIT and square brackets instead of backticks. If you are not sure, look at the product's own documentation.",
      ],
      [
        "Thinking that SQL runs step by step like C++",
        "The commands are read from top to bottom.",
        "A SELECT describes which result you want; the server chooses how to reach the rows. Write the result you want, not the steps.",
      ],
    ],
    gercek: [
      "In a company both the accounting program and the reporting tool can connect to the same SQL Server. The tools change, the data stays in the same place.",
      "A job advert that asks for T-SQL means a team that uses SQL Server. The basics of SQL are the same; the differences between dialects are quick to learn.",
    ],
  },
  "tsql.t01-hesap-ve-takma-ad": {
    baslik: "Computed columns and aliases",
    ozet: "Calculate in a query and give the result a clear heading.",
    neden:
      "The information you want is not always ready in the table. You can calculate the price with VAT or the yearly salary in the query and show it under a clear heading.",
    kullanim:
      "In price lists, salary reports and output whose headings must be clearer than the column names.",
    giris: [
      [
        "Calculating inside SELECT",
        [
          "You can write an operation next to a column name: + adds, - subtracts, * multiplies, / divides. The calculation is done separately for each row.",
          "The word AS gives a name to the column in the result. Without a name, the heading of the calculated column stays empty.",
        ],
      ],
      [
        "The value in the table does not change",
        [
          "Writing Fiyat * 1.20 does not raise the prices. The calculation appears only in the result. Changing the table needs the UPDATE command; you will see it in the module on changing data.",
        ],
      ],
    ],
    ayrinti: [
      [
        "Why does it say 15.0000?",
        [
          "Fiyat is a decimal with two decimal places. The constant 1.20 has two as well. In a multiplication SQL Server adds these up: the result has four. 12.50 * 1.20 appears as 15.0000. The value is the same as 15, only the number of digits shown is different.",
          "In addition and subtraction, the number with more decimal places decides.",
        ],
        [
          ["Operation", "Result"],
          ["12.50 * 1.20", "15.0000"],
          ["12.50 + 5", "17.50"],
          ["40 + 10", "50"],
        ],
      ],
      [
        "Integer division",
        [
          "If two whole numbers are divided, the result is a whole number too and the fraction is dropped: 7 / 2 gives 3. If you need the fraction, write one side with a decimal: 7 / 2.0. It is the same idea as integer division in the C++ lesson.",
        ],
      ],
      [
        "Where can an alias be used?",
        [
          "First two new words: WHERE Fiyat > 50 keeps only the rows whose price is above 50. ORDER BY Fiyat sorts the result by price. Knowing them is enough for this lesson; the details are in modules T02 and T03.",
          "SQL Server processes a query logically in this order: FROM, WHERE, SELECT, ORDER BY. The alias is born in the SELECT step. So it cannot be used in WHERE but can be used in ORDER BY.",
          "If you want a space in the alias, use square brackets: AS [Yearly salary].",
        ],
      ],
      [
        "If a value in the calculation is missing",
        [
          "The midterm and final are added. The final of record 3 has not been entered yet: 40 + NULL gives NULL, not 40. The record stays in the result but its total is empty.",
          "This is not an error; SQL does not make up a total from a number it does not know. If you want an empty mark to count as 0, you must say so clearly. You will see how in the topic COALESCE.",
        ],
        [
          ["KayitId", "Vize", "Final", "Toplam"],
          ["1", "70", "80", "150"],
          ["2", "55", "60", "115"],
          ["3", "40", "NULL", "NULL"],
          ["4", "90", "85", "175"],
          ["5", "70", "75", "145"],
          ["6", "65", "70", "135"],
          ["7", "88", "92", "180"],
          ["8", "35", "50", "85"],
          ["9", "NULL", "NULL", "NULL"],
        ],
      ],
    ],
    terimler: [
      "A temporary name given with AS to a column in the result.",
      "Something that is calculated and gives a single value: Fiyat * 1.20.",
    ],
    hatalar: [
      [
        "Using an alias in WHERE: WHERE KdvliFiyat > 50",
        "WHERE is processed before the SELECT step; the alias does not exist yet.",
        "Write the calculation again in WHERE: WHERE Fiyat * 1.20 > 50.",
      ],
      [
        "Writing Fiyat * 0.20 for an increase of 20 percent",
        "This gives only the amount of the increase.",
        "Write Fiyat * 1.20 for the new price.",
      ],
      [
        "Writing an alias with a space as it is: AS Kdvli Fiyat",
        "A heading with a space is wanted on the screen.",
        "SQL Server takes the first word as the name and gives a syntax error at the second. Write KdvliFiyat or use square brackets: [Kdvli Fiyat].",
      ],
    ],
    gercek: [
      "An accounting report calculates the amount with VAT from the net amount in the table; there is no need to store both.",
      "An application may want a readable heading while the name in the table is UrunId. AS closes this gap.",
    ],
  },
  "tsql.t01-distinct": {
    baslik: "Removing duplicates with DISTINCT",
    ozet: "List the different values; see what changes with two columns.",
    neden:
      "A list that shows the same name three times is not a good answer to “which authors are in our library?”. DISTINCT reduces repeated result rows to one.",
    kullanim:
      "When filling choice lists such as city, author and category, and for the question “how many different values are there?”.",
    giris: [
      [
        "Remove the repeats",
        [
          "The Kitap table has six books but four different authors. DISTINCT is written right after the word SELECT.",
        ],
      ],
      [
        "It looks at the whole row",
        [
          "If you choose more than one column, DISTINCT looks at all of them together. Below, Selin Acar appears twice because the years are different. Only rows whose chosen columns are all the same count as repeats.",
        ],
      ],
    ],
    ayrinti: [
      [
        "NULL values in DISTINCT",
        [
          "In a comparison two NULLs do not count as equal, but DISTINCT treats them as the same. If there are several NULLs, a single NULL row is left in the result.",
        ],
      ],
      [
        "The order of the result",
        [
          "With DISTINCT the result sometimes looks sorted. Do not rely on it: the order is guaranteed only when you write ORDER BY. On this screen the results are shown in the order in which they first appear in the source table.",
        ],
      ],
      [
        "When is a repeat unnecessary?",
        [
          "Let us read the same list with two questions. For “which cities do our customers live in?” writing Ankara twice is unnecessary; use DISTINCT. For “what is the city of each customer?” the repeat is information; with DISTINCT a customer would seem to be missing.",
          "The customer without a city also stays in the result as a single NULL row. If you do not want it, add WHERE Sehir IS NOT NULL. WHERE filters rows, ORDER BY sorts the result; both are covered in later modules.",
        ],
        [["Sehir"], ["Ankara"], ["Bursa"], ["İzmir"]],
      ],
    ],
    terimler: [
      "Leaves only one of the rows in the result that are exactly the same.",
    ],
    hatalar: [
      [
        "Thinking that DISTINCT affects only the first column",
        "It is written right before the first column.",
        "DISTINCT applies to the whole row. If you want only the different authors, choose only the Yazar column.",
      ],
      [
        "Adding DISTINCT to every query out of habit",
        "It hides repeats quickly.",
        "An unexpected repeat usually points to a mistake in the query. First find the reason for the repeat.",
      ],
      [
        "Adding the id column to tell repeated rows apart and still writing DISTINCT",
        "People think DISTINCT always reduces the number of rows.",
        "UrunId is different in every row; all rows are unique already and none is dropped. Choose only the columns you want to see without repeats.",
      ],
    ],
    gercek: [
      "The “choose a city” list of a shopping site consists of the different cities in the address table.",
      "It also helps in finding bad data: if one city appears in three spellings on separate rows, the records are not tidy.",
    ],
  },
  "tsql.t02-and-or-not": {
    baslik: "AND, OR and NOT",
    ozet: "Combine conditions and see how parentheses change the result.",
    neden:
      "Real requests rarely consist of one condition: “drinks that are in stock” or “students in Ankara or Izmir”. AND, OR and NOT join conditions together.",
    kullanim:
      "On search screens where several filters are chosen together, and in reports.",
    giris: [
      [
        "AND narrows, OR widens",
        [
          "With AND every new condition narrows the result: the row must meet all of them. With OR every new condition can widen the result: meeting one is enough.",
        ],
      ],
      [
        "NOT first, then AND, OR last",
        [
          "Without parentheses AND is applied before OR. It is like multiplication before addition in mathematics. Write parentheses in mixed conditions; you get the right result and the reader understands what you mean.",
        ],
      ],
    ],
    ayrinti: [
      [
        "What the parentheses change",
        [
          "If you remove the parentheses from the query above, the condition reads: those who live in Ankara (whatever their year) or those who live in Izmir and are at least in year 2. The same words, a different question.",
        ],
      ],
      [
        "Three-valued logic",
        [
          "Because of NULL, one of the conditions may be “unknown”. For AND, if one side is false the result is certainly false. For OR, if one side is true the result is certainly true. In the other cases it stays unknown.",
        ],
        [
          ["A", "B", "A AND B", "A OR B"],
          ["true", "true", "true", "true"],
          ["true", "false", "false", "true"],
          ["false", "false", "false", "false"],
          ["true", "unknown", "unknown", "true"],
          ["false", "unknown", "false", "unknown"],
        ],
      ],
      [
        "Taking the opposite with NOT",
        [
          "NOT (Sehir = N'Ankara') and Sehir <> N'Ankara' return the same rows. A student whose city is NULL is dropped in both, because the opposite of unknown is unknown too.",
        ],
      ],
      [
        "The price of forgotten parentheses",
        [
          "The request is: a drink or a cleaning product, and it must be in stock. AND is processed before OR. Without parentheses the condition reads “drinks, or cleaning products that are in stock”, and Maden suyu, which is out of stock, comes too.",
          "There is no error message, only one extra row. Write parentheses wherever you use AND and OR together; even when they are not needed, they tell the reader what you want.",
        ],
        [
          ["UrunId", "Ad", "Stok"],
          ["1", "Ayran", "40"],
          ["5", "Sıvı sabun", "12"],
          ["7", "Süt", "18"],
        ],
      ],
    ],
    terimler: [
      "True if both conditions are true.",
      "True if at least one of the conditions is true.",
      "Turns true into false and false into true; unknown stays the same.",
      "Which operator is applied first when there are no parentheses.",
    ],
    hatalar: [
      [
        "Writing WHERE Sehir = N'Ankara' OR N'İzmir'",
        "In speech we do not repeat the column.",
        "Every condition is written in full: Sehir = N'Ankara' OR Sehir = N'İzmir'.",
      ],
      [
        "Using AND for “those in Ankara and Izmir”",
        "The word “and” in everyday language is misleading.",
        "A student's city cannot be both at once. If meeting one is enough, you need OR.",
      ],
      [
        "Leaving out parentheses in a mixed condition",
        "It is thought to be read from left to right.",
        "AND is applied first. If OR and AND are together, write parentheses.",
      ],
    ],
    gercek: [
      "When “red” and “blue” are ticked on a shopping site, the two are joined with OR; colour and size are joined with AND.",
      "In “orders that are urgent or late but not cancelled”, forgetting the parentheses puts cancelled urgent orders in the list as well.",
    ],
  },
  "tsql.t02-in-between": {
    baslik: "IN and BETWEEN",
    ozet: "Write lists and ranges briefly; remember that the limits are included.",
    neden:
      "Joining three equalities with OR for “Ankara, Izmir or Bursa” is long. IN and BETWEEN write the same request in a short and readable way.",
    kullanim:
      "In filters where several categories are chosen, and for price and date ranges.",
    giris: [
      [
        "IN: is it in the list?",
        [
          "The values are written in parentheses, separated by commas. A row that equals any of them is returned.",
        ],
      ],
      [
        "BETWEEN: is it in the range?",
        [
          "BETWEEN 20 AND 40 means “20 and above, and at the same time 40 and below”. Both limits are inside the range. The AND here separates two limits, not two conditions.",
        ],
      ],
    ],
    ayrinti: [
      [
        "Spellings with the same meaning",
        [
          "IN is short for OR, and BETWEEN is short for two comparisons. The result is the same and it is easier to read.",
        ],
        [
          ["Short", "Long"],
          ["Sinif IN (1, 3)", "Sinif = 1 OR Sinif = 3"],
          ["Stok BETWEEN 10 AND 20", "Stok >= 10 AND Stok <= 20"],
          ["Sinif NOT IN (1, 3)", "Sinif <> 1 AND Sinif <> 3"],
        ],
      ],
      [
        "The NOT IN and NULL trap",
        [
          "If the list contains NULL, NOT IN returns no rows. The answer to “is this value different from an unknown value?” is always unknown. You do not write NULL in the list by hand, but it can happen when the list comes from another query.",
        ],
      ],
      [
        "Dates that contain a time",
        [
          "BETWEEN '2027-01-01' AND '2027-01-31' gives the whole of January in a date column, which holds only the day. If the column also holds the time (datetime2), the second limit is 31 January 00:00 and that day's sales are missed. In this case write >= '2027-01-01' AND < '2027-02-01'.",
        ],
      ],
      [
        "The orders of one month",
        [
          "BETWEEN includes both ends. Since the type of the Tarih column is date, all days between 1 and 30 November come.",
          "If the column also held the time (datetime2), an order at 14:00 on 30 November would be left out, because '2026-11-30' means midnight. Then Tarih >= '2026-11-01' AND Tarih < '2026-12-01' is safe, and it gives the same result in a date column. The ORDER BY at the end sorts the result by date; it is covered in module T03.",
        ],
        [
          ["SiparisId", "Tarih"],
          ["101", "2026-11-02"],
          ["102", "2026-11-05"],
          ["103", "2026-11-20"],
        ],
      ],
    ],
    terimler: [
      "Looks at whether the value is in the given list.",
      "Looks at whether the value is between two limits; the limits are included.",
    ],
    hatalar: [
      [
        "Writing the limits the wrong way round: BETWEEN 40 AND 20",
        "The range is thought to work both ways.",
        "The smaller limit comes first, then the larger. The other way round, no value meets both conditions and the result is empty.",
      ],
      [
        "Thinking that the BETWEEN limits are left out",
        "The everyday word “between” is not clear.",
        "In T-SQL the limits are included. To leave them out use > and <.",
      ],
      [
        "Writing Sehir = N'Ankara' OR N'İzmir' instead of IN",
        "In speech we say “Ankara or Izmir”.",
        "There must be a full condition on both sides of OR; this spelling gives an error. Write Sehir IN (N'Ankara', N'İzmir') or two separate equalities.",
      ],
    ],
    gercek: [
      "The filter “phones between 1000 and 2000 lira” is written with BETWEEN.",
      "When a month is chosen in a report, its first and last days are given as limits.",
    ],
  },
  "tsql.t02-like": {
    baslik: "Searching text with LIKE",
    ozet: "If you know only part of the text, search with a pattern.",
    neden:
      "A user may not know the full name of a product. LIKE finds the matching rows when only part of the text is known.",
    kullanim:
      "For search boxes, a list of “names that start with S”, and e-mail addresses with a certain ending.",
    giris: [
      [
        "The percent sign: zero or more characters",
        [
          "The % sign says that any text may come in its place; no character at all is fine too. N'S%' means “starts with S”, N'%suyu' “ends with suyu” and N'%an%' “contains an”.",
        ],
      ],
      [
        "The underscore: exactly one character",
        [
          "The _ sign stands for exactly one character. The pattern N'S_t' matches “Süt” and “Set” but not “Suat”.",
        ],
      ],
    ],
    ayrinti: [
      [
        "A set of letters",
        [
          "Square brackets list the letters allowed for a single character. N'[KS]%' finds those that start with K or S. [^KS] means anything except these letters. This spelling belongs to the T-SQL dialect.",
        ],
      ],
      [
        "Searching for the sign itself",
        [
          "If you are really looking for % in the text, put it in square brackets: N'%[%]%'. You can also choose an escape character with the word ESCAPE.",
        ],
      ],
      [
        "Upper and lower case, and speed",
        [
          "Whether case matters depends on the collation setting; the training database ignores case. In a Turkish collation the dotted i matches the dotted capital and the dotless one the dotless capital; the two pairs do not match each other.",
          "If the pattern starts with %, SQL Server usually has to look at every row. It makes no difference in small tables but is slow with millions of rows.",
        ],
      ],
      [
        "Searching the middle of a text",
        [
          "With % on both sides, the piece is found wherever it is in the text. “Sıvı sabun” is not in the list: it contains s and u, but not “su” side by side.",
          "For the opposite you write NOT LIKE. Then a row whose name is NULL does not come either; for an unknown text LIKE says neither true nor false.",
        ],
        [
          ["UrunId", "Ad"],
          ["2", "Maden suyu"],
          ["6", "Çamaşır suyu"],
        ],
      ],
    ],
    terimler: [
      "Text that describes the shape of what you are looking for.",
      "A sign that stands for other characters in a pattern: % and _.",
    ],
    hatalar: [
      [
        "Using % with = instead of LIKE: Ad = N'S%'",
        "The wildcard is thought to work everywhere.",
        "The = sign treats % as plain text. A pattern needs LIKE.",
      ],
      [
        "Forgetting the percent sign: Ad LIKE N'Deniz'",
        "LIKE is thought to mean “contains” by itself.",
        "Without a wildcard the whole text must match. For “starts with Deniz” write N'Deniz%'.",
      ],
      [
        "Searching for a text that contains % directly with LIKE '%50%%'",
        "The percent sign is thought to be a normal character.",
        "% always means “any text”. Search for a real percent sign with square brackets: LIKE N'%50[%]%'.",
      ],
    ],
    gercek: [
      "When you type the first letters of a surname in your contacts and all matching surnames appear, it is like a pattern that ends with %.",
      "To find the employees of an organisation by the end of their e-mail address, N'%@ornek.test' is used.",
    ],
  },
  "tsql.t03-order-by": {
    baslik: "Sorting with ORDER BY",
    ozet: "Arrange the result by one or two criteria.",
    neden:
      "You want to see a price list from cheap to expensive and news from new to old. If the query says nothing about the order, SQL Server does not promise one.",
    kullanim:
      "Lists, reports, tables with sortable headings, and requests for “the newest” or “the most expensive”.",
    giris: [
      [
        "It is written at the end of the query",
        [
          "ORDER BY comes last. If you give no direction, it sorts from small to large. For the opposite, write DESC next to the column.",
        ],
      ],
      [
        "A second criterion for ties",
        [
          "Two products, rice and bleach, have the same price. The query above breaks this tie by name. The second criterion matters only when the first is equal.",
          "DESC affects only the column it stands next to. In ORDER BY Fiyat DESC, Ad the price is descending and the name ascending.",
        ],
      ],
    ],
    ayrinti: [
      [
        "Without a sort the order is not guaranteed",
        [
          "Today the rows may seem to come in the order in which they were added. This can change when a new index is added or the table grows. If the order matters, write ORDER BY.",
        ],
      ],
      [
        "Where does NULL stand?",
        [
          "When sorting, SQL Server treats NULL as the smallest value: it appears first in ascending order and last in descending order.",
        ],
      ],
      [
        "The order of Turkish letters",
        [
          "The collation decides the order of text. Turkish_CI_AS sorts by the Turkish alphabet: C-cedilla comes between C and D, and the dotted I after the dotless I. In another collation the order may differ.",
        ],
      ],
      [
        "A second column that breaks the tie",
        [
          "Pirinç and Çamaşır suyu have the same price. If you sort only by price, the order of the two is not defined; it is not guaranteed to be the same every time the query runs. Adding UrunId as a second criterion makes the result certain.",
          "DESC affects only the column where it is written. Below, the price goes from large to small, and equal prices are sorted by number from small to large.",
        ],
        [
          ["UrunId", "Ad"],
          ["3", "Pirinç"],
          ["6", "Çamaşır suyu"],
          ["5", "Sıvı sabun"],
          ["7", "Süt"],
        ],
      ],
    ],
    terimler: [
      "Puts the result rows in order by the given columns.",
      "From small to large, from A to Z, from old to new. It applies if nothing is written.",
      "From large to small, from Z to A, from new to old.",
    ],
    hatalar: [
      [
        "Writing ORDER BY Fiyat, Ad DESC and expecting both to be descending",
        "DESC is at the end, so it seems to affect everything.",
        "Write it for each column: ORDER BY Fiyat DESC, Ad DESC.",
      ],
      [
        "Writing the ORDER BY line before the WHERE line",
        "Sorting is thought to come first.",
        "The written order is: SELECT, FROM, WHERE, ORDER BY.",
      ],
      [
        "Sorting numbers stored as text and expecting 9, 10, 100",
        "The values consist of digits.",
        "Text is compared character by character from the left: 10, 100, 9. Store numbers in a number type.",
      ],
    ],
    gercek: [
      "Bank account movements are listed from new to old; for two transactions in the same second, the transaction number is the second criterion.",
      "A class list is sorted by surname first, then by first name.",
    ],
  },
  "tsql.t03-top": {
    baslik: "First rows with TOP",
    ozet: "Write “the three most expensive products” correctly; see what happens with ties.",
    neden:
      "For “the three most expensive products” you do not need to download the whole list and choose yourself. TOP takes only the first rows of the result.",
    kullanim:
      "Best sellers, the last five orders, the three highest marks, and a quick look at a large table.",
    giris: [
      [
        "Sort first, then take",
        [
          "TOP (3) takes the first three rows of the sorted result. The number is written in parentheses. “Most expensive” needs descending order, “cheapest” ascending order.",
        ],
      ],
      [
        "TOP without ORDER BY",
        [
          "Without ORDER BY, TOP does not promise which rows it gives. It does not mean “three random rows” either; it is simply undefined. It suits a quick look at a table, but not requests with “the most”.",
        ],
      ],
    ],
    ayrinti: [
      [
        "If there is a tie: WITH TIES",
        [
          "If you ask for the three highest salaries and the third and fourth are the same, TOP (3) leaves one out. WITH TIES adds the equal ones as well; the result may have more than three rows. WITH TIES requires ORDER BY.",
          "The other solution is a second criterion that breaks the tie. Then exactly three rows come, and it is clear which ones.",
        ],
      ],
      [
        "The logical order of processing",
        [
          "The written order and the processing order are different. TOP is written at the top but applied last: rows are filtered, columns chosen and sorted, and then the first rows are taken.",
        ],
        [
          ["Order", "Step", "What happens?"],
          ["1", "FROM", "The table is taken"],
          ["2", "WHERE", "Rows are filtered"],
          ["3", "SELECT", "Columns and calculations are formed"],
          ["4", "DISTINCT", "Repeats are removed"],
          ["5", "ORDER BY", "Rows are sorted"],
          ["6", "TOP", "The first rows are taken"],
        ],
      ],
      [
        "Paging",
        [
          "TOP is not enough for requests such as “the 10 products on page 2”. For this T-SQL offers OFFSET … FETCH inside ORDER BY; it will be covered in a separate lesson.",
        ],
      ],
      [
        "Filter first, then take the first ones",
        [
          "“The two most expensive products that we have” are requested. Çamaşır suyu is one of the most expensive with 64.90, but its stock is 0. WHERE drops it before sorting; TOP takes the first two of the rest.",
          "If you forgot to filter and took two products first, the list would contain a product you cannot sell. Put the condition of the request in WHERE, the word “most” in ORDER BY and the number in TOP.",
        ],
        [
          ["Ad", "Fiyat", "Stok"],
          ["Pirinç", "64.90", "25"],
          ["Sıvı sabun", "48.00", "12"],
        ],
      ],
    ],
    terimler: [
      "Takes the given number of rows from the start of the result.",
      "Adds the rows that are equal to the last one.",
    ],
    hatalar: [
      [
        "Not writing ORDER BY for “the 3 most expensive products”",
        "The word TOP sounds like “the highest”.",
        "TOP looks at the order, not at the size. Add ORDER BY Fiyat DESC.",
      ],
      [
        "Leaving DESC when looking for the cheapest",
        "A ready-made query is copied.",
        "Use ascending order for the smallest and descending for the largest.",
      ],
      [
        "Thinking that TOP 3 includes equal values",
        "If another product has the same price as the third, it is expected to come too.",
        "TOP 3 gives at most three rows; it is not defined which of the equal ones comes. If you want the equal ones too, write TOP (3) WITH TIES; if you want a fixed choice, add a second sort column.",
      ],
    ],
    gercek: [
      "The “5 latest products” box on a home page is a TOP (5) query sorted by date added in descending order.",
      "If two people share third place in a competition, WITH TIES shows both.",
    ],
  },
};
