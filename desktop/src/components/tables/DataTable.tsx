import {
  useReactTable,
  getCoreRowModel,
  getSortedRowModel,
  flexRender,
  type ColumnDef,
  type SortingState,
} from '@tanstack/react-table';
import { useState } from 'react';
import { cn } from '@/lib/utils';
import { ArrowUpDown, ArrowUp, ArrowDown } from 'lucide-react';
import { Pagination } from '@/components/ui';

interface DataTableProps<T> {
  data: T[];
  columns: ColumnDef<T, any>[];
  totalPages?: number;
  page?: number;
  onPageChange?: (page: number) => void;
  isLoading?: boolean;
  onRowClick?: (row: T) => void;
}

export function DataTable<T>({
  data,
  columns,
  totalPages = 1,
  page = 1,
  onPageChange,
  isLoading,
  onRowClick,
}: DataTableProps<T>) {
  const [sorting, setSorting] = useState<SortingState>([]);

  const table = useReactTable({
    data,
    columns,
    state: { sorting },
    onSortingChange: setSorting,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
  });

  if (isLoading) {
    const widths = ['w-2/5', 'w-1/4', 'w-1/5', 'w-1/6', 'w-1/3', 'w-1/4'];
    return (
      <div className="bg-white/90 backdrop-blur-sm rounded-2xl border border-gray-100/80 shadow-glass overflow-hidden">
        {/* Skeleton header */}
        <div className="flex items-center gap-4 px-5 py-3 bg-gray-50/80 border-b border-gray-100/80">
          {widths.slice(0, 4).map((w, i) => (
            <div key={i} className={cn('h-3 rounded shimmer', w)} style={{ animationDelay: `${i * 0.1}s` }} />
          ))}
        </div>
        {/* Skeleton rows */}
        <div className="divide-y divide-gray-100/60">
          {Array.from({ length: 6 }, (_, row) => (
            <div key={row} className="flex items-center gap-4 px-5 py-4" style={{ opacity: 1 - row * 0.1 }}>
              {widths.slice(0, 4).map((w, col) => (
                <div key={col} className={cn('h-4 rounded-md shimmer', w)} style={{ animationDelay: `${(row * 4 + col) * 0.05}s` }} />
              ))}
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white/90 dark:bg-gray-900/90 backdrop-blur-sm rounded-2xl border border-gray-100/80 dark:border-gray-800/80 shadow-glass overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            {table.getHeaderGroups().map((headerGroup) => (
              <tr key={headerGroup.id} className="bg-gray-50/80 dark:bg-gray-800/80 backdrop-blur-sm border-b border-gray-100/80 dark:border-gray-700/80">
                {headerGroup.headers.map((header) => (
                  <th
                    key={header.id}
                    className={cn(
                      'px-5 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider',
                      header.column.getCanSort() && 'cursor-pointer select-none hover:text-gray-700 transition-colors',
                    )}
                    onClick={header.column.getToggleSortingHandler()}
                  >
                    <div className="flex items-center gap-1.5">
                      {flexRender(header.column.columnDef.header, header.getContext())}
                      {header.column.getCanSort() && (
                        <span className="text-gray-400">
                          {header.column.getIsSorted() === 'asc' ? (
                            <ArrowUp size={14} />
                          ) : header.column.getIsSorted() === 'desc' ? (
                            <ArrowDown size={14} />
                          ) : (
                            <ArrowUpDown size={14} />
                          )}
                        </span>
                      )}
                    </div>
                  </th>
                ))}
              </tr>
            ))}
          </thead>
          <tbody className="divide-y divide-gray-100/80 dark:divide-gray-800/80">
            {table.getRowModel().rows.map((row) => (
              <tr
                key={row.id}
                onClick={() => onRowClick?.(row.original)}
                onKeyDown={(e) => { if (e.key === 'Enter' && onRowClick) onRowClick(row.original); }}
                tabIndex={onRowClick ? 0 : undefined}
                role={onRowClick ? 'button' : undefined}
                className={cn(
                  'transition-all duration-150 group',
                  onRowClick && 'cursor-pointer hover:bg-primary-50/30 dark:hover:bg-primary-950/30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-300 focus-visible:ring-inset',
                )}
              >
                {row.getVisibleCells().map((cell, i) => (
                  <td key={cell.id} className={cn(
                    'px-5 py-3.5 text-sm text-gray-700',
                    i === 0 && onRowClick && 'border-l-2 border-transparent group-hover:border-primary transition-colors',
                  )}>
                    {flexRender(cell.column.columnDef.cell, cell.getContext())}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {totalPages > 1 && onPageChange && (
        <div className="flex items-center justify-between px-5 py-3 border-t border-gray-100/80">
          <p className="text-sm text-gray-500">
            Pagina {page} din {totalPages}
          </p>
          <Pagination page={page} totalPages={totalPages} onPageChange={onPageChange} />
        </div>
      )}
    </div>
  );
}
