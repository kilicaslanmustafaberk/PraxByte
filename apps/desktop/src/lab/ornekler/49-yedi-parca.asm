; Yedi parçalı gösterge: her rakam için hangi parçaların yanacağını bir bayt söyler.
; "Sanal portlar" sekmesinde 82h portunu "Gösterge" görünümünde izle.
; Bit 0 = a (üst çubuk) ... bit 6 = g (orta çubuk). Portlar sanaldır.
org 100h
    xor si, si             ; SI = gösterilecek rakam
    mov cx, 10             ; 0'dan 9'a kadar on rakam
rakam:
    mov al, [parca + si]   ; rakamın parça baytını tablodan al
    out 82h, al            ; göstergeye gönder
    inc si
    loop rakam
    hlt
parca: db 3Fh, 06h, 5Bh, 4Fh, 66h, 6Dh, 7Dh, 07h, 7Fh, 6Fh
