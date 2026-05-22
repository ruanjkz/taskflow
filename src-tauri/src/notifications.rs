use chrono::{Duration, Utc};
use sqlx::{Row, SqlitePool};
use std::time::Duration as StdDuration;
use tauri::{async_runtime, AppHandle, Manager};
use tauri_plugin_notification::NotificationExt;

const CHECK_INTERVAL_SECS: u64 = 1800;

pub fn spawn_scheduler(app: AppHandle) {
    async_runtime::spawn(async move {
        loop {
            tokio::time::sleep(StdDuration::from_secs(CHECK_INTERVAL_SECS)).await;
            if let Err(e) = check_deadlines(&app).await {
                eprintln!("deadline check failed: {e:?}");
            }
        }
    });
}

async fn check_deadlines(app: &AppHandle) -> anyhow::Result<()> {
    let db_path = resolve_db_path(app)?;
    let url = format!("sqlite:{}", db_path.display());
    let pool = SqlitePool::connect(&url).await?;

    let now = Utc::now();
    let cutoff = now + Duration::hours(24);
    let now_iso = now.format("%Y-%m-%d").to_string();
    let cutoff_iso = cutoff.format("%Y-%m-%d").to_string();
    let resend_after = (now - Duration::hours(24)).timestamp();

    let rows = sqlx::query(
        "SELECT p.id, p.name FROM projects p
         WHERE p.archived_at IS NULL
           AND p.deadline IS NOT NULL
           AND date(p.deadline) BETWEEN date(?) AND date(?)
           AND NOT EXISTS (
             SELECT 1 FROM notifications_sent n
             WHERE n.project_id = p.id AND n.sent_at > ?
           )",
    )
    .bind(&now_iso)
    .bind(&cutoff_iso)
    .bind(resend_after)
    .fetch_all(&pool)
    .await?;

    for row in rows {
        let id: String = row.get("id");
        let name: String = row.get("name");

        app.notification()
            .builder()
            .title("TaskFlow — prazo se aproximando")
            .body(format!("{name} vence em menos de 24h"))
            .show()
            .ok();

        sqlx::query(
            "INSERT INTO notifications_sent (project_id, sent_at)
             VALUES (?, ?)
             ON CONFLICT(project_id) DO UPDATE SET sent_at = excluded.sent_at",
        )
        .bind(&id)
        .bind(now.timestamp())
        .execute(&pool)
        .await
        .ok();
    }

    Ok(())
}

fn resolve_db_path(app: &AppHandle) -> anyhow::Result<std::path::PathBuf> {
    let dir = app.path().app_data_dir()?;
    std::fs::create_dir_all(&dir).ok();
    Ok(dir.join("taskflow.db"))
}
