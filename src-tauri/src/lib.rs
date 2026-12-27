use tauri_plugin_shell::ShellExt;
use tauri::Emitter;

fn get_deno_path() -> Result<String, String> {
    let exe_dir = std::env::current_exe()
    .map_err(|e| e.to_string())?
    .parent()
    .ok_or("Could not find executable parent directory")?
    .to_path_buf();

    let deno_name = if cfg!(windows) { "deno.exe" } else { "deno" };
    Ok(exe_dir.join(deno_name).to_string_lossy().to_string())
}

fn get_ffmpeg_path() -> Result<String, String> {
    let exe_dir = std::env::current_exe()
    .map_err(|e| e.to_string())?
    .parent()
    .ok_or("Could not find executable parent directory")?
    .to_path_buf();

    let ffmpeg_name = if cfg!(windows) { "ffmpeg.exe" } else { "ffmpeg" };
    Ok(exe_dir.join(ffmpeg_name).to_string_lossy().to_string())
}

#[tauri::command]
async fn download_video(app: tauri::AppHandle, url: String, quality: String, format: String, premiere_compatible: bool, browser: String) -> Result<String, String> {
    let deno_path = get_deno_path()?;
    let ffmpeg_path = get_ffmpeg_path()?;
    
    let sidecar = app.shell()
    .sidecar("downloader")
    .map_err(|e| e.to_string())?
    .env("DENO_PATH", &deno_path)
    .env("FFMPEG_PATH", &ffmpeg_path)
    .args([&url, &quality, &format, &premiere_compatible.to_string(), &browser]);

    let (mut rx, _child) = sidecar.spawn().map_err(|e| e.to_string())?;

    tauri::async_runtime::spawn(async move {
        while let Some(event) = rx.recv().await {
            if let tauri_plugin_shell::process::CommandEvent::Stdout(line_bytes) = event {
                let line = String::from_utf8_lossy(&line_bytes);
                let _ = app.emit("download-log", line.to_string());
            }
        }
    });

    Ok(format!("Download started for URL: {}", url))
}

#[tauri::command]
async fn extract_metadata(app: tauri::AppHandle, url: String, browser: String) -> Result<String, String> {
    let deno_path = get_deno_path()?;

    let sidecar = app.shell()
        .sidecar("extractor")
        .map_err(|e| e.to_string())?
        .env("DENO_PATH", &deno_path)
        .args([&url, &browser]);

    let output = sidecar
        .output()
        .await
        .map_err(|e| e.to_string())?;
    
    
    if output.status.success() == false {
        return Err(String::from_utf8_lossy(&output.stderr).to_string());
    }
    Ok(String::from_utf8_lossy(&output.stdout).to_string())
}


#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_opener::init())
        .plugin(tauri_plugin_shell::init())
        .plugin(tauri_plugin_store::Builder::default().build())
        .invoke_handler(tauri::generate_handler![download_video, extract_metadata])
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
