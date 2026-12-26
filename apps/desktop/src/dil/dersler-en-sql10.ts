/**
 * SQL eğitiminin son bölümünün (fonksiyon, tetikleyici, dizin, sorgu planı, hata yönetimi) İngilizce anlatımı
 * (0.9.5). Koşullar dersler-en.ts ile aynıdır: yalnız dil denemesinde yüklenir, bir insan henüz gözden geçirmedi.
 */
import type { DersCevirisi } from "./dersCeviri.ts";

export const DERSLER_EN_SQL10: Record<string, DersCevirisi> = {
  "tsql.t12-kullanici-tanimli-fonksiyon": {
    baslik: "User-defined functions",
    ozet: "Define a repeated calculation once and use it inside SELECT.",
    neden:
      "If the price with VAT is calculated separately in ten queries, you may forget one when the rate changes. A function defines the calculation once; in SELECT you use it like a column.",
    kullanim:
      "Calculations that repeat and queries with parameters that return a table.",
    giris: [
      [
        "Return a single value",
        [
          "RETURNS states the type and RETURN the value that is returned. When you call it, you must write the name of the schema too: dbo.KdvliFiyat.",
        ],
      ],
      [
        "Return rows",
        [
          "A function that returns a table is like a view with parameters. You write RETURNS TABLE and return a single SELECT.",
        ],
      ],
    ],
    ayrinti: [
      [
        "Function or procedure?",
        [
          "Write a function if you will use it in SELECT and a procedure if you will change data.",
        ],
        [
          ["Property", "Function", "Stored procedure"],
          ["Use in SELECT", "Yes", "No"],
          ["Changing data in a table", "No", "Yes"],
          ["TRY…CATCH", "No", "Yes"],
          ["Calling", "SELECT dbo.F(…)", "EXEC P …"],
        ],
      ],
      [
        "Performance",
        [
          "In older versions a scalar function runs separately for every row and is slow on large tables. SQL Server 2019 and later can expand suitable ones into the query. Writing a simple calculation directly in the query, or using a table function with a single SELECT, is usually faster.",
        ],
      ],
      [
        "Every path must reach RETURN",
        [
          "The last statement of a scalar function must be RETURN. Think separately about parameters that can be NULL: NULL * 1.20 is still NULL.",
        ],
      ],
      [
        "Keeping the shipping rule in one place",
        [
          "For amounts of 50 and more shipping is free, below that it costs 15. The rule is in the function, so when the limit changes only this definition is updated; the queries that use the function are not touched.",
          "Always try the boundary: Sıvı sabun at 48.00 pays for shipping, Pirinç at 64.90 does not. Because >= is written, there is no charge for exactly 50.00.",
        ],
        [
          ["Ad", "Fiyat", "Kargo"],
          ["Pirinç", "64.90", "0.00"],
          ["Makarna", "21.50", "15.00"],
          ["Sıvı sabun", "48.00", "15.00"],
          ["Çamaşır suyu", "64.90", "0.00"],
        ],
      ],
    ],
    terimler: [
      "A function that returns a single value.",
      "A function that returns rows and can be used in FROM.",
      "Changing the database in addition to returning a value.",
    ],
    hatalar: [
      [
        "Writing SELECT KdvliFiyat(Fiyat)",
        "Built-in functions such as LEN are called without a schema.",
        "Call your own scalar function with the prefix dbo.",
      ],
      [
        "Writing WHERE dbo.F(Tarih) = 2026",
        "It looks readable.",
        "The function runs for every row, and an index cannot be used. Leave the column alone and write a range (T13).",
      ],
      [
        "Trying to update a table inside a function",
        "It is possible in a procedure, so it is thought to work in a function too.",
        "A function cannot change the tables of the database; it calculates a value. Write work that changes data in a stored procedure.",
      ],
    ],
    gercek: [
      "The accounts department keeps the tax calculation in a single function; when the rate changes, one place is corrected.",
      "A report screen reads the orders of a customer from a function that returns a table.",
    ],
  },
  "tsql.t12-tetikleyici": {
    baslik: "Triggers",
    ozet: "Safely set up a script that runs by itself when a table changes.",
    neden:
      "Who changed the price, and when? Instead of trusting every app to write a log, the table itself can keep a record. A trigger is a script that runs by itself when a change happens.",
    kullanim: "Change logs and rules that cannot be written in another way.",
    giris: [
      [
        "Once per statement",
        [
          "A trigger runs once per statement and not once per row. If three rows change, inserted and deleted contain three rows each. So do not write the query as if there were a single row.",
        ],
      ],
      [
        "Part of the same transaction",
        [
          "If a trigger fails or runs ROLLBACK, the statement that started it is undone as well.",
        ],
      ],
    ],
    ayrinti: [
      [
        "Which pseudo table is filled?",
        [
          "With INSERT only inserted, with DELETE only deleted, with UPDATE both.",
        ],
        [
          ["Statement", "inserted", "deleted"],
          ["INSERT", "New rows", "Empty"],
          ["DELETE", "Empty", "Deleted rows"],
          ["UPDATE", "New state", "Old state"],
        ],
      ],
      [
        "Think of a constraint first",
        [
          'For rules such as "the stock cannot be negative", CHECK is simpler and faster. Keep triggers for work that looks at another table or writes a log.',
        ],
      ],
      [
        "It works in secret",
        [
          "A trigger is not visible in the calling code. If a change is slow or unexpected, examine the triggers of the table too. Keep it short; do not do anything in it that makes others wait, such as sending e-mail.",
        ],
      ],
      [
        "INSTEAD OF",
        [
          "This kind of trigger runs instead of the statement. It is mostly used to make views over several tables updatable.",
        ],
      ],
      [
        "One statement, two rows in the log",
        [
          "Suppose the trigger trg_Urun_Fiyat from the lesson is installed. The statement below changes two products at once. The trigger runs once; inserted and deleted hold two rows each, and two records are written to the table FiyatGunlugu.",
          "If the trigger said SELECT @Id = UrunId FROM inserted, as if there were a single row, only one of the products would remain in the variable, and the change of the other would not get into the log. Write the records together with INSERT … SELECT.",
        ],
        [
          ["UrunId", "Eski", "Yeni"],
          ["3", "64.90", "69.90"],
          ["4", "21.50", "26.50"],
        ],
      ],
    ],
    terimler: [
      "A script that runs by itself when rows are added, updated or deleted in a table.",
      "Pseudo tables that carry the new and old rows of the statement.",
      "A trigger that runs after the change, in the same transaction.",
    ],
    hatalar: [
      [
        "Writing SELECT @Id = UrunId FROM inserted",
        "It is assumed that every statement changes a single row.",
        "In an UPDATE of several rows only one is processed. Use inserted like a table: INSERT … SELECT … FROM inserted.",
      ],
      [
        "Writing every rule with a trigger",
        "It is attractive because it can do everything.",
        "First look at CHECK, UNIQUE, FOREIGN KEY and DEFAULT.",
      ],
      [
        "Thinking that an error in the trigger does not affect the original statement",
        "The trigger looks like separate code that runs afterwards.",
        "The trigger is in the same transaction as the statement that started it. If an error occurs in it or ROLLBACK runs, the original change is undone too.",
      ],
    ],
    gercek: [
      "Salary changes are written with their old and new values to a separate log table.",
      "In systems that need auditing, a trigger records who changed something and when.",
    ],
  },
  "tsql.t13-dizin-index": {
    baslik: "Indexes",
    ozet: "Find the row you want without reading the whole table.",
    neden:
      "To find a term in a book of 500 pages you do not read all pages; you look at the index at the back. A database index also shows where the row is and reduces the pages to be read.",
    kullanim: "Columns that are often searched, joined and sorted.",
    giris: [
      [
        "An index for the column you search",
        [
          "If you often look for the orders of a customer, add an index to the column MusteriId. In SQL Server a FOREIGN KEY does not create an index by itself.",
        ],
      ],
      [
        "The gain and the price",
        [
          "An index makes reading faster. In return it takes room, and every INSERT, DELETE and related UPDATE updates the index as well. That is why not every column gets an index.",
        ],
      ],
    ],
    ayrinti: [
      [
        "Clustered and nonclustered",
        [
          "A clustered index is the table itself: the rows are in the leaves of the tree in the order of the key. So a table can have only one. PRIMARY KEY is created as clustered unless you say otherwise or the table already has another clustered index.",
        ],
        [
          ["Property", "Clustered", "Nonclustered"],
          [
            "In its leaf",
            "The whole row",
            "The index columns and the address of the row",
          ],
          ["Per table", "At most 1", "Several"],
          [
            "Comparison",
            "An alphabetical phone book",
            "The index at the back of a book",
          ],
        ],
      ],
      [
        "In a composite index the order matters",
        [
          "The index (MusteriId, Tarih) is sorted first by customer and then by date. You can search by MusteriId or by both. If only Tarih is given, those dates are scattered all over the index, and it is not possible to go straight to them.",
          "Putting the column searched by equality first and the one searched by range last is a good start.",
        ],
      ],
      [
        "Covering index",
        [
          "If all columns that the query wants are in the index, the table is not visited. Columns that are shown but not searched are added to the leaf with INCLUDE.",
        ],
      ],
      [
        "Why is there a scan although there is an index?",
        [
          "For the missing columns of every row found in a nonclustered index, the table is visited once more (key lookup). If many rows come back, this can cost more than reading the table from start to end. On a small table a scan is cheap enough as well.",
        ],
      ],
      [
        "An index changes the way and not the result",
        [
          "The orders of a customer are wanted in the order of their dates. In the index (MusteriId, Tarih) the rows of the customer lie next to each other in the order of their dates; SQL Server reads this part and may not need to sort.",
          "The same two rows come back before and after creating the index. If your result changed when you added an index, there is another problem in your query; usually ORDER BY is missing and the order of the rows was left to chance.",
        ],
        [
          ["SiparisId", "Tarih"],
          ["101", "2026-11-02"],
          ["103", "2026-11-20"],
        ],
      ],
    ],
    terimler: [
      "A structure that keeps column values sorted and shows where the row is.",
      "The unit in which SQL Server reads; 8 KB.",
      "Going straight to the right place through the tree of the index.",
      "Reading the index or the table from start to end.",
    ],
    hatalar: [
      [
        "Adding a separate index to every column",
        "An index is thought to make everything faster.",
        "List the queries that run often; design a small number of indexes for their WHERE, JOIN and ORDER BY columns.",
      ],
      [
        "Relying on an index to return the result in order",
        "The data is stored in order.",
        "If you need an order, write ORDER BY. An index can only make sorting cheaper.",
      ],
      [
        "Thinking that the index (Soyad, Ad) also speeds up a search by Ad alone",
        "Ad is in the index.",
        "The index is sorted by Soyad first, like a phone book. With Ad alone you cannot go straight to the place. Put the column you search most often first.",
      ],
    ],
    gercek: [
      "Thanks to a unique index on the tracking number, a parcel tracking screen finds one of millions of records at once.",
      "Indexes that are never read are reviewed regularly; if they slow down writing, they are removed.",
    ],
  },
  "tsql.t13-sorgu-plani-okuma": {
    baslik: "Reading a query plan",
    ozet: "Find where it is slow from the row counts in the plan.",
    neden:
      "If a query is slow, do not guess; look at the way SQL Server takes. The query plan shows how the tables are read and where the rows multiply.",
    kullanim: "Examining a slow query and testing a decision about an index.",
    giris: [
      [
        "Opening the plan",
        [
          "In SSMS Ctrl+L shows the estimated plan and does not run the query. If you run the query after Ctrl+M, you get the actual plan. STATISTICS IO writes the pages that were read to the message area.",
        ],
      ],
      [
        "Follow the data",
        [
          "In the graphical plan the data flows from right to left. In the text plan below, the innermost operators produce rows first. Look first at the place that reads many rows, then at the place where the estimate and the actual number differ. This plan is an example made for teaching.",
        ],
      ],
    ],
    ayrinti: [
      [
        "Common operators",
        [
          "None of them is bad in itself. On a small table a scan, and for many rows a Hash Match, can be the right choice.",
        ],
        [
          ["Operator", "What does it do?"],
          ["Index Seek", "Goes down to the right part of the index."],
          ["Clustered Index Scan", "Reads the table from start to end."],
          [
            "Key Lookup",
            "Returns to the table for columns that are not in the index.",
          ],
          [
            "Nested Loops",
            "Looks at the inner side for every row from the outer side.",
          ],
          [
            "Hash Match",
            "Builds a hash table from one side and matches the other with it.",
          ],
          ["Merge Join", "Moves through two sorted inputs side by side."],
          ["Sort", "Sorts the rows; needs memory."],
        ],
      ],
      [
        "Why is the estimate wrong?",
        [
          "The optimiser estimates the number of rows from statistics. The estimate can be off if the statistics are old, the column goes through a function or a table variable is used. A wrong estimate can lead to the wrong join and too little memory.",
        ],
      ],
      [
        "The percentages are estimates",
        [
          'The "cost percentage" in a plan is an estimate, even in the actual plan. When you decide, look at the actual number of rows, the logical reads and the time.',
        ],
      ],
      [
        "The logical order and the plan are not the same",
        [
          "The order FROM, WHERE, GROUP BY, SELECT defines the meaning of the result. The optimiser can choose another order of work that gives the same result; it can join the tables in a different order.",
        ],
      ],
    ],
    terimler: [
      "A tree that shows with which operators and in which order the query runs.",
      "A single job in the plan: a scan, a seek, a join, a sort.",
      "The part that chooses a plan with a low estimated cost.",
      "A summary of how the values of a column are spread; used to estimate rows.",
    ],
    hatalar: [
      [
        "Looking only at the operator with the highest percentage",
        "The percentages are taken for exact measurements.",
        "Read the actual number of rows and the output of STATISTICS IO as well.",
      ],
      [
        "Treating every scan as a mistake",
        "A seek is thought to be always better.",
        "Look at how many pages are read. On a small table, or when most rows are needed, a scan is fine.",
      ],
      [
        "Judging the plan with a few rows of test data",
        "The query is the same, so the plan is expected to be the same.",
        "On a small table reading all rows is often the cheapest way. Try it with a realistic number of rows and compare the estimated and actual numbers.",
      ],
    ],
    gercek: [
      "A report became slow overnight; the plan showed that 2 million rows came where 1 was expected, and the statistics were updated.",
      "A developer compares the number of logical reads before and after adding an index.",
    ],
  },
  "tsql.t13-aranabilir-sargable-kosul": {
    baslik: "Sargable conditions",
    ozet: "Write a condition so that the index can be searched.",
    neden:
      "There is an index, but it may not be usable because you wrote the condition in the wrong way. If you put the column inside a function, SQL Server cannot find the place to go to in the index. Rewriting the condition is often easier than a new index.",
    kullanim: "WHERE conditions with dates, texts and calculations.",
    giris: [
      [
        "Leave the column alone",
        [
          "MONTH(Tarih) = 12 runs a function for every row. If you write the same request as a range of dates, the result stays the same and the index on Tarih can be searched. In this example all orders are from 2026.",
        ],
      ],
      [
        "Move the calculation to the value",
        [
          "Write Stok > 40 instead of Stok + 10 > 50. No calculation is left next to the column.",
        ],
      ],
    ],
    ayrinti: [
      [
        "Equivalents",
        [
          "When you rewrite a condition, make sure that you do not change the result; try NULL and boundary values separately.",
        ],
        [
          ["Not searchable", "Searchable"],
          [
            "YEAR(Tarih) = 2026",
            "Tarih >= '2026-01-01' AND Tarih < '2027-01-01'",
          ],
          ["LEFT(Ad, 2) = N'Ma'", "Ad LIKE N'Ma%'"],
          ["ISNULL(Stok, 0) = 0", "Stok = 0 OR Stok IS NULL"],
          ["Fiyat * 2 > 100", "Fiyat > 50"],
          [
            "DATEDIFF(day, Tarih, GETDATE()) <= 7",
            "Tarih >= DATEADD(day, -7, CAST(GETDATE() AS date))",
          ],
        ],
      ],
      [
        "BETWEEN and the trap at the end of the month",
        [
          "If the type of the column is datetime2, BETWEEN '2026-12-01' AND '2026-12-31' includes only midnight of the last day; a record at 14:30 on 31 December is lost. A half-open range written with >= and < prevents this mistake.",
        ],
      ],
      [
        "The % sign at the start",
        [
          "LIKE N'Ma%' goes down to the letter M in the index. For LIKE N'%suyu' the start is not known, so all values are read. If you search inside texts a lot, consider full-text search.",
        ],
      ],
      [
        "Matching types",
        [
          "If the column is varchar and the value nvarchar, it is the column that is converted. Depending on the collation the search becomes more expensive or turns into a scan. Declare the parameter with the same type as the column.",
          "A known exception: for the condition CAST(Tarih AS date) = '2026-12-01' on a datetime column, SQL Server can usually turn it into a range and search. The estimate of rows can still be weak; writing a range is safer.",
        ],
      ],
      [
        "Turning a condition on the year into a range",
        [
          'The request "those who joined in 2020" is first written as YEAR(IseGiris) = 2020. It gives the correct result, but it cannot go straight to that year in the index on IseGiris.',
          "Describe the same year with two limits: the first day included, the first day of the next year excluded. Writing '2020-12-31' as the upper limit with <= works for a date column, but in a column that also stores the time it misses the last day of the year.",
        ],
        [
          ["AdSoyad", "IseGiris"],
          ["Lale Şen", "2020-11-23"],
        ],
      ],
    ],
    terimler: [
      "A condition that can be searched directly in an index; the column stands alone.",
      "A range with the start included and the end excluded: >= start AND < end.",
      "The type conversion that SQL Server does by itself when the types differ.",
    ],
    hatalar: [
      [
        "Filtering a month with MONTH(Tarih) = 12",
        "It is short and readable.",
        "It brings December of all years and cannot be searched in the index. Write a range that includes the year.",
      ],
      [
        "Wrapping the column in ISNULL",
        "The aim is protection from NULL.",
        "Write NULL as a separate condition: Stok = 0 OR Stok IS NULL.",
      ],
      [
        "Thinking that comparing a varchar column with N'…' has no effect",
        "The rows of the result are the same.",
        "The type nvarchar has priority; the column may be converted and the direct search in the index lost. Write the value with the same type as the column.",
      ],
    ],
    gercek: [
      "When a month-end report is written with a date range instead of YEAR and MONTH, the number of pages read can drop a lot.",
      "A search by a varchar code that is slow because the app sends an nvarchar parameter is solved by correcting the type of the parameter.",
    ],
  },
  "tsql.t14-try-ve-catch": {
    baslik: "TRY and CATCH",
    ozet: "Catch an error and undo work left half done.",
    neden:
      "The stock went down, but the movement could not be added. If the error is not caught, the data may stay half finished and nobody notices. TRY…CATCH lets you decide what to do when an error occurs.",
    kullanim: "Saving with several steps and scripts that run at night.",
    giris: [
      [
        "Go to CATCH when an error occurs",
        [
          "The lines after the failing statement in TRY are skipped and CATCH runs. If there is no error, CATCH never runs. After that the script goes on with the statement after END CATCH.",
        ],
      ],
      [
        "Undo half-finished work",
        [
          "CATCH does not undo the transaction by itself. If there is an open transaction, you must write ROLLBACK. Below there is no product 99, so the insert fails; the stock that went down returns to its old state too.",
        ],
      ],
    ],
    ayrinti: [
      [
        "Information about the error",
        ["Outside CATCH these functions return NULL."],
        [
          ["Function", "Information"],
          ["ERROR_NUMBER()", "Error number"],
          ["ERROR_MESSAGE()", "Error text"],
          ["ERROR_SEVERITY()", "Severity"],
          ["ERROR_LINE()", "Line of the error"],
          [
            "ERROR_PROCEDURE()",
            "Procedure or trigger where the error occurred",
          ],
        ],
      ],
      [
        "Common numbers",
        [
          "The number does not depend on the language of the message; when you decide, look at the number and not at the text.",
        ],
        [
          ["Number", "Cause"],
          ["515", "NULL in a column that cannot be empty"],
          ["547", "Violation of FOREIGN KEY or CHECK"],
          ["2627", "Violation of a PRIMARY KEY or UNIQUE constraint"],
          ["2601", "Repeated value in a unique index"],
          ["8134", "Division by zero"],
          ["1205", "Chosen as the victim of a deadlock"],
        ],
      ],
      [
        "Errors that are not caught",
        [
          "Syntax errors at the same level are not caught; the batch never starts. A reference to a table that does not exist is not caught at the same level either. If the error occurs in a procedure called from TRY or in dynamic SQL, however, the outer CATCH catches it.",
          "It does not get to CATCH either when the client cancels the query or the connection is lost.",
        ],
      ],
      [
        "Do not swallow the error",
        [
          "An empty CATCH block hides the error, and the caller thinks that the job succeeded. At least write it to a log and pass it on with THROW.",
        ],
      ],
      [
        "Which lines ran?",
        [
          "There is no product 99, so the insert gives error 547. The PRINT after the error is skipped, CATCH runs, and then the script goes on after END CATCH.",
          "Reading the messages in this order is a good debugging habit: the last message you see shows after which step the error occurred.",
        ],
      ],
    ],
    terimler: [
      "An error in the TRY block passes control to the CATCH block.",
      "The number of the error that was caught; it is filled only inside CATCH.",
      "The weight of the error. TRY…CATCH catches errors above 10 that do not break the connection.",
    ],
    hatalar: [
      [
        "Thinking that CATCH undoes the transaction by itself",
        "Once the error is caught, the job seems to be over.",
        "Write IF @@TRANCOUNT > 0 ROLLBACK TRANSACTION;.",
      ],
      [
        "Writing COMMIT after END CATCH",
        "It should run in every case.",
        "It runs after an error too. Make COMMIT the last statement of the TRY block.",
      ],
      [
        "Leaving the CATCH block empty",
        "No error message appears, so the problem seems to be solved.",
        "The statement failed, but nobody knows. Record the error, undo the transaction if needed and report it upwards with THROW.",
      ],
    ],
    gercek: [
      "A transfer at night writes a damaged row to an error table and goes on with the next file.",
      "A till procedure undoes the sale when an error occurs and sends the app a clear message.",
    ],
  },
  "tsql.t14-throw": {
    baslik: "THROW",
    ozet: "Turn your own business rule into an error and pass on an error you caught.",
    neden:
      "If there is not enough stock, SQL Server does not see an error; the UPDATE only affects 0 rows. With THROW you turn your own rule into an error and let the caller see the situation.",
    kullanim:
      "Procedures that check business rules and passing errors on to the caller.",
    giris: [
      [
        "Raise your own error",
        [
          "You write three values: a number (at least 50000), a message and a state. The severity is always 16. The product below has no stock, so THROW runs and control passes to CATCH.",
        ],
      ],
      [
        "Pass on what you caught",
        [
          "If you write THROW; alone inside CATCH, the original error goes to the caller with its number, message and line.",
        ],
      ],
    ],
    ayrinti: [
      [
        "The previous statement must end with a semicolon",
        [
          "If you write THROW after ROLLBACK TRANSACTION without a ;, SQL Server may take THROW for the name of a transaction, and the error is not passed on. End all statements with ;.",
        ],
      ],
      [
        "The difference from RAISERROR",
        [
          "For new code THROW is recommended. You meet RAISERROR in old scripts and for special formatting.",
        ],
        [
          ["Property", "THROW", "RAISERROR"],
          ["The next statement", "Does not run", "Runs (outside TRY)"],
          ["Severity", "Always 16 for a new error", "Can be chosen"],
          ["Follows XACT_ABORT", "Yes", "No"],
          [
            "Passing on the original error",
            "THROW;",
            "You have to write the information again",
          ],
        ],
      ],
      [
        "A message with variables",
        [
          "You cannot write an expression in place of the message of THROW, but you can write a variable. Prepare the text first.",
        ],
      ],
      [
        "Stop if the request is larger than the stock",
        [
          "The stock of Ayran is 40 and the requested amount 50. This is not an error for SQL Server; you set the rule. When THROW runs, the message about the sale is not written and control passes to CATCH.",
          "The calling app can recognise the number 50001 and show the user a clear message. If you set @Istenen to 30, only the message about the completed sale appears.",
        ],
      ],
    ],
    terimler: [
      "Raising an error on purpose or passing on an error that was caught.",
      "A number between 0 and 255 that helps to tell where an error with the same number came from.",
    ],
    hatalar: [
      [
        "Writing THROW 100, N'…', 1",
        "The number is thought to be free.",
        "Numbers below 50000 are reserved for the system. Use 50000 or above.",
      ],
      [
        "Writing a clean-up statement after THROW",
        "It is thought to run in order.",
        "Nothing after THROW runs. Write ROLLBACK before it.",
      ],
      [
        "Not ending the statement before THROW with ; inside CATCH",
        "The semicolon is optional for most statements.",
        "In ROLLBACK THROW the word THROW can be read as a name, and the error is not thrown again. End the previous statement with ;.",
      ],
    ],
    gercek: [
      'A bank app recognises the number 50010 as "not enough balance" and shows a message in the user\'s language.',
      "An inner procedure passes the error on; the outer one that started the transaction undoes it.",
    ],
  },
  "tsql.t14-xact-abort-ve-xact-state": {
    baslik: "XACT_ABORT and XACT_STATE",
    ozet: "Know the state of the transaction after an error and close it safely.",
    neden:
      "Some errors spoil only a single statement, others the whole transaction. With XACT_ABORT you choose that an error spoils the whole transaction, and with XACT_STATE you learn the state of the transaction safely.",
    kullanim: "The safe frame of every procedure that runs a transaction.",
    giris: [
      [
        "When it is off, the work stays half finished",
        [
          "XACT_ABORT is off by default. Without TRY…CATCH a constraint error cancels only that statement; the following statements and COMMIT run. Below the movement cannot be added, but the stock goes down.",
        ],
      ],
      [
        "When it is on, everything is undone",
        [
          "With SET XACT_ABORT ON the same error stops the batch and undoes the transaction.",
        ],
      ],
    ],
    ayrinti: [
      [
        "What changes inside TRY?",
        [
          "When XACT_ABORT is on, an error inside TRY does not undo the transaction at once; it makes it uncommittable and passes to CATCH. In this state you can read but not write. You need ROLLBACK first.",
        ],
        [
          ["XACT_STATE()", "Meaning", "What to do"],
          ["1", "Open and can be committed", "COMMIT or ROLLBACK"],
          ["0", "No open transaction", "Neither"],
          ["-1", "Open but spoiled", "Only ROLLBACK"],
        ],
      ],
      [
        "A safe frame",
        [
          "It is a good template to start with for procedures that run a transaction.",
        ],
      ],
      [
        "It can be spoiled even when XACT_ABORT is off",
        [
          "Some errors, such as a type conversion error (245), make the transaction uncommittable even if the setting is off. So look at XACT_STATE() before COMMIT inside CATCH.",
        ],
      ],
      [
        "Timeouts",
        [
          "If the app stops waiting and cancels the query, CATCH does not run. If XACT_ABORT is off, the transaction may stay open and hold locks. If it is on, the cancellation undoes the transaction.",
        ],
      ],
      [
        "The difference from @@TRANCOUNT",
        [
          "@@TRANCOUNT counts how many BEGIN TRANSACTION are open; it does not say whether the transaction is spoiled. XACT_STATE() says that it is spoiled but does not give the nesting count.",
        ],
      ],
      [
        "Follow a spoiled transaction from start to end",
        [
          "The stock first goes down by 5 to 35. The movement record points to product 99, which does not exist, so it fails. XACT_ABORT is on, so the transaction becomes uncommittable and XACT_STATE() returns −1.",
          "ROLLBACK undoes both steps. In the last query the stock is 40 again: either both stay or neither.",
        ],
        [["Stok"], ["40"]],
      ],
    ],
    terimler: [
      "When it is on, a run-time error undoes the whole transaction.",
      "0: no transaction, 1: can be committed, -1: can only be undone.",
      "A transaction that is open but for which only ROLLBACK is possible.",
    ],
    hatalar: [
      [
        "Writing COMMIT directly inside CATCH",
        "The steps that succeeded should stay.",
        "If the transaction is in state -1, COMMIT gives an error. Undo it instead of leaving half-finished work.",
      ],
      [
        "Writing the error log before ROLLBACK",
        "The error should not be lost.",
        "In state -1 writing gives an error, and in state 1 the record is undone too. First ROLLBACK, then the log.",
      ],
      [
        "Thinking that XACT_ABORT ON alone hides the error from the app",
        "The transaction is undone by itself.",
        "The transaction is undone, but the error still reaches the caller. To show the user a clear message, the error has to be caught.",
      ],
    ],
    gercek: [
      "A team rule: every procedure that opens a transaction starts with SET XACT_ABORT ON.",
      "A transaction left open after a timeout in the app can make all tills wait; this setting reduces the risk.",
    ],
  },
};
