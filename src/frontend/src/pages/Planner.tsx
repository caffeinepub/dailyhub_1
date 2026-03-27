import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { CalendarDays, Loader2, Pencil, Plus, Trash2 } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import type { Event } from "../backend.d";
import {
  useCreateEvent,
  useDeleteEvent,
  useGetEvents,
  useUpdateEvent,
} from "../hooks/useQueries";

const EVENT_COLORS = [
  "#2F80ED",
  "#65B741",
  "#D26A7A",
  "#F2C94C",
  "#9B59B6",
  "#E67E22",
];

type EventForm = {
  title: string;
  description: string;
  date: string;
  startTime: string;
  endTime: string;
  color: string;
};

const emptyForm: EventForm = {
  title: "",
  description: "",
  date: new Date().toISOString().split("T")[0],
  startTime: "09:00",
  endTime: "10:00",
  color: "#2F80ED",
};

function groupByDate(events: Event[]): Record<string, Event[]> {
  return events.reduce(
    (acc, ev) => {
      if (!acc[ev.date]) acc[ev.date] = [];
      acc[ev.date].push(ev);
      return acc;
    },
    {} as Record<string, Event[]>,
  );
}

export default function Planner() {
  const { data: events = [], isLoading } = useGetEvents();
  const createEvent = useCreateEvent();
  const updateEvent = useUpdateEvent();
  const deleteEvent = useDeleteEvent();

  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<Event | null>(null);
  const [form, setForm] = useState<EventForm>(emptyForm);
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);

  const grouped = groupByDate(events);

  function openCreate() {
    setEditing(null);
    setForm(emptyForm);
    setOpen(true);
  }
  function openEdit(ev: Event) {
    setEditing(ev);
    setForm({
      title: ev.title,
      description: ev.description,
      date: ev.date,
      startTime: ev.startTime,
      endTime: ev.endTime,
      color: ev.color,
    });
    setOpen(true);
  }

  async function handleSubmit() {
    if (!form.title.trim()) {
      toast.error("Title is required");
      return;
    }
    const id = editing ? editing.id : crypto.randomUUID();
    const payload: Event = { id, ...form };
    try {
      if (editing) {
        await updateEvent.mutateAsync(payload);
        toast.success("Event updated");
      } else {
        await createEvent.mutateAsync(payload);
        toast.success("Event created");
      }
      setOpen(false);
    } catch {
      toast.error("Failed to save event");
    }
  }

  async function handleDelete(id: string) {
    try {
      await deleteEvent.mutateAsync(id);
      toast.success("Event deleted");
      setDeleteConfirmId(null);
    } catch {
      toast.error("Failed to delete event");
    }
  }

  const isSaving = createEvent.isPending || updateEvent.isPending;

  const sampleGrouped: Record<string, Event[]> = {};
  if (events.length === 0 && !isLoading) {
    const today = new Date().toISOString().split("T")[0];
    const tomorrow = new Date(Date.now() + 86400000)
      .toISOString()
      .split("T")[0];
    sampleGrouped[today] = [
      {
        id: "s1",
        title: "Team Standup",
        startTime: "09:00",
        endTime: "09:30",
        date: today,
        color: "#2F80ED",
        description: "Daily sync with the team",
      },
      {
        id: "s2",
        title: "Design Review",
        startTime: "11:00",
        endTime: "12:00",
        date: today,
        color: "#65B741",
        description: "Review new UI mockups",
      },
      {
        id: "s3",
        title: "Product Meeting",
        startTime: "15:00",
        endTime: "16:00",
        date: today,
        color: "#D26A7A",
        description: "Roadmap planning session",
      },
    ];
    sampleGrouped[tomorrow] = [
      {
        id: "s4",
        title: "Client Call",
        startTime: "10:00",
        endTime: "11:00",
        date: tomorrow,
        color: "#9B59B6",
        description: "Quarterly business review",
      },
      {
        id: "s5",
        title: "Code Review",
        startTime: "14:00",
        endTime: "15:00",
        date: tomorrow,
        color: "#E67E22",
        description: "Review team PRs",
      },
    ];
  }

  const displayGrouped = events.length > 0 ? grouped : sampleGrouped;
  const displayDates = Object.keys(displayGrouped).sort();

  return (
    <div className="p-4 md:p-8 max-w-4xl">
      <div className="flex items-center justify-between mb-6 md:mb-8">
        <div>
          <h1
            className="font-display text-xl md:text-2xl font-bold"
            style={{
              background:
                "linear-gradient(135deg, oklch(0.92 0.025 75), oklch(0.72 0.18 75))",
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent",
              backgroundClip: "text",
            }}
          >
            Planner
          </h1>
          <p className="text-muted-foreground text-sm mt-1">
            Manage your schedule and events
          </p>
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="btn-gold flex items-center gap-2 px-4 py-2 rounded-lg text-sm"
          data-ocid="planner.add_event.button"
        >
          <Plus size={16} />
          <span className="hidden sm:inline">Add Event</span>
          <span className="sm:hidden">Add</span>
        </button>
      </div>

      {isLoading && (
        <div
          className="flex items-center gap-2 text-muted-foreground"
          data-ocid="planner.loading_state"
        >
          <Loader2 className="animate-spin" size={16} /> Loading events...
        </div>
      )}

      {displayDates.length === 0 && !isLoading && (
        <div
          className="holo-card rounded-2xl p-12 text-center"
          data-ocid="planner.empty_state"
        >
          <CalendarDays
            size={40}
            className="mx-auto mb-3"
            style={{ color: "oklch(0.65 0.22 200)" }}
          />
          <p className="font-semibold text-foreground">No events yet</p>
          <p className="text-muted-foreground text-sm mt-1">
            Add your first event to get started
          </p>
        </div>
      )}

      <div className="space-y-4 md:space-y-6">
        {displayDates.map((date) => (
          <div key={date} className="holo-card rounded-2xl overflow-hidden">
            <div
              className="px-4 md:px-6 py-3 md:py-4 border-b border-border"
              style={{
                background:
                  "linear-gradient(90deg, oklch(0.72 0.18 75 / 0.08), oklch(0.65 0.22 200 / 0.05))",
              }}
            >
              <h3
                className="font-display font-semibold text-sm md:text-base"
                style={{ color: "oklch(0.78 0.18 75)" }}
              >
                {new Date(`${date}T00:00:00`).toLocaleDateString("en-US", {
                  weekday: "long",
                  month: "long",
                  day: "numeric",
                  year: "numeric",
                })}
              </h3>
            </div>
            <div className="divide-y divide-border">
              {displayGrouped[date].map((ev, idx) => (
                <div
                  key={ev.id}
                  className="flex items-center gap-3 md:gap-4 px-4 md:px-6 py-3 md:py-4 hover:bg-white/5 transition-colors"
                  data-ocid={`planner.event.item.${idx + 1}`}
                >
                  <div
                    className="w-3 h-3 rounded-full flex-shrink-0 ring-2 ring-current/30"
                    style={{ backgroundColor: ev.color || "#2F80ED" }}
                  />
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-foreground text-sm">
                      {ev.title}
                    </p>
                    {ev.description && (
                      <p className="text-xs text-muted-foreground truncate">
                        {ev.description}
                      </p>
                    )}
                    <p
                      className="text-xs text-muted-foreground mt-0.5"
                      style={{ color: "oklch(0.65 0.22 200 / 0.8)" }}
                    >
                      {ev.startTime} – {ev.endTime}
                    </p>
                  </div>
                  {events.length > 0 && (
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => openEdit(ev)}
                        className="p-2 rounded-lg hover:bg-white/10 transition-colors text-muted-foreground hover:text-foreground"
                        data-ocid={`planner.event.edit_button.${idx + 1}`}
                      >
                        <Pencil size={14} />
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeleteConfirmId(ev.id)}
                        className="p-2 rounded-lg hover:bg-destructive/10 transition-colors text-muted-foreground hover:text-destructive"
                        data-ocid={`planner.event.delete_button.${idx + 1}`}
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="sm:max-w-md" data-ocid="planner.event.dialog">
          <DialogHeader>
            <DialogTitle className="font-display">
              {editing ? "Edit Event" : "New Event"}
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div>
              <Label htmlFor="ev-title">Title *</Label>
              <Input
                id="ev-title"
                value={form.title}
                onChange={(e) =>
                  setForm((f) => ({ ...f, title: e.target.value }))
                }
                placeholder="Event title"
                className="mt-1"
                data-ocid="planner.title.input"
              />
            </div>
            <div>
              <Label htmlFor="ev-desc">Description</Label>
              <Textarea
                id="ev-desc"
                value={form.description}
                onChange={(e) =>
                  setForm((f) => ({ ...f, description: e.target.value }))
                }
                placeholder="Optional description"
                className="mt-1 resize-none"
                rows={2}
                data-ocid="planner.description.textarea"
              />
            </div>
            <div>
              <Label htmlFor="ev-date">Date *</Label>
              <Input
                id="ev-date"
                type="date"
                value={form.date}
                onChange={(e) =>
                  setForm((f) => ({ ...f, date: e.target.value }))
                }
                className="mt-1"
                data-ocid="planner.date.input"
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="ev-start">Start Time</Label>
                <Input
                  id="ev-start"
                  type="time"
                  value={form.startTime}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, startTime: e.target.value }))
                  }
                  className="mt-1"
                  data-ocid="planner.start_time.input"
                />
              </div>
              <div>
                <Label htmlFor="ev-end">End Time</Label>
                <Input
                  id="ev-end"
                  type="time"
                  value={form.endTime}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, endTime: e.target.value }))
                  }
                  className="mt-1"
                  data-ocid="planner.end_time.input"
                />
              </div>
            </div>
            <div>
              <Label>Color</Label>
              <div className="flex gap-2 mt-2">
                {EVENT_COLORS.map((c) => (
                  <button
                    type="button"
                    key={c}
                    onClick={() => setForm((f) => ({ ...f, color: c }))}
                    className={`w-7 h-7 rounded-full transition-transform ${form.color === c ? "scale-125 ring-2 ring-offset-2 ring-accent" : "hover:scale-110"}`}
                    style={{ backgroundColor: c }}
                  />
                ))}
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setOpen(false)}
              data-ocid="planner.cancel.button"
            >
              Cancel
            </Button>
            <Button
              onClick={handleSubmit}
              disabled={isSaving}
              className="btn-gold"
              data-ocid="planner.save.button"
            >
              {isSaving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              {editing ? "Update" : "Create"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog
        open={!!deleteConfirmId}
        onOpenChange={() => setDeleteConfirmId(null)}
      >
        <DialogContent
          className="sm:max-w-sm"
          data-ocid="planner.delete.dialog"
        >
          <DialogHeader>
            <DialogTitle>Delete Event</DialogTitle>
          </DialogHeader>
          <p className="text-muted-foreground text-sm">
            Are you sure you want to delete this event?
          </p>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setDeleteConfirmId(null)}
              data-ocid="planner.delete.cancel_button"
            >
              Cancel
            </Button>
            <Button
              variant="destructive"
              onClick={() => deleteConfirmId && handleDelete(deleteConfirmId)}
              disabled={deleteEvent.isPending}
              data-ocid="planner.delete.confirm_button"
            >
              {deleteEvent.isPending && (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              )}
              Delete
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
