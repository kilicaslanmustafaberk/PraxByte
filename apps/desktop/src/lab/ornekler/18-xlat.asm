; Tablodan çevirme: 0-15 arasındaki sayıyı '0'-'F' karakterine çevirir.
org 100h
    mov al, 3Bh
    and al, 0Fh        ; yalnız düşük dört bit: 0Bh
    mov bx, tablo
    xlat               ; AL = [BX + AL]
    mov ah, 0
    hlt                ; AX = 0042h, yani 'B'
tablo: db "0123456789ABCDEF"
