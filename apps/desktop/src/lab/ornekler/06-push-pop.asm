; PUSH ve POP: yığın son giren ilk çıkar (LIFO) düzeniyle çalışır.
org 100h
    mov ax, 1111h
    mov bx, 2222h
    push ax            ; SP 2 azalır, 1111h yığına yazılır
    push bx            ; 2222h yığının tepesinde
    pop ax             ; AX = 2222h (son giren ilk çıkar)
    pop bx             ; BX = 1111h: iki değer yer değiştirdi
    hlt
