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
    case "reliability": {
      const { SOLUTION } = await import("../../apps/desktop/src/projects/asm8086/otopark.ts");
      const now = new Date().toISOString();
      const code = SOLUTION.join("\n");
      const id = "asm8086.proje.otopark";
      const heavy = ["MOV SI, 1800","MOV CL, 255","testdongu:", ...Array(25).fill("RCR AX, CL"), "DEC SI","JNZ testdongu",code].join("\n");
      db.prepare("INSERT INTO project_work(project_id, content_version, code, revision, status, started_at, updated_at) VALUES(?,1,?,1,'devam',?,?)").run(id,heavy,now,now);
      db.prepare("INSERT INTO project_versions(project_id,kind,name,code,created_at) VALUES(?,'elle','Kisa',?,?)").run(id,code,now);
      break;
    }
    case "snapshot": {
      const {createHash}=await import("node:crypto");
      const hash = query=>createHash("sha256").update(JSON.stringify(db.prepare(query).all())).digest("hex");
      console.log(hash("SELECT * FROM project_work ORDER BY project_id")+hash("SELECT * FROM project_versions ORDER BY id"));
      break;
    }
    case "loop": {
      const now = new Date().toISOString();
      db.prepare("INSERT INTO project_work(project_id, content_version, code, revision, status, started_at, updated_at) VALUES('asm8086.proje.otopark',1,?,1,'devam',?,?)").run(`times 64000 db 0\nMOV CL, 255\ntekrar:\n${"RCR WORD [0200h], CL\n".repeat(30)}JMP tekrar`,now,now);
      break;
    }
    case "prepare": {
      for (const name of ["depo","sensor"]) {
        const { PROJECT, SOLUTION } = await import("../../apps/desktop/src/projects/asm8086/"+name+".ts");
        const now = new Date().toISOString();
        const wrong = name === "depo" ? "karsilastir: RET" : "HLT";
        db.prepare("INSERT INTO project_work(project_id, content_version, code, revision, status, started_at, updated_at) VALUES(?,?,?,1,'devam',?,?)").run(PROJECT.id,PROJECT.version,wrong,now,now);
        db.prepare("INSERT INTO project_versions(project_id,kind,name,code,created_at) VALUES(?,'elle','K44',?,?)").run(PROJECT.id,SOLUTION.join("\n"),now);
      }
      break;
    }
    case "hold": {
      // Yalnız test profili. Başka bir yazıcının işlemini en çok 1,6 sn tut.
      db.exec("BEGIN IMMEDIATE");
      console.log("ready");
      await new Promise(resolve=>setTimeout(resolve,1600));
      db.exec("ROLLBACK");
      break;
    }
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
