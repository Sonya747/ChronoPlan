"use client";

import { use, useEffect, useMemo, useRef, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import FullCalendar from "@fullcalendar/react";
import dayGridPlugin from "@fullcalendar/daygrid";
import timeGridPlugin from "@fullcalendar/timegrid";
import interactionPlugin from "@fullcalendar/interaction/index.js";
import multiMonthPlugin from "@fullcalendar/multimonth";
import type { DateClickArg } from "@fullcalendar/interaction";
import type { DateSelectArg, DatesSetArg, EventClickArg, EventInput } from "@fullcalendar/core";

import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Modal } from "@/components/ui/modal";
import {
  CardContent,
  CardFooter,
} from "@/components/ui/card";
import { EventCreateForm, type EventCreateFormValues } from "@/components/calendar/event-create-form";
import {
  STORAGE_KEY,
  addDays,
  formatAllDayRange,
  formatDateTime,
  getUuid,
  safeParseEvents,
} from "@/components/calendar/utils";

const viewTabs = [
  { label: "日", view: "dayGridDay" },
  { label: "周", view: "timeGridWeek" },
  { label: "月", view: "dayGridMonth" },
  { label: "年", view: "multiMonthYear" },
];

// URL 中的查询参数值（如 ?view=month）与 FullCalendar 视图类型的映射
const viewToQuery: Record<string, string> = {
  dayGridDay: "day",
  timeGridWeek: "week",
  dayGridMonth: "month",
  multiMonthYear: "year",
};

const queryToView = (viewParam: string | null): string => {
  switch (viewParam) {
    case "day":
      return "dayGridDay";
    case "week":
      return "timeGridWeek";
    case "year":
      return "multiMonthYear";
    case "month":
    default:
      return "dayGridMonth";
  }
};

