import { useState, useMemo, useCallback } from "react";
import {
  useReactTable,
  getCoreRowModel,
  getSortedRowModel,
  getPaginationRowModel,
  flexRender,
  createColumnHelper,
  type SortingState,
  type VisibilityState,
} from "@tanstack/react-table";
import { useVehicles } from "@/hooks/useVehicles";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Spinner } from "@/components/ui/spinner";
import {
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
  Download,
  Columns3,
  ArrowUpDown,
} from "lucide-react";
import type { Vehicle, VehicleFilters } from "@/types/vehicle";

const columnHelper = createColumnHelper<Vehicle>();

export function Vehicles() {
  const [filters, setFilters] = useState<VehicleFilters>({
    page: 1,
    page_size: 20,
  });
  const [sorting, setSorting] = useState<SortingState>([]);
  const [columnVisibility, setColumnVisibility] = useState<VisibilityState>({});
  const [showColumnPicker, setShowColumnPicker] = useState(false);

  const { data, isLoading } = useVehicles(filters);

  const columns = useMemo(
    () => [
      columnHelper.accessor("make", {
        header: "Make",
        cell: (info) => (
          <span className="font-medium">{info.getValue()}</span>
        ),
      }),
      columnHelper.accessor("model", {
        header: "Model",
        cell: (info) => info.getValue(),
      }),
      columnHelper.accessor("year", {
        header: "Year",
        cell: (info) => info.getValue(),
      }),
      columnHelper.accessor("price", {
        header: "Price",
        cell: (info) => (
          <span className="font-semibold text-emerald-600 dark:text-emerald-400">
            ${info.getValue().toLocaleString()}
          </span>
        ),
      }),
      columnHelper.accessor("mileage", {
        header: "Mileage",
        cell: (info) => `${info.getValue().toLocaleString()} mi`,
      }),
      columnHelper.accessor("transmission", {
        header: "Transmission",
        cell: (info) => (
          <Badge variant="secondary" className="capitalize">
            {info.getValue()}
          </Badge>
        ),
      }),
      columnHelper.accessor("location.city", {
        id: "city",
        header: "City",
        cell: (info) => info.getValue(),
      }),
      columnHelper.accessor("seller.type", {
        id: "seller_type",
        header: "Seller",
        cell: (info) => (
          <Badge
            variant={info.getValue() === "dealer" ? "default" : "outline"}
            className="capitalize"
          >
            {info.getValue()}
          </Badge>
        ),
      }),
    ],
    []
  );

  const tableData = data?.items ?? [];

  const table = useReactTable({
    data: tableData,
    columns,
    state: { sorting, columnVisibility },
    onSortingChange: setSorting,
    onColumnVisibilityChange: setColumnVisibility,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
  });

  const handleExportCsv = useCallback(() => {
    const headers = table
      .getVisibleFlatColumns()
      .map((c) => c.id)
      .join(",");
    const rows = tableData.map((v) =>
      [
        v.make,
        v.model,
        v.year,
        v.price,
        v.mileage,
        v.transmission,
        v.location?.city ?? "",
        v.seller?.type ?? "",
      ].join(",")
    );
    const csv = [headers, ...rows].join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "vehicles.csv";
    a.click();
    URL.revokeObjectURL(url);
  }, [table, tableData]);

  const totalPages = data?.total_pages ?? 1;
  const currentPage = filters.page ?? 1;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Vehicles</h1>
          <p className="text-muted-foreground mt-1">
            Browse and filter {data?.total?.toLocaleString() ?? "all"} vehicle listings
          </p>
        </div>
        <div className="flex gap-2">
          <div className="relative">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setShowColumnPicker(!showColumnPicker)}
            >
              <Columns3 className="h-4 w-4 mr-2" />
              Columns
            </Button>
            {showColumnPicker && (
              <div className="absolute right-0 top-full mt-2 z-50 w-48 bg-card border rounded-lg shadow-lg p-2">
                {table.getAllColumns().map((column) => (
                  <label
                    key={column.id}
                    className="flex items-center gap-2 px-2 py-1 text-sm hover:bg-accent rounded cursor-pointer"
                  >
                    <input
                      type="checkbox"
                      checked={column.getIsVisible()}
                      onChange={column.getToggleVisibilityHandler()}
                    />
                    {column.id}
                  </label>
                ))}
              </div>
            )}
          </div>
          <Button variant="outline" size="sm" onClick={handleExportCsv}>
            <Download className="h-4 w-4 mr-2" />
            Export CSV
          </Button>
        </div>
      </div>

      <Card>
        <CardHeader className="pb-3">
          <div className="flex gap-3 flex-wrap">
            <Input
              placeholder="Filter by make..."
              className="w-40"
              onChange={(e) =>
                setFilters((f) => ({ ...f, make: e.target.value, page: 1 }))
              }
            />
            <Input
              placeholder="Filter by model..."
              className="w-40"
              onChange={(e) =>
                setFilters((f) => ({ ...f, model: e.target.value, page: 1 }))
              }
            />
            <Input
              type="number"
              placeholder="Min price"
              className="w-32"
              onChange={(e) =>
                setFilters((f) => ({
                  ...f,
                  price_min: e.target.value ? Number(e.target.value) : undefined,
                  page: 1,
                }))
              }
            />
            <Input
              type="number"
              placeholder="Max price"
              className="w-32"
              onChange={(e) =>
                setFilters((f) => ({
                  ...f,
                  price_max: e.target.value ? Number(e.target.value) : undefined,
                  page: 1,
                }))
              }
            />
          </div>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <Spinner className="h-64" size="lg" />
          ) : (
            <>
              <div className="rounded-md border overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    {table.getHeaderGroups().map((headerGroup) => (
                      <tr
                        key={headerGroup.id}
                        className="border-b bg-muted/50"
                      >
                        {headerGroup.headers.map((header) => (
                          <th
                            key={header.id}
                            className="h-10 px-4 text-left font-medium text-muted-foreground cursor-pointer select-none hover:text-foreground"
                            onClick={header.column.getToggleSortingHandler()}
                          >
                            <div className="flex items-center gap-1">
                              {flexRender(
                                header.column.columnDef.header,
                                header.getContext()
                              )}
                              <ArrowUpDown className="h-3 w-3" />
                            </div>
                          </th>
                        ))}
                      </tr>
                    ))}
                  </thead>
                  <tbody>
                    {table.getRowModel().rows.length > 0 ? (
                      table.getRowModel().rows.map((row) => (
                        <tr
                          key={row.id}
                          className="border-b transition-colors hover:bg-muted/50"
                        >
                          {row.getVisibleCells().map((cell) => (
                            <td key={cell.id} className="px-4 py-3">
                              {flexRender(
                                cell.column.columnDef.cell,
                                cell.getContext()
                              )}
                            </td>
                          ))}
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td
                          colSpan={columns.length}
                          className="h-24 text-center text-muted-foreground"
                        >
                          No vehicles found.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>

              <div className="flex items-center justify-between mt-4">
                <p className="text-sm text-muted-foreground">
                  Page {currentPage} of {totalPages} ({data?.total ?? 0} total)
                </p>
                <div className="flex gap-1">
                  <Button
                    variant="outline"
                    size="icon"
                    disabled={currentPage <= 1}
                    onClick={() => setFilters((f) => ({ ...f, page: 1 }))}
                  >
                    <ChevronsLeft className="h-4 w-4" />
                  </Button>
                  <Button
                    variant="outline"
                    size="icon"
                    disabled={currentPage <= 1}
                    onClick={() =>
                      setFilters((f) => ({ ...f, page: (f.page ?? 1) - 1 }))
                    }
                  >
                    <ChevronLeft className="h-4 w-4" />
                  </Button>
                  <Button
                    variant="outline"
                    size="icon"
                    disabled={currentPage >= totalPages}
                    onClick={() =>
                      setFilters((f) => ({ ...f, page: (f.page ?? 1) + 1 }))
                    }
                  >
                    <ChevronRight className="h-4 w-4" />
                  </Button>
                  <Button
                    variant="outline"
                    size="icon"
                    disabled={currentPage >= totalPages}
                    onClick={() =>
                      setFilters((f) => ({ ...f, page: totalPages }))
                    }
                  >
                    <ChevronsRight className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
