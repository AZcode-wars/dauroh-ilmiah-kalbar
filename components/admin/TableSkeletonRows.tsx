import { TableCell, TableRow } from "@/components/ui/table";

export type SkeletonColumn = {
  widthClass: string;
  pill?: boolean;
  align?: "left" | "center";
  actionsCount?: number;
};

type TableSkeletonRowsProps = {
  rows?: number;
  columns: SkeletonColumn[];
};

// Baris skeleton tabel yang mengikuti struktur kolom asli untuk mencegah layout shift saat loading
export default function TableSkeletonRows({
  rows = 6,
  columns,
}: TableSkeletonRowsProps) {
  return (
    <>
      {Array.from({ length: rows }).map((_, rowIndex) => (
        <TableRow key={`skeleton-row-${rowIndex}`} aria-hidden="true">
          {columns.map((col, colIndex) => (
            <TableCell key={`skeleton-col-${rowIndex}-${colIndex}`}>
              {col.actionsCount ? (
                <div className="flex items-center justify-center gap-1">
                  {Array.from({ length: col.actionsCount }).map((_, actionIndex) => (
                    <div
                      key={actionIndex}
                      className="h-8 w-8 animate-pulse rounded-md bg-muted"
                    />
                  ))}
                </div>
              ) : (
                <div
                  className={`animate-pulse bg-muted ${
                    col.pill ? "h-5 rounded-full" : "h-4 rounded"
                  } ${col.widthClass} ${col.align === "center" ? "mx-auto" : ""}`}
                />
              )}
            </TableCell>
          ))}
        </TableRow>
      ))}
    </>
  );
}
