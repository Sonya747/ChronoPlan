"use client";

import FullCalendar from "@fullcalendar/react";
import dayGridPlugin from "@fullcalendar/daygrid";

export default function MonthCalendar({ className }: { className?: string }) {
  return (
    <div className={["flex h-full w-full flex-col", className].filter(Boolean).join(" ")}>
      <h1 className="mb-3 text-lg font-semibold">Month Calendar</h1>
      <FullCalendar
        plugins={[dayGridPlugin]}
        initialView="dayGridMonth"
        events={[]}
        height="100%"
        expandRows
      />
    </div>
  );
}