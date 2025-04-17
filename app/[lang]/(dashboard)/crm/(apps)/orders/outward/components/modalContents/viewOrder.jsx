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
import { Button } from "@/components/ui/button";
import { toast } from "react-hot-toast";
import { Search } from "lucide-react";
import { Loader2, Heart, AlertCircle, CheckCircle2, Clock, XCircle } from "lucide-react";
import {
  Plus,
  Trash2,
  ShoppingCart,
  Package,
  Minus,
  X,
  Check,
  Edit,
  Printer,
  FileText,
  MoreVertical,
  ChevronDown,
  ChevronRight,
} from "lucide-react";
import { Icon } from "@iconify/react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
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
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

const ViewOrder = ({ order, session, productList }) => {
  // console.log(productList);
  const [loading, setLoading] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [showAddItemModal, setShowAddItemModal] = useState(false);
  const [showStageUpdateModal, setShowStageUpdateModal] = useState(false);
  const [selectedStage, setSelectedStage] = useState("");
  const [orderData, setOrderData] = useState(order);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedItems, setSelectedItems] = useState([]);
  const [deleteLoading, setDeleteLoading] = useState(false);
  const [cancelLoading, setCancelLoading] = useState(false);
  
  // Format date to a readable format
  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  // Get status badge color
  const getStatusBadge = (status) => {
    switch (status) {
      case "completed":
        return (
          <Badge className="bg-green-100 text-green-800 hover:bg-green-100">
            <CheckCircle2 className="h-3 w-3 mr-1" />
            Completed
          </Badge>
        );
      case "pending":
        return (
          <Badge className="bg-yellow-100 text-yellow-800 hover:bg-yellow-100">
            <Clock className="h-3 w-3 mr-1" />
            Pending
          </Badge>
        );
      case "in-progress":
        return (
          <Badge className="bg-blue-100 text-blue-800 hover:bg-blue-100">
            <Clock className="h-3 w-3 mr-1" />
            In Progress
          </Badge>
        );
      case "cancelled":
        return (
          <Badge className="bg-red-100 text-red-800 hover:bg-red-100">
            <XCircle className="h-3 w-3 mr-1" />
            Cancelled
          </Badge>
        );
      default:
        return (
          <Badge className="bg-gray-100 text-gray-800 hover:bg-gray-100">
            {status}
          </Badge>
        );
    }
  };

  // Handle item quantity update
  const updateItemQuantity = (itemId, newQuantity) => {
    if (newQuantity < 1) return;
    
    setOrderData(prev => {
      const updatedItems = prev.data.items.map(item => {
        if (item.itemId === itemId) {
          return {
            ...item,
            quantitySelected: newQuantity,
            totalValue: newQuantity * item.ratePerUnit
          };
        }
        return item;
      });
      
      // Calculate new grand total
      const newGrandTotal = updatedItems.reduce(
        (total, item) => total + item.totalValue, 0
      );
      
      return {
        ...prev,
        data: {
          ...prev.data,
          items: updatedItems,
          financialSummary: {
            ...prev.data.financialSummary,
            grandTotal: newGrandTotal
          }
        }
      };
    });
    
    toast.success("Item quantity updated");
  };

  // Handle item removal
  const removeItem = (itemId) => {
    setOrderData(prev => {
      const updatedItems = prev.data.items.filter(item => item.itemId !== itemId);
      
      // Calculate new grand total
      const newGrandTotal = updatedItems.reduce(
        (total, item) => total + item.totalValue, 0
      );
      
      return {
        ...prev,
        data: {
          ...prev.data,
          items: updatedItems,
          financialSummary: {
            ...prev.data.financialSummary,
            grandTotal: newGrandTotal
          }
        }
      };
    });
    
    toast.success("Item removed from order");
  };

  // Handle stage update
  const updateOrderStage = () => {
    if (!selectedStage) {
      toast.error("Please select a stage");
      return;
    }
    
    setOrderData(prev => {
      const updatedStages = prev.data.stage.map(stage => {
        if (stage.type === selectedStage) {
          return {
            ...stage,
            status: "completed",
            createdBy: {
              departmentId: session?.user?.departmentId || "UNKNOWN",
              teamId: session?.user?.teamId || "UNKNOWN",
              employeeId: session?.user?.employeeId || "UNKNOWN"
            },
            date: new Date().toISOString()
          };
        }
        return stage;
      });
      
      return {
        ...prev,
        data: {
          ...prev.data,
          stage: updatedStages
        }
      };
    });
    
    setShowStageUpdateModal(false);
    toast.success(`Order stage updated to ${selectedStage}`);
  };

  // Handle order cancellation
  const cancelOrder = () => {
    setCancelLoading(true);
    // Here you would typically make an API call to cancel the order
    setTimeout(() => {
      setOrderData(prev => ({
        ...prev,
        status: "cancelled"
      }));
      setCancelLoading(false);
      toast.success("Order cancelled successfully");
    }, 1000);
  };

  // Handle save changes
  const saveChanges = () => {
    setLoading(true);
    // Here you would typically make an API call to update the order
    setTimeout(() => {
      setLoading(false);
      setEditMode(false);
      toast.success("Order updated successfully");
    }, 1000);
  };

  // Handle delete order
  const deleteOrder = () => {
    setDeleteLoading(true);
    // Here you would typically make an API call to delete the order
    setTimeout(() => {
      setDeleteLoading(false);
      toast.success("Order deleted successfully");
    }, 1000);
  };

  // Handle add item to order
  const addItemToOrder = () => {
    if (selectedItems.length === 0) return;
    
    const newItems = selectedItems.map(item => ({
      itemId: item._id,
      productName: item.productName,
      skucode: item.skucode,
      category: item.category,
      productCode: item.productCode,
      subCategory: item.subCategory,
      data: item.data,
      ratePerUnit: item.main.rate,
      quantitySelected: 1,
      totalValue: item.main.rate
    }));

    setOrderData(prev => {
      // Calculate new grand total
      const newGrandTotal = prev.data.financialSummary.grandTotal + 
        newItems.reduce((total, item) => total + item.totalValue, 0);
      
      return {
        ...prev,
        data: {
          ...prev.data,
          items: [...prev.data.items, ...newItems],
          financialSummary: {
            ...prev.data.financialSummary,
            grandTotal: newGrandTotal
          }
        }
      };
    });

    setShowAddItemModal(false);
    setSelectedItems([]);
    setSearchQuery("");
    toast.success("Items added to order");
  };

  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm">
          View Order
        </Button>
      </DialogTrigger>
      <DialogContent size="5xl" className="p-0 overflow-hidden">

        <ScrollArea className=" max-h-[80vh] overflow-y-auto">
        {/* Header with gradient background */}
        <div className="bg-gradient-to-r from-blue-600 to-indigo-700 text-white p-6 rounded-t-lg">
          <div className="flex justify-between items-center">
            <div>
              <h2 className="text-2xl font-bold flex items-center gap-2">
                Order #{orderData.orderCode}
                {getStatusBadge(orderData.status)}
              </h2>
              <p className="mt-1 text-blue-100 flex items-center">
                <Clock className="h-4 w-4 mr-1" />
                Created on {formatDate(orderData.createdAt)}
              </p>
            </div>
            <div className="flex gap-3 mr-6">
              <Button 
                variant="secondary" 
                size="sm" 
                className="bg-white/10 hover:bg-white/20 text-white border-none"
                onClick={() => setEditMode(!editMode)}
              >
                <Edit className="h-4 w-4 mr-2" />
                {editMode ? "Cancel Edit" : "Edit Order"}
              </Button>
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button 
                    variant="secondary" 
                    size="icon"
                    className="bg-white/10 hover:bg-white/20 text-white border-none"
                  >
                    <MoreVertical className="h-4 w-4" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-56 rounded-md shadow-lg z-[1000]">
                  <DropdownMenuLabel className="text-gray-500 text-xs font-medium">ORDER ACTIONS</DropdownMenuLabel>
                  <DropdownMenuItem onClick={() => setShowStageUpdateModal(true)} className="gap-2 cursor-pointer">
                    <Clock className="h-4 w-4 text-blue-500" />
                    <span>Update Stage</span>
                  </DropdownMenuItem>
                  <DropdownMenuItem className="gap-2 cursor-pointer">
                    <Printer className="h-4 w-4 text-gray-500" />
                    <span>Print Order</span>
                  </DropdownMenuItem>
                  <DropdownMenuItem className="gap-2 cursor-pointer">
                    <FileText className="h-4 w-4 text-gray-500" />
                    <span>Export as PDF</span>
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuLabel className="text-gray-500 text-xs font-medium">DANGER ZONE</DropdownMenuLabel>
                  <AlertDialog>
                    <AlertDialogTrigger asChild>
                      <DropdownMenuItem onSelect={(e) => e.preventDefault()} className="gap-2 text-red-600 cursor-pointer">
                        <Trash2 className="h-4 w-4" />
                        <span>Delete Order</span>
                      </DropdownMenuItem>
                    </AlertDialogTrigger>
                    <AlertDialogContent className="rounded-lg border-none shadow-xl">
                      <AlertDialogHeader>
                        <AlertDialogTitle className="text-xl font-bold text-red-600 flex items-center gap-2">
                          <Trash2 className="h-5 w-5" />
                          Delete Order?
                        </AlertDialogTitle>
                        <AlertDialogDescription className="text-gray-600">
                          This action cannot be undone. This will delete the order and notify all relevant parties.
                        </AlertDialogDescription>
                      </AlertDialogHeader>
                      <AlertDialogFooter>
                        <AlertDialogCancel className="rounded-md">Cancel</AlertDialogCancel>
                        <AlertDialogAction onClick={deleteOrder} className="bg-red-600 hover:bg-red-700 rounded-md">
                          {deleteLoading ? (
                            <>
                              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                              Deleting...
                            </>
                          ) : (
                            "Yes, Delete Order"
                          )}
                        </AlertDialogAction>
                      </AlertDialogFooter>
                    </AlertDialogContent>
                  </AlertDialog>
                  <AlertDialog>
                    <AlertDialogTrigger asChild>
                      <DropdownMenuItem onSelect={(e) => e.preventDefault()} className="gap-2 text-orange-600 cursor-pointer">
                        <XCircle className="h-4 w-4" />
                        <span>Cancel Order</span>
                      </DropdownMenuItem>
                    </AlertDialogTrigger>
                    <AlertDialogContent className="rounded-lg border-none shadow-xl">
                      <AlertDialogHeader>
                        <AlertDialogTitle className="text-xl font-bold text-orange-600 flex items-center gap-2">
                          <XCircle className="h-5 w-5" />
                          Cancel Order?
                        </AlertDialogTitle>
                        <AlertDialogDescription className="text-gray-600">
                          This action cannot be undone. This will cancel the order and notify all relevant parties.
                        </AlertDialogDescription>
                      </AlertDialogHeader>
                      <AlertDialogFooter>
                        <AlertDialogCancel className="rounded-md">Cancel</AlertDialogCancel>
                        <AlertDialogAction onClick={cancelOrder} className="bg-orange-600 hover:bg-orange-700 rounded-md">
                          {cancelLoading ? (
                            <>
                              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                              Cancelling...
                            </>
                          ) : (
                            "Yes, Cancel Order"
                          )}
                        </AlertDialogAction>
                      </AlertDialogFooter>
                    </AlertDialogContent>
                  </AlertDialog>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </div>
        </div>
          <div className="p-6 bg-white">
            <Tabs defaultValue="details" className="w-full">
              <TabsList className="mb-6 bg-gray-100 p-1 rounded-lg">
                <TabsTrigger value="details" className="rounded-md data-[state=active]:bg-white data-[state=active]:shadow-sm">
                  <FileText className="h-4 w-4 mr-2" />
                  Order Details
                </TabsTrigger>
                <TabsTrigger value="items" className="rounded-md data-[state=active]:bg-white data-[state=active]:shadow-sm">
                  <Package className="h-4 w-4 mr-2" />
                  Items
                </TabsTrigger>
                <TabsTrigger value="timeline" className="rounded-md data-[state=active]:bg-white data-[state=active]:shadow-sm">
                  <Clock className="h-4 w-4 mr-2" />
                  Timeline
                </TabsTrigger>
              </TabsList>
              
              <TabsContent value="details" className="space-y-6 mt-2">
                {/* Customer Information */}
                <Card className="overflow-hidden border-none shadow-sm hover:shadow-md transition-shadow duration-200">
                  <CardHeader className="bg-blue-50 pb-2">
                    <CardTitle className="text-md font-medium flex items-center gap-2">
                      <Icon icon="heroicons:user" className="h-5 w-5 text-blue-600" />
                      Customer Information
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="pt-4">
                    <div className="grid grid-cols-2 gap-6">
                      <div className="space-y-1">
                        <p className="text-sm font-medium text-gray-500">Name</p>
                        <p className="text-sm font-semibold">{orderData.data.customer.name}</p>
                      </div>
                      <div className="space-y-1">
                        <p className="text-sm font-medium text-gray-500">Email</p>
                        <p className="text-sm">{orderData.data.customer.email}</p>
                      </div>
                      <div className="space-y-1">
                        <p className="text-sm font-medium text-gray-500">Contact Number</p>
                        <p className="text-sm">{orderData.data.customer.contactNumber}</p>
                      </div>
                      <div className="space-y-1">
                        <p className="text-sm font-medium text-gray-500">Address</p>
                        <p className="text-sm">{orderData.data.customer.address}</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
                
                {/* Order Information */}
                <Card className="overflow-hidden border-none shadow-sm hover:shadow-md transition-shadow duration-200">
                  <CardHeader className="bg-purple-50 pb-2">
                    <CardTitle className="text-md font-medium flex items-center gap-2">
                      <Icon icon="heroicons:clipboard-document-list" className="h-5 w-5 text-purple-600" />
                      Order Information
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="pt-4">
                    <div className="grid grid-cols-2 gap-6">
                      <div className="space-y-1">
                        <p className="text-sm font-medium text-gray-500">Order Type</p>
                        <p className="text-sm font-semibold">{orderData.data.orderType}</p>
                      </div>
                      <div className="space-y-1">
                        <p className="text-sm font-medium text-gray-500">Payment Method</p>
                        <p className="text-sm font-semibold">{orderData.data.payment}</p>
                      </div>
                      <div className="space-y-1">
                        <p className="text-sm font-medium text-gray-500">Order Series</p>
                        <p className="text-sm">{orderData.orderSeries}</p>
                      </div>
                      <div className="space-y-1">
                        <p className="text-sm font-medium text-gray-500">Department</p>
                        <p className="text-sm">{orderData.createdByDepartment.departmentId}</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
                
                {/* Financial Summary */}
                <Card className="overflow-hidden border-none shadow-sm hover:shadow-md transition-shadow duration-200">
                  <CardHeader className="bg-green-50 pb-2">
                    <CardTitle className="text-md font-medium flex items-center gap-2">
                      <Icon icon="heroicons:currency-rupee" className="h-5 w-5 text-green-600" />
                      Financial Summary
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="pt-4">
                    <div className="flex justify-between items-center">
                      <div className="text-center p-4 bg-gray-50 rounded-lg w-1/2 mr-2">
                        <p className="text-sm font-medium text-gray-500 mb-1">Grand Total</p>
                        <p className="text-2xl font-bold text-green-600">
                          {orderData.data.financialSummary.currency} {orderData.data.financialSummary.grandTotal.toLocaleString()}
                        </p>
                      </div>
                      <div className="text-center p-4 bg-gray-50 rounded-lg w-1/2 ml-2">
                        <p className="text-sm font-medium text-gray-500 mb-1">Total Items</p>
                        <p className="text-2xl font-bold text-blue-600">{orderData.data.items.length}</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>
              
              <TabsContent value="items" className="mt-2">
                <Card className="overflow-hidden border-none shadow-sm hover:shadow-md transition-shadow duration-200">
                  <CardHeader className="bg-indigo-50 pb-2 flex flex-row justify-between items-center">
                    <CardTitle className="text-md font-medium flex items-center gap-2">
                      <Icon icon="heroicons:shopping-bag" className="h-5 w-5 text-indigo-600" />
                      Order Items
                    </CardTitle>
                    {editMode && (
                      <Button 
                        size="sm" 
                        onClick={() => setShowAddItemModal(true)}
                        className="bg-indigo-600 hover:bg-indigo-700 text-white"
                      >
                        <Plus className="h-4 w-4 mr-1" /> Add Item
                      </Button>
                    )}
                  </CardHeader>
                  <CardContent className="pt-4">
                    <div className="space-y-4">
                      {orderData.data.items.map((item, index) => (
                        <div key={item.itemId} className="border rounded-lg p-4 hover:shadow-sm transition-all duration-200">
                          <div className="flex justify-between items-start">
                            <div className="flex items-start gap-4">
                              <Avatar className="rounded-[8px] h-16 w-16 border-2 border-indigo-100">
                                <AvatarFallback className="bg-indigo-100 text-indigo-800 text-lg font-bold">
                                  {item.productName.substring(0, 2).toUpperCase()}
                                </AvatarFallback>
                              </Avatar>
                              <div>
                                <p className="text-base font-semibold text-gray-900 mb-1">
                                  {item.productName}
                                </p>
                                <div className="flex items-center gap-2 mb-2">
                                  <Badge variant="outline" className="bg-gray-100 text-gray-800 hover:bg-gray-100">
                                    {item.skucode}
                                  </Badge>
                                  <Badge  className="bg-blue-100 text-blue-800 hover:bg-blue-100">
                                    {item.category}
                                  </Badge>
                                  <Badge  className="bg-purple-100 text-purple-800 hover:bg-purple-100">
                                    {item.subCategory}
                                  </Badge>
                                  {item.data.filter((data) => data.type === "Chargers")[0]?.data.cableType && (
                                    <Badge  className="bg-green-100 text-green-800 hover:bg-green-100">
                                      {item.data.filter((data) => data.type === "Chargers")[0].data.cableType}
                                    </Badge>
                                  )}
                                </div>
                                <div className="flex items-center gap-6 mt-3">
                                  <div className="flex items-center">
                                    <p className="text-xs font-medium text-gray-500 mr-1">Price:</p>
                                    <p className="text-sm font-semibold text-green-600">
                                      {orderData.data.financialSummary.currency} {item.ratePerUnit}
                                    </p>
                                  </div>
                                  <div className="flex items-center">
                                    <p className="text-xs font-medium text-gray-500 mr-1">Total:</p>
                                    <p className="text-sm font-semibold text-blue-600">
                                      {orderData.data.financialSummary.currency} {item.totalValue}
                                    </p>
                                  </div>
                                </div>
                              </div>
                            </div>
                            
                            <div className="flex items-center gap-2">
                              {editMode ? (
                                <div className="flex items-center bg-gray-100 rounded-lg p-1">
                                  <Button
                                    variant="ghost"
                                    size="icon"
                                    className="h-8 w-8 rounded-l-lg"
                                    onClick={() => updateItemQuantity(item.itemId, item.quantitySelected - 1)}
                                    disabled={item.quantitySelected <= 1}
                                  >
                                    <Minus className="h-3 w-3" />
                                  </Button>
                                  <span className="w-8 text-center font-medium">
                                    {item.quantitySelected}
                                  </span>
                                  <Button
                                    variant="ghost"
                                    size="icon"
                                    className="h-8 w-8 rounded-r-lg"
                                    onClick={() => updateItemQuantity(item.itemId, item.quantitySelected + 1)}
                                  >
                                    <Plus className="h-3 w-3" />
                                  </Button>
                                  
                                  <Button
                                    variant="ghost"
                                    size="icon"
                                    className="h-8 w-8 ml-2 text-red-500 hover:text-red-700 hover:bg-red-50"
                                    onClick={() => removeItem(item.itemId)}
                                  >
                                    <Trash2 className="h-4 w-4" />
                                  </Button>
                                </div>
                              ) : (
                                <Badge className="bg-indigo-100 text-indigo-800 hover:bg-indigo-100">
                                  Qty: {item.quantitySelected}
                                </Badge>
                              )}
                            </div>
                          </div>
                        </div>
                      ))}
                      {orderData.data.items.length === 0 && (
                        <div className="text-center py-12 border rounded-lg">
                          <Package className="h-12 w-12 mx-auto text-gray-300 mb-3" />
                          <p className="text-gray-500">No items in this order</p>
                          {editMode && (
                            <Button 
                              size="sm" 
                              onClick={() => setShowAddItemModal(true)}
                              className="mt-4 bg-indigo-600 hover:bg-indigo-700 text-white"
                            >
                              <Plus className="h-4 w-4 mr-1" /> Add Item
                            </Button>
                          )}
                        </div>
                      )}
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>
              
              <TabsContent value="timeline" className="mt-2">
                <Card className="overflow-hidden border-none shadow-sm hover:shadow-md transition-shadow duration-200">
                  <CardHeader className="bg-amber-50 pb-2">
                    <CardTitle className="text-md font-medium flex items-center gap-2">
                      <Icon icon="heroicons:clock" className="h-5 w-5 text-amber-600" />
                      Order Timeline
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="pt-6">
                    <div className="space-y-8">
                      {orderData.data.stage.map((stage, index) => (
                        <div key={index} className="flex items-start gap-5">
                          <div className="relative">
                            {stage.status === "completed" ? (
                              <div className="h-10 w-10 rounded-full bg-green-100 flex items-center justify-center border-2 border-green-200">
                                <CheckCircle2 className="h-5 w-5 text-green-600" />
                              </div>
                            ) : stage.status === "pending" ? (
                              <div className="h-10 w-10 rounded-full bg-gray-100 flex items-center justify-center border-2 border-gray-200">
                                <Clock className="h-5 w-5 text-gray-400" />
                              </div>
                            ) : (
                              <div className="h-10 w-10 rounded-full bg-blue-100 flex items-center justify-center border-2 border-blue-200">
                                <Clock className="h-5 w-5 text-blue-600" />
                              </div>
                            )}
                            {index < orderData.data.stage.length - 1 && (
                              <div className="absolute top-10 left-5 w-[2px] h-16 bg-gray-200"></div>
                            )}
                          </div>
                          <div className="flex-1 bg-gray-50 p-4 rounded-lg">
                            <div className="flex justify-between items-start">
                              <p className="text-base font-semibold capitalize">{stage.type}</p>
                              {stage.status === "completed" ? (
                                <Badge className="bg-green-100 text-green-800 hover:bg-green-100">
                                  <CheckCircle2 className="h-3 w-3 mr-1" />
                                  Completed
                                </Badge>
                              ) : stage.status === "pending" ? (
                                <Badge className="bg-yellow-100 text-yellow-800 hover:bg-yellow-100">
                                  <Clock className="h-3 w-3 mr-1" />
                                  Pending
                                </Badge>
                              ) : (
                                <Badge className="bg-blue-100 text-blue-800 hover:bg-blue-100">
                                  <Clock className="h-3 w-3 mr-1" />
                                  In Progress
                                </Badge>
                              )}
                            </div>
                            <p className="text-sm text-gray-500 mt-2">
                              {stage.status === "completed" 
                                ? `Completed on ${formatDate(stage.date)}` 
                                : stage.status === "pending" 
                                  ? "Pending completion" 
                                  : "Currently in progress"}
                            </p>
                            {stage.status === "completed" && stage.createdBy && (
                              <div className="mt-3 flex items-center gap-2">
                                <Avatar className="h-6 w-6">
                                  <AvatarFallback className="bg-blue-100 text-blue-800 text-xs">
                                    {stage.createdBy.employeeId.substring(0, 2)}
                                  </AvatarFallback>
                                </Avatar>
                                <p className="text-xs text-gray-500">
                                  By: {stage.createdBy.employeeId} ({stage.createdBy.departmentId})
                                </p>
                              </div>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>
            </Tabs>
          </div>
        <DialogFooter className="border-t p-4 bg-gray-50">
          <div className="flex justify-between w-full items-center">
            <div className="flex items-center gap-2">
              <Badge variant="outline" className="bg-blue-50 border-blue-200 text-blue-700 flex items-center gap-1">
                <Icon icon="heroicons:identification" className="h-3.5 w-3.5" />
                ID: {orderData._id}
              </Badge>
              <Badge variant="outline" className="bg-gray-50 border-gray-200 text-gray-700 flex items-center gap-1">
                <Icon icon="heroicons:clock" className="h-3.5 w-3.5" />
                Updated: {formatDate(orderData.updatedAt)}
              </Badge>
            </div>
            <div className="flex gap-3">
              <DialogClose asChild>
                <Button variant="outline" className="rounded-md">
                  <X className="h-4 w-4 mr-2" />
                  Close
                </Button>
              </DialogClose>
              {editMode && (
                <Button onClick={saveChanges} disabled={loading} className="bg-blue-600 hover:bg-blue-700 rounded-md">
                  {loading ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Saving...
                    </>
                  ) : (
                    <>
                      <Check className="mr-2 h-4 w-4" />
                      Save Changes
                    </>
                  )}
                </Button>
              )}
            </div>
          </div>
        </DialogFooter>
        </ScrollArea>

      </DialogContent>
      
      {/* Add Item Modal */}
      <Dialog open={showAddItemModal} onOpenChange={setShowAddItemModal}>
        <DialogContent className="max-w-3xl rounded-lg">
          <DialogHeader>
            <DialogTitle className="text-xl font-bold flex items-center gap-2">
              <ShoppingCart className="h-5 w-5 text-blue-600" />
              Add Items to Order
            </DialogTitle>
            <DialogDescription>
              Search for items to add to this order. Select multiple items if needed.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-500" />
              <Input 
                id="search" 
                placeholder="Search by name or SKU code" 
                value={searchQuery} 
                onChange={(e) => setSearchQuery(e.target.value)} 
                className="pl-10 bg-gray-50"
              />
            </div>
            <div className="flex items-center justify-between text-sm">
              <p className="text-gray-500">
                {selectedItems.length} item{selectedItems.length !== 1 ? 's' : ''} selected
              </p>
              {selectedItems.length > 0 && (
                <Button variant="ghost" size="sm" onClick={() => setSelectedItems([])} className="text-red-600 hover:text-red-700 hover:bg-red-50">
                  <X className="h-3.5 w-3.5 mr-1" />
                  Clear Selection
                </Button>
              )}
            </div>
            <ScrollArea className="h-[350px] border rounded-md">
              {productList && productList.length > 0 ? (
                <div className="grid grid-cols-1 divide-y">
                  {productList
                    .filter((product) => 
                      product.productName?.toLowerCase().includes(searchQuery.toLowerCase()) || 
                      product.skucode?.toLowerCase().includes(searchQuery.toLowerCase())
                    )
                    .map((product) => (
                      <div 
                        key={product._id} 
                        className={`flex items-center justify-between gap-3 p-3 hover:bg-gray-50 cursor-pointer transition-colors ${selectedItems.some(item => item._id === product._id) ? 'bg-blue-50 border-l-4 border-blue-500' : ''}`}
                      >
                        <div className="flex items-center gap-3">
                          <Avatar className="rounded-[8px] h-12 w-12">
                            <AvatarFallback className="bg-blue-100 text-blue-800 font-medium">
                              {product.productName.substring(0, 2).toUpperCase()}
                            </AvatarFallback>
                          </Avatar>
                          <div>
                            <p className="text-sm font-semibold text-gray-900 mb-1">
                              {product.productName}
                            </p>
                            <div className="flex items-center gap-2">
                              <Badge variant="outline" className="bg-gray-100 text-xs px-1.5 py-0">
                                {product.skucode}
                              </Badge>
                              <p className="text-xs text-gray-500">
                                {product.category} • {product.subCategory}
                              </p>
                            </div>
                            <div className="flex items-center gap-4 mt-1">
                              <div className="flex items-center">
                                <p className="text-xs font-medium text-gray-500 mr-1">Price:</p>
                                <p className="text-xs font-semibold text-green-600">
                                  ₹{product.main?.rate || 0}
                                </p>
                              </div>
                              <div className="flex items-center">
                                <p className="text-xs font-medium text-gray-500 mr-1">Stock:</p>
                                <p className="text-xs font-semibold">
                                  {product.main?.quantity || 0}
                                </p>
                              </div>
                            </div>
                          </div>
                        </div>
                        <Button 
                          variant={selectedItems.some(item => item._id === product._id) ? "destructive" : "outline"}
                          size="sm"
                          onClick={(e) => {
                            e.stopPropagation();
                            if (selectedItems.some(item => item._id === product._id)) {
                              setSelectedItems(selectedItems.filter(item => item._id !== product._id));
                            } else {
                              setSelectedItems([...selectedItems, product]);
                            }
                          }}
                          disabled={product.main?.quantity <= 0}
                          className={selectedItems.some(item => item._id === product._id) ? "" : "border-dashed"}
                        >
                          {selectedItems.some(item => item._id === product._id) ? (
                            <>
                              <X className="h-3.5 w-3.5 mr-1" />
                              Remove
                            </>
                          ) : (
                            <>
                              <Plus className="h-3.5 w-3.5 mr-1" />
                              {product.main?.quantity <= 0 ? "Out of Stock" : "Add"}
                            </>
                          )}
                        </Button>
                      </div>
                    ))}
                </div>
              ) : (
                <p className="text-center text-gray-500 py-8">No products available</p>
              )}
              {productList && productList.length > 0 && 
                productList.filter((product) => 
                  product.productName?.toLowerCase().includes(searchQuery.toLowerCase()) || 
                  product.skucode?.toLowerCase().includes(searchQuery.toLowerCase())
                ).length === 0 && (
                  <div className="text-center py-12">
                    <SearchX className="h-12 w-12 mx-auto text-gray-300 mb-3" />
                    <p className="text-gray-500">No products found matching your search</p>
                    <p className="text-gray-400 text-sm mt-1">Try a different search term</p>
                  </div>
                )
              }
            </ScrollArea>
          </div>
          <DialogFooter className="flex justify-between items-center">
            <div>
              {selectedItems.length > 0 && (
                <p className="text-sm text-gray-600">
                  Total value: <span className="font-semibold text-green-600">₹{selectedItems.reduce((total, item) => total + (item.main?.rate || 0), 0).toLocaleString()}</span>
                </p>
              )}
            </div>
            <div className="flex gap-3">
              <Button variant="outline" onClick={() => setShowAddItemModal(false)}>
                Cancel
              </Button>
              <Button 
                onClick={addItemToOrder} 
                disabled={selectedItems.length === 0}
                className="bg-blue-600 hover:bg-blue-700"
              >
                <Plus className="h-4 w-4 mr-1" />
                Add {selectedItems.length} Item{selectedItems.length !== 1 ? 's' : ''} to Order
              </Button>
            </div>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      
      {/* Stage Update Modal */}
      <Dialog open={showStageUpdateModal} onOpenChange={setShowStageUpdateModal}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Update Order Stage</DialogTitle>
            <DialogDescription>
              Select the next stage for this order.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label htmlFor="stage" className="text-sm font-medium mb-2">Select Stage</Label>
              <Select onValueChange={setSelectedStage}>
                <SelectTrigger>
                  <SelectValue placeholder="Select stage" />
                </SelectTrigger>
                <SelectContent className="z-[1000]">
                  {orderData.data.stage
                    .filter(stage => stage.status === "pending")
                    .map((stage, index) => (
                      <SelectItem key={index} value={stage.type}>
                        {stage.type.charAt(0).toUpperCase() + stage.type.slice(1)}
                      </SelectItem>
                    ))}
                </SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowStageUpdateModal(false)}>Cancel</Button>
            <Button onClick={updateOrderStage}>Update Stage</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </Dialog>
  );
};

export default ViewOrder;
