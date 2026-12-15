#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

#[tauri::command]
fn system_check() -> &'static str {
    "praxbyte:ok"
}

fn main() {
    tauri::Builder::default()
        .invoke_handler(tauri::generate_handler![system_check])
        .run(tauri::generate_context!())
        .expect("PraxByte penceresi başlatılamadı");
}

#[cfg(test)]
mod tests {
    #[test]
    fn response_matches_frontend_contract() {
        assert_eq!(super::system_check(), "praxbyte:ok");
    }
}
