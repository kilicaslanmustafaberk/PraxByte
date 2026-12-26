; 20 adımda kaç kez üçe ulaşıldığını sayar.
org 100h
    mov ax, 0          ; üçlü sayaç
    mov bx, 0          ; tamamlanan üçlüler
    mov cx, 20
tur:
    inc al
    cmp al, 3
    jne gec
    inc bx             ; bir üçlü tamamlandı
    mov al, 0
gec:
    loop tur
    hlt                ; BX = 6, AL = 2: 20 = 6 x 3 + 2
