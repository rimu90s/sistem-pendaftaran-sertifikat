import { Clock, UsersRound } from "lucide-react";
import type { AppSettings } from "@/types/app";
import { formatTimeRange } from "@/lib/format";

export function ServiceInfo({ settings }: { settings: AppSettings }) {
  return (
    <div className="info-grid">
      <div className="info-card">
        <span className="info-icon" aria-hidden="true">
          <UsersRound size={32} />
        </span>
        <div>
          <div className="info-label">Kuota Maksimal</div>
          <div className="info-value">{settings.daily_quota} peserta per hari</div>
        </div>
      </div>
      <div className="info-card">
        <span className="info-icon" aria-hidden="true">
          <Clock size={32} />
        </span>
        <div>
          <div className="info-label">Jam Pelayanan</div>
          <div className="info-value">
            {formatTimeRange(settings.morning_start_time, settings.morning_end_time)}
            <br />
            {formatTimeRange(settings.afternoon_start_time, settings.afternoon_end_time)}
          </div>
        </div>
      </div>
    </div>
  );
}
