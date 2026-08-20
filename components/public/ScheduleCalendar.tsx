"use client";

import { useMemo, useState } from "react";
import {
  addMonths,
  eachDayOfInterval,
  endOfMonth,
  endOfWeek,
  format,
  isBefore,
  isSameMonth,
  isSameDay,
  parseISO,
  startOfDay,
  startOfMonth,
  startOfWeek,
  subMonths,
} from "date-fns";
import { id } from "date-fns/locale";
import { CalendarDays, CheckCircle, ChevronLeft, ChevronRight } from "lucide-react";
import type { AppSettings, ScheduleWithSlots } from "@/types/app";
import { formatDate, formatTimeRange, getScheduleAvailability } from "@/lib/format";

export function ScheduleCalendar({
  schedules,
  settings,
}: {
  schedules: ScheduleWithSlots[];
  settings: AppSettings;
}) {
  const today = startOfDay(new Date());
  const firstSchedule = schedules.find((schedule) => isScheduleSelectable(schedule, settings.near_full_threshold_percent, today));
  const [month, setMonth] = useState(firstSchedule ? parseISO(firstSchedule.schedule_date) : new Date());
  const [selectedScheduleId, setSelectedScheduleId] = useState(firstSchedule?.id || "");
  const selectedSchedule = schedules.find((schedule) => schedule.id === selectedScheduleId) || null;
  const [selectedSlotId, setSelectedSlotId] = useState(selectedSchedule?.slots[0]?.id || "");

  const days = useMemo(() => {
    const start = startOfWeek(startOfMonth(month), { weekStartsOn: 1 });
    const end = endOfWeek(endOfMonth(month), { weekStartsOn: 1 });
    return eachDayOfInterval({ start, end });
  }, [month]);

  function selectSchedule(schedule: ScheduleWithSlots) {
    if (!isScheduleSelectable(schedule, settings.near_full_threshold_percent, today)) return;
    setSelectedScheduleId(schedule.id);
    const firstOpenSlot = schedule.slots.find((slot) => slot.is_active && slot.registered_count < slot.quota);
    setSelectedSlotId(firstOpenSlot?.id || "");
  }

  const selectedSlot = selectedSchedule?.slots.find((slot) => slot.id === selectedSlotId);

  return (
    <div className="schedule-picker">
      <div className="calendar-column">
        <button className="calendar-trigger" type="button">
          <span>{selectedSchedule ? formatDate(selectedSchedule.schedule_date) : "Pilih tanggal"}</span>
          <CalendarDays size={20} />
        </button>
        <div className="calendar">
          <div className="calendar-head">
            <button
              className="icon-button"
              type="button"
              aria-label="Bulan sebelumnya"
              onClick={() => setMonth((value) => subMonths(value, 1))}
            >
              <ChevronLeft size={20} />
            </button>
            <div className="calendar-title">{format(month, "MMMM yyyy", { locale: id })}</div>
            <button
              className="icon-button"
              type="button"
              aria-label="Bulan berikutnya"
              onClick={() => setMonth((value) => addMonths(value, 1))}
            >
              <ChevronRight size={20} />
            </button>
          </div>
          <div className="calendar-grid">
            {["Sen", "Sel", "Rab", "Kam", "Jum", "Sab", "Min"].map((day) => (
              <div className="calendar-weekday" key={day}>
                {day}
              </div>
            ))}
            {days.map((day) => {
              const schedule = schedules.find((item) => isSameDay(parseISO(item.schedule_date), day));
              const pastDate = isBefore(startOfDay(day), today);
              const state = schedule
                ? getScheduleAvailability(
                    schedule.registered_count,
                    schedule.quota,
                    settings.near_full_threshold_percent,
                    schedule.status === "ACTIVE" && !pastDate,
                  )
                : "disabled";
              const selected = schedule?.id === selectedScheduleId;
              return (
                <button
                  key={day.toISOString()}
                  className={`calendar-day ${!isSameMonth(day, month) ? "other" : ""} ${state} ${
                    selected ? "selected" : ""
                  }`}
                  type="button"
                  disabled={!schedule || pastDate || state === "disabled" || state === "full"}
                  onClick={() => schedule && !pastDate && selectSchedule(schedule)}
                  aria-label={`${format(day, "d MMMM yyyy", { locale: id })} ${state}`}
                >
                  {format(day, "d")}
                </button>
              );
            })}
          </div>
          <div className="calendar-legend">
            <span>
              <span className="legend-swatch" /> Tersedia
            </span>
            <span>
              <span className="legend-swatch" style={{ background: "#e5e7eb" }} /> Tidak tersedia / Lewat
            </span>
            <span>
              <span className="legend-dot" /> Penuh (Kuota habis)
            </span>
          </div>
        </div>
      </div>

      <div className="selected-box">
        {selectedSchedule ? (
          <>
            <h3>
              <CheckCircle color="#2f8f46" />
              {formatDate(selectedSchedule.schedule_date)}
            </h3>
            <span className="status-badge">
              {selectedSchedule.quota - selectedSchedule.registered_count > 0
                ? "Tersedia"
                : "Penuh"}
            </span>
            <p>
              {Math.max(selectedSchedule.quota - selectedSchedule.registered_count, 0)} slot tersisa dari{" "}
              {selectedSchedule.quota} peserta
            </p>
            <hr />
            <strong>Pilih Sesi Pelayanan</strong>
            <div className="slot-grid">
              {selectedSchedule.slots.map((slot) => {
                const disabled = !slot.is_active || slot.registered_count >= slot.quota;
                return (
                  <label
                    className={`slot-card ${selectedSlotId === slot.id ? "selected" : ""} ${
                      disabled ? "disabled" : ""
                    }`}
                    key={slot.id}
                  >
                    <input
                      type="radio"
                      name="service_slot_id"
                      value={slot.id}
                      checked={selectedSlotId === slot.id}
                      disabled={disabled}
                      onChange={() => setSelectedSlotId(slot.id)}
                    />
                    <strong>{slot.label}</strong>
                    <span>{formatTimeRange(slot.start_time, slot.end_time)}</span>
                    <span>
                      {disabled ? "Penuh" : `Sisa ${Math.max(slot.quota - slot.registered_count, 0)} dari ${slot.quota}`}
                    </span>
                  </label>
                );
              })}
            </div>
            <input type="hidden" name="schedule_id" value={selectedSchedule.id} />
            <input type="hidden" name="service_slot_id" value={selectedSlot?.id || ""} />
          </>
        ) : (
          <p>Belum ada jadwal yang tersedia.</p>
        )}
      </div>
    </div>
  );
}

function isScheduleSelectable(
  schedule: ScheduleWithSlots,
  nearFullThresholdPercent: number,
  today: Date,
) {
  const scheduleDate = startOfDay(parseISO(schedule.schedule_date));
  if (isBefore(scheduleDate, today)) return false;
  const state = getScheduleAvailability(
    schedule.registered_count,
    schedule.quota,
    nearFullThresholdPercent,
    schedule.status === "ACTIVE",
  );
  return state !== "disabled" && state !== "full";
}
