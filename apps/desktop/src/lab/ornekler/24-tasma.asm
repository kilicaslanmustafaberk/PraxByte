; Bayraklar: aynı toplama işaretsiz okunca doğru, işaretli okunca yanlış olabilir.
org 100h
    mov al, 100
    add al, 50         ; AL = 150. İşaretsiz doğru (CF = 0), işaretli taşar (OF = 1)
    mov bl, 200
    add bl, 100        ; BL = 44. İşaretsiz taşar (CF = 1), işaretli -56 + 100 = 44 doğru (OF = 0)
    mov ah, 0
    mov bh, 0
    hlt                ; her ADD'den sonra bayrak panelinde CF ve OF'yi karşılaştır
