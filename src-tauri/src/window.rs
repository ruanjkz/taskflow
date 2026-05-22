use std::sync::Mutex;
use tauri::{Manager, PhysicalPosition, Rect, WebviewWindow, WindowEvent};

#[derive(Default)]
pub struct TrayRectState(pub Mutex<Option<Rect>>);

#[derive(Default)]
pub struct UserPositionState {
    pub position: Mutex<Option<PhysicalPosition<i32>>>,
    pub skip_next_save: Mutex<bool>,
}

pub fn save_tray_rect(win: &WebviewWindow, rect: &Rect) {
    if let Some(state) = win.app_handle().try_state::<TrayRectState>() {
        if let Ok(mut g) = state.0.lock() {
            *g = Some(rect.clone());
        }
    }
}

pub fn show_at_anchor(win: &WebviewWindow) {
    position_popup(win);
    let _ = win.show();
    let _ = win.set_focus();
}

pub fn hide_popup(win: &WebviewWindow) {
    let _ = win.hide();
}

pub fn toggle_popup(win: &WebviewWindow) {
    match win.is_visible() {
        Ok(true) => hide_popup(win),
        _ => show_at_anchor(win),
    }
}

fn position_popup(win: &WebviewWindow) {
    if let Some(state) = win.app_handle().try_state::<UserPositionState>() {
        if let Ok(g) = state.position.lock() {
            if let Some(pos) = *g {
                programmatic_move(win);
                let _ = win.set_position(pos);
                return;
            }
        }
    }

    let cached_rect = win
        .app_handle()
        .try_state::<TrayRectState>()
        .and_then(|s| s.0.lock().ok().and_then(|g| g.clone()));

    if let Some(rect) = cached_rect {
        position_near_rect(win, &rect);
    } else {
        position_default(win);
    }
}

fn programmatic_move(win: &WebviewWindow) {
    if let Some(state) = win.app_handle().try_state::<UserPositionState>() {
        if let Ok(mut skip) = state.skip_next_save.lock() {
            *skip = true;
        }
    }
}

fn position_near_rect(win: &WebviewWindow, rect: &Rect) {
    let scale = win.scale_factor().unwrap_or(1.0);
    let size = match win.outer_size() {
        Ok(s) => s,
        Err(_) => return,
    };

    let tray_pos: PhysicalPosition<i32> = rect.position.to_physical(scale);
    let tray_size: tauri::PhysicalSize<u32> = rect.size.to_physical(scale);

    let tray_x = tray_pos.x as f64;
    let tray_y = tray_pos.y as f64;
    let tray_w = tray_size.width as f64;

    let (screen_w, _screen_h, screen_x, screen_y) = monitor_bounds(win);

    let win_w = size.width as f64;
    let win_h = size.height as f64;

    let mut x = tray_x + (tray_w / 2.0) - (win_w / 2.0);
    let mut y = tray_y - win_h - 8.0;

    if y < screen_y + 8.0 {
        y = tray_y + 32.0;
    }
    if x + win_w > screen_x + screen_w - 8.0 {
        x = screen_x + screen_w - win_w - 8.0;
    }
    if x < screen_x + 8.0 {
        x = screen_x + 8.0;
    }

    programmatic_move(win);
    let _ = win.set_position(PhysicalPosition::new(x as i32, y as i32));
}

fn position_default(win: &WebviewWindow) {
    let size = match win.outer_size() {
        Ok(s) => s,
        Err(_) => return,
    };
    let (screen_w, screen_h, screen_x, screen_y) = monitor_bounds(win);
    let win_w = size.width as f64;
    let win_h = size.height as f64;

    let taskbar_estimate = 48.0;
    let x = screen_x + screen_w - win_w - 8.0;
    let y = screen_y + screen_h - win_h - taskbar_estimate - 8.0;

    programmatic_move(win);
    let _ = win.set_position(PhysicalPosition::new(x as i32, y as i32));
}

fn monitor_bounds(win: &WebviewWindow) -> (f64, f64, f64, f64) {
    match win.current_monitor().ok().flatten() {
        Some(m) => {
            let mp = m.position();
            let ms = m.size();
            (ms.width as f64, ms.height as f64, mp.x as f64, mp.y as f64)
        }
        None => (1920.0, 1080.0, 0.0, 0.0),
    }
}

pub fn install_listeners(win: &WebviewWindow) {
    let win_clone = win.clone();
    win.on_window_event(move |event| match event {
        WindowEvent::Focused(false) => {
            let _ = win_clone.hide();
        }
        WindowEvent::Moved(pos) => {
            let app = win_clone.app_handle();
            if let Some(state) = app.try_state::<UserPositionState>() {
                let should_save = {
                    let mut skip = match state.skip_next_save.lock() {
                        Ok(g) => g,
                        Err(_) => return,
                    };
                    if *skip {
                        *skip = false;
                        false
                    } else {
                        true
                    }
                };
                if should_save {
                    if let Ok(mut g) = state.position.lock() {
                        *g = Some(PhysicalPosition::new(pos.x, pos.y));
                    }
                }
            }
        }
        _ => {}
    });
}

pub fn reset_user_position(win: &WebviewWindow) {
    if let Some(state) = win.app_handle().try_state::<UserPositionState>() {
        if let Ok(mut g) = state.position.lock() {
            *g = None;
        }
    }
}
