import { Button } from '@/components/Button';
import { Chip } from '@/components/Chip';
import { cn } from '@/lib/utils';
import {
  flexRender,
  getCoreRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  useReactTable,
  type ColumnDef,
  type SortingState,
} from '@tanstack/react-table';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useState, type ReactNode } from 'react';

const SUCCESS_STATUSES = new Set([
  'active',
  'verified',
  'paid',
  'approved',
  'completed',
  'online',
  'certified',
]);
const NEUTRAL_STATUSES = new Set(['inactive', 'cancelled', 'expired', 'closed', 'none', 'offline']);
const DANGER_STATUSES = new Set([
  'failed',
  'rejected',
  'danger',
  'escalated',
  'high',
  'overdue',
  'suspended',
  'sos',
  'open',
]);
const WARNING_STATUSES = new Set([
  'pending',
  'processing',
  'in review',
  'changes requested',
  'medium',
  'due',
  'due 30 days',
  'requested',
  'accepted',
]);

export function StatusPill({ status }: { status: string }) {
  const normalized = status.trim().toLowerCase().replace(/_/g, ' ');
  const tone = SUCCESS_STATUSES.has(normalized)
    ? 'success'
    : NEUTRAL_STATUSES.has(normalized)
      ? 'neutral'
      : DANGER_STATUSES.has(normalized)
        ? 'danger'
        : WARNING_STATUSES.has(normalized)
          ? 'warning'
          : 'neutral';
  return <Chip tone={tone}>{status.replace(/_/g, ' ')}</Chip>;
}

interface DataTableProps<T> {
  data: T[];
  columns: ColumnDef<T, any>[];
  empty?: ReactNode;
  emptyMessage?: string;
  pageSize?: number;
  onRowClick?: (row: T) => void;
  isRowSelected?: (row: T) => boolean;
}

export function DataTable<T>({
  data,
  columns,
  empty,
  emptyMessage = 'No records found.',
  pageSize = 8,
  onRowClick,
  isRowSelected,
}: DataTableProps<T>) {
  const [sorting, setSorting] = useState<SortingState>([]);

  const table = useReactTable({
    data,
    columns,
    state: { sorting },
    onSortingChange: setSorting,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    initialState: { pagination: { pageSize } },
  });

  if (data.length === 0 && empty) {
    return <>{empty}</>;
  }

  return (
    <div className="overflow-hidden rounded-lg border border-border bg-surface-elevated">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[640px] border-collapse text-left text-sm">
          <thead className="bg-paper text-xs font-semibold uppercase tracking-wide text-text-muted">
            {table.getHeaderGroups().map((hg) => (
              <tr key={hg.id}>
                {hg.headers.map((header) => {
                  const canSort = header.column.getCanSort();
                  const sorted = header.column.getIsSorted();
                  const ariaSort = !canSort
                    ? undefined
                    : sorted === 'asc'
                      ? 'ascending'
                      : sorted === 'desc'
                        ? 'descending'
                        : 'none';
                  return (
                    <th key={header.id} className="px-4 py-3" aria-sort={ariaSort}>
                      {header.isPlaceholder ? null : (
                        <button
                          type="button"
                          disabled={!canSort}
                          className={cn(
                            'inline-flex min-h-touch items-center gap-1 font-semibold',
                            canSort
                              ? 'cursor-pointer hover:text-ink'
                              : 'cursor-default disabled:opacity-100',
                          )}
                          onClick={canSort ? header.column.getToggleSortingHandler() : undefined}
                        >
                          {flexRender(header.column.columnDef.header, header.getContext())}
                          {sorted === 'asc' ? ' ↑' : sorted === 'desc' ? ' ↓' : ''}
                        </button>
                      )}
                    </th>
                  );
                })}
              </tr>
            ))}
          </thead>
          <tbody>
            {table.getRowModel().rows.length === 0 ? (
              <tr className="border-t border-border">
                <td
                  colSpan={table.getVisibleLeafColumns().length}
                  className="px-4 py-10 text-center text-sm text-text-muted"
                >
                  {emptyMessage}
                </td>
              </tr>
            ) : (
              table.getRowModel().rows.map((row) => {
                const selected = isRowSelected ? isRowSelected(row.original) : false;
                return (
                  <tr
                    key={row.id}
                    onClick={onRowClick ? () => onRowClick(row.original) : undefined}
                    onKeyDown={
                      onRowClick
                        ? (e) => {
                            if (e.key === 'Enter' || e.key === ' ') {
                              e.preventDefault();
                              onRowClick(row.original);
                            }
                          }
                        : undefined
                    }
                    tabIndex={onRowClick ? 0 : undefined}
                    aria-selected={onRowClick ? selected : undefined}
                    className={cn(
                      'border-t border-border transition-colors hover:bg-paper/80',
                      onRowClick && 'cursor-pointer',
                      selected && 'bg-primary-soft/35',
                    )}
                  >
                    {row.getVisibleCells().map((cell) => (
                      <td key={cell.id} className="px-4 py-3 text-ink">
                        {flexRender(cell.column.columnDef.cell, cell.getContext())}
                      </td>
                    ))}
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
      <div className="flex items-center justify-between border-t border-border px-4 py-2 text-sm text-text-muted">
        <span>
          Page {table.getState().pagination.pageIndex + 1} of {table.getPageCount() || 1}
        </span>
        <div className="flex gap-2">
          <Button
            variant="ghost"
            size="sm"
            disabled={!table.getCanPreviousPage()}
            onClick={() => table.previousPage()}
            aria-label="Previous page"
            leftIcon={<ChevronLeft className="h-4 w-4" />}
          >
            Prev
          </Button>
          <Button
            variant="ghost"
            size="sm"
            disabled={!table.getCanNextPage()}
            onClick={() => table.nextPage()}
            aria-label="Next page"
            rightIcon={<ChevronRight className="h-4 w-4" />}
          >
            Next
          </Button>
        </div>
      </div>
    </div>
  );
}
