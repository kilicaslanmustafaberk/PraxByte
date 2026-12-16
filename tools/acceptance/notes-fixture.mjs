// Yalnız Accept-Notes.ps1 tarafından oluşturulan geçici veritabanı. Gerçek profillere dokunmaz.
import { DatabaseSync } from "node:sqlite";
import { existsSync, realpathSync } from "node:fs";
import { join, relative, sep } from "node:path";
import { tmpdir } from "node:os";

const [, , path, action, arg] = process.argv;
const root = realpathSync(tmpdir());
const parts = relative(root, realpathSync(path)).split(sep);
if (parts[0] === ".." || parts[1] !== "veri" || parts.at(-1) !== "profil.sqlite" ||
  !existsSync(join(root, parts[0], "notes-test.marker"))) throw Error("Test alanı gerekli");

const db = new DatabaseSync(path);
try {
  switch (action) {
    case "block":
      db.exec("CREATE TRIGGER pb_note_fail BEFORE UPDATE ON notes BEGIN SELECT RAISE(ABORT,'test'); END;");
      break;
    case "unblock":
      db.exec("DROP TRIGGER pb_note_fail");
      break;
    case "state": {
      const notes = db.prepare("SELECT title, length(body) AS len, body LIKE '%'||?||'%' AS has, deleted_at IS NOT NULL AS del FROM notes").all(arg ?? "");
      const w = db.prepare("SELECT last_note, (SELECT title FROM notes WHERE id=last_note) AS lastTitle FROM workspace").get();
      const v = db.prepare("PRAGMA user_version").get().user_version;
      const drafts = db.prepare("SELECT count(*) AS n FROM drafts").get().n;
      console.log(JSON.stringify({ v, drafts, last: w.lastTitle ?? null, notes }));
      break;
    }
    default:
      throw Error("Bilinmeyen sınama");
  }
} finally { db.close(); }
