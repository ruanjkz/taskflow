mod notifications;
mod tray;
mod window;

use tauri::Manager;
use tauri_plugin_global_shortcut::{Code, GlobalShortcutExt, Modifiers, Shortcut, ShortcutState};
use tauri_plugin_sql::{Migration, MigrationKind};

pub const DB_URL: &str = "sqlite:taskflow.db";

#[tauri::command]
fn reset_window_position(window: tauri::WebviewWindow) {
    window::reset_user_position(&window);
    window::show_at_anchor(&window);
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    let migrations = vec![Migration {
        version: 1,
        description: "create initial tables",
        sql: include_str!("../migrations/001_init.sql"),
        kind: MigrationKind::Up,
    }];

    let shortcut = Shortcut::new(Some(Modifiers::CONTROL | Modifiers::SHIFT), Code::KeyT);

    tauri::Builder::default()
        .invoke_handler(tauri::generate_handler![reset_window_position])
        .plugin(tauri_plugin_autostart::init(
            tauri_plugin_autostart::MacosLauncher::LaunchAgent,
            None,
        ))
        .plugin(tauri_plugin_notification::init())
        .plugin(
            tauri_plugin_sql::Builder::default()
                .add_migrations(DB_URL, migrations)
                .build(),
        )
        .plugin(
            tauri_plugin_global_shortcut::Builder::new()
                .with_handler(move |app, scut, event| {
                    if scut == &shortcut && event.state == ShortcutState::Pressed {
                        if let Some(win) = app.get_webview_window("popup") {
                            window::toggle_popup(&win);
                        }
                    }
                })
                .build(),
        )
        .setup(move |app| {
            app.manage(window::TrayRectState::default());
            app.manage(window::UserPositionState::default());

            tray::setup(app)?;

            let handle = app.handle().clone();
            handle.global_shortcut().register(shortcut)?;

            if let Some(win) = app.get_webview_window("popup") {
                window::install_listeners(&win);
            }

            notifications::spawn_scheduler(app.handle().clone());

            Ok(())
        })
        .run(tauri::generate_context!())
        .expect("error while running TaskFlow");
}
