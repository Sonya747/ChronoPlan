"use client";

import MonthCalendar from "@/components/calendar/month-calendar";

export default function MonthPage() {
  return (
    <div className="flex h-dvh w-full bg-zinc-50 font-sans dark:bg-black">
      <main className="flex h-full w-full flex-col bg-white p-4 dark:bg-black sm:p-8">
        <MonthCalendar className="flex-1" />
      </main>
    </div>
  );
}

