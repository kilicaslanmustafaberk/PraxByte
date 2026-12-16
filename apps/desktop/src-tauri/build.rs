fn main() {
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
            "close_request_seen",
            "app_exit",
            "profile_list",
            "profile_create",
            "profile_open",
            "profile_active",
            "profile_close",
            "workspace_load",
            "draft_save",
            "recovery_copy",
            "profile_settings_save",
            "profile_auto_open_set",
        ]),
    ))
    .expect("Tauri yapılandırması hazırlanamadı");
}
