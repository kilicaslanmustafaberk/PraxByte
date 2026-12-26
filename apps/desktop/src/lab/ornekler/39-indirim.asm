; İki ürünü toplar, toplamı saklar, sonra indirimi düşer.
org 100h
    mov ax, 250
    add ax, 130        ; toplam 380
    mov bx, ax         ; indirimsiz toplamı sakla
    sub ax, 45         ; ödenecek 335
    hlt                ; AX = 335, BX = 380
