"use client"

import type { LogEntry } from "@/src/types/dashboard"

export default function ActivityLog({ entries }: { entries: LogEntry[] }) {
  return (
    <div className="activity-log">
      <div className="log-header"><span className="log-dot" />Activity Log</div>
      <div className="log-body">
        {entries.length === 0 && (
          <div className="log-entry">
            <span className="secondary" style={{ fontSize: 11 }}>No activity yet</span>
          </div>
        )}
        {entries.map((e) => (
          <div key={e.id} className="log-entry">
            <span className="log-time">{e.time}</span>
            <span className={`log-badge log-${e.status}`}>
              {e.status === "ok" ? "200" : e.status === "err" ? "ERR" : "INF"}
            </span>
            <span className="log-msg">{e.message}</span>
          </div>
        ))}
      </div>
    </div>
  )
}
