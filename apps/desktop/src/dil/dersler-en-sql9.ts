/**
 * SQL eğitiminin işlem, yalıtım ve T-SQL programlama derslerinin İngilizce anlatımı (0.9.5). Koşullar dersler-en.ts
 * ile aynıdır: yalnız dil denemesinde yüklenir, bir insan henüz gözden geçirmedi.
 */
import type { DersCevirisi } from "./dersCeviri.ts";

export const DERSLER_EN_SQL9: Record<string, DersCevirisi> = {
  "tsql.t11-begin-commit-ve-rollback": {
    baslik: "BEGIN, COMMIT and ROLLBACK",
    ozet: "Confirm changes that belong together, or undo them together.",
    neden:
      "A sale does two things: the stock of the product goes down and a stock movement is written. If the power fails in between, the stock is lower but no record was written. A transaction makes these two changes an inseparable whole.",
    kullanim:
      "Transferring money, sales, bookings and every job that changes more than one table.",
    giris: [
      [
        "Both together or neither",
        [
          "BEGIN TRANSACTION opens the transaction. If both changes succeed, COMMIT makes them permanent. In the scene below, follow step by step how the two tables change.",
        ],
      ],
      [
        "Changing your mind",
        [
          "ROLLBACK undoes all changes in the transaction. Not only the last statement goes but everything done since BEGIN TRANSACTION.",
        ],
      ],
    ],
    ayrinti: [
      [
        "Automatic confirmation",
        [
          "If you do not write BEGIN TRANSACTION, SQL Server treats every statement as a separate transaction and confirms it as soon as it ends (autocommit). That statement can no longer be undone with ROLLBACK.",
        ],
      ],
      [
        "ACID: the four promises of a transaction",
        ["Databases guarantee four properties for transactions."],
        [
          ["Property", "Meaning", "Example of a sale"],
          [
            "Atomicity",
            "All or nothing",
            "If the stock went down, the movement was written too",
          ],
          [
            "Consistency",
            "Rules are not broken",
            "No movement can be written for a product that does not exist",
          ],
          [
            "Isolation",
            "Half-finished work does not affect others",
            "Two sales at the same time do not spoil each other",
          ],
          [
            "Durability",
            "What is confirmed is not lost",
            "After COMMIT it stays even if the power fails",
          ],
        ],
      ],
      [
        "The counter of nested transactions",
        [
          "@@TRANCOUNT gives the number of open transactions. A second BEGIN TRANSACTION does not open a new, independent transaction; it only increases the counter. The inner COMMIT lowers the counter; the change becomes permanent only when the counter reaches 0. ROLLBACK sets the counter to 0 at once and undoes everything.",
        ],
      ],
      [
        "Keep the transaction short",
        [
          "An open transaction does not release the locks on the rows it changed. Do not leave it open while you wait for a confirmation from the user or during a long calculation.",
        ],
      ],
      [
        "What is left after changing your mind?",
        [
          "The stock of the basic food products is set to zero by mistake. The transaction is open, so after ROLLBACK both products return to their old numbers: Pirinç 25, Makarna 60.",
          "If you ran a SELECT in the same session between UPDATE and ROLLBACK, you would see both stocks as 0. You see your own change even before it is confirmed; with the default setting others do not read the unconfirmed value.",
        ],
        [
          ["Ad", "Stok"],
          ["Pirinç", "25"],
          ["Makarna", "60"],
        ],
      ],
    ],
    terimler: [
      "A group of statements that is either applied completely or undone completely.",
      "Making the changes in the transaction permanent.",
      "Returning the tables to their state at the start of the transaction.",
    ],
    hatalar: [
      [
        "Thinking that a transaction is undone by itself when an error occurs",
        "You learn that a transaction is all or nothing.",
        "With a constraint error, by default only that statement is undone; the transaction stays open. Use SET XACT_ABORT ON and TRY…CATCH (T14).",
      ],
      [
        "Forgetting COMMIT",
        "In your own window the change is visible.",
        "Others wait, and when the connection is closed the change is undone. Check with SELECT @@TRANCOUNT.",
      ],
      [
        "Keeping a transaction open while waiting for the user",
        "Nothing should be final before the confirmation.",
        "While it waits, the locks stay and other users wait too. Collect the information before the transaction; keep the part between BEGIN and COMMIT short.",
      ],
    ],
    gercek: [
      "In a bank transfer the transaction is not confirmed before the money taken from one account is added to the other.",
      "A ticket site writes the reservation of the seat and the payment record in the same transaction.",
    ],
  },
  "tsql.t11-yalitim-duzeyleri": {
    baslik: "Isolation levels",
    ozet: "Decide when you see the changes of another session.",
    neden:
      "While you run a report, someone else may change the same rows. Do you want to see different totals in two places of your report? The isolation level decides how much of another person's changes you see and when.",
    kullanim:
      "Apps that work at the same time, reserving stock and long reports.",
    giris: [
      [
        "Three problems",
        [
          "Session B changed a value but did not confirm it. If A reads this value and B changes its mind, A has worked with a value that never existed. This is called a dirty read.",
        ],
      ],
      [
        "Which level prevents what?",
        [
          "The default of SQL Server is READ COMMITTED. The higher the level, the fewer the surprises, but the more the sessions wait for each other.",
        ],
        [
          ["Level", "Dirty read", "Non-repeatable read", "Phantom row"],
          ["READ UNCOMMITTED", "Possible", "Possible", "Possible"],
          ["READ COMMITTED", "No", "Possible", "Possible"],
          ["REPEATABLE READ", "No", "No", "Possible"],
          ["SERIALIZABLE", "No", "No", "No"],
          ["SNAPSHOT", "No", "No", "No"],
        ],
      ],
    ],
    ayrinti: [
      [
        "Waiting or reading an old version",
        [
          "READ COMMITTED, REPEATABLE READ and SERIALIZABLE work with locks: a session in conflict waits. SNAPSHOT reads the old version of the row; readers do not make writers wait, and writers do not make readers wait.",
          "To use SNAPSHOT, ALLOW_SNAPSHOT_ISOLATION must be switched on in the database.",
        ],
      ],
      [
        "READ_COMMITTED_SNAPSHOT",
        [
          "If this database setting is on, READ COMMITTED also reads the last confirmed version instead of waiting for a lock. It is off by default in SQL Server and on in Azure SQL Database. The questions in this lesson assume that it is off.",
        ],
      ],
      [
        "Update conflicts with SNAPSHOT",
        [
          "If a SNAPSHOT transaction tries to update a row that someone else has changed since it was read, it gets error 3960 and is undone. The transaction must be tried again from the start. If two transactions look at the same snapshot and change different rows, this error does not occur; a rule that they break together may go unnoticed. Although it prevents the three problems in the table, SNAPSHOT is not the same as SERIALIZABLE.",
        ],
      ],
      [
        "NOLOCK is not a button for speed",
        [
          "WITH (NOLOCK) makes that table be read as with READ UNCOMMITTED. It can see values that will be undone; during a scan it can skip rows or read them twice.",
        ],
      ],
    ],
    terimler: [
      "The setting that decides how far a transaction is protected from others.",
      "Reading a value that is not confirmed yet.",
      "Seeing a different value when reading the same row a second time.",
      "Seeing a new row when reading a second time with the same condition.",
    ],
    hatalar: [
      [
        "Writing NOLOCK everywhere",
        "There is less waiting, so the problem seems to be solved.",
        "The report may contain values that never existed. First shorten the long transactions and consider reading versions.",
      ],
      [
        "Using SERIALIZABLE everywhere",
        "The safest level is thought to be the best.",
        "Waiting and deadlocks increase. Choose the lowest level that prevents the problem.",
      ],
      [
        "Expecting the same value when reading a row twice with READ COMMITTED",
        "Both reads are in the same transaction.",
        "Between the two reads another transaction can change the value and confirm it. If it must not change, you need REPEATABLE READ or SNAPSHOT.",
      ],
    ],
    gercek: [
      "The end-of-day report runs with SNAPSHOT; sales go on without a pause, and the report looks at a single moment.",
      "The last seat left is reserved with SERIALIZABLE or a suitable lock; it is not sold to two people.",
    ],
  },
  "tsql.t11-kilitlenme-deadlock": {
    baslik: "Deadlock",
    ozet: "See why two sessions wait for each other and correct the order.",
    neden:
      "One holds the door and the other the key, and each waits for the other. In a database this is called a deadlock. SQL Server chooses one and stops it; your app must expect this and handle it correctly.",
    kullanim:
      "Understanding and reducing error 1205 in systems with a lot of traffic.",
    giris: [
      [
        "Asking for locks in the opposite order",
        [
          "A updates product 1 first and then product 4. B updates product 4 first and then product 1. In the third step A waits for B, in the fourth B waits for A. Neither can move on.",
        ],
      ],
      [
        "What does SQL Server do?",
        [
          "It notices the circle, chooses one of the sessions as the victim, undoes its transaction and gives error 1205. The other session goes on. What the victim has to do is to try the transaction again from the start.",
        ],
      ],
    ],
    ayrinti: [
      [
        "Waiting is not always a deadlock",
        [
          "If only B waits for A, B goes on when A is done. This is normal. For a deadlock the waits must form a circle.",
        ],
        [
          ["Situation", "Does it resolve by itself?"],
          ["B waits for A", "Yes, when A is done"],
          ["A waits for B and B waits for A", "No, one must be stopped"],
        ],
      ],
      [
        "Ways to reduce them",
        [
          "Access tables and rows in the same order everywhere. Keep transactions short. Create a suitable index; without one more rows are locked than necessary. It can still happen, so write a retry.",
        ],
      ],
      [
        "Trying again",
        [
          "If the error number in CATCH is 1205, the transaction is run again from the start after a short wait. Limit the number of attempts.",
        ],
      ],
      [
        "How is the victim chosen?",
        [
          "If the priorities differ, the session with the lower one is chosen; if they are equal, the one that is cheaper to undo. With SET DEADLOCK_PRIORITY LOW a report can offer itself as the victim.",
        ],
      ],
    ],
    terimler: [
      "A mark that prevents conflicting changes to a row at the same time.",
      "A session waits until another releases its lock.",
      "Sessions wait for each other in a circle.",
    ],
    hatalar: [
      [
        "Taking a deadlock for a fault of the server",
        "The error message is frightening.",
        "In systems where many work at the same time it is to be expected. Correct the order of access and add a retry.",
      ],
      [
        "Repeating only the last statement",
        "The error appeared on that line.",
        "The whole transaction of the victim was undone. Start again from BEGIN TRANSACTION.",
      ],
      [
        "Calling every long wait a deadlock",
        "In both cases the query does not move on.",
        "With one-way waiting, your turn comes when the other transaction ends. In a deadlock two transactions wait for each other; SQL Server ends one with error 1205.",
      ],
    ],
    gercek: [
      "Two tills scan the same two products in the opposite order; when the products are updated in the order of their numbers, the problem disappears.",
      "When an app gets error 1205, it tries the sale once or twice more; the customer does not see the error.",
    ],
  },
  "tsql.t12-degisken-ve-if": {
    baslik: "Variables and IF",
    ozet: "Keep a value in a variable and run different commands depending on the situation.",
    neden:
      "If you wrote the same number in five places and it changes, you correct five places. A variable keeps the value in one place. IF lets the script behave differently depending on the situation.",
    kullanim: "Scripts with parameters, stock checks and maintenance jobs.",
    giris: [
      [
        "Declare, change, read",
        [
          "DECLARE states the variable and its type. If you give no first value, it is NULL. SET writes a new value. PRINT writes to the message area; it does not produce a result table.",
        ],
      ],
      [
        "Branching on a condition",
        [
          "If the condition after IF is true, the first block runs. If it is false or unknown, the ELSE block runs.",
        ],
      ],
    ],
    ayrinti: [
      [
        "SET or SELECT?",
        [
          "SELECT @Stok = Stok FROM Urun WHERE … reads a value from a table. If no row is found, the variable keeps its old value. If more than one row comes back, you cannot rely on which one stays.",
          "With SET @Stok = (SELECT Stok FROM …) the variable becomes NULL if there is no row, and you get an error for more than one. Seeing the error is usually safer.",
        ],
      ],
      [
        "Why do we write BEGIN and END?",
        [
          "IF affects only the single statement that follows it. For more than one you need BEGIN…END. Indentation means nothing to SQL Server.",
        ],
      ],
      [
        "A variable cannot be the name of a table or column",
        [
          "SELECT * FROM @TabloAdi does not use a text as the name of a table. For this you need dynamic SQL, and if the name comes from the user you must prevent the risk of injection separately (QUOTENAME, sp_executesql).",
        ],
      ],
      [
        "Is the budget enough for three milks?",
        [
          "The budget is written once, and the price is read from the table. Three milks cost 34.25 × 3 = 102.75; the condition is false, so ELSE runs and the missing amount is written.",
          "If you change the budget to 110, you change only the first line; the condition and the message follow the new value by themselves. If you had written the number in three places, you might forget one.",
        ],
      ],
    ],
    terimler: [
      "A value whose name starts with @ and that lives only in that batch.",
      "Statements sent to the server together. They are separated by GO.",
      "A group of statements that behaves like a single one.",
    ],
    hatalar: [
      [
        "Writing IF @Ad = NULL",
        "NULL is thought of as a value.",
        "The condition is unknown and ELSE runs. Write IF @Ad IS NULL.",
      ],
      [
        "Using a variable after GO",
        "The script looks like one piece.",
        "The variable is gone when the batch ends. Remove GO or declare it again.",
      ],
      [
        "Listing two statements after IF without BEGIN … END",
        "With indentation both seem to depend on the condition.",
        "The condition covers only the first statement; the second runs in every case. Put several statements between BEGIN … END.",
      ],
    ],
    gercek: [
      "A maintenance script keeps the number of days to go back in a single variable at the top.",
      "A sales procedure reads the stock into a variable and stops the sale if there is not enough.",
    ],
  },
  "tsql.t12-while-dongusu": {
    baslik: "The WHILE loop",
    ozet: "Repeat while a condition is true; also know when it is not needed.",
    neden:
      "Deleting millions of old records in one go locks the table for a long time. With WHILE you delete them a thousand at a time. For most jobs, however, you need no loop at all; a single UPDATE is faster.",
    kullanim: "Deleting in parts, maintenance and producing test data.",
    giris: [
      [
        "The condition is checked before every round",
        [
          "If you forget to change the counter, the condition stays true and the loop never ends.",
        ],
      ],
      [
        "Skip or leave",
        [
          "CONTINUE skips the rest of this round. BREAK ends the loop. Note that the counter is increased before CONTINUE.",
        ],
      ],
    ],
    ayrinti: [
      [
        "A single statement instead of a loop",
        [
          "Do not go through the products one by one to raise all prices. UPDATE Urun SET Fiyat = Fiyat * 1.10; does the same at once. SQL Server is designed to work with sets.",
        ],
      ],
      [
        "Deleting in parts",
        [
          "In every round at most 1000 rows are deleted. When no rows are left, @@ROWCOUNT is 0 and the loop ends.",
        ],
      ],
      [
        "Cursors",
        [
          "A cursor can also be used to go through the rows of a query one by one. It is usually slow. Keep it for cases where you have no choice, such as calling a procedure for every row.",
        ],
      ],
      [
        "A running total without a loop",
        [
          'The question "How many Ayran were left in stock after every movement?" seems to ask for a loop at first: take the next row, add it to the sum, write it. A window function does the same in a single query. SUM(…) OVER (ORDER BY …) adds up the values up to that row in every row.',
          "Do not use WHILE to go through rows but for work that really repeats: splitting a job into parts, trying again a certain number of times or producing test data.",
        ],
        [
          ["HareketId", "Miktar", "Kalan"],
          ["1", "60", "60"],
          ["2", "-4", "56"],
          ["7", "-6", "50"],
        ],
      ],
    ],
    terimler: [
      "A block that repeats as long as the condition is true.",
      "Ends the loop at once.",
      "Skips the rest of the block and returns to the condition.",
      "Processing rows together with a single statement and not one by one.",
    ],
    hatalar: [
      [
        "Forgetting to increase the counter",
        "The loop condition is thought to be enough.",
        "Add SET @i = @i + 1;. Use the Cancel button to stop a running query in SSMS.",
      ],
      [
        "Updating every row with a loop",
        "It is a habit from other languages.",
        "First check whether it can be written as a single UPDATE.",
      ],
      [
        "Writing CONTINUE before increasing the counter",
        "Only that round is thought to be skipped.",
        "The line that increases the counter is skipped too; the counter does not change and the loop is stuck in the same round. Increase the counter before CONTINUE.",
      ],
    ],
    gercek: [
      "A job that runs at night deletes old log records in small parts, and users do not have to wait.",
      "A test team produces 1000 test records with a loop.",
    ],
  },
  "tsql.t12-gecici-tablo-ve-tablo-degiskeni": {
    baslik: "Temporary tables and table variables",
    ozet: "Store an intermediate result and use it in several commands.",
    neden:
      "Instead of calculating the same intermediate result three times in a long report, you can calculate it once and keep it. A temporary table is a worksheet that is deleted by itself when your connection is closed.",
    kullanim: "The intermediate steps of a report, cleaning data and testing.",
    giris: [
      [
        "A temporary table from a query",
        [
          "SELECT … INTO creates the table together with its column types and fills it. The following statements use it like an ordinary table.",
        ],
      ],
      [
        "Table variables",
        [
          "They suit intermediate results with few rows. They are gone when the batch ends.",
        ],
      ],
    ],
    ayrinti: [
      [
        "Which one should you choose?",
        [
          "If there are many rows or the intermediate table needs an index, start with a temporary table. For a few hundred rows a table variable is enough.",
        ],
        [
          ["Property", "#GeciciTablo", "@TabloDegiskeni"],
          [
            "Lifetime",
            "Until the session or procedure ends",
            "Until the batch or procedure ends",
          ],
          ["Statistics", "Yes", "No"],
          ["ROLLBACK", "The change is undone", "The content is not undone"],
          [
            "Index added later",
            "CREATE INDEX can be used",
            "Only in the definition",
          ],
          ["Where it lives", "tempdb", "tempdb"],
        ],
      ],
      [
        'Is it true that "a table variable is in memory"?',
        [
          "This is a common mistake. A table variable is stored in tempdb as well. The differences are its scope and that it keeps no statistics.",
        ],
      ],
      [
        "The difference from a CTE",
        [
          "A CTE does not store a result; it is a named query used only in the single statement that follows it. If you will use the intermediate result in several statements, you need a temporary table.",
        ],
      ],
      [
        "Names that start with ##",
        [
          "##Ad is a global temporary table, and other sessions see it too. It carries the risk of name collisions and leaking data, so it is rarely needed.",
        ],
      ],
      [
        "Count once, use twice",
        [
          "The number of orders per customer is calculated once and written to the table #Sayi. The first statement says how many customers have orders, the second lists by name those with more than one. The table Siparis is not summed twice.",
          "#Sayi is a photograph: rows added to the table Siparis later do not show up in it. In a long report you want all parts to look at the same numbers; here this property is useful.",
        ],
        [
          ["AdSoyad", "Adet"],
          ["Ayla Demir", "2"],
        ],
      ],
    ],
    terimler: [
      "A table private to the session whose name starts with #.",
      "A table private to the batch, created with DECLARE @Ad TABLE (…).",
      "The system database where temporary objects are kept.",
    ],
    hatalar: [
      [
        'Getting an "already exists" error when running a script a second time',
        "The window was not closed, so the #table is still alive.",
        "Write DROP TABLE IF EXISTS #AzKalan; at the start.",
      ],
      [
        "Putting millions of rows into a table variable",
        "It is thought to be faster.",
        "There are no statistics, so the plan may be bad. Try a temporary table and measure.",
      ],
      [
        "Thinking that ROLLBACK also undoes the rows in a table variable",
        "It is like that with a temporary table.",
        "A table variable is not affected when a transaction is undone; its rows stay. This is useful for carrying error information past a ROLLBACK.",
      ],
    ],
    gercek: [
      "A monthly report first takes the orders it needs into the table #Siparisler and then produces three different summaries.",
      "When data is moved, the rows are first loaded into a temporary table, checked and then added to the real table.",
    ],
  },
  "tsql.t12-gorunum-view": {
    baslik: "Views",
    ozet: "Name a query you use often and read it like a table.",
    neden:
      "Writing a query that joins four tables again in every report is tiring and invites mistakes. A view gives the query a name; after that you read it like a table.",
    kullanim:
      "Joins that are used often and showing users only the columns they are allowed to see.",
    giris: [
      [
        "Give the query a name",
        [
          "A view does not copy the data; it stores only the definition of the query. When it is read, it looks at the current tables. CREATE VIEW must be the first statement in the batch, so GO is written in between.",
        ],
      ],
      [
        "Read it like a table",
        ["You can use WHERE, JOIN and GROUP BY on a view."],
      ],
    ],
    ayrinti: [
      [
        "When the data changes",
        [
          "When a new product is added to the table Urun, the view shows it at once; there is no need to refresh. An indexed view is an exception: SQL Server stores the result and updates it as the table changes.",
        ],
      ],
      [
        "Write the sort order outside",
        [
          "In the definition of a view ORDER BY cannot be used without TOP or OFFSET. Even if it is used, it does not guarantee the order of the outer query. Write the order in the SELECT that reads the view.",
        ],
      ],
      [
        "Changing and removing",
        [
          "CREATE OR ALTER VIEW changes the view if it exists and creates it if not. DROP VIEW deletes only the definition; the data in the tables stays.",
        ],
      ],
      [
        "Do not use SELECT *",
        [
          "If a column is added to the table after the view was created, a view with SELECT * does not show it by itself. Write the columns one by one.",
        ],
      ],
      [
        "Filtering a view with calculated values",
        [
          "The view gives the number of products and the total stock of every category. The outer query filters this ready table. You wrote a condition on a total, but HAVING was not needed: seen from outside, ToplamStok is an ordinary column.",
          "GO separates the statement that creates the view from the query after it. CREATE VIEW must stand alone in its own batch.",
        ],
        [
          ["KategoriId", "UrunSayisi", "ToplamStok"],
          ["1", "3", "58"],
          ["2", "2", "85"],
        ],
      ],
    ],
    terimler: [
      "A SELECT query with a name whose definition is stored in the database.",
      "The real table from which the view reads its data.",
    ],
    hatalar: [
      [
        "Thinking that a view makes the query faster",
        "The result is thought to be stored.",
        "An ordinary view is only a definition; the query runs every time.",
      ],
      [
        "Building views on top of views",
        "Reusing looks nice.",
        "After a few layers nobody can tell which tables are read. Keep the layers few.",
      ],
      [
        "Writing ORDER BY inside a view and expecting a sorted result",
        "The query contains a sort order.",
        "Without TOP or OFFSET a view cannot contain ORDER BY; even with them it does not guarantee the order of the outer query. Write ORDER BY in the query that reads the view.",
      ],
    ],
    gercek: [
      "The personnel department opens a view of the employees without the salary column to other departments.",
      "Sales reports use the same view SatisDetay; the calculation is defined in one place.",
    ],
  },
  "tsql.t12-sakli-yordam-stored-procedure": {
    baslik: "Stored procedures",
    ozet: "Store a script with parameters on the server and call it with EXEC.",
    neden:
      "If you collect all steps of a sale under a single name on the server, every app uses the same rule. A stored procedure is a saved T-SQL script that takes parameters and is called with EXEC.",
    kullanim:
      "Recording sales, preparing reports and giving an app limited rights.",
    giris: [
      [
        "Write and call",
        [
          "The parameters are written after the name. With = you can give a default value. Writing the names of the parameters in the EXEC call prevents mistakes in the order.",
        ],
      ],
      [
        "Returning a value",
        [
          "An OUTPUT parameter writes the result to a variable. You must write the word OUTPUT both in the definition and in the call.",
        ],
      ],
    ],
    ayrinti: [
      [
        "SET NOCOUNT ON",
        [
          'It turns off the message "(n rows affected)" that is sent after every statement. @@ROWCOUNT goes on working. Writing it at the start of procedures is a common habit.',
        ],
      ],
      [
        "What is RETURN for?",
        [
          "It ends the procedure at once and can return an integer. This number is usually a status code (0 for success). Use SELECT or OUTPUT to return data.",
        ],
      ],
      [
        "Security",
        [
          "Parameters are treated as values and do not get into the text of the SQL. If you join strings inside the procedure and write EXEC(@sql), you lose this protection. You can give a user permission to run only the procedure and not to use the tables.",
        ],
      ],
      [
        "The prefix sp_",
        [
          "Do not give your own procedures names that start with sp_. SQL Server first looks for such a name among the system procedures, and your name may collide.",
        ],
      ],
      [
        "A parameter with a default value",
        [
          "If no value is given for @EnAzStok, 1 is used. That is why the first call brings only the drinks that are in stock; Maden suyu with a stock of 0 is not included.",
          "The table shows the result of this call. If you write EXEC UrunAra @KategoriId = 1, @EnAzStok = 20;, only Ayran remains. Two different needs are met without changing the inside of the procedure.",
        ],
        [
          ["Ad", "Stok"],
          ["Ayran", "40"],
          ["Süt", "18"],
        ],
      ],
    ],
    terimler: [
      "A T-SQL script stored on the server under a name.",
      "A value given to the procedure when it is called.",
      "A parameter through which the procedure returns a value to the caller.",
    ],
    hatalar: [
      [
        "Forgetting the word OUTPUT in the call",
        "It is in the definition, so that seems enough.",
        "You get no error, but the variable stays unchanged. Write OUTPUT on the EXEC line too.",
      ],
      [
        "Mixing up the order of parameters without names",
        "Two int parameters look alike.",
        "Use the form EXEC UrunSay @KategoriId = 1, @AltFiyat = 10;.",
      ],
      [
        "Adding text from outside to a query and running it with EXEC",
        "The value looks like nothing more than a name.",
        "The text may contain SQL statements; this is called SQL injection. Use the value as a parameter; if you need a dynamic query, pass parameters to sp_executesql.",
      ],
    ],
    gercek: [
      "The till app runs only the procedure SatisKaydet; it cannot write to the tables directly.",
      "A job at night runs the same report procedure with a date as its parameter.",
    ],
  },
};
