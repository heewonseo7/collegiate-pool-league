"use client";

import { useId, useMemo, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import {
  flexRender,
  getCoreRowModel,
  getFilteredRowModel,
  useReactTable,
  type ColumnDef,
  type FilterFn,
} from "@tanstack/react-table";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";

import { Badge } from "@/components/ui/badge";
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import type { School } from "@/features/universities/data";

import {
  archivePlayerAction,
  createPlayerAction,
  restorePlayerAction,
  updatePlayerAction,
} from "./actions";
import type { PlayerListItem } from "./data";
import { playerFieldsSchema, type PlayerFields } from "./schemas";

type Props = {
  players: PlayerListItem[];
  schools: School[];
};

type RowFilters = {
  query: string;
  schoolId: string;
};

const playerFilter: FilterFn<PlayerListItem> = (row, _columnId, filter) => {
  const { query, schoolId } = filter as RowFilters;
  const player = row.original;
  if (schoolId && player.school_id !== schoolId) {
    return false;
  }
  const q = query.toLowerCase().trim();
  if (!q) return true;
  const haystack =
    `${player.first_name} ${player.last_name} ${player.school_name ?? ""}`.toLowerCase();
  return haystack.includes(q);
};

export function PlayersAdmin({ players, schools }: Props) {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [schoolFilter, setSchoolFilter] = useState("");
  const [createOpen, setCreateOpen] = useState(false);
  const [editing, setEditing] = useState<PlayerListItem | null>(null);
  const [pending, startTransition] = useTransition();

  const activeSchools = useMemo(
    () => schools.filter((school) => school.archived_at === null),
    [schools],
  );
  const schoolFilterItems = useMemo(
    () => ({
      all: "All universities",
      ...Object.fromEntries(schools.map((school) => [school.id, school.name])),
    }),
    [schools],
  );

  const columns = useMemo<ColumnDef<PlayerListItem>[]>(
    () => [
      {
        accessorKey: "last_name",
        header: "Name",
        cell: ({ row }) =>
          `${row.original.first_name} ${row.original.last_name}`,
      },
      {
        accessorKey: "school_name",
        header: "University",
        cell: ({ row }) => row.original.school_name ?? "—",
      },
      {
        id: "status",
        header: "Status",
        cell: ({ row }) =>
          row.original.archived_at ? (
            <Badge variant="secondary">Archived</Badge>
          ) : (
            <Badge>Active</Badge>
          ),
      },
      {
        id: "actions",
        header: "",
        cell: ({ row }) => {
          const player = row.original;
          return (
            <div className="flex flex-wrap justify-end gap-2">
              <Button
                size="sm"
                variant="outline"
                onClick={() => setEditing(player)}
              >
                Edit
              </Button>
              {player.archived_at ? (
                <Button
                  size="sm"
                  variant="secondary"
                  disabled={pending}
                  onClick={() =>
                    startTransition(async () => {
                      const result = await restorePlayerAction(player.id);
                      if (!result.ok) {
                        toast.error(result.error);
                        return;
                      }
                      toast.success("Player restored");
                      router.refresh();
                    })
                  }
                >
                  Restore
                </Button>
              ) : (
                <Button
                  size="sm"
                  variant="destructive"
                  disabled={pending}
                  onClick={() =>
                    startTransition(async () => {
                      const result = await archivePlayerAction(player.id);
                      if (!result.ok) {
                        toast.error(result.error);
                        return;
                      }
                      toast.success("Player archived");
                      router.refresh();
                    })
                  }
                >
                  Archive
                </Button>
              )}
            </div>
          );
        },
      },
    ],
    [pending, router],
  );

  // The table compares filter state by identity. A new object on every render
  // makes it re-filter and re-render forever.
  const globalFilter = useMemo<RowFilters>(
    () => ({ query, schoolId: schoolFilter }),
    [query, schoolFilter],
  );

  const table = useReactTable({
    data: players,
    columns,
    state: { globalFilter },
    globalFilterFn: playerFilter,
    getCoreRowModel: getCoreRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
  });

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Players</h1>
          <p className="text-muted-foreground">
            Manage players and university affiliations.
          </p>
        </div>
        <Button onClick={() => setCreateOpen(true)}>Add player</Button>
      </div>

      <div className="flex flex-wrap gap-3">
        <Input
          placeholder="Search players…"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          className="max-w-sm"
        />
        <Select
          items={schoolFilterItems}
          value={schoolFilter || "all"}
          onValueChange={(value) =>
            setSchoolFilter(value === "all" || value == null ? "" : value)
          }
        >
          <SelectTrigger className="w-56">
            <SelectValue placeholder="All universities" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All universities</SelectItem>
            {schools.map((school) => (
              <SelectItem key={school.id} value={school.id}>
                {school.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="rounded-lg border">
        <Table>
          <TableHeader>
            {table.getHeaderGroups().map((headerGroup) => (
              <TableRow key={headerGroup.id}>
                {headerGroup.headers.map((header) => (
                  <TableHead key={header.id}>
                    {header.isPlaceholder
                      ? null
                      : flexRender(
                          header.column.columnDef.header,
                          header.getContext(),
                        )}
                  </TableHead>
                ))}
              </TableRow>
            ))}
          </TableHeader>
          <TableBody>
            {table.getRowModel().rows.length ? (
              table.getRowModel().rows.map((row) => (
                <TableRow key={row.id}>
                  {row.getVisibleCells().map((cell) => (
                    <TableCell key={cell.id}>
                      {flexRender(
                        cell.column.columnDef.cell,
                        cell.getContext(),
                      )}
                    </TableCell>
                  ))}
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell
                  colSpan={columns.length}
                  className="h-24 text-center"
                >
                  No players match.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      {createOpen ? (
        <PlayerDialog
          onOpenChange={setCreateOpen}
          title="Add player"
          schools={activeSchools}
          onSubmit={async (values) => {
            const result = await createPlayerAction(values);
            if (!result.ok) {
              toast.error(result.error);
              return false;
            }
            toast.success("Player created");
            router.refresh();
            return true;
          }}
        />
      ) : null}

      {editing ? (
        <PlayerDialog
          key={editing.id}
          onOpenChange={(open) => {
            if (!open) setEditing(null);
          }}
          title="Edit player"
          schools={activeSchools}
          player={editing}
          onSubmit={async (values) => {
            const result = await updatePlayerAction(
              editing.id,
              editing.school_id,
              values,
            );
            if (!result.ok) {
              toast.error(result.error);
              return false;
            }
            toast.success("Player updated");
            router.refresh();
            return true;
          }}
        />
      ) : null}
    </div>
  );
}

function PlayerDialog({
  onOpenChange,
  title,
  schools,
  player,
  onSubmit,
}: {
  onOpenChange: (open: boolean) => void;
  title: string;
  schools: School[];
  player?: PlayerListItem;
  onSubmit: (values: PlayerFields) => Promise<boolean>;
}) {
  const fieldId = useId();
  const [pending, startTransition] = useTransition();
  const schoolItems = useMemo(
    () => Object.fromEntries(schools.map((school) => [school.id, school.name])),
    [schools],
  );
  const form = useForm<PlayerFields>({
    resolver: zodResolver(playerFieldsSchema),
    defaultValues: {
      first_name: player?.first_name ?? "",
      last_name: player?.last_name ?? "",
      school_id: player?.school_id ?? "",
    },
  });

  return (
    <Dialog open onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
        </DialogHeader>
        <form
          className="space-y-4"
          onSubmit={form.handleSubmit((values) => {
            startTransition(async () => {
              const ok = await onSubmit(values);
              if (ok) onOpenChange(false);
            });
          })}
        >
          <div className="space-y-2">
            <Label htmlFor={`${fieldId}-first`}>First name</Label>
            <Input id={`${fieldId}-first`} {...form.register("first_name")} />
            {form.formState.errors.first_name ? (
              <p className="text-sm text-destructive">
                {form.formState.errors.first_name.message}
              </p>
            ) : null}
          </div>
          <div className="space-y-2">
            <Label htmlFor={`${fieldId}-last`}>Last name</Label>
            <Input id={`${fieldId}-last`} {...form.register("last_name")} />
            {form.formState.errors.last_name ? (
              <p className="text-sm text-destructive">
                {form.formState.errors.last_name.message}
              </p>
            ) : null}
          </div>
          <div className="space-y-2">
            <Label>University</Label>
            <Controller
              control={form.control}
              name="school_id"
              render={({ field }) => (
                <Select
                  items={schoolItems}
                  value={field.value || null}
                  onValueChange={(value) => field.onChange(value ?? "")}
                >
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder="Select a university" />
                  </SelectTrigger>
                  <SelectContent alignItemWithTrigger={false}>
                    {schools.map((school) => (
                      <SelectItem key={school.id} value={school.id}>
                        {school.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
            />
            {schools.length === 0 ? (
              <p className="text-sm text-muted-foreground">
                Add a university before assigning a player.
              </p>
            ) : null}
            {form.formState.errors.school_id ? (
              <p className="text-sm text-destructive">
                {form.formState.errors.school_id.message}
              </p>
            ) : null}
          </div>
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={pending}>
              {pending ? "Saving…" : "Save"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
