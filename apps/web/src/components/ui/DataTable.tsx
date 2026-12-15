'use client';

import * as React from 'react';
import { ArrowDown, ArrowDownUp, ArrowUp, Search, X } from 'lucide-react';
import { Input } from './input';
import { CustomSelect } from './CustomSelect';

export interface DataTableColumn<T> {
  key: string;
  header: string;
  render: (row: T) => React.ReactNode;
  sortValue?: (row: T) => string | number;
}

export function DataTable<T>({
  rows, columns, getRowKey, getSearchText, searchPlaceholder = 'Search records...', emptyMessage = 'No records found', loading = false,
}: {
  rows: T[];
  columns: DataTableColumn<T>[];
  getRowKey: (row: T) => string;
  getSearchText: (row: T) => string;
  searchPlaceholder?: string;
  emptyMessage?: string;
  loading?: boolean;
}) {
  const [query, setQuery] = React.useState('');
  const [page, setPage] = React.useState(0);
  const [pageSize, setPageSize] = React.useState('10');
  const [sort, setSort] = React.useState<{ key: string; direction: 'asc' | 'desc' } | null>(null);
  const filtered = React.useMemo(() => rows.filter((row) => getSearchText(row).toLowerCase().includes(query.trim().toLowerCase())), [rows, getSearchText, query]);
  const sorted = React.useMemo(() => {
    const column = columns.find((item) => item.key === sort?.key && item.sortValue);
    if (!sort || !column?.sortValue) return filtered;
    return [...filtered].sort((a, b) => {
      const left = column.sortValue!(a), right = column.sortValue!(b);
      const result = typeof left === 'number' && typeof right === 'number' ? left - right : String(left).localeCompare(String(right), undefined, { numeric: true, sensitivity: 'base' });
      return sort.direction === 'asc' ? result : -result;
    });
  }, [columns, filtered, sort]);
  const size = Number(pageSize);
  const pageCount = Math.max(1, Math.ceil(sorted.length / size));
  const currentPage = Math.min(page, pageCount - 1);
  const visibleRows = sorted.slice(currentPage * size, (currentPage + 1) * size);

  return <section className="space-y-3">
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <div className="relative w-full sm:max-w-sm"><Search aria-hidden="true" className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" /><Input aria-label={searchPlaceholder} value={query} onChange={(event) => { setQuery(event.target.value); setPage(0); }} placeholder={searchPlaceholder} className={query ? 'pl-9 pr-8' : 'pl-9'} />{query && <button type="button" aria-label="Clear search" onClick={() => { setQuery(''); setPage(0); }} className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-0.5 text-muted-foreground hover:text-foreground"><X aria-hidden="true" className="h-3.5 w-3.5" /></button>}</div>
      <label className="flex items-center gap-2 text-xs text-muted-foreground">Rows per page
        <CustomSelect aria-label="Rows per page" value={pageSize} onChange={(event) => { setPageSize(event.target.value); setPage(0); }} options={[10, 25, 50].map((n) => ({ value: String(n), label: String(n) }))} className="min-h-11 w-20 text-xs" />
      </label>
    </div>
    <div className="overflow-x-auto rounded-xl border border-border">
      <table aria-busy={loading} className="w-full min-w-[560px] border-collapse text-left text-sm">
        <thead className="bg-muted/60 text-xs text-muted-foreground"><tr>{columns.map((column) => <th key={column.key} scope="col" aria-sort={sort?.key === column.key ? (sort.direction === 'asc' ? 'ascending' : 'descending') : column.sortValue ? 'none' : undefined} className="px-4 py-3 font-medium">{column.sortValue ? <button type="button" onClick={() => { setPage(0); setSort((current) => current?.key === column.key ? { key: column.key, direction: current.direction === 'asc' ? 'desc' : 'asc' } : { key: column.key, direction: 'asc' }); }} className="inline-flex min-h-8 items-center gap-1.5 rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">{column.header}{sort?.key === column.key ? sort.direction === 'asc' ? <ArrowUp aria-hidden="true" className="h-3.5 w-3.5" /> : <ArrowDown aria-hidden="true" className="h-3.5 w-3.5" /> : <ArrowDownUp aria-hidden="true" className="h-3.5 w-3.5 opacity-50" />}</button> : column.header}</th>)}</tr></thead>
        <tbody className="divide-y divide-border">{visibleRows.map((row) => <tr key={getRowKey(row)} className="hover:bg-muted/30">{columns.map((column) => <td key={column.key} className="px-4 py-3">{column.render(row)}</td>)}</tr>)}</tbody>
      </table>
      {loading ? <p role="status" className="px-4 py-8 text-center text-sm text-muted-foreground">Loading records…</p> : visibleRows.length === 0 && <p className="px-4 py-8 text-center text-sm text-muted-foreground">{emptyMessage}</p>}
    </div>
    <div className="flex items-center justify-between gap-3 text-xs text-muted-foreground">
      <span className="font-mono tabular-nums">{sorted.length ? currentPage * size + 1 : 0}–{Math.min((currentPage + 1) * size, sorted.length)} of {sorted.length}</span>
      <div className="flex gap-2"><button type="button" onClick={() => setPage((p) => Math.max(0, p - 1))} disabled={loading || currentPage === 0} className="min-h-11 rounded-lg border px-3 disabled:opacity-40">Previous</button><button type="button" onClick={() => setPage((p) => Math.min(pageCount - 1, p + 1))} disabled={loading || currentPage >= pageCount - 1} className="min-h-11 rounded-lg border px-3 disabled:opacity-40">Next</button></div>
    </div>
  </section>;
}
