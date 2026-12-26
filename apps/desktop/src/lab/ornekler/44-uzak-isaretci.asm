; Segment ve ofset birlikte bellekte durur; LES ikisini tek komutla yükler.
org 100h
    mov ax, 2000h
    mov es, ax
    mov byte [es:10h], 7
    mov ax, 0
    mov es, ax         ; adres unutuldu
    les di, [adres]    ; DI = 10h, ES = 2000h
    mov al, [es:di]
    hlt                ; AX = 7
adres: dw 10h, 2000h   ; önce ofset, sonra segment
