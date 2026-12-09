"use client";

import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { WeeklyHours } from "@/types/shared";
import {
  CircleAlert,
  CircleX,
  Copy,
  DoorClosed,
  DoorOpen,
  Plus,
  Trash2,
} from "lucide-react";
import { useRef } from "react";

type Hours = NonNullable<WeeklyHours>;
type DayKey = keyof Hours;
type DayHours = Hours[DayKey];
type TimeRange = Extract<DayHours, { status: "open" }>["ranges"][number];

export const DAYS: { key: DayKey; name: string; abbr: string }[] = [
  { key: "sun", name: "Sunday", abbr: "Su" },
  { key: "mon", name: "Monday", abbr: "M" },
  { key: "tue", name: "Tuesday", abbr: "Tu" },
  { key: "wed", name: "Wednesday", abbr: "W" },
  { key: "thu", name: "Thursday", abbr: "Th" },
  { key: "fri", name: "Friday", abbr: "F" },
  { key: "sat", name: "Saturday", abbr: "Sa" },
];

const CLOSED: DayHours = { status: "closed" };
const EMPTY_WEEK: Hours = {
  sun: CLOSED,
  mon: CLOSED,
  tue: CLOSED,
  wed: CLOSED,
  thu: CLOSED,
  fri: CLOSED,
  sat: CLOSED,
};
const DEFAULT_RANGE: TimeRange = { opens: 9 * 60, closes: 17 * 60 };

const COPY_TARGETS: { label: string; keys: DayKey[] }[] = [
  { label: "Weekdays", keys: ["mon", "tue", "wed", "thu", "fri"] },
  { label: "Weekends", keys: ["sat", "sun"] },
  { label: "All days", keys: DAYS.map((d) => d.key) },
];

// "HH:MM" -> minutes since midnight
const toTime = (m: number) =>
  `${String(Math.floor(m / 60) % 24).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`;
const toMinutes = (t: string) => {
  const [h, m] = t.split(":").map(Number);
  return h * 60 + m;
};

export function validateDay(day: DayHours): string | null {
  if (day.status !== "open") return null;
  if (day.ranges.some((r) => r.opens === r.closes))
    return "Opening and closing times can't match. Choose “Open 24 hours” instead.";

  const spans = day.ranges
    .map((r) => ({
      start: r.opens,
      end: r.closes < r.opens ? r.closes + 1440 : r.closes,
    }))
    .sort((a, b) => a.start - b.start);
  for (let i = 1; i < spans.length; i++) {
    if (spans[i].start < spans[i - 1].end) return "Time ranges can't overlap.";
  }
  return null;
}

export function validateWeek(week: WeeklyHours): string | null {
  if (!week) return null;
  for (const { key, name } of DAYS) {
    const error = validateDay(week[key]);
    if (error) return `${name}: ${error}`;
  }
  return null;
}

