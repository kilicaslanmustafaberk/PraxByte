import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import assert from "node:assert/strict";
import { cdpBaslat, cdpCikis, sleep } from "./lab-cdp.mjs";
const work = mkdtempSync(join(tmpdir(), "pb-lesson-"));
const a = await cdpBaslat(resolve(process.argv[2]), {
	env: {
		...process.env,
		PRAXBYTE_AYAR_KLASORU: join(work, "ayar"),
		PRAXBYTE_VERI_KLASORU: join(work, "veri"),
		TEMP: work,
		TMP: work,
	},
	udf: join(work, "web"),
});
try {
	const p = (await a.inv("profile_create", { name: "Ders", avatar: 1 })).ok;
	const { session } = (await a.inv("profile_open", { id: p.id })).ok;
	const { oturum } = (await a.inv("lab_open", { session })).ok;
	const k = async (komut) => {
		const v = await a.inv("lab_command", { session, oturum, komut });
		if (!v.ok) throw Error(JSON.stringify(v.hata));
		return v.ok;
	};
	let surum = 0,
		errors = 0;
	// Son koşullar derslerdeki elle çözümlerden. Belirsiz bayraklar maskeye alınmaz.
	const cases = [
		["A00", "mov ax,tablo / mov bx,[tablo] / hlt / tablo dw 9", { bx: 9 }],
		["A02", "mov ax,34feh / mov al,2 / mov ah,1", { ax: 258 }],
		["A03", "mov ax,12ffh / mov al,0", { ax: 0x1200 }],
		["A03", "mov ax,1234h / mov bl,0ffh / mov al,bl / mov ah,0", { ax: 255 }],
		["A04", "mov ax,250 / add al,10", { ax: 4 }, 1, 1],
		["A04", "mov ax,250 / add ax,10", { ax: 260 }, 1, 0],
		["A04", "mov al,0ffh / add al,1", {}, 0x8d5, 0x55],
		["A05", "mov al,3 / sub al,5", {}, 0x881, 0x81],
		["A06", "mov al,0ffh / clc / inc al", {}, 0x41, 0x40],
		["A07", "mov al,80h / stc / dec al", {}, 0x801, 0x801],
		["B1", "mov ax,0feh / add al,2 / dec al", { ax: 255 }, 0x41, 1],
		["A08", "mov al,0ffh / cmp al,1", {}, 0x8c1, 0x80],
		["A08", "mov ax,8000h / cmp ax,1", {}, 0x880, 0x800],
		[
			"A09",
			"mov ax,1 / mov cx,3 / tekrar: add ax,ax / loop tekrar",
			{ ax: 8, cx: 0 },
		],
		[
			"A09",
			"mov ax,0 / mov cx,4 / ara: inc ax / cmp ax,2 / loopne ara",
			{ cx: 2, ax: 2 },
		],
		[
			"B2",
			"mov ax,23 / mov bx,0 / bol: cmp ax,5 / jb son / sub ax,5 / inc bx / jmp bol / son: hlt",
			{ ax: 3, bx: 4 },
		],
		["A10", "mov word [201h],5678h / mov ax,[201h]", { ax: 0x5678 }],
		[
			"A11",
			"mov bx,200h / mov si,2 / mov word [202h],9876h / lea ax,[bx+si] / mov cx,[bx+si]",
			{ ax: 0x202, cx: 0x9876 },
		],
		["A11", "mov ax,1234h / xchg al,ah / xchg al,ah", { ax: 0x1234 }],
		[
			"A11",
			"mov bx,300h / mov byte [302h],43h / mov ax,2 / xlat",
			{ ax: 0x43 },
		],
		[
			"A11",
			"les di,[ptr1] / hlt / ptr1 dw 1234h,5678h",
			{ es: 0x5678, di: 0x1234 },
		],
		[
			"A12",
			"mov ax,0fdh / mov bx,ax / shr al,1 / sar bl,1",
			{ ax: 126, bx: 254 },
			1,
			1,
		],
		[
			"A12",
			"mov ax,80h / mov bx,ax / clc / rol al,1 / clc / rcl bl,1",
			{ ax: 1, bx: 0 },
			1,
			1,
		],
		["A13", "mov dx,2 / mov ax,0 / sub ax,1 / sbb dx,0", { dx: 1, ax: 65535 }],
		["A13", "mov al,200 / mov bl,3 / mul bl", { ax: 600 }, 0x801, 0x801],
		["A13", "mov ax,600 / mov bl,7 / div bl", { ax: 0x555 }],
		["A13", "mov dx,0 / mov ax,600 / mov bx,7 / div bx", { ax: 85, dx: 5 }],
		[
			"A14",
			"mov sp,100h / mov ax,1234h / mov bx,5678h / push ax / push bx / pop cx",
			{ sp: 254, cx: 0x5678 },
		],
		["A14", "call islem / hlt / islem: push ax / pop ax / ret", { sp: 65534 }],
		[
			"A15",
			"mov si,200h / mov di,300h / mov cx,3 / cld / rep movsw",
			{ si: 518, di: 774, cx: 0 },
		],
		[
			"B5",
			"mov si,200h / mov di,300h / mov cx,3 / call kopya / hlt / kopya: push cx / cld / rep movsb / pop cx / ret",
			{ cx: 3, di: 771, sp: 65534 },
		],
		["A16", "mov al,7fh / add al,1", {}, 0x800, 0x800],
		["A17", "mov ax,1234h", { ax: 0x1234 }],
		["A18", "mov ax,59h / add al,41h / daa", { ax: 0 }, 1, 1],
		["B6", "mov ax,99h / add al,1 / daa", { ax: 0 }, 1, 1],
	];
	for (const [name, body, expected, mask, bits] of cases) {
		try {
			const kaynak = "org 100h\n" + body.split(" / ").join("\n") + "\nhlt\n";
			await k({ tur: "assemble", kaynak, surum: ++surum });
			await k({ tur: "run" });
			let y;
			for (let i = 0; i < 60; i++) {
				await sleep(45);
				y = await k({ tur: "registers" });
				if (y.asama !== "calisiyor") break;
			}
			assert.equal(y.neden?.durum, "durdu");
			for (const [reg, value] of Object.entries(expected))
				assert.equal(y.veri.yazmaclar[reg], value);
			if (mask) assert.equal(y.veri.yazmaclar.flags & mask, bits);
		} catch (e) {
			errors++;
			console.log(name, body, e.message);
		}
	}
	console.log({ surum, errors });
	assert.equal(errors, 0);
} finally {
	await cdpCikis(a);
}
