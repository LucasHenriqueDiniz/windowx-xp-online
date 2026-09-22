"use client";

import type { ReactNode } from "react";
import "./XpPrimitives.css";

export interface XpListColumn {
  key: string;
  label: string;
  width?: string;
}

export interface XpListRow {
  id: string;
  cells: Record<string, ReactNode>;
  selected?: boolean;
}

interface XpListViewProps {
  columns: XpListColumn[];
  rows: XpListRow[];
}

export default function XpListView({ columns, rows }: XpListViewProps) {
  return (
    <div className="xp-ui-listview">
      <div className="xp-ui-listview__header">
        {columns.map((column) => (
          <div key={column.key} className="xp-ui-listview__header-cell" style={column.width ? { width: column.width } : undefined}>
            {column.label}
          </div>
        ))}
      </div>
      <div className="xp-ui-listview__body">
        {rows.map((row) => (
          <div key={row.id} className={`xp-ui-listview__row${row.selected ? " is-selected" : ""}`}>
            {columns.map((column) => (
              <div key={column.key} className="xp-ui-listview__cell" style={column.width ? { width: column.width } : undefined}>
                {row.cells[column.key]}
              </div>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