export default function HoursField({
  value,
  onChangeAction,
  disabled = false,
}: {
  value: WeeklyHours;
  onChangeAction: (hours: Hours) => void;
  disabled?: boolean;
}) {
  const week = value ?? EMPTY_WEEK; // null means hours were never set

  // Remembers each day's last open hours, so toggling a day's hours doesn't lose them.
  const lastOpen = useRef<Partial<Record<DayKey, DayHours>>>({});

  function setDay(key: DayKey, next: DayHours) {
    onChangeAction({ ...week, [key]: next });
  }

  function setStatus(key: DayKey, status: DayHours["status"]) {
    const current = week[key];
    if (current.status === "open") lastOpen.current[key] = current;

    if (status === "closed") return setDay(key, CLOSED);
    // if (status === "open_24_hours") return setDay(key, { status });

    const previous = lastOpen.current[key];
    setDay(key, previous ?? { status: "open", ranges: [DEFAULT_RANGE] });
  }

  function updateRange(key: DayKey, i: number, patch: Partial<TimeRange>) {
    const day = week[key];
    if (day.status !== "open") return;
    setDay(key, {
      ...day,
      ranges: day.ranges.map((r, j) => (j === i ? { ...r, ...patch } : r)),
    });
  }

  function addRange(key: DayKey) {
    const day = week[key];
    if (day.status !== "open") return;
    const last = day.ranges[day.ranges.length - 1];
    const opens = (last.closes + 120) % 1440; // e.g. a dinner shift after lunch
    setDay(key, {
      ...day,
      ranges: [...day.ranges, { opens, closes: (opens + 180) % 1440 }],
    });
  }

  function removeRange(key: DayKey, i: number) {
    const day = week[key];
    if (day.status !== "open" || day.ranges.length === 1) return;
    setDay(key, { ...day, ranges: day.ranges.filter((_, j) => j !== i) });
  }

  function copyTo(from: DayKey, keys: DayKey[]) {
    const next = { ...week };
    keys.forEach((k) => {
      if (k !== from) next[k] = week[from];
    });
    onChangeAction(next);
  }

  return (
    <div className="flex flex-col gap-5">
      {DAYS.map(({ key, name }) => {
        const day = week[key];
        const error = validateDay(day);

        return (
          <div
            key={key}
            className="flex flex-col gap-2 border border-input rounded-md p-3"
          >
            {/* Label, Copy button, and Status select */}
            <div className="h-8 flex items-center gap-5">
              <p className="text-sm font-medium">{name}</p>

              {/* Copy Button */}
              {day.status !== "closed" && (
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button
                      variant="ghost"
                      size="icon-sm"
                      disabled={disabled || !!error}
                    >
                      <Copy />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end" className="w-fit">
                    <DropdownMenuLabel>
                      Copy {name}’s hours to:
                    </DropdownMenuLabel>
                    {COPY_TARGETS.map(({ label, keys }) => (
                      <DropdownMenuItem
                        key={label}
                        onSelect={() => copyTo(key, keys)}
                      >
                        {label}
                      </DropdownMenuItem>
                    ))}
                  </DropdownMenuContent>
                </DropdownMenu>
              )}

              {/* Status Switch */}
              <span className="flex gap-2.5 ml-auto">
                <Tooltip>
                  <TooltipTrigger>
                    <DoorClosed className="size-4.5 text-muted-foreground" />
                  </TooltipTrigger>
                  <TooltipContent>Closed</TooltipContent>
                </Tooltip>

                <Switch
                  checked={day.status === "open"}
                  onCheckedChange={(checked) =>
                    setStatus(key, checked ? "open" : "closed")
                  }
                  disabled={disabled}
                />

                <Tooltip>
                  <TooltipTrigger>
                    <DoorOpen className="size-4.5 text-muted-foreground" />
                  </TooltipTrigger>
                  <TooltipContent>Open</TooltipContent>
                </Tooltip>
              </span>
            </div>

            {/* Hours */}
            {day.status === "open" && (
              <div className="flex flex-col gap-3">
                {day.ranges.map((range, i) => (
                  <div key={i} className="flex flex-col">
                    <div className="flex justify-between items-center gap-2">
                      {/* Opening time */}
                      <Input
                        type="time"
                        className="w-30 text-xs"
                        value={toTime(range.opens)}
                        disabled={disabled}
                        onChange={(e) =>
                          e.target.value &&
                          updateRange(key, i, {
                            opens: toMinutes(e.target.value),
                          })
                        }
                      />

                      <span className="text-sm text-muted-foreground">to</span>

                      {/* Closing time */}
                      <Input
                        type="time"
                        className="w-30"
                        value={toTime(range.closes)}
                        disabled={disabled}
                        onChange={(e) =>
                          e.target.value &&
                          updateRange(key, i, {
                            closes: toMinutes(e.target.value),
                          })
                        }
                      />

                      {/* Button */}
                      {i === 0 ? (
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon-sm"
                          disabled={disabled}
                          onClick={() => addRange(key)}
                        >
                          <Plus />
                        </Button>
                      ) : (
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon-sm"
                          disabled={disabled || day.ranges.length === 1}
                          onClick={() => removeRange(key, i)}
                        >
                          <Trash2 />
                        </Button>
                      )}
                    </div>
                    {range.closes < range.opens && (
                      <span className="flex items-center gap-1.5 w-full text-xs text-muted-foreground mt-3">
                        <CircleAlert className="size-4" /> Closes the next day
                      </span>
                    )}
                  </div>
                ))}

                {error && (
                  <span className="flex items-center gap-1.5 w-full text-xs text-destructive">
                    <CircleX className="size-4" />
                    {error}
                  </span>
                )}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
