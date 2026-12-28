// Gerçek EXE, gizli masaüstü. Ürün ve WebView2 yalnız bu testin dizinlerini görür.
import assert from "node:assert/strict";
import { existsSync, mkdirSync, mkdtempSync, rmSync, truncateSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join,resolve } from "node:path";
import { DatabaseSync } from "node:sqlite";
import { cdpBaslat, cdpCikis, sleep } from "./lab-cdp.mjs";

const exe=resolve(process.argv[2]);
const work=mkdtempSync(join(tmpdir(),"pb-yonetim-"));
const veri=join(work,"veri"),yz=join(work,"yz");
const env={...process.env,PRAXBYTE_VERI_KLASORU:veri,PRAXBYTE_AYAR_KLASORU:join(work,"ayar"),PRAXBYTE_MODEL_KLASORU:yz,TEMP:work,TMP:work};
delete env.PRAXBYTE_GORUNUR_TEST;
let a;
const ac=async()=>{a=await cdpBaslat(exe,{env,udf:join(work,"web")});};
const kapat=async()=>{assert.notEqual(await cdpCikis(a),null);a=null};
const oku=r=>{if(r.hata!==undefined)throw Error(JSON.stringify(r.hata));return r.ok};
const inv=async(c,p)=>oku(await a.inv(c,p));
const d=async s=>oku(await a.deger(s));
const q=s=>"document.querySelector("+JSON.stringify(s)+")";
const btn=t=>'[...document.querySelectorAll("button")].find(b=>b.innerText.trim()==='+JSON.stringify(t)+')';
async function bekle(s){
 for(let i=0;i<160;i++){if(await d("!!("+s+")").catch(()=>false))return;await sleep(75)}
 throw Error(s+" · "+await d("document.body.innerText.slice(-650)"));
}
async function tik(s){await bekle(s+" && !"+s+".disabled");await d("("+s+".click(),true)").catch(()=>{});await sleep(100)}
const bas=ad=>tik(btn(ad));
const alan=async(s,v)=>{await bekle(q(s));await d(`(()=>{const e=${q(s)};Object.getOwnPropertyDescriptor(Object.getPrototypeOf(e),"value").set.call(e,${JSON.stringify(v)});e.dispatchEvent(new Event(e.tagName==="SELECT"?"change":"input",{bubbles:true}))})()`)};
const kart=ad=>`[...document.querySelectorAll(".pb-profile-card")].find(b=>b.querySelector(".pb-profile-name").textContent===${JSON.stringify(ad)})`;
const menu=ad=>tik(q('.pb-rail-item[aria-label="'+ad+'"]'));
const yonet=async ad=>{await tik(kart(ad));await bekle(q("#pb-yonet-ad"))};
const ayar=()=>menu("Ayarlar");
const yonetime=async()=>{await ayar();await bas("Profilleri yönet");await bekle(btn("Profil seçimine dön"))};
const ad="Çağrı Şen", cpp="cpp.c00-program-ve-algoritma", py="python.p00-python-nedir";
let id;
function sql(s,p=[]){
 const c=new DatabaseSync(join(veri,id,"profil.sqlite"),{readOnly:true});
 try{return c.prepare(s).get(...p)?.v}finally{c.close()}
}
const tamam=ders=>sql("SELECT count(*) v FROM lesson_progress WHERE completed=1 AND lesson_id=?",[ders]);
async function harita(kind){
 const editor=kind==="monaco"?".monaco-editor":".cm-content";
 for(const ara of [false,true]){
  for(const [ad,kok] of [["Kod editörü",editor],["Not defterim",".pb-notes"]]){
   if(ara){
    await d('document.querySelector(".pb-metro-durak").dispatchEvent(new MouseEvent("click",{bubbles:true}))');
    await bekle(q(".pb-metro-durak[aria-pressed=true]"));
    await alan(".pb-hs-ara input","Python");await bekle(q(".pb-hs-ara li"));
   }
   await menu(ad);await bekle(q(kok));await bekle(q('.pb-rail-item[aria-current=page][aria-label="'+ad+'"]'));
   await menu("Harita");await bekle(q(".pb-hs"));await bekle(q('.pb-rail-item[aria-current=page][aria-label="Harita"]'));
   assert.equal(await d("!!"+q(kok)),false);
  }
 }
 console.log("GEÇTİ",kind,"4 yön, normal ve durak + arama");
}
async function sil(isim){
 await yonet(isim);await bas("Profili sil…");await bekle(q("dialog[open]"));
 assert.ok(await d(btn("Profili sil")+".disabled"));
 await bas("Vazgeç");await bekle("!"+q("dialog[open]"));
 await bas("Profili sil…");await alan(".pb-yonet-onay .pb-input",isim);await bas("Profili sil");
 await bekle("!"+q("#pb-yonet-ad"));
}
try{
 mkdirSync(join(yz,"modeller"),{recursive:true});
 const sahte=join(yz,"modeller","gemma-4-E2B_q4_0-it.gguf");
 writeFileSync(sahte,"sahte");truncateSync(sahte,3349516256);
 const yarim=join(yz,"modeller","gemma-4-E4B_q4_0-it.gguf.indiriliyor");
 writeFileSync(yarim,"test");
 await ac();await bekle(q("form .pb-input"));await alan("form .pb-input","Ada");
 await tik(q("form button[type=submit]"));await tik(q("#welcome + p + div button:last-child"));await bekle(q(".pb-home"));
 const {session}=await inv("profile_active");id=session.profileId;
 await inv("profile_create",{name:"Bora",avatar:2});
 for(const lessonId of [cpp,py]) await inv("lesson_mark",{session,lessonId,completed:true,review:true});
 await inv("lesson_bookmark",{session,lessonId:cpp,on:true});
 const not=await inv("note_create",{session});
 await inv("note_save",{session,id:not.id,revision:not.revision,title:"Koru",body:"özel not"});
 await d(`(localStorage.setItem("soru-kayit-${id}/cpp",'{"sonuc":{},"gecmis":[],"sinav":null}'),true)`);
 // Gerçek Rust sınırının hemen altı ve üstü. Büyük gövdeyi sayfada üret.
 const boy=await d(`(async()=>{
   const session=(await window.__TAURI_INTERNALS__.invoke("profile_active")).session;
   const kaydet=body=>window.__TAURI_INTERNALS__.invoke("records_save",{session,records:[{name:"devre-kayit/sinir",body}]});
   const html=JSON.stringify({parcalar:[{id:"m1",tur:"motor",x:1,y:1,deger:5}],kablolar:[],ek:"漢".repeat(98000)});
   const paket=kod=>JSON.stringify({ad:"Sınır",kod,html,sayfalar:[{ad:"devre-kopyasi.html",html}],girdi:"",yerel:{},zaman:1});
   const boy=s=>new TextEncoder().encode(s).length;
   const n=Math.floor((1048576-boy(paket("")))/6);
   const ilk=paket(String.fromCharCode(1).repeat(n));await kaydet(ilk);
   try{await kaydet(paket(String.fromCharCode(1).repeat(n+1)));return -1}catch{return boy(ilk)}
 })()`);
 assert.ok(boy>=1048571&&boy<=1048576);
 assert.equal(sql("SELECT length(cast(body as blob)) v FROM student_records WHERE name='devre-kayit/sinir'"),boy);
 console.log("GEÇTİ devre kayıt sınırı",boy);
 await menu("Not defterim");await bas("Yeni not");await alan(".pb-note-body","bekleyen0129");
 await yonetime();assert.equal(sql("SELECT count(*) v FROM notes WHERE body='bekleyen0129'"),1);
 await yonet("Ada");
 await alan(".pb-yonet input.pb-input","  ");assert.ok(await d(btn("Değişiklikleri kaydet")+".disabled"));
 await alan(".pb-yonet input.pb-input",ad);await tik(q('.pb-yonet input[type=radio]:not(:checked)'));await bas("Değişiklikleri kaydet");
 await bekle(kart(ad));assert.ok((await inv("profile_list")).profiles.some(p=>p.id===id&&p.displayName===ad));
 await yonet(ad);await bas("Profil yedeği oluştur");await bekle('document.body.innerText.includes("Yedek oluşturuldu")');
 const once=(await inv("backup_list",{profileId:id}))[0];assert.ok(once.saglam);
 await alan(".pb-yonet select","cpp");await bas("İlerlemeyi sıfırla…");
 await bekle('document.activeElement.innerText==="Vazgeç"');
 await d('document.querySelector("dialog[open]").dispatchEvent(new Event("cancel",{cancelable:true}))');
 await bekle("!"+q("dialog[open]"));assert.equal(tamam(cpp),1);
 await bas("İlerlemeyi sıfırla…");
 await d(`(()=>{const b=${btn("İlerlemeyi sıfırla")};b.click();b.click()})()`);
 await bekle(kart(ad));assert.equal(tamam(cpp),0);assert.equal(tamam(py),1);
 assert.equal((await inv("backup_list",{profileId:id})).length,2);
 assert.equal(sql("SELECT bookmark v FROM lesson_activity WHERE lesson_id=?",[cpp]),1);
 assert.equal(sql("SELECT body v FROM notes WHERE id=?",[not.id]),"özel not");
 console.log("GEÇTİ ad, simge, yedek, vazgeçme, çift tıklama, tek eğitim ve kişisel veriler");
 await bas("Profil seçimine dön");await tik(kart(ad));await bekle(q(".pb-home"));
 assert.equal(await d(`localStorage.getItem("soru-kayit-${id}/cpp")`),null);
 await bekle(q('.pb-hat[data-egitim=python] [aria-valuenow="1"]'));
 await bekle(q('.pb-hat[data-egitim=cpp] [aria-valuenow="0"]'));
 await bekle(q("#pb-bugun-baslik + ul li"));
 assert.doesNotMatch(await d(q("#pb-bugun-baslik + ul")+".innerText"),/Yanlış yaptığın|Vakti gelen/);
 await tik(q(".pb-og-dugme"));await alan(".pb-og-sor textarea","Kaç ders tamamladım?");await tik(q(".pb-og-sor button"));
 await bekle('document.querySelector(".pb-og-yanit")?.innerText.includes("1 tanesini tamamladın, 0 farklı soru")');
 await tik(q(".pb-og-dugme"));
 console.log("GEÇTİ günlük öneri ve kişisel ilerleme yanıtı");
 await menu("Eğitimler");
 const merkez=async()=>{
  await bekle(q('.pb-egitim-karti[data-egitim=python] progress[value="1"]'));
  await bekle(q('.pb-egitim-karti[data-egitim=cpp][data-durum=yeni]'));
  await tik(q('.pb-egitim-karti[data-egitim=cpp] h2 button'));
  await bekle(q('.pb-genel-devam progress[value="0"]'));
 };
 await merkez();
 const arac=ad=>'[...document.querySelectorAll(".pb-araclar button")].find(x=>x.querySelector("b").textContent==='+JSON.stringify(ad)+')';
 await tik(arac("İlerleme"));
 await bekle(q('.pb-dil-karti progress[aria-label^="C++"][value="0"]'));
 await bekle(q('.pb-dil-karti progress[aria-label^="Python"][value="1"]'));
 await menu("Eğitimler");await tik(q("#pb-sekme-tekrar"));
 await bekle(q(".pb-tekrar"));await tik(arac("Yanlışlarım"));
 await bekle('document.body.innerText.includes("Yanlış yanıtladığın soru yok")||document.getElementById("pb-yanlis-bos")');
 await menu("Harita");await bekle(q(".pb-hs"));
 await bekle(q(".pb-hs-suz [data-egitim=python] small")+'.textContent.trim().startsWith("1 /")');
 await bekle(q(".pb-hs-suz [data-egitim=cpp] small")+'.textContent.trim().startsWith("0 /")');
 console.log("GEÇTİ ana sayfa, kartlar, genel bakış, ilerleme, tekrar, yanlışlar ve harita");
 await harita("codemirror");
 await yonetime();await yonet(ad);await bas("İlerlemeyi sıfırla…");await bas("İlerlemeyi sıfırla");await bekle(kart(ad));assert.equal(tamam(py),0);
 await kapat();await ac();await bekle(kart(ad));assert.equal(tamam(py),0);assert.equal(tamam(cpp),0);
 assert.equal(sql("SELECT length(cast(body as blob)) v FROM student_records WHERE name='devre-kayit/sinir'"),boy);
 await assert.rejects(inv("backup_restore",{profileId:id,name:"gecersiz.sqlite"}));
 assert.equal(tamam(cpp),0);
 await inv("backup_restore",{profileId:id,name:once.ad});assert.equal(tamam(cpp),1);assert.equal(tamam(py),1);
 const o=await inv("profile_open",{id});
 await inv("profile_settings_save",{session:o.session,document:{version:1,editor:{kind:"monaco"}}});
 await inv("profile_close");
 await tik(kart(ad));await bekle(q(".pb-home"));await menu("Harita");await bekle(q(".pb-hs"));await harita("monaco");
 console.log("GEÇTİ tüm eğitimler, yeniden açılış ve yedekten dönüş");
 await yonetime();await sil("Bora");await bekle(kart(ad));assert.equal((await inv("profile_list")).profiles.length,1);
 assert.ok(existsSync(sahte));
 await bas("Profil seçimine dön");await tik(kart(ad));await bekle(q(".pb-home"));
 await ayar();await tik(q("#pb-set-tab-yapayzeka"));
 await bas("Yarım indirmeyi temizle…");await bas("Evet, sil");await bekle("!"+btn("Yarım indirmeyi temizle…"));assert.ok(!existsSync(yarim));
 await bas("Modeli kaldır…");await bas("Vazgeç");assert.ok(existsSync(sahte));await bas("Modeli kaldır…");await bas("Evet, sil");
 await bekle("!"+btn("Modeli kaldır…"));assert.ok(!existsSync(sahte));
 await bas("Profilleri yönet");await bekle(btn("Profil seçimine dön"));await sil(ad);await bekle(q("form .pb-input"));assert.equal((await inv("profile_list")).profiles.length,0);
 console.log("GEÇTİ yalnız sahte model, yarım indirme, ikinci ve son profil silme");
}finally{
 if(a&&!a.cikti())await kapat();
 rmSync(work,{recursive:true,force:true,maxRetries:9,retryDelay:400});
}
