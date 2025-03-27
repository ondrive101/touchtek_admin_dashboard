import React, { useState, useEffect } from "react";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogDescription,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  Avatar,
  AvatarFallback,
  AvatarGroup,
  AvatarImage,
} from "@/components/ui/avatar";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Table, TableBody, TableCaption, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Checkbox } from "@/components/ui/checkbox";
import { Button } from "@/components/ui/button";
import { toast } from "react-hot-toast";
import { Loader2, Heart, Check, Edit, Minus, Plus, Trash, X } from "lucide-react";

import { Icon } from "@iconify/react";
import { confirmSalesOrderAction_Inventory_Sales } from "@/action/inventory/inventory-action";

const ConfirmOrder = ({ id, selectedOrder, session }) => {
  console.log(selectedOrder)
  const [loading, setLoading] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [selectedStatus, setSelectedStatus] = useState("");
  const [returnRates, setReturnRates] = useState({});
  const [returnItems, setReturnItems] = useState([]);
  const [availableItems, setAvailableItems] = useState([]);
  const [editingItem, setEditingItem] = useState(null);
  const [tempQuantity, setTempQuantity] = useState(1);
  const [showAvailableItems, setShowAvailableItems] = useState(false);

  // Function to reset all form values
  const resetFormValues = () => {
    setSelectedStatus("");
    setReturnRates({});
    setReturnItems([]);
    setAvailableItems([]);
    setEditingItem(null);
    setTempQuantity(1);
    setShowAvailableItems(false);
  };

  useEffect(() => {
    // Set default status based on current stage
    if (selectedOrder && showModal) {
      if (selectedOrder.stage === "initial") {
        setSelectedStatus("in-progress");
      } else if (selectedOrder.stage === "return") {
        // Check if it's full or partial return
        const returnData = selectedOrder.return?.data?.items || [];
        const originalItems = selectedOrder.initial?.data?.items || [];

        // Initialize return items and available items
        const returningItems = returnData.filter(item => item.isReturning);
        setReturnItems(returningItems);

        // Create a list of available items that aren't already in the return list
        // or have partial quantities available
        const available = originalItems.map(item => {
          const returnItem = returningItems.find(ri => ri.itemId === item.itemId);
          const returnQty = returnItem ? returnItem.quantitySelected : 0;
          const availableQty = item.quantitySelected - returnQty;

          return {
            ...item,
            availableQuantity: availableQty,
            isInReturn: returnQty > 0
          };
        }).filter(item => item.availableQuantity > 0);

        setAvailableItems(available);

        if (returningItems.length === originalItems.length) {
          setSelectedStatus("full-return");
        } else {
          setSelectedStatus("partial-return");
        }

        // Initialize return rates for each item
        const initialRates = {};
        returningItems.forEach(item => {
          initialRates[item.itemId] = "100"; // Default to 100%
        });
        setReturnRates(initialRates);
      }
    }
  }, [selectedOrder, showModal]);

  const handleStatusChange = (value) => {
    setSelectedStatus(value);
  };

  const handleReturnRateChange = (itemId, value) => {
    setReturnRates(prev => ({
      ...prev,
      [itemId]: value
    }));
  };

  const handleAddReturnItem = (item) => {
    // Create a new return item
    const newReturnItem = {
      ...item,
      returnQuantity: 1,
      refundAmount: item.rate,
      isReturning: true,
      tempId: Date.now() // Temporary ID for new items
    };

    // Add to return items
    setReturnItems(prev => [...prev, newReturnItem]);

    // Update available items
    updateAvailableItems(item.itemId, 1);
  };

  const handleRemoveReturnItem = (itemId) => {
    // Find the item to remove
    const itemToRemove = returnItems.find(item => item.itemId === itemId || item.tempId === itemId);

    if (!itemToRemove) return;

    // Remove from return items
    setReturnItems(prev => prev.filter(item => item.itemId !== itemId && item.tempId !== itemId));

    // Update available items - add the quantity back
    const originalItem = selectedOrder.initial?.data?.items.find(
      item => item.itemId === itemToRemove.itemId
    );

    if (originalItem) {
      setAvailableItems(prev => {
        const existingItem = prev.find(item => item.itemId === originalItem.itemId);

        if (existingItem) {
          // Update existing available item
          return prev.map(item => {
            if (item.itemId === originalItem.itemId) {
              return {
                ...item,
                availableQuantity: item.availableQuantity + itemToRemove.returnQuantity,
                isInReturn: false
              };
            }
            return item;
          });
        } else {
          // Add as new available item
          return [...prev, {
            ...originalItem,
            availableQuantity: itemToRemove.returnQuantity,
            isInReturn: false
          }];
        }
      });
    }

    // Remove from return rates
    setReturnRates(prev => {
      const newRates = {...prev};
      delete newRates[itemId];
      return newRates;
    });
  };

  const updateAvailableItems = (itemId, quantityToDeduct) => {
    setAvailableItems(prev => {
      return prev.map(item => {
        if (item.itemId === itemId) {
          const newAvailableQty = item.availableQuantity - quantityToDeduct;
          return {
            ...item,
            availableQuantity: newAvailableQty,
            isInReturn: true
          };
        }
        return item;
      }).filter(item => item.availableQuantity > 0);
    });
  };

  const startEditingItem = (item) => {
    setEditingItem(item);
    setTempQuantity(item.returnQuantity || item.quantitySelected);
  };

  const cancelEditingItem = () => {
    setEditingItem(null);
    setTempQuantity(1);
  };

  const saveEditingItem = () => {
    if (!editingItem) return;

    const originalQty = editingItem.returnQuantity || editingItem.quantitySelected;
    const qtyDifference = tempQuantity - originalQty;

    // Update the return item quantity
    setReturnItems(prev => 
      prev.map(item => {
        if ((item.itemId === editingItem.itemId) || (item.tempId === editingItem.tempId)) {
          return {
            ...item,
            returnQuantity: tempQuantity,
            refundAmount: item.rate * tempQuantity
          };
        }
        return item;
      })
    );

    // Update available items
    if (qtyDifference !== 0) {
      const originalItem = selectedOrder.initial?.data?.items.find(
        item => item.itemId === editingItem.itemId
      );

      if (originalItem) {
        setAvailableItems(prev => {
          return prev.map(item => {
            if (item.itemId === originalItem.itemId) {
              return {
                ...item,
                availableQuantity: item.availableQuantity - qtyDifference
              };
            }
            return item;
          }).filter(item => item.availableQuantity > 0);
        });
      }
    }

    // Clear editing state
    setEditingItem(null);
    setTempQuantity(1);
  };

  const handleSubmit = async () => {
    try {
      if (!selectedStatus) {
        toast.error("Please select a status", {
          autoClose: 1000,
        });
        return;
      }

      // setLoading(true);

      const data = {
        id,
        status: selectedStatus,
      };

      // If status is return-related, add return items and rates
      if (
        selectedOrder.status === "return-in-progress"
      ) {

        // validate the fields
        if (!returnItems || returnItems.length === 0) {
          toast.error("Please select at least one item to return", {
            autoClose: 1000,
          });
          return;
        }

        if (!returnRates || Object.keys(returnRates).length === 0) {
          toast.error("Please select at least one return rate", {
            autoClose: 1000,
          });
          return;
        }

       
        // Calculate if it's a full or partial return
        const isFullReturn =
          returnItems.length === selectedOrder.initial?.data?.items.length &&
          returnItems.every((item) => (item.returnQuantity || 0) === item.quantitySelected);

        
        
        data.status = isFullReturn ? "full-return" : "partial-return";

        //validate selected status
        if(isFullReturn && selectedStatus !== "full-return") {
          toast.error("Please select a valid status (Full Return)", {
            autoClose: 1000,
          });
          return;
        }

        if(!isFullReturn && selectedStatus !== "partial-return") {
          toast.error("Please select a valid status (Partial Return)", {
            autoClose: 1000,
          });
          return;
        }
        // Add return items with correct return rates and quantities
        data.returnItems = returnItems.map(item => ({
          ...item,
          restockRatePercentage: parseInt(returnRates[item.itemId || item.tempId] || "100"),
          restockRate: (item.rate * parseInt(returnRates[item.itemId || item.tempId] || "100")) / 100,
          restockAmount: (item.returnQuantity || 0) * (item.rate * parseInt(returnRates[item.itemId || item.tempId] || "100")) / 100,
          refundAmount: (item.returnQuantity || 0) * item.rate

        }));

        //calculate all return items restockAmount and refundAmount
        data.restockAmount = data.returnItems.reduce((sum, item) => sum + item.restockAmount, 0);
        data.refundAmount = data.returnItems.reduce((sum, item) => sum + item.refundAmount, 0);
      }



      const response = await confirmSalesOrderAction_Inventory_Sales(
        data,
        session
      );

      if (response.status === "success") {
        toast.success("Order status updated successfully", {
          autoClose: 1000,
        });

        setLoading(false);
        setShowModal(false);
      }
      if (response.status === "fail" || response.status === "error") {
        toast.error(response.message, {
          autoClose: 1000,
        });
        setLoading(false);
      }
    } catch (error) {
      console.log(error);
      toast.error(error.message, {
        autoClose: 1000,
      });
      setLoading(false);
    }
  };

  const renderReturnItems = () => {
    if (!returnItems || returnItems.length === 0) {
      return <p>No items selected for return</p>;
    }

    // Calculate return totals for summary
    const totalOrderAmount = selectedOrder.initial?.data?.subTotal || 0;
    
    // Calculate restock amount (affected by return percentage)
    const totalRestockAmount = returnItems.reduce((sum, item) => {
      const returnRate = parseInt(returnRates[item.itemId || item.tempId] || "100");
      return sum + ((item.returnQuantity || 0) * item.rate * returnRate) / 100;
    }, 0);
    
    // Calculate refund amount (always 100% of item value)
    const totalRefundAmount = returnItems.reduce((sum, item) => {
      return sum + ((item.returnQuantity || 0) * item.rate);
    }, 0);
    
    const returnPercentage = Math.round((totalRestockAmount / totalOrderAmount) * 100);

    // Determine if it's a full or partial return
    const isFullReturn =
      returnItems.length === selectedOrder.initial?.data?.items.length &&
      returnItems.every((item) => (item.returnQuantity || 0) === item.quantitySelected);

    return (
      <div className="space-y-4">
        <div className="flex justify-between items-center">
          <h3 className="text-sm font-medium">Return Items</h3>
          {availableItems.length > 0 && (
            <Button
              variant="outline"
              size="sm"
              onClick={() => setShowAvailableItems(!showAvailableItems)}
            >
              <Plus className="h-3 w-3 mr-1" />
              Add Items
            </Button>
          )}
        </div>

        <Table>
          <TableHeader>
            <TableRow className="border-b">
              <TableHead className="font-medium">Item</TableHead>
              <TableHead className="font-medium">SKU</TableHead>
              <TableHead className="font-medium text-center">Quantity</TableHead>
              <TableHead className="font-medium">Rate</TableHead>
              <TableHead className="font-medium">Return Rate</TableHead>
              <TableHead className="font-medium text-center">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {returnItems.map((item) => (
              <TableRow key={item.itemId || item.tempId} className="border-b">
                <TableCell>{item.productName}</TableCell>
                <TableCell>{item.skucode}</TableCell>
                <TableCell>
                  {editingItem && (editingItem.itemId === item.itemId || editingItem.tempId === item.tempId) ? (
                    <div className="flex items-center justify-center gap-2">
                      <Button 
                        variant="outline" 
                        size="icon" 
                        className="h-8 w-8 rounded-md"
                        onClick={() => {
                          if (tempQuantity > 1) {
                            setTempQuantity(tempQuantity - 1);
                          }
                        }}
                        disabled={tempQuantity <= 1}
                      >
                        <Minus className="h-3 w-3" />
                      </Button>
                      <Input
                        type="number"
                        min="1"
                        max={item.quantitySelected}
                        value={tempQuantity}
                        onChange={(e) => {
                          const newValue = parseInt(e.target.value) || 1;
                          const maxAllowed = item.quantitySelected;
                          setTempQuantity(Math.min(newValue, maxAllowed));
                        }}
                        className="w-12 text-center px-1 h-8"
                      />
                      <Button 
                        variant="outline" 
                        size="icon"
                        className="h-8 w-8 rounded-md"
                        onClick={() => {
                          const maxAllowed = item.quantitySelected;
                          if (tempQuantity < maxAllowed) {
                            setTempQuantity(tempQuantity + 1);
                          }
                        }}
                        disabled={tempQuantity >= item.quantitySelected}
                      >
                        <Plus className="h-3 w-3" />
                      </Button>
                    </div>
                  ) : (
                    <div className="flex items-center justify-center">
                      <span>{item.returnQuantity || 0}</span>
                      {item.quantitySelected > 1 && (
                        <span className="text-xs text-gray-500 ml-1">/ {item.quantitySelected}</span>
                      )}
                    </div>
                  )}
                </TableCell>
                <TableCell>₹{item.rate}</TableCell>
                <TableCell>
                  <Select
                    value={returnRates[item.itemId || item.tempId] || "100"}
                    onValueChange={(value) =>
                      handleReturnRateChange(item.itemId || item.tempId, value)
                    }
                  >
                    <SelectTrigger className="w-24">
                      <SelectValue placeholder="Rate" />
                    </SelectTrigger>
                    <SelectContent className="z-[1000]">
                      <SelectItem value="0">0%</SelectItem>
                      <SelectItem value="50">50%</SelectItem>
                      <SelectItem value="80">80%</SelectItem>
                      <SelectItem value="100">100%</SelectItem>
                    </SelectContent>
                  </Select>
                </TableCell>
                <TableCell>
                  {editingItem &&
                  (editingItem.itemId === item.itemId ||
                    editingItem.tempId === item.tempId) ? (
                    <div className="flex justify-center space-x-2">
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8 text-green-500 hover:text-green-600 hover:bg-green-50"
                        onClick={saveEditingItem}
                      >
                        <Check className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8 text-red-500 hover:text-red-600 hover:bg-red-50"
                        onClick={() => setEditingItem(null)}
                      >
                        <X className="h-4 w-4" />
                      </Button>
                    </div>
                  ) : (
                    <div className="flex justify-center space-x-2">
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8 text-blue-500 hover:text-blue-600 hover:bg-blue-50"
                        onClick={() => startEditingItem(item)}
                      >
                        <Edit className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8 text-red-500 hover:text-red-600 hover:bg-red-50"
                        onClick={() =>
                          handleRemoveReturnItem(item.itemId || item.tempId)
                        }
                      >
                        <Trash className="h-4 w-4" />
                      </Button>
                    </div>
                  )}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>

        {/* Return Summary */}
        <div className="bg-gray-50 p-3 rounded-md">
          <h4 className="text-sm font-medium mb-2">Return Summary</h4>
          <div className="grid grid-cols-2 gap-2 text-xs">
            <div>Return Type:</div>
            <div className="font-medium">
              {isFullReturn ? "Full Return" : "Partial Return"}
            </div>
            <div>Items Returning:</div>
            <div className="font-medium">
              {returnItems.reduce((sum, item) => sum + (item.returnQuantity || 0), 0)} items
            </div>
            <div>Original Order Amount:</div>
            <div className="font-medium">₹{totalOrderAmount}</div>
            <div>Total Restock Amount:</div>
            <div className="font-medium">
              ₹{totalRestockAmount.toFixed(2)} ({returnPercentage}%)
            </div>
            <div>Estimated Refund:</div>
            <div className="font-medium">₹{totalRefundAmount.toFixed(2)}</div>
          </div>
        </div>

        {/* Available Items to Add */}
        {showAvailableItems && availableItems.length > 0 && (
          <div className="border rounded-md p-3 max-h-40 overflow-y-auto">
            <h4 className="text-xs font-medium mb-2">Available Items to Add</h4>
            <div className="grid grid-cols-1 gap-2">
              {availableItems
                .filter((item) => item.availableQuantity > 0)
                .map((item) => (
                  <div
                    key={item.itemId}
                    className="flex justify-between items-center border-b pb-1"
                  >
                    <div className="text-xs">
                      {item.item} (Available: {item.availableQuantity})
                    </div>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleAddReturnItem(item)}
                    >
                      <Plus className="h-3 w-3" />
                    </Button>
                  </div>
                ))}
            </div>
          </div>
        )}
      </div>
    );
  };

  return (
    <Dialog open={showModal} onOpenChange={(open) => {
      setShowModal(open);
      if (!open) {
        // Reset all values when dialog is closed
        resetFormValues();
      }
    }}>
      <DialogTrigger asChild>
        <Button
          size="icon"
          variant="soft"
          color="info"
          className=" h-7 w-7"
          onClick={() => setShowModal(true)}
        >
          <Icon icon="heroicons:check" className="h-4 w-4" />
        </Button>
      </DialogTrigger>

      {showModal && (
        <DialogContent size="5xl">
          <DialogHeader>
            <div className="flex items-center gap-3 p-2">
              <div className="h-12 w-12 rounded-sm border border-border grid place-content-center">
                <Icon
                  icon="heroicons:square-3-stack-3d"
                  className="w-5 h-5 text-default-500"
                />
              </div>
              <div>
                <DialogTitle className="text-base font-semibold text-default-700 mb-1">
                  {selectedOrder.stage === "return" ? "Confirm Return" : "Confirm Order"}
                </DialogTitle>
                <div className="text-xs text-default-500">
                  Order ID: {selectedOrder.soid} | Customer: {selectedOrder.customer?.name} | Customer Code: {selectedOrder.customer?.customerCode}
                </div>
              </div>
            </div>
          </DialogHeader>

          <DialogDescription className="sr-only">
            {selectedOrder.stage === "return" ? "Confirm return order details and update status" : "Confirm order details and update status"}
          </DialogDescription>

          <ScrollArea className="max-h-[60vh]">
            <div className="p-4 space-y-6">
              {/* Order Details */}
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm">Order Details</CardTitle>
                </CardHeader>
                <CardContent className="text-sm space-y-2">
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <span className="text-default-500">Order Date:</span> {selectedOrder.initial?.data?.orderDate}
                    </div>
                    <div>
                      <span className="text-default-500">Order Time:</span> {selectedOrder.initial?.data?.orderTime}
                    </div>
                    <div>
                      <span className="text-default-500">Order Type:</span> {selectedOrder.initial?.data?.orderType}
                    </div>
                    <div>
                      <span className="text-default-500">Payment Type:</span> {selectedOrder.initial?.data?.paymentType}
                    </div>
                    <div>
                      <span className="text-default-500">Current Stage:</span> {selectedOrder.stage}
                    </div>
                    <div>
                      <span className="text-default-500">Current Status:</span> {selectedOrder.status}
                    </div>
                  </div>
                  {selectedOrder.initial?.data?.orderNote && (
                    <div className="mt-2">
                      <span className="text-default-500">Note:</span> {selectedOrder.initial.data.orderNote}
                    </div>
                  )}
                </CardContent>
              </Card>

              {/* Status Selection */}
              <div className="space-y-2">
                <Label htmlFor="status">Update Status</Label>
                <Select
                  value={selectedStatus}
                  onValueChange={handleStatusChange}
                >
                  <SelectTrigger id="status" className="w-full">
                    <SelectValue placeholder="Select status" />
                  </SelectTrigger>
                  <SelectContent className="z-[1000]">
                  {selectedOrder.stage === "sales" && (
                    <>
                    <SelectItem value="in-progress">In Progress</SelectItem>
                    <SelectItem value="out-for-delivery">Out For Delivery</SelectItem>
                    <SelectItem value="delivered">Delivered</SelectItem>
                    </>
                  )}
                  {selectedOrder.stage === "return" && (
                    <>
                    <SelectItem value="return-in-progress">Return In Progress</SelectItem>
                    {selectedOrder.status === "return-in-progress" && (
                      <>
                        <SelectItem value="full-return">Full Return</SelectItem>
                        <SelectItem value="partial-return">Partial Return</SelectItem>
                      </>
                    )}
                    </>
                  )}
                </SelectContent>
                </Select>
              </div>

              {/* Return Items (if in return stage) */}
              {selectedOrder.stage === "return" && selectedOrder.status === "return-in-progress" && renderReturnItems()}
              
              {/* Return Summary for completed returns */}
              {/* {selectedOrder.stage === "return" && 
               (selectedOrder.status === "full-return" || selectedOrder.status === "partial-return") && (
                <Card className="mt-4">
                  <CardHeader className="pb-2">
                    <CardTitle className="text-sm">Return Status</CardTitle>
                  </CardHeader>
                  <CardContent className="text-sm">
                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <span className="text-default-500">Return Type:</span> {selectedOrder.status}
                      </div>
                      <div>
                        <span className="text-default-500">Return Date:</span> {
                          selectedOrder.statusHistory?.find(h => h.status === selectedOrder.status)?.createdAt?.split('T')[0] || 'N/A'
                        }
                      </div>
                      <div className="col-span-2">
                        <span className="text-default-500">Return Status:</span> <span className="text-green-500 font-medium">Completed</span>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              )} */}

              {/* Order Items */}
              <div className="space-y-2">
                <h3 className="text-sm font-medium">Order Items</h3>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Item</TableHead>
                      <TableHead>SKU</TableHead>
                      <TableHead>Quantity</TableHead>
                      <TableHead>Rate</TableHead>
                      <TableHead>Amount</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {selectedOrder.initial?.data?.items.map((item) => (
                      <TableRow key={item.itemId}>
                        <TableCell>{item.productName}</TableCell>
                        <TableCell>{item.skucode}</TableCell>
                        <TableCell>{item.quantitySelected}</TableCell>
                        <TableCell>₹{item.rate}</TableCell>
                        <TableCell>₹{item.amount}</TableCell>
                      </TableRow>
                    ))}
                    <TableRow>
                      <TableCell colSpan={4} className="text-right font-medium">
                        Subtotal
                      </TableCell>
                      <TableCell className="font-medium">
                        ₹{selectedOrder.initial?.data?.subTotal || 0}
                      </TableCell>
                    </TableRow>
                  </TableBody>
                </Table>
              </div>
            </div>
          </ScrollArea>

          {/* Footer */}
          <DialogFooter className="flex justify-center">
            <DialogClose asChild>
              <Button variant="outline" type="button">
                Cancel
              </Button>
            </DialogClose>

            {loading ? (
              <Button>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Please wait ...
              </Button>
            ) : (
              <Button type="button" onClick={handleSubmit}>
                {selectedOrder.stage === "return" ? "Confirm Return" : "Confirm Order"}
              </Button>
            )}
          </DialogFooter>
        </DialogContent>
      )}
    </Dialog>
  );
};

export default ConfirmOrder;
