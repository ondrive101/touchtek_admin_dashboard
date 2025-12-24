"use client";
import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import WelcomeBlock from "./welcome-block";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import day from "dayjs";
import { Icon } from "@iconify/react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import ReportsCard from "./reports";
import { Euro, Plus, Trash2, Upload } from "lucide-react";
import { Loader2, Heart } from "lucide-react";
import { useRouter } from "next/navigation";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  flexRender,
  getCoreRowModel,
  getFilteredRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  useReactTable,
} from "@tanstack/react-table";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { ModalComponent } from "@/components/ui/modalBox";
import { toast } from "react-hot-toast";
import { confirmPurchaseOrderAction_Inventory_Purchase } from "@/action/inventory/inventory-action";

const ConfirmOrder = ({ order, session }) => {
  const [sorting, setSorting] = React.useState([]);
  const [columnFilters, setColumnFilters] = React.useState([]);
  const [columnVisibility, setColumnVisibility] = React.useState({});
  const [rowSelection, setRowSelection] = React.useState({});
  const [showModal, setShowModal] = React.useState(false);
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const [formData, setFormData] = useState({});
  const [clickedButton, setClickedButton] = useState(null);
  const [selectedRow, setSelectedRow] = useState(null);
  const [receivedStatus, setreceivedStatus] = useState({});
  const [receivedQuantity, setReceivedQuantity] = useState({});
  const [newItems, setNewItems] = useState(order.items);

  const handleItemChange = (rowId, value, field) => {
    // Find item in orders.items with rowId
    const item = order.items.find(item => item.id === rowId);
    // Update newItems Array
    setNewItems((prevItems) => (
      prevItems.map((i) => (i.id === item.id ? { ...i, [field]: value } : i))
    ));
    // Update corresponding state
    if (field === 'receivedStatus') {
      setreceivedStatus((prevreceivedStatus) => ({
        ...prevreceivedStatus,
        [rowId]: value,
      }));
    } else if (field === 'receivedQuantity') {
      setReceivedQuantity((prevQty) => ({
        ...prevQty,
        [rowId]: value,
      }));
    }
  };

  const columns = [
    {
      accessorKey: "SKUID",
      header: () => <div className="text-center">SKUID</div>,
      cell: ({ row }) => (
        <div className="text-center font-medium">{row?.original?.itemSkuCode}</div>
      ),
    },
    {
      accessorKey: "ItemCode",
      header: () => <div className="text-center">Item Code</div>,
      cell: ({ row }) => (
        <div className="text-center font-medium">{row?.original?.itemCode}</div>
      ),
    },
    {
      accessorKey: "item",
      header: () => <div className="text-center">Product</div>,
      cell: ({ row }) => (
        <div className="text-center font-medium">{row?.original?.item}</div>
      ),
    },
    {
      accessorKey: "quantity",
      header: () => <div className="text-center">Quantity</div>,
      cell: ({ row }) => (
        <div className="text-center font-medium">{row?.original?.quantity}</div>
      ),
    },
    {
      accessorKey: "unit",
      header: () => <div className="text-center">Unit</div>,
      cell: ({ row }) => (
        <div className="text-center font-medium">{row?.original?.unit}</div>
      ),
    },
    {
      accessorKey: "rate",
      header: () => <div className="text-center">Rate</div>,
      cell: ({ row }) => (
        <div className="text-center font-medium">{row?.original?.rate}</div>
      ),
    },
    {
      accessorKey: "amount",
      header: () => <div className="text-center">Amount</div>,
      cell: ({ row }) => (
        <div className="text-center font-medium">{row?.original?.amountBT}</div>
      ),
    },
    {
      id: "receivedStatus",
      header: () => <div className="text-center">receivedStatus</div>,
      cell: ({ row }) => {
        const rowId = row?.original?.id;
        return (
          <div className="text-center">
            <Select
              value={receivedStatus[rowId] || ""}
              onValueChange={(value) => handleItemChange(rowId, value, 'receivedStatus')}
            >
              <SelectTrigger>
                <SelectValue placeholder="Select receivedStatus" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="Full">Full</SelectItem>
                <SelectItem value="Partial">Partial</SelectItem>
              </SelectContent>
            </Select>
          </div>
        );
      },
    },
    {
      id: "receivedQuantity",
      header: () => <div className="text-center">Received Quantity</div>,
      cell: ({ row }) => {
        const rowId = row?.original?.id;
        return receivedStatus[rowId] === "Partial" ? (
          <div className="text-center">
            <Input
              className="w-14"
              value={receivedQuantity[rowId] || ""}
              onChange={(e) => handleItemChange(rowId, Number(e.target.value), 'receivedQuantity')}
            />
          </div>
        ) : <div className="text-center font-medium">{row?.original?.quantity}</div>;
      },
    },
  ];

  const handleConfirm = async() => {
    // Validation: Check if receivedQuantity exceeds quantity
    for (const item of newItems) {
      if (item.receivedQuantity > item.quantity) {
        toast.error(`Received quantity for ${item.item} cannot exceed quantity.`);
        return;
      }
      // Validation: Check if item.receivedStatus is empty or undefined
      if (!item.receivedStatus) {
        toast.error(`receivedStatus for ${item.item} cannot be empty or undefined.`);
        return;
      }
      // Validation: If receivedStatus is 'Partial', check that receivedQuantity is not empty or 0
      if (item.receivedStatus === 'Partial' && (!item.receivedQuantity || item.receivedQuantity <= 0)) {
        toast.error(`Received quantity for ${item.item} cannot be empty or 0 when receivedStatus is Partial.`);
        return;
      }
      // If receivedStatus is 'Full', set receivedQuantity equal to quantity
    if (item.receivedStatus === 'Full') {
      item.receivedQuantity = Number(item.quantity);
    }


    }



    try {
      setLoading(true);
      
      const response = await confirmPurchaseOrderAction_Inventory_Purchase(
        {
          id:order._id,
          items:newItems
        },
        session
      );
      if (response.status === "success") {
        toast.success("Order confirmed successfully", {
          autoClose: 1000,
        });
        router.push("/inventory/purchase/orders");

        setLoading(false);

    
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

   
  };

  const table = useReactTable({
    data: order.items,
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
    <div>
      <div className="invoice-wrapper mt-6 ">

        <div className="grid grid-cols-12 gap-6">
          <Card className="col-span-12 xl:col-span-12 ">
            <CardHeader className="sm:flex-row sm:items-center gap-3">
              <div className="flex-1 text-xl font-medium text-default-700 whitespace-nowrap">
                Confirm Order Details
              </div>
              <div className="flex-none flex items-center gap-4">
                <Button>Download PDF</Button>
                <Button variant="outline" size="icon">
                  <Icon
                    icon="heroicons:printer"
                    className="w-5 h-5 text-default-300"
                  />
                </Button>
                <Button variant="outline" size="icon">
                  <Icon
                    icon="heroicons:arrow-path"
                    className="w-5 h-5 text-default-300"
                  />
                </Button>
              </div>
            </CardHeader>


            <CardContent>
              <div className="space-y-6">
                <div className="grid grid-cols-12 gap-6 items-center">
                  <div className="col-span-12 md:col-span-4 mt-10 md:mt-0">
                    <WelcomeBlock seller={order?.seller} />
                  </div>
                  <div className="col-span-12 md:col-span-8">
                    <div className="grid grid-cols-1 sm:grid-cols-2 2xl:grid-cols-4 gap-4">
                      <ReportsCard order={order} />
                    </div>
                  </div>
                </div>
              </div>
              {/* Order Information Section */}
              <div className="mt-8 flex justify-between flex-wrap gap-4">
                <div className="w-full 2xl:max-w-[400px] space-y-3">


                  <div>
                    <Label htmlFor="select-seller" className="mb-3">
                      ID
                    </Label>
                    <Input
                      id="id"
                      value={order?._id || ""}
                      disabled
                    />
                  </div>
                  <div>
                    <Label htmlFor="state" className="mb-3">
                      Order Date
                    </Label>
                    <Input
                      id="state"
                      value={day(order?.createdAt).format("DD-MMM-YYYY HH:mm A") || ""}
                      disabled
                    />
                  </div>

                </div>
              </div>

              {/* Order Item Details */}
              <div className="mt-8">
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
            </CardContent>

            {/* Footer - Confirm Button */}
            <CardFooter className="flex-wrap justify-end gap-4">
              {loading ? (
                <Button>
                  <Icon
                    icon="lucide:loader"
                    className="h-5 w-5 animate-spin ltr:mr-2 rtl:ml-2"
                  />
                  Please wait...
                </Button>
              ) : (
                <Button
                  onClick={handleConfirm}
                  className="group hover:bg-default-200 hover:text-default-900 font-semibold whitespace-nowrap"
                >
                  Confirm
                </Button>
              )}
            </CardFooter>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default ConfirmOrder;
