-- Bir depodaki ürünleri ve stok hareketlerini izler.
CREATE TABLE urunler (
    urun_id   INTEGER PRIMARY KEY,
    ad        VARCHAR(60) NOT NULL,  -- Ürün adı
    birim     VARCHAR(10) NOT NULL   -- Ölçü birimi
);

CREATE TABLE stok_hareketleri (
    hareket_id INTEGER PRIMARY KEY,
    urun_id    INTEGER NOT NULL REFERENCES urunler (urun_id),
    miktar     INTEGER NOT NULL      -- Giriş artı, çıkış eksi
);

INSERT INTO urunler (urun_id, ad, birim) VALUES
    (1, 'Vida', 'adet'),
    (2, 'Kablo', 'metre'),
    (3, 'Çelik levha', 'adet');

INSERT INTO stok_hareketleri (hareket_id, urun_id, miktar) VALUES
    (1, 1, 120), (2, 1, -35), (3, 2, 50), (4, 3, 8), (5, 2, -12);

-- Her ürünün güncel stoğu, en çoktan en aza
SELECT u.ad,
       SUM(h.miktar) AS stok,
       u.birim
FROM urunler AS u
JOIN stok_hareketleri AS h ON h.urun_id = u.urun_id
GROUP BY u.urun_id, u.ad, u.birim
HAVING SUM(h.miktar) > 0
ORDER BY stok DESC;
