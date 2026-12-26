/**
 * Proje kaydı (K41). Rust etkin profili ve oturum anahtarını doğrular; başka profilin
 * kodu, sürümleri ve değerlendirmesi bu çağrılarla okunamaz. Tarayıcı önizlemesinde
 * yalnız bu oturumun deposunda duran taklit kullanılır (profil değişince silinir).
 */
import { IN_TAURI } from "../app/platform.ts";
import { cev } from "../dil/index.ts";
import type { SessionKey } from "../profile/api.ts";
import { readSession, writeSession } from "../session.ts";

export interface ProjectSummary {
  projectId: string;
  status: "devam" | "tamam";
  helpLevel: number;
  updatedAt: string;
  completedAt: string | null;
}

export interface VersionMeta {
  id: number;
  kind: "elle" | "kurtarma" | "basarili";
  name: string;
  createdAt: string;
  chars: number;
}

export interface ProjectWork {
  summary: ProjectSummary;
  contentVersion: number;
  code: string | null;
  revision: number;
  lastEval: string | null;
  versions: VersionMeta[];
}

export interface ProjectSaved {
  revision: number;
  updatedAt: string;
  recovery: VersionMeta | null;
}

// --- Önizleme taklidi ------------------------------------------------------------
const MOCK_KEY = "praxbyte.proje-onizleme";
type MockRow = ProjectWork & { codes: Record<number, string> };
const mockAll = (): Record<string, MockRow> =>
  readSession<Record<string, MockRow>>(MOCK_KEY) ?? {};
const mockPut = (rows: Record<string, MockRow>) => writeSession(MOCK_KEY, rows);
const now = () => new Date().toISOString();
let mockVersion = Date.now();
const stale = () =>
  new Error(
    "Proje başka bir kayıtla değişti; bu kayıt yazılmadı. Yeni kayıt korunuyor.",
  );
function mockAdd(
  row: MockRow,
  kind: VersionMeta["kind"],
  name: string,
  code: string,
) {
  const v: VersionMeta = {
    id: ++mockVersion,
    kind,
    name,
    createdAt: now(),
    chars: code.length,
  };
  row.versions.unshift(v);
  row.codes[v.id] = code;
  return v;
}

async function call<T>(cmd: string, args: Record<string, unknown>): Promise<T> {
  const { invoke } = await import("@tauri-apps/api/core");
  return invoke<T>(cmd, args);
}

export async function listProjects(
  session: SessionKey,
): Promise<ProjectSummary[]> {
  if (!IN_TAURI) return Object.values(mockAll()).map((r) => r.summary);
  return call("project_list", { session });
}

export async function openProject(
  session: SessionKey,
  projectId: string,
): Promise<ProjectWork | null> {
  if (!IN_TAURI) {
    const r = mockAll()[projectId];
    if (!r) return null;
    const { codes: _c, ...work } = r;
    return work;
  }
  return call("project_open", { session, projectId });
}

export async function saveProject(
  session: SessionKey,
  projectId: string,
  contentVersion: number,
  revision: number,
  code: string,
  recovery: string | null = null,
): Promise<ProjectSaved> {
  if (!IN_TAURI) {
    const rows = mockAll();
    let row = rows[projectId];
    let rec: VersionMeta | null = null;
    if (!row) {
      if (revision !== 0) throw stale();
      row = {
        summary: {
          projectId,
          status: "devam",
          helpLevel: 0,
          updatedAt: now(),
          completedAt: null,
        },
        contentVersion,
        code,
        revision: 1,
        lastEval: null,
        versions: [],
        codes: {},
      };
    } else {
      if (row.revision !== revision) throw stale();
      if (recovery && row.code !== null && row.code !== code)
        rec = mockAdd(row, "kurtarma", recovery, row.code);
      row.lastEval = null;
      row.code = code;
      row.revision += 1;
      row.summary.updatedAt = now();
    }
    rows[projectId] = row;
    mockPut(rows);
    return {
      revision: row.revision,
      updatedAt: row.summary.updatedAt,
      recovery: rec,
    };
  }
  return call("project_save", {
    session,
    projectId,
    contentVersion,
    revision,
    code,
    recovery,
  });
}

export async function createVersion(
  session: SessionKey,
  projectId: string,
  kind: "elle",
  name: string,
  code: string,
): Promise<VersionMeta> {
  if (!IN_TAURI) {
    const rows = mockAll();
    const row = rows[projectId];
    if (!row) throw new Error("Proje kaydı bulunamadı.");
    const v = mockAdd(row, kind, name.trim(), code);
    mockPut(rows);
    return v;
  }
  return call("project_version_create", {
    session,
    projectId,
    kind,
    name,
    code,
  });
}

export async function getVersion(
  session: SessionKey,
  projectId: string,
  versionId: number,
): Promise<string> {
  if (!IN_TAURI) {
    const code = mockAll()[projectId]?.codes[versionId];
    if (code === undefined) throw new Error("Proje kaydı bulunamadı.");
    return code;
  }
  return call("project_version_get", { session, projectId, versionId });
}

export async function recordProject(
  session: SessionKey,
  projectId: string,
  lastEval: string | null,
  passed: boolean,
  helpLevel: number | null,
): Promise<[ProjectSummary, VersionMeta | null]> {
  if (!IN_TAURI) {
    const rows = mockAll();
    const row = rows[projectId];
    if (!row) throw new Error("Proje kaydı bulunamadı.");
    if (lastEval) {
      if (JSON.parse(lastEval).revision !== row.revision) throw stale();
      row.lastEval = lastEval;
    }
    let version: VersionMeta | null = null;
    if (passed) {
      const latest = row.versions.find((v) => v.kind === "basarili");
      if (row.code === null || !lastEval) throw stale();
      if (!latest || row.codes[latest.id] !== row.code)
        version = mockAdd(row, "basarili", cev("Başarılı çözüm"), row.code);
      row.summary.status = "tamam";
      row.summary.completedAt ??= now();
    }
    if (helpLevel !== null)
      row.summary.helpLevel = Math.max(row.summary.helpLevel, helpLevel);
    row.summary.updatedAt = now();
    mockPut(rows);
    return [row.summary, version];
  }
  return call("project_record", {
    session,
    projectId,
    lastEval,
    passed,
    helpLevel,
  });
}
