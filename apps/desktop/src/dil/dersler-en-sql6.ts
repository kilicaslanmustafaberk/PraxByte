/**
 * SQL eğitiminin ileri birleştirme ve alt sorgu derslerinin İngilizce anlatımı (0.9.5). Koşullar dersler-en.ts ile
 * aynıdır: yalnız dil denemesinde yüklenir, bir insan henüz gözden geçirmedi.
 */
import type { DersCevirisi } from "./dersCeviri.ts";

export const DERSLER_EN_SQL6: Record<string, DersCevirisi> = {
  "tsql.t06-diger-birlestirmeler": {
    baslik: "RIGHT, FULL and CROSS JOIN",
    ozet: "Keep both sides or produce all pairs.",
    neden:
      "Sometimes you want to keep the right table, sometimes both tables, and sometimes you want to see every combination side by side. RIGHT, FULL and CROSS JOIN are there for this.",
    kullanim:
      "Comparing two lists, checking for missing records and producing all possible pairs.",
    giris: [
      [
        "FULL JOIN keeps both sides",
        [
          "A product without a category and a category without products appear in the same result. The missing side shows NULL.",
        ],
      ],
      [
        "CROSS JOIN produces all pairs",
        [
          "The numbers of rows are multiplied: 3 departments and 3 projects give 9 rows. There is no matching condition.",
        ],
      ],
    ],
    ayrinti: [
      [
        "LEFT JOIN instead of RIGHT JOIN",
        [
          "A RIGHT JOIN B and B LEFT JOIN A give the same rows. To make reading easier, most teams always write the table to be kept on the left.",
        ],
      ],
      [
        "Seeing only the differences",
        [
          "If you filter the result of a FULL JOIN for rows where the key of one side is NULL, only the records without a partner remain.",
        ],
      ],
      [
        "CROSS JOIN grows quickly",
        [
          "Two tables with 1,000 rows each produce 1,000,000 rows. A join whose ON condition is forgotten has the same effect.",
        ],
      ],
      [
        "Where two lists do not agree",
        [
          "A check asks two questions together: is there an order without a customer, and is there a customer without an order? FULL JOIN keeps both sides, so both are found in a single query.",
          "The WHERE line removes the rows that match. Only rows where one side is NULL remain. By looking at which column is empty, you understand in which table the problem is.",
        ],
        [
          ["AdSoyad", "SiparisId"],
          ["Sevgi Taş", "NULL"],
          ["NULL", "105"],
        ],
      ],
    ],
    terimler: [
      "Keeps every row of the right table.",
      "Keeps the rows without a partner from both tables.",
      "Pairs every row on the left with every row on the right; ON is not written.",
    ],
    hatalar: [
      [
        "Writing ON with CROSS JOIN",
        "ON is required in the other joins.",
        "CROSS JOIN has no condition; if you need one, use INNER JOIN.",
      ],
      [
        "Thinking that RIGHT JOIN keeps the table on the left",
        "The table in FROM looks like the main table.",
        "The name says it: RIGHT keeps the one on the right.",
      ],
      [
        "Showing only the key of the left table after a FULL JOIN",
        "The key is assumed to have the same value in both tables.",
        "In a row that exists only on the right, the left key is NULL and you cannot tell whom the row belongs to. Write COALESCE(sol.Id, sag.Id).",
      ],
    ],
    gercek: [
      "The accounts department compares bank movements with the list of invoices by FULL JOIN and examines those without a partner.",
      "In a shift plan every day is paired with every employee by CROSS JOIN.",
    ],
  },
  "tsql.t06-self-join": {
    baslik: "SELF JOIN",
    ozet: "Join a table to itself; show an employee next to their manager.",
    neden:
      "The manager of an employee is in the same Calisan table. To write both names side by side, you join the table with itself.",
    kullanim:
      "Chains of managers, parent categories and comparisons within one table.",
    giris: [
      [
        "Give the same table two names",
        [
          "c stands for the employee, y for the manager. There is only one table; the aliases let you use it as if it were two.",
        ],
      ],
      [
        "Do not lose the person at the top",
        [
          "A person without a manager is dropped by INNER JOIN. LEFT JOIN shows that person with NULL as the manager.",
        ],
      ],
    ],
    ayrinti: [
      [
        "Comparing within one table",
        [
          "To find pairs of products with the same price, you can match the table with itself on Fiyat. The condition a.UrunId < b.UrunId prevents a product from matching itself and every pair from being written twice.",
        ],
      ],
      [
        "One step up",
        [
          "Each join goes up only one step. For the manager's manager you need a third copy. If the number of steps is not known, a recursive CTE is used.",
        ],
      ],
      [
        "Comparing an employee with the manager",
        [
          "With two copies of the same table, the information about two people comes side by side in one row and can be compared. Here c shows the employee and y that employee's manager.",
          "In this table everyone started after their manager; if you write the condition with <, the result is empty. With > you can also calculate how many years later they started. The difference of YEAR looks only at the years and ignores the months.",
        ],
        [
          ["Calisan", "Yonetici", "YilFarki"],
          ["Emre Güneş", "Nur Aksoy", "3"],
          ["Derya Polat", "Nur Aksoy", "1"],
          ["Kerem Uçar", "Derya Polat", "4"],
          ["Lale Şen", "Nur Aksoy", "2"],
          ["Tolga Bal", "Emre Güneş", "3"],
        ],
      ],
    ],
    terimler: [
      "Joining a table with a second copy of itself.",
      "Records that stand above and below each other.",
      "A foreign key that points to the primary key of the same table.",
    ],
    hatalar: [
      [
        "Writing FROM Calisan JOIN Calisan without aliases",
        "It seems unnecessary because it is the same table.",
        "SQL Server cannot tell the two copies apart and gives an error. Name both of them.",
      ],
      [
        "Writing ON c.CalisanId = y.YoneticiId and taking y for the manager",
        "Both columns look right.",
        "Written this way, y is the person below c. Write c.YoneticiId = y.CalisanId.",
      ],
      [
        "Expecting an employee without a manager to appear with INNER JOIN",
        "It is the same table, so all employees are on both sides.",
        "The YoneticiId of the person at the top is NULL and matches no row. Use LEFT JOIN to show that person too.",
      ],
    ],
    gercek: [
      "In a company phone book, the manager's name is written next to each person.",
      "On a news site a subcategory is shown together with its parent category.",
    ],
  },
  "tsql.t06-coklu-birlestirme": {
    baslik: "Joining several tables",
    ozet: "Chain three and four tables by following the keys.",
    neden:
      'The answer to "Which products did Ayla Demir buy?" is spread over four tables: customer, order, order detail and product. You follow the keys and connect the tables like a chain.',
    kullanim: "Invoices, transcripts, loan lists and detailed sales reports.",
    giris: [
      [
        "Every JOIN adds a table",
        [
          "The second JOIN is applied to the result of the first one. DersKaydi is the table in between: on one side it points to the student, on the other to the course.",
        ],
      ],
      [
        "Follow the connection in the schema",
        [
          "If the two tables you want to join have no column in common, find the table between them. Ogrenci and Ders are not connected directly; the way goes through DersKaydi.",
        ],
      ],
    ],
    ayrinti: [
      [
        "Mixing the kinds of join",
        [
          "A row that you keep with LEFT JOIN can be dropped by an INNER JOIN written later. Once you use LEFT JOIN in a chain, you usually have to write the following connections as LEFT JOIN too.",
        ],
      ],
      [
        "Does the order change the result?",
        [
          "If there are only INNER JOINs, the order in which the tables are written does not change the result. With outer joins it can.",
        ],
      ],
      [
        "Finish with a total",
        ["By grouping the joined rows you can find the amount per customer."],
      ],
      [
        "Connecting four tables step by step",
        [
          'The answer to "In the delivered orders, who bought which product and how many?" is spread over four tables. You go from the customer to the order, from the order to its lines and from the line to the product. Every JOIN adds one table to the previous result.',
          "Order 105 was delivered too, but no customer is written for it. INNER JOIN drops it. If a report has fewer rows than you expect, look for missing connections of this kind first.",
        ],
        [
          ["AdSoyad", "Urun", "Adet"],
          ["Ayla Demir", "Ayran", "4"],
          ["Ayla Demir", "Makarna", "2"],
          ["Kaan Yurt", "Pirinç", "1"],
          ["Kaan Yurt", "Ayran", "2"],
        ],
      ],
    ],
    terimler: [
      "A student has many courses, and a course has many students.",
      "A table that keeps a many-to-many relationship with two foreign keys.",
      "One more table is added to the result in every step.",
    ],
    hatalar: [
      [
        "Grouping customers only by AdSoyad",
        "The name is assumed to identify the person.",
        "There are two different people named Ayla Demir. Group by MusteriId as well.",
      ],
      [
        "Skipping the table in between and writing o.OgrenciNo = d.DersId",
        "It is assumed that the two tables can be connected directly.",
        "Follow the foreign keys in the schema; the way goes through DersKaydi.",
      ],
      [
        "Connecting the table after a LEFT JOIN with INNER JOIN",
        "The first LEFT JOIN is thought to keep its rows until the end.",
        "In a row without a partner the columns of the table in between are NULL, and the next INNER JOIN removes that row. Use LEFT JOIN for the rest of the chain as well.",
      ],
    ],
    gercek: [
      "A transcript is made from the tables of students, course registrations and courses.",
      "A library shows who borrowed a book and when by joining three tables.",
    ],
  },
  "tsql.t06-cogalan-satir-hatasi": {
    baslik: "The multiplied rows mistake",
    ozet: "See how a join inflates totals and prevent it.",
    neden:
      "The revenue report shows twice the real amount, but the query gives no error. The join may have multiplied the rows and inflated the total. You catch this mistake by watching the number of rows.",
    kullanim:
      'Every report with a total and every join with more than one "many" side.',
    giris: [
      [
        "One row, more than one partner",
        [
          "Order 101 has two lines. When Siparis and SiparisDetay are joined, the order is written twice. This is not wrong; now every row describes an order line and not an order.",
        ],
      ],
      [
        "Know what you are counting",
        [
          "COUNT(*) counts rows here. For the number of orders write COUNT(DISTINCT s.SiparisId).",
        ],
      ],
    ],
    ayrinti: [
      [
        'Two "many" sides collide',
        [
          "Ayran has 3 order lines and 3 stock movements. If you join both in the same query, 3 × 3 = 9 rows appear and the number sold looks three times as large.",
        ],
      ],
      [
        "Sum first, then join",
        [
          "If you first group each table by product, only one row per product is left and the join no longer multiplies. You do this with a subquery or a CTE. The WITH … AS (…) lines below give a temporary name to an intermediate result of the query; this is called a CTE and is covered in detail in the next module.",
        ],
      ],
      [
        "DISTINCT is no cure",
        [
          "DISTINCT hides the multiplication but does not correct the totals; it can also merge two records that really are equal. Find the cause of the multiplication first.",
        ],
      ],
      [
        "Were rows counted, or orders?",
        [
          "Customer 1 has two orders, and these orders have three lines in total. When customer, order and lines are joined, the customer appears three times. In this case COUNT(*) is the number of rows and not of orders.",
          "The query below gives the two numbers side by side. COUNT(DISTINCT s.SiparisId) counts the same order once, so it shows the correct result. For totals such as an amount DISTINCT does not help; there the lines must first be summed per order.",
        ],
        [
          ["MusteriId", "Satir", "Siparis"],
          ["1", "3", "2"],
          ["2", "2", "1"],
          ["3", "2", "1"],
          ["5", "2", "1"],
        ],
      ],
    ],
    terimler: [
      "A main record has more than one child record.",
      "A row is written more than once in a join.",
      "What one row of the result stands for.",
    ],
    hatalar: [
      [
        "Correcting an inflated total with SUM(DISTINCT Adet)",
        "It is assumed that the repeated rows go away.",
        "Two real sales with the same quantity also become one. Sum first, then join.",
      ],
      [
        "Never looking at the number of rows",
        "When the query runs without an error, it is assumed to be correct.",
        "After every JOIN compare the number of rows with your estimate.",
      ],
      [
        "Connecting two separate detail tables to the main table in one query and summing",
        "Each table is connected to the main table with the right column.",
        "3 payments and 4 items produce 12 rows, and both totals are inflated. Sum each detail on its own first, then connect it as a single row.",
      ],
    ],
    gercek: [
      "The shipping fee is written once per order; joined with the details it is repeated in every row and inflates the total.",
      "Before writing a report, the number of rows before and after the join is compared.",
    ],
  },
  "tsql.t07-alt-sorgular": {
    baslik: "Subqueries",
    ozet: "Use the result of one query inside another.",
    neden:
      'For "products more expensive than the average" you must first find the average and then compare every product with it. A subquery does both steps in one query.',
    kullanim:
      "Values above the average, the newest record and values that occur in another table.",
    giris: [
      [
        "Comparing with a single value",
        [
          "The query in parentheses produces a single number. The WHERE outside compares the price of every product with it.",
        ],
      ],
      [
        "Searching in a list",
        [
          "IN uses the column returned by the subquery like a list. Below, the products that occur in at least one order are found.",
        ],
      ],
    ],
    ayrinti: [
      [
        "If the subquery returns more than one row",
        [
          "Operators such as = or > expect a single value. If the subquery returns two rows, SQL Server gives an error. Use IN if you expect more than one value.",
          "If the subquery returns no row, the value is NULL; the comparison is unknown and no row comes back.",
        ],
      ],
      [
        "A subquery tied to the outer row",
        [
          "The subquery below takes the value a.KategoriId from the outer row. Every product is compared with the average of its own category. Logically it is calculated again for every outer row; SQL Server may find a shorter way.",
        ],
      ],
      [
        "A subquery in FROM",
        [
          "A subquery can also be used like a table. In that case an alias is required. If it becomes hard to read, WITH is clearer.",
        ],
      ],
      [
        "The most expensive one in its category",
        [
          "Finding the highest price in the whole table is easy. If you want the highest one of each category, the subquery must look at the category of the outer row. The connection d.KategoriId = u.KategoriId does this.",
          "This is called a correlated subquery; in meaning it is evaluated again for every outer row. The category of Bez çanta is NULL, so the equality is never true and the product does not appear in the list.",
        ],
        [
          ["KategoriId", "Ad"],
          ["1", "Süt"],
          ["2", "Pirinç"],
          ["3", "Çamaşır suyu"],
        ],
      ],
    ],
    terimler: [
      "A SELECT written in parentheses inside another query.",
      "A subquery that returns one row and one column.",
      "A subquery that uses a value of the outer row.",
    ],
    hatalar: [
      [
        "Writing WHERE Fiyat > AVG(Fiyat)",
        "It is assumed that the average can be used directly.",
        "Calculate the average in a subquery: WHERE Fiyat > (SELECT AVG(Fiyat) FROM Urun).",
      ],
      [
        "Using = with a subquery that returns many rows",
        "With today's data it returns a single row.",
        "When the data grows, it gives an error. Use IN, or write a summary that guarantees a single value.",
      ],
      [
        "Expecting a comparison with 0 when the subquery finds no row",
        "An empty result is expected to behave like zero.",
        "An empty subquery for a single value gives NULL. Fiyat > NULL counts as unknown and no row comes back; there is no error message either.",
      ],
    ],
    gercek: [
      "The personnel department lists those whose salary is below the average of their department.",
      "A shop finds the orders of the last order date with WHERE Tarih = (SELECT MAX(Tarih) …).",
    ],
  },
  "tsql.t07-exists-ve-not-exists": {
    baslik: "EXISTS and NOT EXISTS",
    ozet: "Safely find records that have a match or have none at all.",
    neden:
      'For "customers who have never ordered" the content of the orders does not matter; it is enough to know whether there is one. This is what EXISTS asks.',
    kullanim:
      'Finding missing records, checking for connected records before deleting and conditions of the kind "at least one".',
    giris: [
      [
        "Ask whether there is one",
        [
          "For every customer the subquery looks for a partner in the Siparis table. If it finds one, the row stays. Writing SELECT 1 is enough; the value itself is not looked at.",
        ],
      ],
      [
        "Find what is not there",
        [
          "NOT EXISTS keeps the records for which the subquery finds no row at all.",
        ],
      ],
    ],
    ayrinti: [
      [
        "Why can NOT IN give an empty result?",
        [
          "The Siparis table has a row whose customer is NULL. For customer 4, the comparison 4 <> NULL is unknown; the NOT IN condition is not true for any row.",
          "NOT EXISTS only looks at whether a partner is found, so it is not affected. If you use NOT IN, add IS NOT NULL to the subquery.",
        ],
      ],
      [
        "The difference from a join",
        [
          "INNER JOIN writes a customer with two orders twice. EXISTS does not multiply rows; a customer appears at most once.",
        ],
      ],
      [
        "Adding a condition",
        [
          "You can write further conditions in the subquery: customers who have a delivered order.",
        ],
      ],
      [
        "Products that were never sold",
        [
          'While the shelves are being arranged, someone looks for products that were never ordered. For every product NOT EXISTS asks "is there an order line with this product?" and keeps the product if there is none.',
          'If the connection d.UrunId = u.UrunId in the subquery is forgotten, the question becomes "is there any order line at all?". Since the table has rows, the answer is yes for every product and the result is empty.',
        ],
        [
          ["UrunId", "Ad"],
          ["2", "Maden suyu"],
          ["6", "Çamaşır suyu"],
          ["8", "Bez çanta"],
        ],
      ],
    ],
    terimler: [
      "True if the subquery finds at least one row.",
      "True if the subquery finds no row.",
      "If the list contains NULL, NOT IN returns no rows.",
    ],
    hatalar: [
      [
        "Not writing the connection to the outer table in the subquery",
        "EXISTS is assumed to match by itself.",
        "Without a connecting condition the subquery gives the same answer for every row; either all rows come back or none.",
      ],
      [
        "Using NOT IN with a column that can be NULL",
        "The test data has no NULL, and it works.",
        "Write NOT EXISTS.",
      ],
      [
        "Trying to choose the right column inside EXISTS",
        "It is thought that the value returned by the subquery is looked at.",
        "EXISTS only looks at whether there is a row. SELECT 1 is enough; what matters is the WHERE condition of the subquery.",
      ],
    ],
    gercek: [
      "Before a product is deleted, EXISTS checks whether it occurs in any order.",
      "A library finds the books that were never lent with NOT EXISTS.",
    ],
  },
};
