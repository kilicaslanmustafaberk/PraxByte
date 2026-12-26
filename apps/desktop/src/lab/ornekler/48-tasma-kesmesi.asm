; INTO: önceki işlem işaretli sayılarda taştıysa 4 numaralı kesmeyi çalıştırır.
org 100h
    mov ax, 0
    mov es, ax
    mov word [es:4*4], tasti   ; 4 numaralı kesmenin yordamı
    mov [es:4*4+2], cs
    mov bl, 0
    mov al, 100
    add al, 27                 ; 127: sığar, OF = 0
    into                       ; hiçbir şey olmaz
    add al, 1                  ; 128 sığmaz: OF = 1, AL = 80h
    into                       ; yordam çalışır
    hlt                        ; BL = 1
tasti:
    inc bl
    iret
