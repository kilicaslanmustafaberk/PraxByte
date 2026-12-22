// Görünmez masaüstünün gerçekten yalıttığını zararsız küçük bir pencereyle kanıtlar.
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import test from "node:test";
import { gizliBaslat } from "./masaustu.mjs";

const PS = "C:/Windows/System32/WindowsPowerShell/v1.0/powershell.exe";
const PENCERE = `-NoProfile -Command "Add-Type -AssemblyName System.Windows.Forms; $f = New-Object Windows.Forms.Form; $f.TopMost = $true; $f.Add_Shown({ $f.Activate() }); [Windows.Forms.Application]::Run($f)"`;
const onPlan = () =>
	execFileSync("powershell.exe", ["-NoProfile", "-Command",
		`Add-Type -Name P -Namespace T -MemberDefinition '[DllImport("user32.dll")] public static extern IntPtr GetForegroundWindow(); [DllImport("user32.dll")] public static extern int GetWindowThreadProcessId(IntPtr h, out int p);'; $p=0; [void][T.P]::GetWindowThreadProcessId([T.P]::GetForegroundWindow(), [ref]$p); $p`,
	], { encoding: "utf8", windowsHide: true }).trim();
const bekle = async (kosul) => { for (let i = 0; i < 100; i++) { if (await kosul()) return true; await new Promise((r) => setTimeout(r, 100)); } return false; };

test("gizli pencere açılır, kullanıcı masaüstünde görünmez ve odağı almaz; Alt+F4 yalnız ona gider", async () => {
	const s = await gizliBaslat(PS, { args: PENCERE });
	const cikis = new Promise((r) => s.on("exit", r));
	assert.ok(await bekle(async () => (await s.say()).gizli > 0), "pencere gizli masaüstünde açıldı");
	assert.equal((await s.say()).gorunur, 0);
	assert.notEqual(onPlan(), String(s.pid));
	assert.ok((await s.altF4()) > 0);
	await cikis;
});

test("öldürülen sürecin çıkışı bildirilir", async () => {
	const s = await gizliBaslat(PS, { args: PENCERE });
	const cikis = new Promise((r) => s.on("exit", r));
	assert.ok(s.kill());
	await cikis;
});
