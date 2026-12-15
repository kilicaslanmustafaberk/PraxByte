#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

#[tauri::command]
fn system_check() -> &'static str {
    "praxbyte:ok"
}

fn main() {
    // Tauri'nin varsayılan eşzamansız havuzu mantıksal işlemci sayısı kadar iş parçacığı açar
    // (bu bilgisayarda 24). Uygulamanın eşzamansız işi çok az olduğu için iki iş parçacığı yeterli.
    // Ölçüm: Raporlar/0005-ClaudeCode.md (uygulama sürecinde iş parçacığı 33 -> 13).
    let runtime = tokio::runtime::Builder::new_multi_thread()
        .worker_threads(2)
        .enable_all()
        .thread_name("praxbyte-async")
        .build()
        .expect("PraxByte eşzamansız çalışma ortamı başlatılamadı");
    tauri::async_runtime::set(runtime.handle().clone());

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