export default function MonthCalendar({ className }: { className?: string }) {
  const calendarRef = useRef<FullCalendar | null>(null);

  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const rawViewParam = searchParams.get("view");
  //TODO 优化这里的searchParam到视图的逻辑
  const urlView = queryToView(rawViewParam);

  const [events, setEvents] = useState<EventInput[]>([]);
  const [categories, setCategories] = useState<string[]>([]);

  const [addOpen, setAddOpen] = useState(false);
  const [pendingSelection, setPendingSelection] = useState<DateSelectArg | null>(null);

  const [detailOpen, setDetailOpen] = useState(false);
  const [calendarTitle, setCalendarTitle] = useState("");
  const [activeView, setActiveView] = useState(urlView);
  const [selectedEvent, setSelectedEvent] = useState<{
    id: string;
    title: string;
    allDay: boolean;
    start: Date | null;
    end: Date | null;
    description?: string;
    category?: string;
  } | null>(null);

  useEffect(() => {
    setEvents(safeParseEvents(localStorage.getItem(STORAGE_KEY)));
  }, []);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(events));
  }, [events]);

  // 没有 view 查询参数时，重定向到月视图 ?view=month
  useEffect(() => {
    if (rawViewParam != null) return;

    const nextSearch = new URLSearchParams(searchParams.toString());
    nextSearch.set("view", "month");

    const searchString = nextSearch.toString();
    const url = searchString ? `${pathname}?${searchString}` : pathname;

    router.replace(url, { scroll: false });
  }, [rawViewParam, searchParams, pathname, router]);

  useEffect(() => {
    const extracted = events
      .map((e) => {
        const ext = (e as { extendedProps?: unknown }).extendedProps as
          | { category?: string }
          | undefined;
        return ext?.category?.trim();
      })
      .filter((x): x is string => !!x);

    if (extracted.length === 0) return;
    setCategories((prev) => Array.from(new Set([...prev, ...extracted])));
  }, [events]);

  const closeAdd = () => {
    pendingSelection?.view.calendar.unselect();
    setAddOpen(false);
    setPendingSelection(null);
  };

  const closeDetail = () => {
    setDetailOpen(false);
    setSelectedEvent(null);
  };

  //TODO 新建日程的表单初始值
  const onSelect = (selection: DateSelectArg) => {
    // Triggered by FullCalendar built-in range selection.
    setPendingSelection(selection);
    setAddOpen(true);
  };

  const onDateClick = (arg: DateClickArg) => {
    // Treat a single-day click as an all-day selection of 1 day (end-exclusive).
    const start = arg.date;
    const end = new Date(start.getTime() + 24 * 60 * 60 * 1000);

    const syntheticSelection: DateSelectArg = {
      start,
      end,
      startStr: arg.dateStr,
      endStr: end.toISOString(),
      allDay: true,
      jsEvent: arg.jsEvent,
      view: arg.view,
    };

    setPendingSelection(syntheticSelection);
    setAddOpen(true);
  };

  const onSubmitCreate = (values: EventCreateFormValues) => {
    if (!pendingSelection) return;

    const title = values.title.trim();
    if (!title) return;

    let start = values.start ?? pendingSelection.start;
    let end = values.end ?? pendingSelection.end ?? undefined;

    if (values.allDay) {
      // In the form, end is inclusive (more intuitive). FullCalendar expects end-exclusive.
      if (start && end) end = addDays(end, 1);
      if (start && !end) end = addDays(start, 1);
    }

    const extendedProps: Record<string, string> = {};
    if (values.description?.trim()) extendedProps.description = values.description.trim();
    if (values.category?.trim()) extendedProps.category = values.category.trim();

    const next: EventInput = {
      id: getUuid(),
      title,
      start,
      end,
      allDay: values.allDay,
      extendedProps: Object.keys(extendedProps).length ? extendedProps : undefined,
    };

    if (values.category?.trim()) {
      setCategories((prev) => Array.from(new Set([...prev, values.category!.trim()])));
    }

    setEvents((prev) => [...prev, next]);
    closeAdd();
  };

  const onEventClick = (arg: EventClickArg) => {
    const ev = arg.event;
    setSelectedEvent({
      id: ev.id || "(no-id)",
      title: ev.title,
      allDay: ev.allDay,
      start: ev.start ?? null,
      end: ev.end ?? null,
      description: (ev.extendedProps as { description?: string } | undefined)?.description,
      category: (ev.extendedProps as { category?: string } | undefined)?.category,
    });
    setDetailOpen(true);
  };

  const onDeleteSelected = () => {
    if (!selectedEvent) return;
    setEvents((prev) => prev.filter((e) => e.id !== selectedEvent.id));
    closeDetail();
  };

  const calendarApi = () => calendarRef.current?.getApi();

  const onDatesSet = (arg: DatesSetArg) => {
    setCalendarTitle(arg.view.title);
    setActiveView(arg.view.type);
  };

  const changeView = (viewName: string) => {
    const api = calendarApi();
    if (!api) return;

    api.changeView(viewName);
    setActiveView(viewName);

    const queryValue = viewToQuery[viewName];
    const nextSearch = new URLSearchParams(searchParams.toString());
    nextSearch.set("view", queryValue);

    const searchString = nextSearch.toString();
    const url = searchString ? `${pathname}?${searchString}` : pathname;

    // 同一路由下只更新 URL（视图切换仍在客户端完成），避免完整 remount
    router.replace(url, { scroll: false });
  };

  // 当通过浏览器前进/后退或手动修改 URL 中的 ?view=xxx 时，同步 FullCalendar 视图
  useEffect(() => {
    const api = calendarApi();
    if (!api) return;

    const targetView = urlView;
    if (targetView === activeView) return;

    api.changeView(targetView);
    setActiveView(targetView);
  }, [urlView, activeView]);

  const createFormDefaultValues: EventCreateFormValues = useMemo(() => {
    if (!pendingSelection) {
      return {
        title: "",
        description: "",
        allDay: true,
        start: undefined,
        end: undefined,
        category: undefined,
      };
    }

    const allDay = pendingSelection.allDay;
    const start = pendingSelection.start;
    const endExclusive = pendingSelection.end ?? undefined;
    const endInclusive =
      allDay && endExclusive ? addDays(endExclusive, -1) : endExclusive;

    return {
      title: "",
      description: "",
      allDay,
      start,
      end: endInclusive,
      category: undefined,
    };
  }, [pendingSelection]);


  return (
    <div className={cn("flex h-full w-full flex-col", className)}>
      {/* View Switcher (Top Row) */}
      <div className="mb-2 flex items-center justify-center">
        <div className="inline-flex rounded-lg border bg-muted p-1">
          {viewTabs.map((t) => {
            const isActive = activeView === t.view;
            return (
              <button
                key={t.view}
                type="button"
                onClick={() => changeView(t.view)}
                className={cn(
                  "h-8 min-w-12 rounded-md px-3 text-sm transition-colors",
                  isActive
                    ? "bg-background text-foreground shadow-sm"
                    : "text-muted-foreground hover:bg-background/60 hover:text-foreground"
                )}
              >
                {t.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Title + Navigation (Second Row) */}
      <div className="mb-3 flex items-center justify-between gap-3">
        <div className="truncate text-4xl font-semibold leading-tight">
          {calendarTitle || " "}
        </div>
        <div className="flex shrink-0 items-center gap-2">
          <div className="inline-flex items-center overflow-hidden rounded-md border">
            <Button
              variant="ghost"
              className="h-9 rounded-none px-3"
              onClick={() => calendarApi()?.prev()}
              aria-label="Prev"
            >
              {"<"}
            </Button>
            <Button
              variant="ghost"
              className="h-9 rounded-none px-3"
              onClick={() => calendarApi()?.today()}
            >
              Today
            </Button>
            <Button
              variant="ghost"
              className="h-9 rounded-none px-3"
              onClick={() => calendarApi()?.next()}
              aria-label="Next"
            >
              {">"}
            </Button>
          </div>
        </div>
      </div>

      <div className="min-h-0 flex-1">
        <FullCalendar
          ref={calendarRef}
          plugins={[dayGridPlugin, timeGridPlugin, interactionPlugin, multiMonthPlugin]}
          initialView={activeView}
          events={events}
          height="100%"
          expandRows
          headerToolbar={false}
          footerToolbar={false}
          datesSet={onDatesSet}
          editable={true}
          selectable
          selectMirror
          // Make “long-press then drag” selection feel good on touch devices.
          longPressDelay={350}
          selectLongPressDelay={350}
          select={onSelect}
          dateClick={onDateClick}
          eventClick={onEventClick}
        />
      </div>

      <Modal
        open={addOpen}
        title="Add event"
        description={
          pendingSelection
            ? pendingSelection.allDay
              ? `Date: ${formatAllDayRange(pendingSelection.start, pendingSelection.end)}`
              : `Time: ${formatDateTime(pendingSelection.start)} ~ ${formatDateTime(
                pendingSelection.end
              )}`
            : undefined
        }
        onClose={closeAdd}
      >
        <EventCreateForm
          defaultValues={createFormDefaultValues}
          categories={categories}
          onCreateCategory={(name) =>
            setCategories((prev) => Array.from(new Set([...prev, name.trim()])))
          }
          onCancel={closeAdd}
          onSubmit={onSubmitCreate}
        />
      </Modal>

      <Modal
        open={detailOpen}
        title={selectedEvent?.title ?? "Event details"}
        description={
          selectedEvent?.start
            ? selectedEvent.allDay
              ? `Date: ${formatAllDayRange(selectedEvent.start, selectedEvent.end)}`
              : `Time: ${formatDateTime(selectedEvent.start)}${selectedEvent.end ? ` ~ ${formatDateTime(selectedEvent.end)}` : ""
              }`
            : undefined
        }
        onClose={closeDetail}
      >
        <CardContent className="space-y-3">
          {selectedEvent?.category ? (
            <div className="flex items-center justify-between gap-3 rounded-md border bg-card px-3 py-2">
              <div className="text-sm font-medium">Category</div>
              <div className="text-sm text-muted-foreground">
                {selectedEvent.category}
              </div>
            </div>
          ) : null}

          {selectedEvent?.description ? (
            <div className="space-y-1">
              <div className="text-sm font-medium">Description</div>
              <div className="text-sm text-muted-foreground whitespace-pre-wrap">
                {selectedEvent.description}
              </div>
            </div>
          ) : (
            <div className="text-sm text-muted-foreground">No description.</div>
          )}
        </CardContent>
        <CardFooter className="justify-between gap-2">
          <Button variant="destructive" onClick={onDeleteSelected}>
            Delete
          </Button>
          <Button variant="outline" onClick={closeDetail}>
            Close
          </Button>
        </CardFooter>
      </Modal>
    </div>
  );
}