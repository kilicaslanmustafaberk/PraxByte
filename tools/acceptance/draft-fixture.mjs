// Yalnız Accept-Drafts.ps1 tarafından oluşturulan geçici veritabanı.
import { DatabaseSync } from "node:sqlite";
import { realpathSync, writeFileSync, existsSync } from "node:fs";
import { join, relative, sep } from "node:path";
import { tmpdir } from "node:os";

const [, , path, action] = process.argv;
const root = realpathSync(tmpdir());
const parts = relative(root, realpathSync(path)).split(sep);
if (parts[0] === ".." || parts[1] !== "veri" || parts.at(-1) !== "profil.sqlite" ||
  !existsSync(join(root,parts[0],"draft-test.marker"))) throw Error("Test alanı gerekli");

const db = new DatabaseSync(path);
function check(id, predicate) {
  const row = db.prepare("SELECT code FROM drafts WHERE document_id=?").get(id);
  if (!row || !predicate(row.code)) throw Error("Beklenen taslak bulunamadı.");
}
try {
  switch(action) {
    case "block":
      db.exec("CREATE TRIGGER pb_fail BEFORE INSERT ON drafts BEGIN SELECT RAISE(ABORT,'test'); END;");
      break;
    case "unblock":
      db.exec("DROP TRIGGER pb_fail");
      break;
    case "lock":
      db.exec("BEGIN IMMEDIATE");
      writeFileSync(path+".ready","1",{flag:"wx"});
      await new Promise(resolve=>setTimeout(resolve,1800));
      db.exec("ROLLBACK");
      break;
    case "unchanged": check("adim-asm",code=>code?.includes("ÇığİşAB")&&!code.includes("ÇığİşABC")); break;
    case "first": check("adim-asm",code=>code?.includes("Birinci")&&!code.includes("silinsin")); break;
    case "blank": check("ornek-py",code=>code===""); break;
    case "turkish": check("adim-asm",code=>code?.includes("Çığİş")); break;
    case "retry": check("adim-asm",code=>code?.includes("ÇığİşABC")); break;
    case "reset": check("adim-asm",code=>code===null); break;
    default: throw Error("Bilinmeyen sınama");
  }
} finally {db.close();}
