"use client";
import React, { useState } from "react";
import Link from "next/link";
import { ArrowUpDown, ChevronDown, MoreHorizontal } from "lucide-react";
import toast from "react-hot-toast";
import TableBodyPagination from "@/components/ui/custom/tableBodyPagination";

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
import { Plus, Filter, Send, Settings, Search } from "lucide-react";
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

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Icon } from "@iconify/react";
import { cn } from "@/lib/utils";


export function BasicDataTable({ customerList, session }) {
  const [sorting, setSorting] = React.useState([]);
  const [columnFilters, setColumnFilters] = React.useState([]);
  const [columnVisibility, setColumnVisibility] = React.useState({});
  const [rowSelection, setRowSelection] = React.useState({});
  const [showModal, setShowModal] = React.useState(false);
  const [clickedButton, setClickedButton] = useState(null);
  const [loading, setLoading] = useState(false);
  const [selectedRow, setSelectedRow] = useState(null);

  const columns = [
    {
      accessorKey: "orderDate",
      header: () => <div className="text-left">Order Date</div>,
      cell: ({ row }) => {
        console.log(row)
        return (
          <div className="text-left font-medium">#{row?.original?.orderDate}</div>
        );
      },
    },
    {
      accessorKey: "orderType",
      header: () => <div className="text-left">Order Type</div>,
      cell: ({ row }) => {
        console.log(row)
        return (
          <div className="text-left font-medium">#{row?.original?.orderType}</div>
        );
      },
    },
    {
      accessorKey: "trackingId",
      header: () => <div className="text-left">Tracking ID</div>,
      cell: ({ row }) => {
        console.log(row)
        return (
          <div className="text-left font-medium">#{row?.original?.trackingId}</div>
        );
      },
    },
    {
      accessorKey: "orderTotal",
      header: () => <div className="text-left">Order Total</div>,
      cell: ({ row }) => {
        console.log(row)
        return (
          <div className="text-left font-medium">#{row?.original?.orderTotal}</div>
        );
      },
    },
    {
      accessorKey: "ordersTotal",
      header: () => <div className="text-left">Orders Total</div>,
      cell: ({ row }) => {
        console.log(row)
        return (
          <div className="text-left font-medium">#{row?.original?.ordersTotal}</div>
        );
      },
    },

    {
      accessorKey: "status",
      header: () => <div className="text-left">Status</div>,
      cell: ({ row }) => {
        console.log(row)
        return (
          <div className="text-left font-medium">#{row?.original?.status}</div>
        );
      },
    },
    {
      accessorKey: "action",
      header: () => <div className="text-left">Action</div>,
      cell: ({ row }) => {
        console.log(row)
        return (
          <div className="text-left font-medium">#{row?.original?.action}</div>
        );
      },
    },
 
  ];



  const table = useReactTable({
    data: customerList,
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

    {/* table header */}
   
      <div className="flex items-center flex-wrap gap-2 px-4 justify-between mb-4">
        
        <div className="flex gap-2">
          <h1 className="text-lg font-medium text-default-800">
            Department Users
          </h1>
     
        </div>

        <div className="flex gap-2">
          <div className="relative">
         
          <div className="relative min-w-[240px]">
          <span className="absolute top-1/2 -translate-y-1/2 ltr:left-2 rtl:right-2">
            <Search className="w-4 h-4 text-default-500" />
          </span>
          <Input
            type="text"
            placeholder="search files"
            className="ltr:pl-7 rtl:pr-7 h-9"
            // size="lg"
          />
        </div>
          </div>
          <Button color="primary" variant="outline" size="md">
            <Plus className="w-4 h-4 ltr:mr-2 rtl:ml-2 " />
            Add User
          </Button>
               <Button color="secondary" variant="outline" size="md">
            <Filter className="w-4 h-4 ltr:mr-2 rtl:ml-2 " />
            Filter
          </Button>
          <Button color="secondary" variant="outline" size="md">
            <Send className="w-4 h-4 ltr:mr-2 rtl:ml-2 " />
            Share
          </Button>
          {/* <Button color="secondary" variant="outline" size="md">
            <Settings className="w-4 h-4 ltr:mr-2 rtl:ml-2 " />
            Setting
          </Button> */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" color="secondary" size="md">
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
      </div>

      <TableBodyPagination table={table} columns={columns} />
    
    </>
  );
}

export default BasicDataTable;
