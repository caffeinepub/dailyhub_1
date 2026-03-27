import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { CheckSquare, Loader2, Pencil, Plus, Trash2 } from "lucide-react";
import { useMemo, useState } from "react";
import { toast } from "sonner";
import type { Task } from "../backend.d";
import {
  useCreateTask,
  useDeleteTask,
  useGetTasks,
  useUpdateTask,
} from "../hooks/useQueries";

type Filter = "all" | "active" | "completed";

function priorityStyle(p: string) {
  if (p === "High") return "bg-rose-100 text-rose-600 border-0";
  if (p === "Medium") return "bg-amber-100 text-amber-600 border-0";
  return "bg-green-100 text-green-600 border-0";
}

type TaskForm = { title: string; dueDate: string; priority: string };
const emptyForm: TaskForm = {
  title: "",
  dueDate: new Date().toISOString().split("T")[0],
  priority: "Medium",
};

export default function Tasks() {
  const { data: tasks = [], isLoading } = useGetTasks();
  const createTask = useCreateTask();
  const updateTask = useUpdateTask();
  const deleteTask = useDeleteTask();

  const [filter, setFilter] = useState<Filter>("all");
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<Task | null>(null);
  const [form, setForm] = useState<TaskForm>(emptyForm);
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);

  const sampleTasks: Task[] = [
    {
      id: "st1",
      title: "Finalize Q3 Report",
      dueDate: "2026-03-28",
      priority: "High",
      completed: false,
    },
    {
      id: "st2",
      title: "Update product roadmap",
      dueDate: "2026-03-29",
      priority: "Medium",
      completed: false,
    },
    {
      id: "st3",
      title: "Review pull requests",
      dueDate: "2026-03-27",
      priority: "Low",
      completed: true,
    },
    {
      id: "st4",
      title: "Write unit tests",
      dueDate: "2026-03-30",
      priority: "High",
      completed: false,
    },
    {
      id: "st5",
      title: "Update documentation",
      dueDate: "2026-04-01",
      priority: "Low",
      completed: false,
    },
  ];

  const displayTasks = tasks.length > 0 ? tasks : sampleTasks;

  const filtered = useMemo(() => {
    switch (filter) {
      case "active":
        return displayTasks.filter((t) => !t.completed);
      case "completed":
        return displayTasks.filter((t) => t.completed);
      default:
        return displayTasks;
    }
  }, [displayTasks, filter]);

  function openCreate() {
    setEditing(null);
    setForm(emptyForm);
    setOpen(true);
  }

  function openEdit(task: Task) {
    setEditing(task);
    setForm({
      title: task.title,
      dueDate: task.dueDate,
      priority: task.priority,
    });
    setOpen(true);
  }

  async function toggleTask(task: Task) {
    if (tasks.length === 0) return;
    try {
      await updateTask.mutateAsync({ ...task, completed: !task.completed });
    } catch {
      toast.error("Failed to update task");
    }
  }

  async function handleSubmit() {
    if (!form.title.trim()) {
      toast.error("Title is required");
      return;
    }
    const id = editing ? editing.id : crypto.randomUUID();
    const payload: Task = {
      id,
      title: form.title,
      dueDate: form.dueDate,
      priority: form.priority,
      completed: editing?.completed ?? false,
    };
    try {
      if (editing) {
        await updateTask.mutateAsync(payload);
        toast.success("Task updated");
      } else {
        await createTask.mutateAsync(payload);
        toast.success("Task created");
      }
      setOpen(false);
    } catch {
      toast.error("Failed to save task");
    }
  }

  async function handleDelete(id: string) {
    if (tasks.length === 0) {
      toast.info("Sample data – sign in to manage tasks");
      setDeleteConfirmId(null);
      return;
    }
    try {
      await deleteTask.mutateAsync(id);
      toast.success("Task deleted");
      setDeleteConfirmId(null);
    } catch {
      toast.error("Failed to delete task");
    }
  }

  const isSaving = createTask.isPending || updateTask.isPending;

  return (
    <div className="p-8 max-w-4xl">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Tasks</h1>
          <p className="text-muted-foreground text-sm mt-1">
            {displayTasks.filter((t) => !t.completed).length} pending ·{" "}
            {displayTasks.filter((t) => t.completed).length} completed
          </p>
        </div>
        <Button
          onClick={openCreate}
          className="bg-primary text-primary-foreground"
          data-ocid="tasks.add_task.button"
        >
          <Plus size={16} className="mr-2" /> Add Task
        </Button>
      </div>

      <Tabs
        value={filter}
        onValueChange={(v) => setFilter(v as Filter)}
        className="mb-6"
      >
        <TabsList className="bg-card shadow-card">
          <TabsTrigger value="all" data-ocid="tasks.all.tab">
            All ({displayTasks.length})
          </TabsTrigger>
          <TabsTrigger value="active" data-ocid="tasks.active.tab">
            Active ({displayTasks.filter((t) => !t.completed).length})
          </TabsTrigger>
          <TabsTrigger value="completed" data-ocid="tasks.completed.tab">
            Completed ({displayTasks.filter((t) => t.completed).length})
          </TabsTrigger>
        </TabsList>
      </Tabs>

      {isLoading && (
        <div
          className="flex items-center gap-2 text-muted-foreground"
          data-ocid="tasks.loading_state"
        >
          <Loader2 className="animate-spin" size={16} /> Loading tasks...
        </div>
      )}

      {filtered.length === 0 && !isLoading && (
        <div
          className="bg-card rounded-2xl shadow-card p-12 text-center"
          data-ocid="tasks.empty_state"
        >
          <CheckSquare
            size={40}
            className="text-muted-foreground mx-auto mb-3"
          />
          <p className="font-semibold text-foreground">No tasks here</p>
          <p className="text-muted-foreground text-sm mt-1">
            Add a task to stay on top of your work
          </p>
        </div>
      )}

      <div className="bg-card rounded-2xl shadow-card overflow-hidden">
        {filtered.map((task, idx) => (
          <div
            key={task.id}
            className="flex items-center gap-4 px-6 py-4 border-b border-border last:border-0 hover:bg-muted/20 transition-colors"
            data-ocid={`tasks.item.${idx + 1}`}
          >
            <Checkbox
              checked={task.completed}
              onCheckedChange={() => toggleTask(task)}
              className="flex-shrink-0"
              data-ocid={`tasks.checkbox.${idx + 1}`}
            />
            <div className="flex-1 min-w-0">
              <p
                className={`font-medium text-sm ${task.completed ? "line-through text-muted-foreground" : "text-foreground"}`}
              >
                {task.title}
              </p>
              <p className="text-xs text-muted-foreground mt-0.5">
                Due {task.dueDate}
              </p>
            </div>
            <Badge
              className={`text-xs px-2 py-0.5 ${priorityStyle(task.priority)}`}
            >
              {task.priority}
            </Badge>
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => openEdit(task)}
                className="p-2 rounded-lg hover:bg-muted transition-colors text-muted-foreground hover:text-foreground"
                data-ocid={`tasks.edit_button.${idx + 1}`}
              >
                <Pencil size={14} />
              </button>
              <button
                type="button"
                onClick={() => setDeleteConfirmId(task.id)}
                className="p-2 rounded-lg hover:bg-destructive/10 transition-colors text-muted-foreground hover:text-destructive"
                data-ocid={`tasks.delete_button.${idx + 1}`}
              >
                <Trash2 size={14} />
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Create/Edit Dialog */}
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="sm:max-w-md" data-ocid="tasks.task.dialog">
          <DialogHeader>
            <DialogTitle>{editing ? "Edit Task" : "New Task"}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div>
              <Label htmlFor="task-title">Title *</Label>
              <Input
                id="task-title"
                value={form.title}
                onChange={(e) =>
                  setForm((f) => ({ ...f, title: e.target.value }))
                }
                placeholder="Task title"
                className="mt-1"
                data-ocid="tasks.title.input"
              />
            </div>
            <div>
              <Label htmlFor="task-due">Due Date</Label>
              <Input
                id="task-due"
                type="date"
                value={form.dueDate}
                onChange={(e) =>
                  setForm((f) => ({ ...f, dueDate: e.target.value }))
                }
                className="mt-1"
                data-ocid="tasks.due_date.input"
              />
            </div>
            <div>
              <Label>Priority</Label>
              <Select
                value={form.priority}
                onValueChange={(v) => setForm((f) => ({ ...f, priority: v }))}
              >
                <SelectTrigger
                  className="mt-1"
                  data-ocid="tasks.priority.select"
                >
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="High">High</SelectItem>
                  <SelectItem value="Medium">Medium</SelectItem>
                  <SelectItem value="Low">Low</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setOpen(false)}
              data-ocid="tasks.cancel.button"
            >
              Cancel
            </Button>
            <Button
              onClick={handleSubmit}
              disabled={isSaving}
              data-ocid="tasks.save.button"
            >
              {isSaving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              {editing ? "Update" : "Create"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete confirm */}
      <Dialog
        open={!!deleteConfirmId}
        onOpenChange={() => setDeleteConfirmId(null)}
      >
        <DialogContent className="sm:max-w-sm" data-ocid="tasks.delete.dialog">
          <DialogHeader>
            <DialogTitle>Delete Task</DialogTitle>
          </DialogHeader>
          <p className="text-muted-foreground text-sm">
            Are you sure you want to delete this task?
          </p>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setDeleteConfirmId(null)}
              data-ocid="tasks.delete.cancel_button"
            >
              Cancel
            </Button>
            <Button
              variant="destructive"
              onClick={() => deleteConfirmId && handleDelete(deleteConfirmId)}
              disabled={deleteTask.isPending}
              data-ocid="tasks.delete.confirm_button"
            >
              {deleteTask.isPending && (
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
