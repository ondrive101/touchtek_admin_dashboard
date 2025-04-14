import React, { useState, useEffect } from "react";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { toast } from "react-hot-toast";
import { Loader2, Heart, Search, ArrowLeft, RotateCcw } from "lucide-react";
import {
  Plus,
  Trash2,
  ShoppingCart,
  Package,
  Minus,
  X,
  Check,
  Info,
} from "lucide-react";
import { Icon } from "@iconify/react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import img1 from "@/public/images/all-img/headphone-2.png";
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
import { Badge } from "@/components/ui/badge";
import { motion, AnimatePresence } from "framer-motion";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Table, TableBody, TableCaption, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Checkbox } from "@/components/ui/checkbox";
import { createReturnOrderAction_Sales } from "@/action/sales/sales-action";

const returnReasons = [
  "Defective Product",
  "Wrong Item Received",
  "Item Not As Described",
  "Changed Mind",
  "Other"
];

const Modal = ({ session, customerList, productList, salesOrderList }) => {
  const [loading, setLoading] = useState(false);
  const [orderIdInput, setOrderIdInput] = useState("");
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [returnItems, setReturnItems] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [returnNote, setReturnNote] = useState("");
  const [step, setStep] = useState("search"); // search, details, confirmation

  // Search for order by ID or SO ID
  const handleOrderSearch = () => {
    if (!orderIdInput.trim()) {
      toast.error("Please enter an order ID", { autoClose: 1000 });
      return;
    }



    const foundOrder = salesOrderList.find(
      (order) => order._id === orderIdInput || order.soid === Number(orderIdInput)
    );

   

    if (foundOrder) {
      setSelectedOrder(foundOrder);
      
      // Initialize return items with all order items set to not return by default
      const initialReturnItems = foundOrder?.initial?.data?.items.map(item => ({
        ...item,
        returnQuantity: 0,
        returnReason: "",
        isReturning: false
      }));
      
      setReturnItems(initialReturnItems);
      setStep("details");
    } else {
      toast.error("Order not found", { autoClose: 1000 });
    }
  };

  // Toggle item selection for return
  const toggleItemReturn = (itemId) => {
    setReturnItems(
      returnItems.map(item => 
        item.itemId === itemId 
          ? { ...item, isReturning: !item.isReturning, returnQuantity: !item.isReturning ? 1 : 0 } 
          : item
      )
    );
  };

  // Update return quantity for an item
  const updateReturnQuantity = (itemId, quantity) => {
    const item = returnItems.find(item => item.itemId === itemId);
    
    if (!item.isReturning) return;
    
    if (quantity > item.quantitySelected) {
      toast.error("Return quantity cannot exceed purchased quantity", { autoClose: 1000 });
      return;
    }
    
    if (quantity < 1) {
      toast.error("Return quantity must be at least 1", { autoClose: 1000 });
      return;
    }
    
    setReturnItems(
      returnItems.map(item => 
        item.itemId === itemId ? { ...item, returnQuantity: quantity } : item
      )
    );
  };

  // Update return reason for an item
  const updateReturnReason = (itemId, reason) => {
    setReturnItems(
      returnItems.map(item => 
        item.itemId === itemId ? { ...item, returnReason: reason } : item
      )
    );
  };

  // Calculate total return amount
  const totalReturnAmount = returnItems
    .filter(item => item.isReturning)
    .reduce((sum, item) => sum + (item.rate * item.returnQuantity), 0);



  // Reset the form
  const resetForm = () => {
    setOrderIdInput("");
    setSelectedOrder(null);
    setReturnItems([]);
    setReturnNote("");
    setStep("search");
  };

  // Close modal handler
  const handleCloseModal = () => {
    resetForm();
    setStep("search");
    setLoading(false);
    setReturnItems([]);
    setReturnNote("");
    setOrderIdInput("");
    setSelectedOrder(null);
    setShowModal(false);
  };



  // Handle return submission
  const handleSubmit = async () => {
    try {
      const itemsToReturn = returnItems.filter(item => item.isReturning);
      
      if (itemsToReturn.length === 0) {
        toast.error("Please select at least one item to return", { autoClose: 1000 });
        return;
      }

      if (selectedOrder.status !== "delivered") {
        toast.error("Return order cannot be created for non-delivered orders", { autoClose: 1000 });
        return;
      }

      if (selectedOrder.stage === "return") {
        toast.error("Order is already in return stage", { autoClose: 1000 });
        return;
      }
      
      
      // Validate all selected items have a reason
      const missingReason = itemsToReturn.some(item => !item.returnReason);
      if (missingReason) {
        toast.error("Please provide a reason for all return items", { autoClose: 1000 });
        return;
      }

      setLoading(true);
      const response = await createReturnOrderAction_Sales({selectedOrder, returnItems, returnNote, totalReturnAmount}, session);
  
      if (response.status === "success") {
        toast.success("return order created successfully", {
          autoClose: 1000,
        });
      
        setLoading(false);
        resetForm();
        handleCloseModal();
        setShowModal(false);
       
        
      }
      if (response.status === "fail" || response.status === "error") {
        toast.error(response.message, {
          autoClose: 1000,
        });
        setLoading(false);
      }
    } catch (error) {
      console.error(error);
      toast.error(error.message || "An error occurred", { autoClose: 1000 });
      setLoading(false);
    }
  };



  return (
    <Dialog open={showModal} onOpenChange={setShowModal}>
      <DialogTrigger asChild>
        <Button size="md" className="rounded-lg font-medium" variant="outline" onClick={() => setShowModal(true)}>
          <RotateCcw className="w-5 h-5 ltr:mr-2 rtl:ml-2" />
          Create Return Order
        </Button>
      </DialogTrigger>

      {showModal && (
        <DialogContent size="5xl" className="max-w-5xl">
          <ScrollArea className="h-[800px] p-5 ">
          <DialogHeader>
            <div className="flex items-center gap-3 p-2">
              <div className="h-12 w-12 rounded-sm border border-border grid place-content-center bg-blue-50">
                <Icon
                  icon="heroicons:arrow-path"
                  className="w-6 h-6 text-blue-600"
                />
              </div>
              <div>
                <div className="text-base font-semibold text-default-700 mb-1">
                  {step === "search" && "Create Return Order"}
                  {step === "details" && "Return Order Details"}
                  {step === "confirmation" && "Return Order Confirmation"}
                </div>
                <p className="text-xs text-default-500">
                  {step === "search" && "Enter the order ID to process a return"}
                  {step === "details" && "Select items to return and provide details"}
                  {step === "confirmation" && "Return order has been created successfully"}
                </p>
              </div>
            </div>
          </DialogHeader>

          {step === "search" && (
            <div className="space-y-6 py-4">
              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-lg">Find Order</CardTitle>
                  <CardDescription>
                    Enter the order ID or sales order number to find the order
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="flex gap-3">
                    <Input
                      type="text"
                      placeholder="Enter Order ID or SO Number"
                      value={orderIdInput}
                      onChange={(e) => setOrderIdInput(e.target.value)}
                      className="flex-1"
                    />
                    <Button onClick={handleOrderSearch}>
                      <Search className="w-4 h-4 mr-2" />
                      Search
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </div>
          )}

          {step === "details" && selectedOrder && (
            <div className="space-y-6 py-4">
              {/* Order Summary */}
              <Card className="border-blue-200 bg-blue-50">
                <CardHeader className="pb-2">
                  <div className="flex justify-between">
                    <CardTitle className="text-lg">Order Summary</CardTitle>
                    <Button variant="ghost" size="sm" onClick={() => setStep("search")}>
                      <ArrowLeft className="w-4 h-4 mr-1" />
                      Back
                    </Button>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                    <div>
                      <p className="text-gray-500 font-medium">Order ID</p>
                      <p className="font-semibold">{selectedOrder.soid || selectedOrder._id}</p>
                    </div>
                    <div>
                      <p className="text-gray-500 font-medium">Order Amount</p>
                      <p className="font-semibold"> ₹{selectedOrder?.initial?.data?.subTotal}</p>
                    </div>
                   
                    <div>
                      <p className="text-gray-500 font-medium">Order Date</p>
                      <p className="font-semibold">{selectedOrder?.initial?.data?.orderDate}</p>
                    </div>
                    <div>
                      <p className="text-gray-500 font-medium">Status</p>
                      <Badge variant={selectedOrder.status === "completed" ? "success" : "default"}>
                        {selectedOrder.status}
                      </Badge>
                    </div>
                    <div>
                      <p className="text-gray-500 font-medium">Payment</p>
                      <p className="font-semibold">{selectedOrder?.initial?.data?.paymentType}</p>
                    </div>
                    <div>
                      <p className="text-gray-500 font-medium">Order Type</p>
                      <p className="font-semibold">{selectedOrder?.initial?.data?.orderType}</p>
                    </div>
                    <div>
                      <p className="text-gray-500 font-medium">Order Time</p>
                      <p className="font-semibold">{selectedOrder?.initial?.data?.orderTime}</p>
                    </div>
                    <div>
                      <p className="text-gray-500 font-medium">Customer</p>
                      <p className="font-semibold">{selectedOrder?.customer?.name || "N/A"} ({selectedOrder?.customer?.customerCode || "N/A"})</p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Return Items Selection */}
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-lg">Select Items to Return</CardTitle>
                  <CardDescription>
                    Check the items you want to return and provide details
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <ScrollArea className="h-[300px]">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead className="w-12">Return</TableHead>
                          <TableHead>Item</TableHead>
                          <TableHead>Quantity</TableHead>
                          <TableHead>Return Quantity</TableHead>
                          <TableHead>Price</TableHead>
                          <TableHead>Return Reason</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {returnItems.map((item) => (
                          <TableRow key={item.itemId}>
                            <TableCell>
                              <Checkbox 
                                checked={item.isReturning} 
                                onCheckedChange={() => toggleItemReturn(item.itemId)}
                              />
                            </TableCell>
                            <TableCell>
                              <div className="flex items-center gap-2">
                                <Avatar className="h-8 w-8 rounded-md">
                                  <AvatarFallback className="rounded-md bg-gray-100 text-xs">
                                    {item.productName?.substring(0, 2) || "IT"}
                                  </AvatarFallback>
                                </Avatar>
                                <div>
                                  <p className="font-medium text-sm">{item.productName}</p>
                                  <p className="text-xs text-gray-500">{item.skucode}</p>
                                </div>
                              </div>
                            </TableCell>
                            <TableCell>{item.quantitySelected}</TableCell>
                            <TableCell>
                              {item.isReturning ? (
                                <div className="flex items-center space-x-1">
                                  <Button
                                    variant="outline"
                                    size="icon"
                                    className="h-6 w-6"
                                    onClick={() => updateReturnQuantity(item.itemId, Math.max(1, item.returnQuantity - 1))}
                                    disabled={!item.isReturning}
                                  >
                                    <Minus className="h-3 w-3" />
                                  </Button>
                                  <span className="w-8 text-center">{item.returnQuantity}</span>
                                  <Button
                                    variant="outline"
                                    size="icon"
                                    className="h-6 w-6"
                                    onClick={() => updateReturnQuantity(item.itemId, Math.min(item.quantitySelected, item.returnQuantity + 1))}
                                    disabled={!item.isReturning}
                                  >
                                    <Plus className="h-3 w-3" />
                                  </Button>
                                </div>
                              ) : (
                                <span className="text-gray-400">-</span>
                              )}
                            </TableCell>
                            <TableCell>₹{item.rate.toLocaleString()}</TableCell>
                            <TableCell>
                              {item.isReturning ? (
                                <Select
                                  onValueChange={(value) => updateReturnReason(item.itemId, value)}
                                  value={item.returnReason}
                                  disabled={!item.isReturning}
                                >
                                  <SelectTrigger className="w-full h-8 text-xs">
                                    <SelectValue placeholder="Select reason" />
                                  </SelectTrigger>
                                  <SelectContent className="z-[1000]">
                                    {returnReasons.map((reason) => (
                                      <SelectItem key={reason} value={reason}>
                                        {reason}
                                      </SelectItem>
                                    ))}
                                  </SelectContent>
                                </Select>
                              ) : (
                                <span className="text-gray-400">-</span>
                              )}
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </ScrollArea>
                </CardContent>
              </Card>

              {/* Return Notes */}
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-lg">Return Notes</CardTitle>
                </CardHeader>
                <CardContent>
                  <Textarea
                    placeholder="Add any additional notes about this return..."
                    value={returnNote}
                    onChange={(e) => setReturnNote(e.target.value)}
                    className="min-h-[80px]"
                  />
                </CardContent>
              </Card>

              {/* Return Summary */}
              {returnItems.some(item => item.isReturning) && (
                <Card className="border-green-200 bg-green-50">
                  <CardHeader className="pb-2">
                    <CardTitle className="text-lg">Return Summary</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-2">
                      <div className="flex justify-between">
                        <span className="font-medium">Items to Return:</span>
                        <span>{returnItems.filter(item => item.isReturning).length}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="font-medium">Total Quantity:</span>
                        <span>{returnItems.filter(item => item.isReturning).reduce((sum, item) => sum + item.returnQuantity, 0)}</span>
                      </div>
                      <Separator />
                      <div className="flex justify-between pt-2">
                        <span className="font-semibold">Total Return Amount:</span>
                        <span className="font-semibold text-lg">₹{totalReturnAmount.toLocaleString()}</span>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              )}
            </div>
          )}

     

          <DialogFooter className="flex justify-between items-center">
            {step === "search" && (
              <Button variant="outline" onClick={handleCloseModal}>
                Cancel
              </Button>
            )}
            
            {step === "details" && (
              <>
                <Button variant="outline" onClick={() => setStep("search")}>
                  Back
                </Button>
                {loading ? (
                  <Button disabled>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Processing...
                  </Button>
                ) : (
                  <Button onClick={handleSubmit} disabled={!returnItems.some(item => item.isReturning)}>
                    Create Return Order
                  </Button>
                )}
              </>
            )}
            
        
          </DialogFooter>
          </ScrollArea>
        </DialogContent>
      )}
    </Dialog>
  );
};

export default Modal;
