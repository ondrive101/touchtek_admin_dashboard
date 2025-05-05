"use client";
import React, { useState } from "react";
import Link from "next/link";
import { ArrowUpDown, ChevronDown, MoreHorizontal } from "lucide-react";
import toast from "react-hot-toast";
import { statuses, orderType, paymentType } from "./table-required/data";
import { Label } from "@/components/ui/label";
import { Loader2, Heart } from "lucide-react";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import {
  Avatar,
  AvatarFallback,
  AvatarImage,
  AvatarGroup,
} from "@/components/ui/avatar";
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
import ViewOrder from "./modalContents/viewOrder";
import ViewReturnOrder from "./modalContents/viewReturnOrder";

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

export function BasicDataTable({ orderList, session, productList }) {
  const [sorting, setSorting] = React.useState([]);
  const [columnFilters, setColumnFilters] = React.useState([]);
  const [columnVisibility, setColumnVisibility] = React.useState({});
  const [rowSelection, setRowSelection] = React.useState({});

  const columns = [
    {
      accessorKey: "series",
      header: () => <div className="text-center">#</div>,
      cell: ({ row }) => {
        console.log(row);
        return (
          <div className="text-center font-medium">
            {row?.original?.orderSeries}
          </div>
        );
      },
    },
    {
      accessorKey: "id",
      header: () => <div className="text-center">ID</div>,
      cell: ({ row }) => {
        console.log(row);
        return (
          <div className="text-center font-medium">
            {row?.original?.orderCode}
          </div>
        );
      },
    },
    {
      accessorKey: "customer",
      header: "Customer",
      cell: ({ row }) => (
        <div className="  font-medium  text-card-foreground/80">
          <div className="flex space-x-3  rtl:space-x-reverse items-center">
            <span className="capitalize whitespace-nowrap">
              {row?.original?.data?.customer?.name}
            </span>
          </div>
        </div>
      ),
    },
    {
      accessorKey: "items",
      header: "Items",
      cell: ({ row }) => (
        <div className="flex-1">
          {row?.original?.data?.items?.length > 0 && (
            <div>
              <AvatarGroup
                max={3}
                total={row?.original?.data?.items?.length}
                countClass="h-7 w-7"
              >
                {row?.original?.data?.items?.map((item, index) => (
                  <TooltipProvider>
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <Avatar
                          className="ring-1 ring-background ring-offset-[2px]  ring-offset-background h-7 w-7 "
                          key={`assign-member-${index}`}
                        >
                          <AvatarImage src={item?.image?.src} />
                          <AvatarFallback>
                            {item?.productName?.slice(0, 2)}
                          </AvatarFallback>
                        </Avatar>
                      </TooltipTrigger>
                      {/* make it content more beautifull */}
                      <TooltipContent>
                        <div className="flex flex-col gap-2">
                          <p>Code: {item?.skucode}</p>
                          <p>Product: {item?.productName}</p>
                          <p>Quantity: {item?.quantitySelected}</p>
                          <p>Rate: {item?.ratePerUnit}</p>
                        </div>
                      </TooltipContent>
                    </Tooltip>
                  </TooltipProvider>
                ))}
              </AvatarGroup>
            </div>
          )}
        </div>
      ),
    },

    {
      accessorKey: "amount",
      header: () => <div className="text-center">Amount</div>,
      cell: ({ row }) => {
        return (
          <div className="text-center font-medium">
            {row?.original?.data?.financialSummary?.grandTotal}
          </div>
        );
      },
    },
    {
      accessorKey: "createdAt",
      header: "Created Date",
      cell: ({ row }) => (
        <div className="lowercase whitespace-nowrap">
          {day(row.getValue("createdAt")).format("DD-MM-YYYY hh:mm A")}
        </div>
      ),
    },

    {
      accessorKey: "type",
      header: () => <div className="text-center">Type</div>,
      cell: ({ row }) => {
        return (
          <div className="text-center">
          <Badge
                variant="outline"
                color={
        
                  (row.getValue("type") === "sales" && "success") ||
                  (row.getValue("type") === "sales-return" && "warning")
                }
                className=" capitalize"
              >
                {row.getValue("type")}
              </Badge>
          </div>
        );
      },
    },

    {
      accessorKey: "stage",
      header: () => <div className="text-center">Stage</div>,
      cell: ({ row }) => {
        const stages = row?.original?.data?.stage || [];

        const pendingStage = stages.find((stage) => stage.status === "pending");

        const result = pendingStage
          ? pendingStage.type
          : stages.find((stage) => stage.type === "delivery")?.type;
        return (
          <div className="text-center">
            <Badge variant="soft" color="info" className=" capitalize">
              {result}
            </Badge>
          </div>
        );
      },
    },
    {
      accessorKey: "status",
      header: () => <div className="text-center">Status</div>,
      cell: ({ row }) => {
        return (
          <div className="text-center">
            <Badge
              variant="soft"
              color={
                (row.getValue("status") === "in-progress" && "destructive") ||
                (row.getValue("status") === "partial" && "info") ||
                (row.getValue("status") === "completed" && "success")
              }
              className=" capitalize"
            >
              {row.getValue("status")}
            </Badge>
          </div>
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


            {row.getValue("type") === "sales" && (
            <ViewOrder
              order={row?.original}
              session={session}
              productList={productList}
            />
            )}
            {row.getValue("type") === "sales-return" && (
            <ViewReturnOrder
              order={row?.original}
              session={session}
              productList={productList}
            />
            )}
          </div>
        );
      },
    },
  ];

  const table = useReactTable({
    data: orderList,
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
