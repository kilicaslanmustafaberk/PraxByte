; Fiziksel adres = segment x 16 + ofset. 2000h:0010h ile 2001h:0000h aynı bayttır.
org 100h
    mov ax, 2000h
    mov es, ax
    mov byte [es:0010h], 5Ah   ; fiziksel 20010h
    mov ax, 2001h
    mov es, ax
    mov bl, [es:0000h]         ; fiziksel 20010h: az önce yazılan bayt
    mov bh, 0
    hlt                        ; BX = 5Ah
