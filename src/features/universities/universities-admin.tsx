"use client";

import { useMemo, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import {
  flexRender,
  getCoreRowModel,
  getFilteredRowModel,
  useReactTable,
  type ColumnDef,
} from "@tanstack/react-table";
import { useForm } from "react-hook-form";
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
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

import {
  archiveUniversityAction,
  createUniversityAction,
  removeUniversityLogoAction,
  restoreUniversityAction,
  updateUniversityAction,
  uploadUniversityLogoAction,
} from "./actions";
import type { School } from "./data";
import { schoolLogoPublicUrl } from "./logo-url";
import {
  schoolFieldsSchema,
  validateLogoFile,
  type SchoolFields,
} from "./schemas";

type Props = { schools: School[] };

export function UniversitiesAdmin({ schools }: Props) {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [createOpen, setCreateOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const editing = schools.find((school) => school.id === editingId) ?? null;
  const [pending, startTransition] = useTransition();

  const columns = useMemo<ColumnDef<School>[]>(
    () => [
      {
        id: "logo",
        header: "Logo",
        cell: ({ row }) => {
          const url = schoolLogoPublicUrl(row.original.logo_path);
          return url ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={url} alt="" className="size-8 rounded object-contain" />
          ) : (
            <span className="text-muted-foreground">—</span>
          );
        },
      },
      {
        accessorKey: "name",
        header: "Name",
      },
      {
        accessorKey: "short_name",
        header: "Short name",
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
          const school = row.original;
          return (
            <div className="flex flex-wrap justify-end gap-2">
              <Button
                size="sm"
                variant="outline"
                onClick={() => setEditingId(school.id)}
              >
                Edit
              </Button>
              {school.archived_at ? (
                <Button
                  size="sm"
                  variant="secondary"
                  disabled={pending}
                  onClick={() =>
                    startTransition(async () => {
                      const result = await restoreUniversityAction(school.id);
                      if (!result.ok) {
                        toast.error(result.error);
                        return;
                      }
                      toast.success("University restored");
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
                      const result = await archiveUniversityAction(school.id);
                      if (!result.ok) {
                        toast.error(result.error);
                        return;
                      }
                      toast.success("University archived");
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

  const table = useReactTable({
    data: schools,
    columns,
    state: { globalFilter: query },
    onGlobalFilterChange: setQuery,
    getCoreRowModel: getCoreRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    globalFilterFn: (row, _columnId, filter) => {
      const q = String(filter).toLowerCase().trim();
      if (!q) return true;
      const school = row.original;
      return (
        school.name.toLowerCase().includes(q) ||
        school.short_name.toLowerCase().includes(q) ||
        school.slug.toLowerCase().includes(q)
      );
    },
  });

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">
            Universities
          </h1>
          <p className="text-muted-foreground">
            Create, edit, archive, and manage logos.
          </p>
        </div>
        <Button onClick={() => setCreateOpen(true)}>Add university</Button>
      </div>

      <Input
        placeholder="Search universities…"
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        className="max-w-sm"
      />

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
                  No universities match.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      <UniversityDialog
        open={createOpen}
        onOpenChange={setCreateOpen}
        title="Add university"
        onSubmit={async (values) => {
          const result = await createUniversityAction(values);
          if (!result.ok) {
            toast.error(result.error);
            return false;
          }
          toast.success("University created");
          router.refresh();
          return true;
        }}
      />

      <UniversityDialog
        open={editing !== null}
        onOpenChange={(open) => {
          if (!open) setEditingId(null);
        }}
        title="Edit university"
        school={editing ?? undefined}
        onSubmit={async (values) => {
          if (!editing) return false;
          const result = await updateUniversityAction(editing.id, values);
          if (!result.ok) {
            toast.error(result.error);
            return false;
          }
          toast.success("University updated");
          router.refresh();
          return true;
        }}
      />
    </div>
  );
}

function UniversityDialog({
  open,
  onOpenChange,
  title,
  school,
  onSubmit,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  school?: School;
  onSubmit: (values: SchoolFields) => Promise<boolean>;
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const form = useForm<SchoolFields>({
    resolver: zodResolver(schoolFieldsSchema),
    values: {
      name: school?.name ?? "",
      short_name: school?.short_name ?? "",
    },
  });

  const logoUrl = schoolLogoPublicUrl(school?.logo_path ?? null);

  function changeOpen(next: boolean) {
    if (!next) form.reset();
    onOpenChange(next);
  }

  return (
    <Dialog open={open} onOpenChange={changeOpen}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
        </DialogHeader>
        <form
          className="space-y-4"
          onSubmit={form.handleSubmit((values) => {
            startTransition(async () => {
              const ok = await onSubmit(values);
              if (ok) changeOpen(false);
            });
          })}
        >
          <div className="space-y-2">
            <Label htmlFor="name">Name</Label>
            <Input id="name" {...form.register("name")} />
            {form.formState.errors.name ? (
              <p className="text-sm text-destructive">
                {form.formState.errors.name.message}
              </p>
            ) : null}
          </div>
          <div className="space-y-2">
            <Label htmlFor="short_name">Short name</Label>
            <Input id="short_name" {...form.register("short_name")} />
            {form.formState.errors.short_name ? (
              <p className="text-sm text-destructive">
                {form.formState.errors.short_name.message}
              </p>
            ) : null}
          </div>

          {school ? (
            <div className="space-y-2">
              <Label>Logo</Label>
              {logoUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={logoUrl}
                  alt=""
                  className="h-16 w-16 rounded border object-contain"
                />
              ) : (
                <p className="text-sm text-muted-foreground">
                  No logo uploaded
                </p>
              )}
              <Input
                type="file"
                accept="image/png,image/jpeg,image/webp"
                onChange={(event) => {
                  const file = event.target.files?.[0];
                  // Lets the same file be picked again after a failure.
                  event.target.value = "";
                  if (!file) return;
                  const valid = validateLogoFile(file);
                  if (!valid.ok) {
                    toast.error(valid.error);
                    return;
                  }
                  const body = new FormData();
                  body.set("logo", file);
                  startTransition(async () => {
                    const result = await uploadUniversityLogoAction(
                      school.id,
                      body,
                    );
                    if (!result.ok) {
                      toast.error(result.error);
                      return;
                    }
                    toast.success("Logo updated");
                    router.refresh();
                  });
                }}
              />
              {school.logo_path ? (
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={pending}
                  onClick={() =>
                    startTransition(async () => {
                      const result = await removeUniversityLogoAction(
                        school.id,
                      );
                      if (!result.ok) {
                        toast.error(result.error);
                        return;
                      }
                      toast.success("Logo removed");
                      router.refresh();
                    })
                  }
                >
                  Remove logo
                </Button>
              ) : null}
            </div>
          ) : null}

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => changeOpen(false)}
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
