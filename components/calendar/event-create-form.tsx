"use client";

import { useEffect, useMemo, useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { Controller, useForm } from "react-hook-form";
import { z } from "zod";

import { Button } from "@/components/ui/button";
import { CardContent, CardFooter } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import {
  parseDateInputValue,
  parseDateTimeLocalInputValue,
  toDateInputValue,
  toDateTimeLocalInputValue,
} from "@/components/calendar/utils";

const formSchema = z
  .object({
    title: z.string().trim().min(1, "Title is required."),
    description: z.string().trim().optional(),
    allDay: z.boolean(),
    start: z.date().optional(),
    end: z.date().optional(),
    category: z.string().trim().optional(),
  })
  .refine(
    (v) => {
      if (!v.start || !v.end) return true;
      return v.end.getTime() >= v.start.getTime();
    },
    {
      path: ["end"],
      message: "End must be after start.",
    }
  );

export type EventCreateFormValues = z.infer<typeof formSchema>;

export function EventCreateForm({
  defaultValues,
  categories,
  onCreateCategory,
  onCancel,
  onSubmit,
}: {
  defaultValues: EventCreateFormValues;
  categories: string[];
  onCreateCategory: (name: string) => void;
  onCancel: () => void;
  onSubmit: (values: EventCreateFormValues) => void;
}) {
  const [createCategoryName, setCreateCategoryName] = useState("");
  const [categoryMode, setCategoryMode] = useState<"select" | "create">(
    "select"
  );

  const form = useForm<EventCreateFormValues>({
    resolver: zodResolver(formSchema),
    defaultValues,
  });

  const allDay = form.watch("allDay");
  const selectedCategory = form.watch("category");

  const categoryOptions = useMemo(() => {
    const set = new Set(
      categories
        .map((s) => s.trim())
        .filter(Boolean)
        .sort((a, b) => a.localeCompare(b))
    );
    return Array.from(set);
  }, [categories]);

  useEffect(() => {
    form.reset(defaultValues);
    setCategoryMode("select");
    setCreateCategoryName("");
  }, [defaultValues, form]);

  useEffect(() => {
    if (selectedCategory === "__create__") {
      setCategoryMode("create");
      form.setValue("category", undefined, { shouldValidate: true });
    }
  }, [form, selectedCategory]);

  const submit = form.handleSubmit((values) => {
    const cleaned: EventCreateFormValues = {
      ...values,
      description: values.description?.trim() ? values.description.trim() : undefined,
      category: values.category?.trim() ? values.category.trim() : undefined,
    };
    onSubmit(cleaned);
  });

  const errorOf = (name: keyof EventCreateFormValues) =>
    form.formState.errors[name]?.message?.toString();

  const canCreateCategory = createCategoryName.trim().length > 0;

  return (
    <form onSubmit={submit}>
      <CardContent className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="event-create-title">Title</Label>
          <Input
            id="event-create-title"
            placeholder="e.g. Gym / Study / Meeting"
            autoFocus
            aria-invalid={!!errorOf("title")}
            {...form.register("title")}
          />
          {errorOf("title") ? (
            <div className="text-sm text-destructive">{errorOf("title")}</div>
          ) : null}
        </div>

        <div className="space-y-2">
          <Label htmlFor="event-create-description">Description (optional)</Label>
          <textarea
            id="event-create-description"
            className="min-h-20 w-full resize-y rounded-md border bg-background px-3 py-2 text-sm outline-none focus-visible:ring-[3px]"
            placeholder="More details..."
            aria-invalid={!!errorOf("description")}
            {...form.register("description")}
          />
          {errorOf("description") ? (
            <div className="text-sm text-destructive">{errorOf("description")}</div>
          ) : null}
        </div>

        <div className="flex items-center justify-between gap-3 rounded-md border bg-card px-3 py-2">
          <div className="min-w-0">
            <div className="text-sm font-medium">All day</div>
            <div className="text-xs text-muted-foreground">
              If enabled, start/end are dates (no time).
            </div>
          </div>
          <Controller
            name="allDay"
            control={form.control}
            render={({ field }) => (
              <Switch checked={field.value} onCheckedChange={field.onChange} />
            )}
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <Controller
            name="start"
            control={form.control}
            render={({ field }) => (
              <div className="space-y-2">
                <Label htmlFor="event-create-start">Start</Label>
                <Input
                  id="event-create-start"
                  type={allDay ? "date" : "datetime-local"}
                  value={
                    field.value
                      ? allDay
                        ? toDateInputValue(field.value)
                        : toDateTimeLocalInputValue(field.value)
                      : ""
                  }
                  onChange={(e) => {
                    const next = allDay
                      ? parseDateInputValue(e.target.value)
                      : parseDateTimeLocalInputValue(e.target.value);
                    field.onChange(next);
                  }}
                />
              </div>
            )}
          />

          <Controller
            name="end"
            control={form.control}
            render={({ field }) => (
              <div className="space-y-2">
                <Label htmlFor="event-create-end">End</Label>
                <Input
                  id="event-create-end"
                  type={allDay ? "date" : "datetime-local"}
                  value={
                    field.value
                      ? allDay
                        ? toDateInputValue(field.value)
                        : toDateTimeLocalInputValue(field.value)
                      : ""
                  }
                  aria-invalid={!!errorOf("end")}
                  onChange={(e) => {
                    const next = allDay
                      ? parseDateInputValue(e.target.value)
                      : parseDateTimeLocalInputValue(e.target.value);
                    field.onChange(next);
                  }}
                />
                {errorOf("end") ? (
                  <div className="text-sm text-destructive">{errorOf("end")}</div>
                ) : null}
              </div>
            )}
          />
        </div>

        <div className="space-y-2">
          <Label>Category (optional)</Label>

          {categoryMode === "select" ? (
            <Controller
              name="category"
              control={form.control}
              render={({ field }) => (
                <Select
                  value={field.value ?? ""}
                  onValueChange={(v) => {
                    if (v === "__create__") {
                      setCategoryMode("create");
                      setCreateCategoryName("");
                      field.onChange(undefined);
                      return;
                    }
                    field.onChange(v || undefined);
                  }}
                >
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder="Select a category" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="__create__">+ Create new…</SelectItem>
                    {categoryOptions.map((c) => (
                      <SelectItem key={c} value={c}>
                        {c}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
            />
          ) : (
            <div className="flex items-center gap-2">
              <Input
                value={createCategoryName}
                onChange={(e) => setCreateCategoryName(e.target.value)}
                placeholder="New category name"
              />
              <Button
                type="button"
                disabled={!canCreateCategory}
                onClick={() => {
                  const next = createCategoryName.trim();
                  if (!next) return;
                  onCreateCategory(next);
                  form.setValue("category", next, { shouldValidate: true });
                  setCategoryMode("select");
                  setCreateCategoryName("");
                }}
              >
                Add
              </Button>
              <Button
                type="button"
                variant="outline"
                onClick={() => {
                  setCategoryMode("select");
                  setCreateCategoryName("");
                }}
              >
                Cancel
              </Button>
            </div>
          )}
        </div>
      </CardContent>

      <CardFooter className="justify-end gap-2">
        <Button type="button" variant="outline" onClick={onCancel}>
          Cancel
        </Button>
        <Button type="submit" disabled={!form.watch("title")?.trim()}>
          Save
        </Button>
      </CardFooter>
    </form>
  );
}

