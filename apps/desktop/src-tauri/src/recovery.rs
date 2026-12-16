//! Ön yüz yol veremez. Her kopya için kullanıcı Windows'ta yeni bir metin dosyası seçer.
use std::{ffi::OsString, fs::OpenOptions, io::Write, os::windows::ffi::OsStringExt, path::Path};
use windows_sys::Win32::UI::Controls::Dialogs::*;

fn write_copy(path: &Path, code: &str) -> Result<(), ()> {
    let text = path.to_str().ok_or(())?;
    if !path.is_absolute()
        || !text.as_bytes()[0].is_ascii_alphabetic()
        || text.as_bytes().get(1) != Some(&b':')
        || text[2..].contains(':')
        || !text.to_ascii_lowercase().ends_with(".txt")
    {
        return Err(());
    }
    let mut file = OpenOptions::new()
        .write(true)
        .create_new(true)
        .open(path)
        .map_err(|_| ())?;
    file.write_all(code.as_bytes())
        .and_then(|_| file.sync_all())
        .map_err(|_| ())
}

pub fn save(owner: usize, code: &str) -> Result<bool, ()> {
    let mut name = vec![0u16; 32768];
    let title: Vec<_> = "Kurtarma kopyası • Yeni bir dosya seçin\0"
        .encode_utf16()
        .collect();
    let filter: Vec<_> = "Metin (*.txt)\0*.txt\0\0".encode_utf16().collect();
    let ext: Vec<_> = "txt\0".encode_utf16().collect();
    let dialog = &mut OPENFILENAMEW {
        lStructSize: size_of::<OPENFILENAMEW>() as u32,
        hwndOwner: owner as _,
        lpstrTitle: title.as_ptr(),
        lpstrFilter: filter.as_ptr(),
        lpstrDefExt: ext.as_ptr(),
        lpstrFile: name.as_mut_ptr(),
        nMaxFile: name.len() as u32,
        Flags: OFN_EXPLORER
            | OFN_NOCHANGEDIR
            | OFN_PATHMUSTEXIST
            | OFN_DONTADDTORECENT
            | OFN_NOTESTFILECREATE,
        ..Default::default()
    };
    // SAFETY: Modal çağrı bitene kadar tüm UTF-16 tamponları ve pencere tanıtıcısı geçerli.
    if unsafe { GetSaveFileNameW(dialog) } == 0 {
        // SAFETY: Son ortak iletişim kutusunun hata kodu aynı iş parçacığında okunur.
        return if unsafe { CommDlgExtendedError() } == 0 {
            Ok(false)
        } else {
            Err(())
        };
    }
    let end = name.iter().position(|&c| c == 0).ok_or(())?;
    write_copy(Path::new(&OsString::from_wide(&name[..end])), code)?;
    Ok(true)
}

#[test]
fn recovery_only_creates_new_text() {
    let path = std::env::temp_dir().join(format!(
        "pb-{}-{:?}.txt",
        std::process::id(),
        std::time::UNIX_EPOCH.elapsed().unwrap().as_nanos()
    ));
    assert!(write_copy(&path.with_extension("exe"), "").is_err());
    write_copy(&path, "ş\r\n").unwrap();
    assert!(write_copy(&path, "").is_err());
    assert_eq!(std::fs::read_to_string(&path).unwrap(), "ş\r\n");
    std::fs::remove_file(path).unwrap();
}
