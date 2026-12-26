; Yazılım kesmesi: 60h numaralı kesmeye kendi yordamımızı bağlar, sonra INT ile çağırır.
; Laboratuvarda DOS ve BIOS yoktur; bağlanmamış bir kesme çağrılırsa program durdurulur.
org 100h
    mov ax, 0
    mov es, ax                 ; vektör tablosu 0000 segmentinde
    mov word [es:60h*4], topla ; önce yordamın ofseti
    mov [es:60h*4+2], cs       ; sonra segmenti
    mov ax, 20
    mov bx, 22
    int 60h                    ; FLAGS, CS ve IP yığına konur, yordama gidilir
    hlt                        ; AX = 42
topla:
    add ax, bx
    iret                       ; IP, CS ve FLAGS geri alınır
