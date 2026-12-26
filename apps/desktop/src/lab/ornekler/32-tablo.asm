; Adresleme: 3 satır, 4 sütunluk tabloda 1. satırın 2. sütununu okur (sayma 0'dan başlar).
org 100h
    mov ax, 1          ; satır
    add ax, ax         ; AX = 2
    add ax, ax         ; AX = 4: bir satırda 4 eleman var, satır 4'ten başlar
    mov bx, ax
    mov si, 2          ; sütun
    lea di, [bx+si]    ; LEA belleği okumaz, adresi hesaplar: DI = 6
    mov al, [tablo+bx+si]
    mov ah, 0
    hlt                ; AX = 17
tablo: db  1,  2,  3,  4
       db 15, 16, 17, 18
       db 31, 32, 33, 34
