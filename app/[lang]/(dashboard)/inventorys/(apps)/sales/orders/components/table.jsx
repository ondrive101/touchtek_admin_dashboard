"use client";
import React, { useState } from "react";
import Link from "next/link";
import { ArrowUpDown, ChevronDown, MoreHorizontal } from "lucide-react";
import toast from "react-hot-toast";
import { statuses, orderType, paymentType } from "./table-required/data";
import { Label } from "@/components/ui/label";
import { Loader2, Heart } from "lucide-react";
import ConfirmOrderModal from "./modalContents/confirmOrder";
import DeleteOrderModal from "./modalContents/deleteOrder";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

import {
  flexRender,
  getCoreRowModel,
  getFilteredRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  useReactTable,
} from "@tanstack/react-table";
import { DataTablePagination } from "./table-required/pagination";
import { DataTableFacetedFilter } from "./table-required/faceted-filter";

import { Plus } from "lucide-react";
import { ModalComponent } from "@/components/ui/modalBox";
import { Button } from "@/components/ui/button";
import DeleteConfirmationDialog from "@/components/delete-confirmation-dialog";
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import day from "dayjs";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

import { Badge } from "@/components/ui/badge";
import { Icon } from "@iconify/react";
import { cn } from "@/lib/utils";

export function BasicDataTable({ ordersList, session }) {
  const [sorting, setSorting] = React.useState([]);
  const [columnFilters, setColumnFilters] = React.useState([]);
  const [columnVisibility, setColumnVisibility] = React.useState({});
  const [rowSelection, setRowSelection] = React.useState({});


  const columns = [
    {
      accessorKey: "order id",
      header: () => <div className="text-center">Order ID</div>,
      cell: ({ row }) => {
        return (
          <div className="text-center font-medium">#{row?.original?.soid}</div>
        );
      },
    },
    {
      accessorKey: "customer",
      header: () => <div className="text-center">Customer</div>,
      cell: ({ row }) => {
        return (
          <div className="text-center font-medium">
            {row?.original?.customer?.name}
          </div>
        );
      },
    },
    {
      accessorKey: "payment",
      header: ({ column }) => (
        <div className="text-center">
          <DataTableFacetedFilter
            column={column}
            title="Payment Type"
            options={paymentType}
          />
        </div>
      ),
      cell: ({ row }) => {
        return (
          <div className="text-center font-medium">
            {row?.original?.initial?.data?.paymentType}
          </div>
        );
      },
    },
    {
      accessorKey: "orderType",
      header: ({ column }) => (
        <div className="text-center">
          <DataTableFacetedFilter
            column={column}
            title="Order Type"
            options={orderType}
          />
        </div>
      ),
      cell: ({ row }) => {
        return (
          <div className="text-center font-medium">
            {row?.original?.initial?.data?.orderType}
          </div>
        );
      },
    },
    {
      accessorKey: "bill amount",
      header: () => <div className="text-center">Bill Amount</div>,
      cell: ({ row }) => {
        return (
          <div className="text-center font-medium">
            {row?.original?.initial?.data?.subTotal}
          </div>
        );
      },
    },
    {
      accessorKey: "createdAt",
      header: () => <div className="text-center">Created Date</div>,
      cell: ({ row }) => (
        <div className="lowercase whitespace-nowrap text-center">
          {day(row.getValue("createdAt")).format("DD-MM-YYYY hh:mm A")}
        </div>
      ),
    },
    {
      accessorKey: "status",
      header: ({ column }) => (
        <div className="text-center">
          <DataTableFacetedFilter
            column={column}
            title="Status"
            options={statuses}
          />
        </div>
      ),
      cell: ({ row }) => (
        <div className="text-center font-medium"> 
        <Badge
          variant="soft"
          color={
            (row.getValue("status") === "in-progress" && "destructive") ||
            (row.getValue("status") === "completed" && "success")
          }
          className=" capitalize"
        >
          {row.getValue("status")}
        </Badge>
        </div>
      ),
    },
    {
      accessorKey: "stage",
      header: () => <div className="text-center">Stage</div>,
      cell: ({ row }) => {
        return (
          <div className="text-center font-medium">{row?.original?.stage}</div>
        );
      },
    },

    {
      id: "actions",
      header: () => <div className="text-center">Action</div>,
      enableHiding: false,
      cell: ({ row }) => {
        return (
          <div className="flex gap-3  justify-center">
      
              <ConfirmOrderModal id={row?.original?._id} selectedOrder={row?.original} session={session}/>
          
            <Link href={`./customers/view-customer/${row?.original?._id}`}>
              <Button
                size="icon"
                variant="soft"
                className=" h-7 w-7"
                onClick={() => {
                  setClickedButton("view");
                  setShowModal(true);
                  setSelectedRow(row?.original);
                }}
              >
                <Icon icon="heroicons:eye" className="h-4 w-4" />
              </Button>
            </Link>
            {row?.original?.status !== "completed" && (
              <DeleteOrderModal id={row?.original?._id} session={session}/>
            )}
          </div>
        );
      },
    },
  ];

  const table = useReactTable({
    data: ordersList,
    columns,
    onSortingChange: setSorting,
    onColumnFiltersChange: setColumnFilters,
    getCoreRowModel: getCoreRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    onColumnVisibilityChange: setColumnVisibility,
    onRowSelectionChange: setRowSelection,
    state: {
      sorting,
      columnFilters,
      columnVisibility,
      rowSelection,
    },
  });

  return (
    <>
      <div className="flex items-center flex-wrap gap-2  px-4">
        <Input
          placeholder="Filter emails..."
          className="max-w-sm min-w-[200px] h-10"
        />
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="outline">
              Columns <ChevronDown className="ml-2 h-4 w-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            {table
              .getAllColumns()
              .filter((column) => column.getCanHide())
              .map((column) => {
                return (
                  <DropdownMenuCheckboxItem
                    key={column.id}
                    className="capitalize"
                    checked={column.getIsVisible()}
                    onCheckedChange={(value) =>
                      column.toggleVisibility(!!value)
                    }
                  >
                    {column.id}
                  </DropdownMenuCheckboxItem>
                );
              })}
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
      <div>
        <Table>
          <TableHeader>
            {table.getHeaderGroups().map((headerGroup) => (
              <TableRow key={headerGroup.id}>
                {headerGroup.headers.map((header) => {
                  return (
                    <TableHead key={header.id}>
                      {header.isPlaceholder
                        ? null
                        : flexRender(
                            header.column.columnDef.header,
                            header.getContext()
                          )}
                    </TableHead>
                  );
                })}
              </TableRow>
            ))}
          </TableHeader>
          <TableBody>
            {table.getRowModel().rows?.length ? (
              table.getRowModel().rows.map((row) => (
                <TableRow
                  key={row.id}
                  data-state={row.getIsSelected() && "selected"}
                >
                  {row.getVisibleCells().map((cell) => (
                    <TableCell key={cell.id}>
                      {flexRender(
                        cell.column.columnDef.cell,
                        cell.getContext()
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
                  No results.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      {/* //pagination */}

      <DataTablePagination table={table} />
    </>
  );
}

export default BasicDataTable;
