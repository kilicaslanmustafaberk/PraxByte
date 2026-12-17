// Yalnız Accept-Projects.ps1 tarafından oluşturulan geçici veritabanı. Gerçek profillere dokunmaz.
import { DatabaseSync } from "node:sqlite";
import { existsSync, realpathSync } from "node:fs";
import { join, relative, sep } from "node:path";
import { tmpdir } from "node:os";

const [, , path, action, arg] = process.argv;
const root = realpathSync(tmpdir());
const parts = relative(root, realpathSync(path)).split(sep);
if (parts[0] === ".." || parts[1] !== "veri" || parts.at(-1) !== "profil.sqlite" ||
  !existsSync(join(root, parts[0], "projects-test.marker"))) throw Error("Test alanı gerekli");

const db = new DatabaseSync(path);
try {
  switch (action) {
    case "block":
      db.exec("CREATE TRIGGER pb_project_fail BEFORE UPDATE ON project_work BEGIN SELECT RAISE(ABORT,'test'); END;");
      break;
    case "unblock":
      db.exec("DROP TRIGGER pb_project_fail");
      break;
    case "state": {
      const v = db.prepare("PRAGMA user_version").get().user_version;
      const work = db.prepare("SELECT project_id AS id, status, help_level AS help, revision, length(code) AS len, instr(code, ?) > 0 AS has, last_eval IS NOT NULL AS evaluated, completed_at IS NOT NULL AS completed FROM project_work").all(arg ?? "\u0000");
      const versions = db.prepare("SELECT kind, name, length(code) AS len, instr(code, ?) > 0 AS has FROM project_versions ORDER BY id").all(arg ?? "\u0000");
      console.log(JSON.stringify({ v, work, versions }));
      break;
    }
    default:
      throw Error("Bilinmeyen sınama");
  }
} finally { db.close(); }
