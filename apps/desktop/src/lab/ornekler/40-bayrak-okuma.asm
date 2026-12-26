; PUSHF bayrakları yığına koyar; POP ile yazmaca alınıp incelenir.
org 100h
    stc                ; CF = 1
    pushf
    pop ax
    and ax, 1          ; en alttaki bit CF'dir
    clc                ; CF = 0
    pushf
    pop bx
    and bx, 1
    hlt                ; AX = 1, BX = 0
