//! Yama 01 (sanal port) sınamaları. Baytlar elle çevrildi.

use marty_core::cpu_common::{Register16 as R, Register8 as R8};
use marty_prototip::ports::{Event, SharedPorts};
use marty_prototip::{Init, Machine};

const INIT: Init = Init {
    ds: 0x0200,
    ss: 0x2000,
    sp: 0x0100,
};

fn machine(code: &[u8], ports: &SharedPorts) -> Machine {
    let mut m = Machine::new_8086();
    m.load(code, INIT);
    m.attach_ports(Box::new(ports.clone()));
    m
}

#[test]
fn sirali_okuma_ve_belirlenmis_deger() {
    let code = [
        0xE4, 0x40, // IN AL, 40h
        0x88, 0xC3, // MOV BL, AL
        0xE4, 0x40, // IN AL, 40h
        0x88, 0xC7, // MOV BH, AL
        0xE4, 0x40, // IN AL, 40h
    ];
    let p = SharedPorts::with_inputs(&[(0x40, &[0x11, 0x22, 0x33])]);
    let mut m = machine(&code, &p);
    m.run(10);
    assert_eq!(m.r16(R::BX), 0x2211);
    assert_eq!(m.r8(R8::AL), 0x33);
    let ev = p.state().events;
    assert_eq!(ev.len(), 3);
    assert!(ev.iter().all(|e| matches!(
        e,
        Event::In {
            port: 0x40,
            defined: true,
            ..
        }
    )));
}

#[test]
fn out_gercek_degeri_yakalar() {
    let code = [
        0xB0, 0x42, // MOV AL, 42h
        0xE6, 0x41, // OUT 41h, AL
        0xB0, 0x07, // MOV AL, 7
        0xE6, 0x41, // OUT 41h, AL
    ];
    let p = SharedPorts::default();
    let mut m = machine(&code, &p);
    m.run(10);
    assert_eq!(
        p.state().events,
        vec![
            Event::Out {
                port: 0x41,
                value: 0x42
            },
            Event::Out {
                port: 0x41,
                value: 0x07
            }
        ]
    );
    // MartyPC'nin kendi port istatistiğine ve uç birim (terminal) yoluna hiç ulaşılmadı.
    assert!(!m.io_stats_text().contains("0041"));
}

#[test]
fn on_alti_bit_ve_dx_portlari() {
    let code = [
        0xB8, 0x34, 0x12, // MOV AX, 1234h
        0xE7, 0x50, //       OUT 50h, AX   → 50h=34h, 51h=12h
        0xE5, 0x60, //       IN AX, 60h    → AL=[60h], AH=[61h]
        0x89, 0xC1, //       MOV CX, AX
        0xBA, 0x00, 0x03, // MOV DX, 0300h
        0xEC, //             IN AL, DX
        0xEE, //             OUT DX, AL
        0xB8, 0xEF, 0xBE, // MOV AX, 0BEEFh
        0xEF, //             OUT DX, AX    → 300h=EFh, 301h=BEh
    ];
    let p = SharedPorts::with_inputs(&[(0x60, &[0xCD]), (0x61, &[0xAB]), (0x300, &[0x5A])]);
    let mut m = machine(&code, &p);
    m.run(20);
    assert_eq!(m.r16(R::CX), 0xABCD);
    let outs: Vec<_> = p
        .state()
        .events
        .into_iter()
        .filter_map(|e| match e {
            Event::Out { port, value } => Some((port, value)),
            _ => None,
        })
        .collect();
    assert_eq!(
        outs,
        vec![
            (0x50, 0x34),
            (0x51, 0x12),
            (0x300, 0x5A),
            (0x300, 0xEF),
            (0x301, 0xBE)
        ]
    );
}

#[test]
fn tanimsiz_port() {
    let code = [0xE4, 0x70, 0xE4, 0x40]; // IN AL,70h ; IN AL,40h (kuyruk bitti)
    let p = SharedPorts::with_inputs(&[(0x40, &[])]);
    let mut m = machine(&code, &p);
    m.run(1);
    assert_eq!(m.r8(R8::AL), 0xFF);
    m.run(1);
    assert_eq!(m.r8(R8::AL), 0xFF);
    assert_eq!(
        p.state().events,
        vec![
            Event::In {
                port: 0x70,
                value: 0xFF,
                defined: false
            },
            Event::In {
                port: 0x40,
                value: 0xFF,
                defined: false
            },
        ]
    );
}
