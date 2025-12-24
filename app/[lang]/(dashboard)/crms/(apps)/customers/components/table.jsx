"use client";
import React, { useState } from "react";
import Link from "next/link";
import { ArrowUpDown, ChevronDown, MoreHorizontal } from "lucide-react";
import toast from "react-hot-toast";
import UserDetails from "./forms/Details";
import { Label } from "@/components/ui/label";
import { Loader2, Heart } from "lucide-react";
import DeleteConfirmationDialog from "@/components/delete-confirmation-dialog";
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
import {
  deleteCustomerAction_Sales
} from "@/action/sales/sales-action";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Icon } from "@iconify/react";
import { cn } from "@/lib/utils";
import { Checkbox } from "@/components/ui/checkbox";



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
      id: "select",
      header: ({ table }) => (
        <Checkbox
          checked={
            table.getIsAllPageRowsSelected() ||
            (table.getIsSomePageRowsSelected() && "indeterminate")
          }
          onCheckedChange={(value) => table.toggleAllPageRowsSelected(!!value)}
          aria-label="Select all"
        />
      ),
      cell: ({ row }) => (
        <Checkbox
          checked={row.getIsSelected()}
          onCheckedChange={(value) => row.toggleSelected(!!value)}
          aria-label="Select row"
        />
      ),
      enableSorting: false,
      enableHiding: false,
    },
    {
      accessorKey: "name",
      header: () => <div className="text-left">Customer Name</div>,
      cell: ({ row }) => {
    
        return (
          // <div className="text-center font-medium">{row?.original?.name}</div>
          <div className="flex space-x-3  rtl:space-x-reverse items-center">
          <Avatar className=" rounded-full">
            <AvatarImage src={row?.original?.image} />
            <AvatarFallback>AB</AvatarFallback>
          </Avatar>
          <span className=" text-sm   text-card-foreground whitespace-nowrap">
            {row?.original?.name}
          </span>
        </div>
        );
      },
    },
    {
      accessorKey: "customerCategory",
      header: () => <div className="text-center">Customer Category</div>,
      cell: ({ row }) => {
        console.log(row)
        return (
          <div className="text-center font-medium capitalize">{row?.original?.customerCategory}</div>
        );
      },
    },
    {
      accessorKey: "phone",
      header: () => <div className="text-center">Phone</div>,
      cell: ({ row }) => {
        console.log(row)
        return (
          <div className="text-center font-medium">+91 {row?.original?.contactNumber}</div>
        );
      },
    },
    {
      accessorKey: "orders",
      header: () => <div className="text-center">Orders</div>,
      cell: ({ row }) => {
        console.log(row)
        return (
          <div className="text-center font-medium">0</div>
        );
      },
    },
    {
      accessorKey: "ordersTotal",
      header: () => <div className="text-center">Orders Total</div>,
      cell: ({ row }) => {
        console.log(row)
        return (
          <div className="text-center font-medium">1000</div>
        );
      },
    },
    {
      accessorKey: "customerSince",
      header: () => <div className="text-center">Customer Since</div>,
      cell: ({ row }) => {
        console.log(row)
        return (
          <div className="text-center font-medium">{day(row.getValue("createdAt")).format("DD-MM-YYYY hh:mm A")}</div>
        );
      },
    },
    {
      accessorKey: "status",
      header: () => <div className="text-center">Status</div>,
      cell: ({ row }) => {
        console.log(row)
        return (
          <div className="text-center font-medium"> <Badge
          variant="soft"
          color={
            (row.getValue("status") === "inactive" && "destructive") ||
            (row.getValue("status") === "active" && "success")
          }
          className=" capitalize"
        >
          {row.getValue("status")}
        </Badge></div>
        );
      },
    },

    {
      id: "actions",
      header: "Action",
      enableHiding: false,
      cell: ({ row }) => {
        return (
          <div className="flex gap-3  justify-end">
            {/* <Button
              size="icon"
              variant="soft"
              className=" h-7 w-7"
              color="info"
              onClick={() => {
                setClickedButton("edit");
                setShowModal(true);
                setSelectedRow(row?.original);
              }}
            >
              <Icon icon="heroicons:pencil" className="h-4 w-4" />
            </Button> */}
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

            <Button
              size="icon"
              variant="soft"
              className=" h-7 w-7"
              color="destructive"
              onClick={() => {
                setClickedButton("Delete");
                setShowModal(true);
                setSelectedRow(row?.original);
              }}
            >
              <Icon icon="heroicons:trash" className="h-4 w-4" />
            </Button>
          </div>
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


  const handleClose = () => {
    setShowModal(false);
    setClickedButton(null);
    setLoading(false);
    setSelectedRow(null);
  };

  const handleSubmit = async () => {
    if (clickedButton === "Delete") {
      try {
        setLoading(true);
        const response = await deleteCustomerAction_Sales(
          selectedRow._id,
          session
        );
        if (response.status === "success") {
          toast.success("Customer deleted successfully", {
            autoClose: 1000,
          });
          handleClose();
        }
        if (response.status === "fail") {
          toast.error(response.message, {
            autoClose: 1000,
          });
          setLoading(false);
        }
      } catch (error) {
        console.log(error);
        toast.error(error.response.data.msg, {
          autoClose: 1000,
        });
      }
    }
  };

  return (
    <>
      {clickedButton === "Delete" && (
        <DeleteConfirmationDialog
          open={showModal}
          onClose={() => handleClose()}
          onConfirm={() => handleSubmit()}
          defaultToast={false}
        />
      )}

    {/* table header */}

    {/* make header responsive for small screens */}
   
      <div className="flex flex-col md:flex-row items-center flex-wrap gap-2 px-4 justify-between mb-4">
        
        <div className="flex gap-2 w-full md:w-auto mb-2 md:mb-0">
          <h1 className="text-lg font-medium text-default-800">
            Customers
          </h1>
        </div>

        <div className="flex flex-wrap gap-2 w-full md:w-auto">
          <div className="relative w-full sm:w-auto">
          <div className="relative min-w-[180px] sm:min-w-[240px]">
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
          <div className="flex flex-wrap gap-2">
               <Button color="secondary" variant="outline" size="sm" className="hidden sm:flex md:size-md">
                <Filter className="w-4 h-4 ltr:mr-2 rtl:ml-2 " />
                Filter
              </Button>
              <Button color="secondary" variant="outline" size="sm" className="hidden sm:flex md:size-md">
                <Send className="w-4 h-4 ltr:mr-2 rtl:ml-2 " />
                Share
              </Button>
              <Button color="secondary" variant="outline" size="sm" className="hidden sm:flex md:size-md">
                <Settings className="w-4 h-4 ltr:mr-2 rtl:ml-2 " />
                Setting
              </Button>
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="outline" color="secondary" size="sm" className="md:size-md">
                    <span className="hidden sm:inline">Columns</span> <ChevronDown className="ml-0 sm:ml-2 h-4 w-4" />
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
      </div>

      {/* table */}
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

      <div className="flex items-center flex-wrap gap-4 px-4 py-4">
        <div className="flex-1 text-sm text-muted-foreground whitespace-nowrap">
          {table.getFilteredSelectedRowModel().rows.length} of{" "}
          {table.getFilteredRowModel().rows.length} row(s) selected.
        </div>

        <div className="flex gap-2  items-center">
          <div className="flex items-center gap-2">
            <p className="text-sm font-medium text-muted-foreground whitespace-nowrap">
              Rows per page
            </p>
            <Select
              value={`${table.getState().pagination.pageSize}`}
              onValueChange={(value) => {
                table.setPageSize(Number(value));
              }}
            >
              <SelectTrigger className="h-8 w-[70px]">
                <SelectValue
                  placeholder={table.getState().pagination.pageSize}
                />
              </SelectTrigger>
              <SelectContent side="top">
                {[10, 20, 30, 40, 50].map((pageSize) => (
                  <SelectItem key={pageSize} value={`${pageSize}`}>
                    {pageSize}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="flex w-[100px] items-center justify-center text-sm font-medium text-muted-foreground">
            Page {table.getState().pagination.pageIndex + 1} of{" "}
            {table.getPageCount()}
          </div>

          <Button
            variant="outline"
            size="icon"
            onClick={() => table.previousPage()}
            disabled={!table.getCanPreviousPage()}
            className="h-8 w-8"
          >
            <Icon
              icon="heroicons:chevron-left"
              className="w-5 h-5 rtl:rotate-180"
            />
          </Button>

          {table.getPageOptions().map((page, pageIdx) => (
            <Button
              key={`basic-data-table-${pageIdx}`}
              onClick={() => table.setPageIndex(pageIdx)}
              variant={`${
                pageIdx === table.getState().pagination.pageIndex
                  ? ""
                  : "outline"
              }`}
              className={cn("w-8 h-8")}
            >
              {page + 1}
            </Button>
          ))}

          <Button
            onClick={() => table.nextPage()}
            disabled={!table.getCanNextPage()}
            variant="outline"
            size="icon"
            className="h-8 w-8"
          >
            <Icon
              icon="heroicons:chevron-right"
              className="w-5 h-5 rtl:rotate-180"
            />
          </Button>
        </div>
      </div>
    
    </>
  );
}

export default BasicDataTable;
