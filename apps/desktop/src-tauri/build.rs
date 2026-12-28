use sha2::{Digest, Sha256};
use std::path::Path;

/// Kaynak olarak paketlenecek NASM ikilisi (tauri.conf.json `bundle.resources` ile aynı).
const NASM: &str = "../../../crates/lab8086/ext/nasm/acik/nasm-3.02/nasm.exe";
/// Sabit özetin tek kaynağı: laboratuvar sandığındaki `NASM_SHA256`.
const NASM_RS: &str = "../../../crates/lab8086/src/nasm.rs";

/// Paketlenecek NASM ikilisi yoksa ya da özeti sandıktaki sabitle uyuşmuyorsa derleme durur.
/// Böylece uygulamanın yanına çalışmayacak ya da değiştirilmiş bir NASM konmaz.
fn nasm_denetle() {
    println!("cargo:rerun-if-changed={NASM}");
    println!("cargo:rerun-if-changed={NASM_RS}");
    let kaynak = std::fs::read_to_string(NASM_RS).expect("crates/lab8086/src/nasm.rs okunamadı");
    let beklenen = kaynak
        .lines()
        .find_map(|l| l.trim().strip_prefix("pub const NASM_SHA256: &str = \""))
        .and_then(|l| l.split('"').next())
        .expect("NASM_SHA256 sabiti bulunamadı");
    let veri = std::fs::read(Path::new(NASM)).unwrap_or_else(|_| {
        panic!(
            "NASM 3.02 bulunamadı ({NASM}). Önce crates\\lab8086 klasöründe \
             nasm\\hazirla-nasm.ps1 betiğini çalıştırın (BASLA.md)."
        )
    });
    let ozet: String = Sha256::digest(&veri)
        .iter()
        .map(|b| format!("{b:02X}"))
        .collect();
    assert!(
        ozet.eq_ignore_ascii_case(beklenen),
        "NASM ikilisinin SHA-256 özeti uyuşmuyor ({ozet}); hazirla-nasm.ps1 ile yeniden kurun."
    );
}

fn main() {
    nasm_denetle();
    tauri_build::try_build(tauri_build::Attributes::new().app_manifest(
        tauri_build::AppManifest::new().commands(&[
            "system_check",
            "app_flags",
            "settings_load",
            "settings_save",
            "window_info",
            "window_set_mode",
            "window_toggle_fullscreen",
            "window_move_to_monitor",
            "window_minimize",
            "window_set_zoom",
            "close_request_seen",
            "close_request_problem",
            "app_exit",
            "profile_list",
            "profile_create",
            "profile_open",
            "profile_manage",
            "profile_active",
            "profile_close",
            "workspace_load",
            "draft_save",
            "draft_delete",
            "cpp_file_rename",
            "cpp_file_trash",
            "cpp_file_restore",
            "cpp_file_purge",
            "note_list",
            "note_open",
            "note_create",
            "note_save",
            "note_action",
            "note_empty_trash",
            "note_cleanup",
            "lesson_progress",
            "lesson_mark",
            "exercise_review_list",
            "learning_state",
            "exercise_attempt",
            "sql_ac",
            "sql_calistir",
            "sql_iptal",
            "sql_kapat",
            "sql_degerlendir",
            "sql_motorlar",
            "motor_durum",
            "motor_ac",
            "motor_calistir",
            "motor_yedekle",
            "motor_yedekler",
            "motor_iptal",
            "motor_kapat",
            "motor_indir",
            "motor_indirme_durdur",
            "motor_kaldir",
            "yz_durum",
            "yz_ac",
            "yz_sor",
            "yz_durdur",
            "yz_kapat",
            "yz_indir",
            "yz_indirme_durdur",
            "yz_dogrula",
            "yz_kaldir",
            "yz_donanim",
            "yz_klasor_ac",
            "records_load",
            "records_save",
            "practice_load",
            "practice_save",
            "lesson_visit",
            "lesson_bookmark",
            "project_list",
            "project_open",
            "project_save",
            "project_version_create",
            "project_version_get",
            "project_record",
            "recovery_copy",
            "bildirim_kaydet",
            "bildirim_sayfasi",
            "backup_list",
            "backup_create",
            "backup_restore",
            "backup_delete",
            "deleted_profile_count",
            "deleted_profile_list",
            "deleted_profile_restore",
            "profile_settings_save",
            "profile_auto_open_set",
            "lab_open",
            "lab_close",
            "lab_command",
            "cpp_durum",
            "cpp_ornekler",
            "cpp_ac",
            "cpp_derle",
            "cpp_dosya_derle",
            "c_derle",
            "arduino_derle",
            "cpp_calistir",
            "cpp_iptal",
            "cpp_girdi",
            "cpp_kapat",
            "bilesen_durum",
            "bilesen_kur",
            "bilesen_dosyadan",
            "bilesen_durdur",
            "bilesen_dogrula",
            "bilesen_kaldir",
            "bilesen_artik_sil",
        ]),
    ))
    .expect("Tauri yapılandırması hazırlanamadı");
}
