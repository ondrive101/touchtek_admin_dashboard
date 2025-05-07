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
import { revalidatePath } from "next/cache";
import { Button } from "@/components/ui/button";
import { toast } from "react-hot-toast";
import { Search, SearchX } from "lucide-react";
import {
  Loader2,
  Heart,
  AlertCircle,
  CheckCircle2,
  Clock,
  XCircle,
  PauseCircle,
  PlayCircle,
  ArrowLeftRight,
  BoxSelect,
  Truck,
  PackageCheck,
} from "lucide-react";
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
  Truck as TruckIcon,
  Clipboard,
  RefreshCw,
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
  updateSalesOrderStage,
  revalidateCurrentPath,
  deleteCancelReOpenSalesOrder,
} from "@/action/crm/controller";
import {
  Avatar,
  AvatarFallback,
  AvatarGroup,
  AvatarImage,
} from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { motion, AnimatePresence } from "framer-motion";
import { usePathname } from "next/navigation";

import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

const ViewOrder = ({ order, session, productList }) => {
  const pathname = usePathname();
  const [loading, setLoading] = useState(false);
  const [cancelLoading, setCancelLoading] = useState(false);
  const [deleteLoading, setDeleteLoading] = useState(false);
  const [reopenLoading, setReopenLoading] = useState(false);
  const [holdLoading, setHoldLoading] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [showAddItemModal, setShowAddItemModal] = useState(false);

  const [orderData, setOrderData] = useState(order);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedItems, setSelectedItems] = useState([]);

  // Return order specific states
  const [returnReasons] = useState([
    "Defective", "Wrong Item", "Not as Described", "Damaged", "Changed Mind", "Other"
  ]);
  const [returnActions] = useState([
    "Replace", "Refund", "Repair", "Store Credit"
  ]);
  
  // Role-specific modal states
  const [showVerifyModal, setShowVerifyModal] = useState(false);
  const [showPackModal, setShowPackModal] = useState(false);
  const [showDeliverModal, setShowDeliverModal] = useState(false);
  const [showPickupModal, setShowPickupModal] = useState(false);
  const [verifyLoading, setVerifyLoading] = useState(false);
  const [packLoading, setPackLoading] = useState(false);
  const [deliverLoading, setDeliverLoading] = useState(false);
  const [pickupLoading, setPickupLoading] = useState(false);
  const [verifyNotes, setVerifyNotes] = useState("");
  const [packNotes, setPackNotes] = useState("");
  const [deliveryNotes, setDeliveryNotes] = useState("");
  const [pickupNotes, setPickupNotes] = useState("");
  const [deliveryDate, setDeliveryDate] = useState("");
  const [pickupDate, setPickupDate] = useState("");
  const [packingItems, setPackingItems] = useState([]);

  // Check if user belongs to specific teams
  const isPunchingTeam =
    session?.user?.team === "punching" && session?.user?.department === "crm";
  const isVerificationTeam =
    session?.user?.team === "verification" &&
    session?.user?.department === "crm";
  const isPackingTeam =
    session?.user?.team === "packing" && session?.user?.department === "crm";
  const isDeliveryTeam =
    session?.user?.team === "delivery" && session?.user?.department === "crm";
  const isAdminTeam =
    session?.user?.team === "admin" && session?.user?.department === "crm";

  // Check order stage status
  const isPunched =
    orderData.data.stage.find((stage) => stage.type === "punched")?.status ===
    "completed";
  const isVerified =
    orderData.data.stage.find((stage) => stage.type === "verification")
      ?.status === "completed";
  const isPacked =
    orderData.data.stage.find((stage) => stage.type === "packing")?.status ===
    "completed";
  const isDelivered =
    orderData.data.stage.find((stage) => stage.type === "delivery")?.status ===
    "completed";

  useEffect(() => {
    // Initialize packing items from order items
    if (orderData.data.items) {
      setPackingItems(
        orderData.data.items.map((item) => ({
          ...item,
          isPacked: false,
        }))
      );
    }
  }, [orderData.data.items]);

  // Format date to a readable format
  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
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

    setOrderData((prev) => {
      const updatedItems = prev.data.items.map((item) => {
        if (item.itemId === itemId) {
          return {
            ...item,
            quantity: newQuantity,
            totalValue: newQuantity * item.ratePerUnit,
          };
        }
        return item;
      });

      // Calculate new grand total
      const newGrandTotal = updatedItems.reduce(
        (total, item) => total + item.totalValue,
        0
      );

      return {
        ...prev,
        data: {
          ...prev.data,
          items: updatedItems,
          financialSummary: {
            ...prev.data.financialSummary,
            grandTotal: newGrandTotal,
            subtotal: newGrandTotal,
          },
        },
      };
    });

    toast.success("Return item quantity updated");
  };
  
  // Handle return reason update
  const updateReturnReason = (itemId, reason) => {
    setOrderData((prev) => {
      const updatedItems = prev.data.items.map((item) => {
        if (item.itemId === itemId) {
          return {
            ...item,
            returnReason: reason,
          };
        }
        return item;
      });

      return {
        ...prev,
        data: {
          ...prev.data,
          items: updatedItems,
        },
      };
    });

    toast.success("Return reason updated");
  };

  // Handle return action update
  const updateReturnAction = (itemId, action) => {
    setOrderData((prev) => {
      const updatedItems = prev.data.items.map((item) => {
        if (item.itemId === itemId) {
          return {
            ...item,
            returnAction: action,
          };
        }
        return item;
      });

      return {
        ...prev,
        data: {
          ...prev.data,
          items: updatedItems,
        },
      };
    });

    toast.success("Return action updated");
  };
  
  // Handle item notes update
  const updateItemNotes = (itemId, notes) => {
    setOrderData((prev) => {
      const updatedItems = prev.data.items.map((item) => {
        if (item.itemId === itemId) {
          return {
            ...item,
            notes: notes,
          };
        }
        return item;
      });

      return {
        ...prev,
        data: {
          ...prev.data,
          items: updatedItems,
        },
      };
    });

    toast.success("Item notes updated");
  };

  // Handle item removal
  const removeItem = (itemId) => {
    setOrderData((prev) => {
      const updatedItems = prev.data.items.filter(
        (item) => item.itemId !== itemId
      );

      // Calculate new grand total
      const newGrandTotal = updatedItems.reduce(
        (total, item) => total + item.totalValue,
        0
      );

      return {
        ...prev,
        data: {
          ...prev.data,
          items: updatedItems,
          financialSummary: {
            ...prev.data.financialSummary,
            grandTotal: newGrandTotal,
          },
        },
      };
    });

    toast.success("Item removed from order");
  };

  // Handle save changes
  const saveChanges = async () => {
    setLoading(true);
    try {
      // Here you would typically make an API call to update the order
      // For example: const response = await updateReturnOrder(orderData, session);
      
      // Simulating API call for now
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      setLoading(false);
      setEditMode(false);
      toast.success("Return order updated successfully");
      await revalidateCurrentPath(pathname);
    } catch (error) {
      console.error(error);
      toast.error("Failed to update return order");
      setLoading(false);
    }
  };

  //handle modal close and reset
  const handleModalClose = async () => {
    setShowVerifyModal(false);
    setShowPackModal(false);
    setShowDeliverModal(false);
    setVerifyNotes("");
    setPackNotes("");
    setDeliveryNotes("");
    setDeliveryDate("");
    setPackingItems([]);
    await revalidateCurrentPath(pathname);
  };

  // Handle add item to order
  const addItemToOrder = () => {
    if (selectedItems.length === 0) return;

    const newItems = selectedItems.map((item) => ({
      itemId: item._id,
      productName: item.productName,
      skucode: item.skucode,
      category: item.category,
      productCode: item.productCode,
      subCategory: item.subCategory,
      data: item.data,
      ratePerUnit: item.main.rate || 0,
      quantity: 1,
      totalValue: item.main.rate || 0,
      returnReason: "Defective", // Default return reason
      returnAction: "Replace", // Default return action
      notes: "",
    }));

    setOrderData((prev) => {
      // Calculate new grand total
      const newGrandTotal =
        prev.data.financialSummary.grandTotal +
        newItems.reduce((total, item) => total + item.totalValue, 0);

      return {
        ...prev,
        data: {
          ...prev.data,
          items: [...prev.data.items, ...newItems],
          financialSummary: {
            ...prev.data.financialSummary,
            grandTotal: newGrandTotal,
            subtotal: newGrandTotal,
          },
        },
      };
    });

    setShowAddItemModal(false);
    setSelectedItems([]);
    setSearchQuery("");
    toast.success("Items added to return order");
  };

  // Handle verify order
  const verifyOrder = async () => {
    try {
      console.log(orderData);
      const payload = {
        id: orderData._id,
        type: "verification",
        status: "completed",
        note: verifyNotes,
      };

      setVerifyLoading(true);
      const response = await updateSalesOrderStage(
        payload,
        session,
        "/orders/outward"
      );

      if (response.status === "success") {
        toast.success("order updated successfully", {
          autoClose: 1000,
        });

        setVerifyLoading(false);
        setShowVerifyModal(false);
      }
      if (response.status === "fail" || response.status === "error") {
        toast.error(response.message, {
          autoClose: 1000,
        });
        setVerifyLoading(false);
      }
    } catch (error) {
      console.log(error);
      toast.error(error.message, {
        autoClose: 1000,
      });
    }
  };

  // Handle pack order
  const packOrder = async () => {
    try {
      const payload = {
        id: orderData._id,
        type: "packing",
        status: "completed",
        note: packNotes,
      };
      setPackLoading(true);
      const response = await updateSalesOrderStage(
        payload,
        session,
        "/orders/outward"
      );

      if (response.status === "success") {
        toast.success("order updated successfully", {
          autoClose: 1000,
        });

        setPackLoading(false);
        setShowPackModal(false);
      }
      if (response.status === "fail" || response.status === "error") {
        toast.error(response.message, {
          autoClose: 1000,
        });
        setVerifyLoading(false);
      }
    } catch (error) {
      console.log(error);
      toast.error(error.message, {
        autoClose: 1000,
      });
    }
  };

  // Handle deliver order
  const deliverOrder = async () => {
    try {
      const payload = {
        id: orderData._id,
        type: "delivery",
        status: "completed",
        deliveryDate: deliveryDate,
        note: deliveryNotes,
      };
      setDeliverLoading(true);
      const response = await updateSalesOrderStage(
        payload,
        session,
        "/orders/outward"
      );

      if (response.status === "success") {
        toast.success("order updated successfully", {
          autoClose: 1000,
        });

        setDeliverLoading(false);
        setShowDeliverModal(false);
      }
      if (response.status === "fail" || response.status === "error") {
        toast.error(response.message, {
          autoClose: 1000,
        });
        setVerifyLoading(false);
      }
    } catch (error) {
      console.log(error);
      toast.error(error.message, {
        autoClose: 1000,
      });
    }
  };

  // Handle delete order
  const deleteOrder = async () => {
    try {
      const payload = {
        id: orderData._id,
        type: "delete",
      };
      setDeleteLoading(true);
      const response = await deleteCancelReOpenSalesOrder(
        payload,
        session,
        "/orders/outward"
      );

      if (response.status === "success") {
        toast.success("Return order deleted successfully", {
          autoClose: 1000,
        });

        setDeleteLoading(false);
        await revalidateCurrentPath(pathname);
      }
      if (response.status === "fail" || response.status === "error") {
        toast.error(response.message, {
          autoClose: 1000,
        });
        setDeleteLoading(false);
      }
    } catch (error) {
      console.log(error);
      toast.error(error.message, {
        autoClose: 1000,
      });
    }
  };
  
  // Handle cancel order
  const cancelOrder = async () => {
    try {
      const payload = {
        id: orderData._id,
        type: "cancel",
      };
      setCancelLoading(true);
      const response = await deleteCancelReOpenSalesOrder(
        payload,
        session,
        "/orders/outward"
      );

      if (response.status === "success") {
        toast.success("Return order cancelled successfully", {
          autoClose: 1000,
        });

        setCancelLoading(false);
        await revalidateCurrentPath(pathname);
      }
      if (response.status === "fail" || response.status === "error") {
        toast.error(response.message, {
          autoClose: 1000,
        });
        setCancelLoading(false);
      }
    } catch (error) {
      console.log(error);
      toast.error(error.message, {
        autoClose: 1000,
      });
    }
  };
  
  // Handle reopen order
  const reOpenOrder = async () => {
    try {
      const payload = {
        id: orderData._id,
        type: "reopen",
      };
      setReopenLoading(true);
      const response = await deleteCancelReOpenSalesOrder(
        payload,
        session,
        "/orders/outward"
      );

      if (response.status === "success") {
        toast.success("Return order re-opened successfully", {
          autoClose: 1000,
        });

        setReopenLoading(false);
        await revalidateCurrentPath(pathname);
      }
      if (response.status === "fail" || response.status === "error") {
        toast.error(response.message, {
          autoClose: 1000,
        });
        setReopenLoading(false);
      }
    } catch (error) {
      console.log(error);
      toast.error(error.message, {
        autoClose: 1000,
      });
    }
  };
  
  // Handle hold order
  const holdOrder = async () => {
    try {
      const payload = {
        id: orderData._id,
        type: "hold",
      };
      setHoldLoading(true);
      
      // Simulating API call for now
      // const response = await updateOrderStatus(payload, session, "/orders/outward");
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      toast.success("Return order placed on hold", {
        autoClose: 1000,
      });
      
      setHoldLoading(false);
      setOrderData(prev => ({
        ...prev,
        status: "on-hold"
      }));
    } catch (error) {
      console.log(error);
      toast.error(error.message || "Failed to place order on hold", {
        autoClose: 1000,
      });
      setHoldLoading(false);
    }
  };
  
  // Handle pickup procedure
  const handlePickup = async () => {
    try {
      setPickupLoading(true);
      
      // Simulating API call for now
      // const response = await schedulePickup(orderData._id, pickupDate, pickupNotes, session);
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      toast.success("Pickup scheduled successfully", {
        autoClose: 1000,
      });
      
      setPickupLoading(false);
      setShowPickupModal(false);
      
      // Update order status to reflect pickup scheduled
      setOrderData(prev => {
        const updatedStages = [...prev.data.stage];
        const pickupStageIndex = updatedStages.findIndex(stage => stage.type === "pickup");
        
        if (pickupStageIndex >= 0) {
          updatedStages[pickupStageIndex] = {
            ...updatedStages[pickupStageIndex],
            status: "completed",
            date: new Date().toISOString(),
            data: { note: pickupNotes, pickupDate: pickupDate }
          };
        } else {
          updatedStages.push({
            type: "pickup",
            status: "completed",
            date: new Date().toISOString(),
            data: { note: pickupNotes, pickupDate: pickupDate }
          });
        }
        
        return {
          ...prev,
          data: {
            ...prev.data,
            stage: updatedStages
          }
        };
      });
      
    } catch (error) {
      console.log(error);
      toast.error(error.message || "Failed to schedule pickup", {
        autoClose: 1000,
      });
      setPickupLoading(false);
    }
  };

  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm">
          View Order
        </Button>
      </DialogTrigger>
      <DialogContent size="5xl" className="p-0 overflow-hidden">
        <ScrollArea className=" max-h-[85vh] overflow-y-auto">
          {/* Header with gradient background */}
          <div className="bg-gradient-to-r from-purple-600 to-indigo-700 text-white p-6 rounded-t-lg">
            <div className="flex justify-between items-center">
              <div>
                <div className="flex items-center gap-2">
                
                  <h2 className="text-2xl font-bold flex items-center gap-2">
                    View Order
                  </h2>
                </div>
         
              </div>
              <div className="flex flex-wrap gap-2 mr-6 justify-end items-center">
                {/* Return Order Action Buttons */}
                <div className="flex gap-2">
                  {/* Edit Button */}
                  {orderData.status === "in-progress" && (
                    <Button
                      variant="secondary"
                      size="icon"
                      className="bg-white/10 hover:bg-white/20 text-white border-none h-8 w-8 flex items-center justify-center p-0"
                      onClick={() => setEditMode(!editMode)}
                      title={editMode ? "Cancel Edit" : "Edit Return"}
                    >
                      <Edit className="h-4 w-4" />
                    </Button>
                  )}
                  
                  {/* Pickup Button */}
                  {(orderData.status === "in-progress" || orderData.status === "verified") && (
                    <Button
                      variant="secondary"
                      size="icon"
                      className="bg-white/10 hover:bg-white/20 text-white border-none h-8 w-8 flex items-center justify-center p-0"
                      onClick={() => setShowPickupModal(true)}
                      title="Schedule Pickup"
                    >
                      <PackageCheck className="h-4 w-4" />
                    </Button>
                  )}
                  
                  {/* Verify Button */}
                  {(isVerificationTeam || isAdminTeam) && !isVerified && isPunched && (
                    <Button
                      onClick={() => setShowVerifyModal(true)}
                      variant="secondary"
                      size="icon"
                      className="bg-white/10 hover:bg-white/20 text-white border-none h-8 w-8 flex items-center justify-center p-0"
                      title="Verify Return"
                    >
                      <CheckCircle2 className="h-4 w-4" />
                    </Button>
                  )}
                </div>
                
                <div className="flex gap-2">
                  {/* Hold Button */}
                  {holdLoading ? (
                    <Button
                      variant="secondary"
                      size="icon"
                      className="bg-white/10 hover:bg-white/20 text-white border-none h-8 w-8 flex items-center justify-center p-0"
                      disabled
                      title="Holding..."
                    >
                      <Loader2 className="h-4 w-4 animate-spin" />
                    </Button>
                  ) : orderData.status !== "on-hold" && orderData.status !== "cancelled" ? (
                    <Button
                      variant="secondary"
                      size="icon"
                      className="bg-white/10 hover:bg-white/20 text-white border-none h-8 w-8 flex items-center justify-center p-0"
                      onClick={() => holdOrder()}
                      title="Hold Return"
                    >
                      <PauseCircle className="h-4 w-4" />
                    </Button>
                  ) : null}
                  
                  {/* Cancel Button */}
                  {cancelLoading ? (
                    <Button
                      variant="secondary"
                      size="icon"
                      className="bg-white/10 hover:bg-white/20 text-white border-none h-8 w-8 flex items-center justify-center p-0"
                      disabled
                      title="Canceling..."
                    >
                      <Loader2 className="h-4 w-4 animate-spin" />
                    </Button>
                  ) : orderData.status !== "cancelled" ? (
                    <Button
                      variant="secondary"
                      size="icon"
                      className="bg-white/10 hover:bg-white/20 text-white border-none h-8 w-8 flex items-center justify-center p-0"
                      onClick={() => cancelOrder()}
                      title="Cancel Return"
                    >
                      <X className="h-4 w-4" />
                    </Button>
                  ) : null}
                  
                  {/* Reopen Button */}
                  {reopenLoading ? (
                    <Button
                      variant="secondary"
                      size="icon"
                      className="bg-white/10 hover:bg-white/20 text-white border-none h-8 w-8 flex items-center justify-center p-0"
                      disabled
                      title="Reopening..."
                    >
                      <Loader2 className="h-4 w-4 animate-spin" />
                    </Button>
                  ) : (orderData.status === "cancelled" || orderData.status === "on-hold" || orderData.status === "completed") ? (
                    <Button
                      variant="secondary"
                      size="icon"
                      className="bg-white/10 hover:bg-white/20 text-white border-none h-8 w-8 flex items-center justify-center p-0"
                      onClick={() => reOpenOrder()}
                      title="Reopen Return"
                    >
                      <RefreshCw className="h-4 w-4" />
                    </Button>
                  ) : null}
                  
                  {/* Delete Button */}
                  {deleteLoading ? (
                    <Button
                      variant="secondary"
                      size="icon"
                      className="bg-white/10 hover:bg-white/20 text-white border-none h-8 w-8 flex items-center justify-center p-0"
                      disabled
                      title="Deleting..."
                    >
                      <Loader2 className="h-4 w-4 animate-spin" />
                    </Button>
                  ) : (
                    <Button
                      variant="secondary"
                      size="icon"
                      className="bg-red-500/20 hover:bg-red-500/30 text-white border-none h-8 w-8 flex items-center justify-center p-0"
                      onClick={() => deleteOrder()}
                      title="Delete"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  )}
                </div>
              </div>
            </div>
          </div>
          <div className="p-6 bg-white">
            <Tabs defaultValue="details" className="w-full">
              <TabsList className="mb-6 bg-gray-100 p-1 rounded-lg">
                <TabsTrigger
                  value="details"
                  className="rounded-md data-[state=active]:bg-white data-[state=active]:shadow-sm"
                >
                  <FileText className="h-4 w-4 mr-2" />
                  Order Details
                </TabsTrigger>
                <TabsTrigger
                  value="items"
                  className="rounded-md data-[state=active]:bg-white data-[state=active]:shadow-sm"
                >
                  <Package className="h-4 w-4 mr-2" />
                  Items
                </TabsTrigger>
                <TabsTrigger
                  value="timeline"
                  className="rounded-md data-[state=active]:bg-white data-[state=active]:shadow-sm"
                >
                  <Clock className="h-4 w-4 mr-2" />
                  Timeline
                </TabsTrigger>
              </TabsList>

              <TabsContent value="details" className="mt-2">
                {/* Hero section with order summary */}
                <div className="relative overflow-hidden rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 text-white p-6 mb-6">
                  <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full -translate-y-1/2 translate-x-1/4 blur-2xl"></div>
                  <div className="absolute bottom-0 left-0 w-32 h-32 bg-white/10 rounded-full translate-y-1/2 -translate-x-1/4 blur-xl"></div>
                  
                  <div className="relative z-10 flex justify-between items-start">
                    <div>
                      <h3 className="text-xl font-bold flex items-center gap-2 mb-2">
                        <Icon icon="heroicons:document-text" className="h-5 w-5 text-indigo-200" />
                        Return Order #{orderData.orderCode}
                      </h3>
                      <div className="flex flex-wrap items-center gap-4 text-indigo-100 text-sm mt-2">
                        <div className="flex items-center gap-1">
                          <Icon icon="heroicons:calendar" className="h-4 w-4" />
                          <span>{formatDate(orderData.createdAt)}</span>
                        </div>
                        <div className="flex items-center gap-1">
                          <Icon icon="heroicons:currency-rupee" className="h-4 w-4" />
                          <span>{orderData.data.financialSummary.currency} {orderData.data.financialSummary.grandTotal.toLocaleString()}</span>
                        </div>
                        <div className="flex items-center gap-1">
                          <Icon icon="heroicons:shopping-bag" className="h-4 w-4" />
                          <span>{orderData.data.items.length} items</span>
                        </div>
                      </div>
                    </div>
                    <div className="flex flex-col items-end">
                      <Badge className="bg-white/20 text-white border-none mb-2">
                        {orderData.status.toUpperCase()}
                      </Badge>
                      <p className="text-xs text-indigo-200">Series: {orderData.orderSeries}</p>
                    </div>
                  </div>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Customer Information - Card with animation */}
                  <div className="group">
                    <Card className="overflow-hidden border-none shadow-md hover:shadow-lg transition-all duration-300 h-full transform group-hover:scale-[1.01]">
                      <CardHeader className="bg-gradient-to-r from-blue-500 to-blue-600 pb-3">
                        <CardTitle className="text-md font-medium flex items-center gap-2 text-white">
                          <Icon
                            icon="heroicons:user-circle"
                            className="h-5 w-5 text-blue-100"
                          />
                          Customer Information
                        </CardTitle>
                      </CardHeader>
                      <CardContent className="pt-5 pb-1">
                        <div className="space-y-4">
                          <div className="flex items-center gap-4 p-3 rounded-xl bg-gradient-to-r from-blue-50 to-blue-100 hover:from-blue-100 hover:to-blue-200 transition-colors duration-300 transform hover:scale-[1.02]">
                            <div className="bg-white p-3 rounded-full shadow-sm">
                              <Icon icon="heroicons:user" className="h-6 w-6 text-blue-600" />
                            </div>
                            <div className="flex-1">
                              <p className="text-xs font-medium text-blue-500 uppercase tracking-wider">Customer Name</p>
                              <p className="text-base font-semibold text-gray-800">{orderData.data.customer.name}</p>
                            </div>
                          </div>
                          
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                            <div className="flex items-center gap-3 p-3 rounded-xl bg-blue-50 hover:bg-blue-100 transition-colors duration-300 transform hover:scale-[1.02]">
                              <div className="bg-white p-2 rounded-full shadow-sm">
                                <Icon icon="heroicons:envelope" className="h-5 w-5 text-blue-600" />
                              </div>
                              <div>
                                <p className="text-xs font-medium text-blue-500">Email</p>
                                <p className="text-sm text-gray-800 truncate max-w-[140px]">{orderData.data.customer.email || 'N/A'}</p>
                              </div>
                            </div>
                            
                            <div className="flex items-center gap-3 p-3 rounded-xl bg-blue-50 hover:bg-blue-100 transition-colors duration-300 transform hover:scale-[1.02]">
                              <div className="bg-white p-2 rounded-full shadow-sm">
                                <Icon icon="heroicons:phone" className="h-5 w-5 text-blue-600" />
                              </div>
                              <div>
                                <p className="text-xs font-medium text-blue-500">Phone</p>
                                <p className="text-sm text-gray-800">{orderData.data.customer.contactNumber}</p>
                              </div>
                            </div>
                          </div>
                          
                          <div className="flex items-start gap-3 p-3 rounded-xl bg-blue-50 hover:bg-blue-100 transition-colors duration-300 transform hover:scale-[1.02]">
                            <div className="bg-white p-2 rounded-full shadow-sm mt-1">
                              <Icon icon="heroicons:map-pin" className="h-5 w-5 text-blue-600" />
                            </div>
                            <div>
                              <p className="text-xs font-medium text-blue-500">Address</p>
                              <p className="text-sm text-gray-800">{orderData.data.customer.address || 'No address provided'}</p>
                            </div>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  </div>

                  {/* Order Information - Card with animation */}
                  <div className="group">
                    <Card className="overflow-hidden border-none shadow-md hover:shadow-lg transition-all duration-300 h-full transform group-hover:scale-[1.01]">
                      <CardHeader className="bg-gradient-to-r from-purple-500 to-purple-600 pb-3">
                        <CardTitle className="text-md font-medium flex items-center gap-2 text-white">
                          <Icon
                            icon="heroicons:clipboard-document-list"
                            className="h-5 w-5 text-purple-100"
                          />
                          Order Details
                        </CardTitle>
                      </CardHeader>
                      <CardContent className="pt-5 pb-1">
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                          <div className="flex flex-col gap-3 p-4 rounded-xl bg-gradient-to-br from-purple-50 to-purple-100 hover:from-purple-100 hover:to-purple-200 transition-colors duration-300 transform hover:scale-[1.02]">
                            <div className="flex items-center justify-between">
                              <div className="flex items-center gap-2">
                                <div className="bg-white p-2 rounded-full shadow-sm">
                                  <Icon icon="heroicons:tag" className="h-5 w-5 text-purple-600" />
                                </div>
                                <p className="text-xs font-medium text-purple-500">Order Type</p>
                              </div>
                              <Badge className="bg-purple-200 text-purple-700 hover:bg-purple-300">
                                {orderData.data.orderType}
                              </Badge>
                            </div>
                            <div className="flex items-center justify-between mt-1">
                              <div className="flex items-center gap-2">
                                <div className="bg-white p-2 rounded-full shadow-sm">
                                  <Icon icon="heroicons:credit-card" className="h-5 w-5 text-purple-600" />
                                </div>
                                <p className="text-xs font-medium text-purple-500">Payment</p>
                              </div>
                              <Badge className="bg-green-100 text-green-700 hover:bg-green-200">
                                {orderData.data.payment}
                              </Badge>
                            </div>
                          </div>
                          
                          <div className="flex flex-col gap-3 p-4 rounded-xl bg-gradient-to-br from-purple-50 to-purple-100 hover:from-purple-100 hover:to-purple-200 transition-colors duration-300 transform hover:scale-[1.02]">
                            <div className="flex items-center gap-2">
                              <div className="bg-white p-2 rounded-full shadow-sm">
                                <Icon icon="heroicons:hashtag" className="h-5 w-5 text-purple-600" />
                              </div>
                              <div>
                                <p className="text-xs font-medium text-purple-500">Order Series</p>
                                <p className="text-sm font-semibold text-gray-800">{orderData.orderSeries}</p>
                              </div>
                            </div>
                          
                          </div>
                        </div>
                        
                        {/* Financial summary with animation */}
                        <div className="mt-5 p-4 rounded-xl bg-gradient-to-r from-green-50 to-emerald-100 hover:from-green-100 hover:to-emerald-200 transition-all duration-300 transform hover:scale-[1.02]">
                          <div className="flex items-center justify-between mb-3">
                            <h4 className="text-sm font-semibold text-emerald-700 flex items-center gap-1">
                              <Icon icon="heroicons:currency-rupee" className="h-4 w-4" />
                              Financial Summary
                            </h4>
                            <Badge className="bg-emerald-200 text-emerald-700 hover:bg-emerald-300">
                              {orderData.data.financialSummary.currency}
                            </Badge>
                          </div>
                          <div className="grid grid-cols-2 gap-3">
                            <div className="bg-white/60 p-3 rounded-lg">
                              <p className="text-xs text-emerald-600 font-medium">Total Items</p>
                              <p className="text-lg font-bold text-emerald-800">{orderData.data.items.length}</p>
                            </div>
                            <div className="bg-white/60 p-3 rounded-lg">
                              <p className="text-xs text-emerald-600 font-medium">Grand Total</p>
                              <p className="text-lg font-bold text-emerald-800">
                                {orderData.data.financialSummary.grandTotal.toLocaleString()}
                              </p>
                            </div>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  </div>
                </div>
                
                {/* Timeline section */}
                <div className="mt-6">
                  <Card className="overflow-hidden border-none shadow-md hover:shadow-lg transition-all duration-300">
                    <CardHeader className="bg-gradient-to-r from-amber-500 to-amber-600 pb-3">
                      <CardTitle className="text-md font-medium flex items-center gap-2 text-white">
                        <Icon
                          icon="heroicons:clock"
                          className="h-5 w-5 text-amber-100"
                        />
                        Pickup and Delivery Timeline
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="pt-5 pb-3">
                      <div className="flex items-center justify-between mb-4 px-2">
                        <div className="flex items-center gap-2">
                          <Badge className="bg-amber-100 text-amber-700 hover:bg-amber-200">
                            <Icon icon="heroicons:calendar" className="h-3.5 w-3.5 mr-1" />
                            Created: {formatDate(orderData.createdAt)}
                          </Badge>
                        </div>
                        <Badge className="bg-blue-100 text-blue-700 hover:bg-blue-200">
                          <Icon icon="heroicons:clock" className="h-3.5 w-3.5 mr-1" />
                          Updated: {formatDate(orderData.updatedAt)}
                        </Badge>
                      </div>
                      
                      <div className="relative pl-8 space-y-6 before:absolute before:left-4 before:top-0 before:bottom-0 before:w-0.5 before:bg-gradient-to-b before:from-amber-300 before:to-amber-100">
                        {orderData.data.stage.slice(0, 3).map((stage, index) => (
                          <div key={index} className="relative">
                            <div className="absolute left-[-30px] top-0 h-6 w-6 rounded-full flex items-center justify-center">
                              {stage.status === "completed" ? (
                                <div className="h-6 w-6 rounded-full bg-green-500 flex items-center justify-center shadow-md">
                                  <CheckCircle2 className="h-4 w-4 text-white" />
                                </div>
                              ) : stage.status === "pending" ? (
                                <div className="h-6 w-6 rounded-full bg-amber-400 flex items-center justify-center shadow-md">
                                  <Clock className="h-4 w-4 text-white" />
                                </div>
                              ) : (
                                <div className="h-6 w-6 rounded-full bg-blue-500 flex items-center justify-center shadow-md">
                                  <Clock className="h-4 w-4 text-white" />
                                </div>
                              )}
                            </div>
                            <div className="bg-gradient-to-r from-gray-50 to-white p-3 rounded-lg shadow-sm hover:shadow-md transition-all duration-300 transform hover:translate-x-1">
                              <div className="flex justify-between items-start">
                                <p className="text-sm font-semibold capitalize text-gray-800">
                                  {stage.type}
                                </p>
                                {stage.status === "completed" ? (
                                  <Badge className="bg-green-100 text-green-800 hover:bg-green-200">
                                    <CheckCircle2 className="h-3 w-3 mr-1" />
                                    Completed
                                  </Badge>
                                ) : stage.status === "pending" ? (
                                  <Badge className="bg-amber-100 text-amber-800 hover:bg-amber-200">
                                    <Clock className="h-3 w-3 mr-1" />
                                    Pending
                                  </Badge>
                                ) : (
                                  <Badge className="bg-blue-100 text-blue-800 hover:bg-blue-200">
                                    <Clock className="h-3 w-3 mr-1" />
                                    In Progress
                                  </Badge>
                                )}
                              </div>
                              <p className="text-xs text-gray-500 mt-1">
                                {stage.status === "completed"
                                  ? `Completed on ${formatDate(stage.date)}`
                                  : stage.status === "pending"
                                  ? "Pending completion"
                                  : "Currently in progress"}
                              </p>
                            </div>
                          </div>
                        ))}
                      </div>
                    </CardContent>
                  </Card>
                </div>
              </TabsContent>

              <TabsContent value="items" className="mt-2">
                <Card className="overflow-hidden border-none shadow-sm hover:shadow-md transition-shadow duration-200">
                  <CardHeader className="bg-indigo-50 pb-2 flex flex-row justify-between items-center">
                    <CardTitle className="text-md font-medium flex items-center gap-2">
                      <Icon
                        icon="heroicons:shopping-bag"
                        className="h-5 w-5 text-indigo-600"
                      />
                      Order Items
                    </CardTitle>
                    {editMode && (
                      <Button
                        size="icon"
                        onClick={() => setShowAddItemModal(true)}
                        className="bg-indigo-600 hover:bg-indigo-700 text-white h-8 w-8"
                        title="Add Item"
                      >
                        <Plus className="h-4 w-4" />
                      </Button>
                    )}
                  </CardHeader>
                  <CardContent className="pt-4">
                    <div className="space-y-4">
                      {orderData.data.items.map((item, index) => (
                        <div
                          key={item.itemId}
                          className="border rounded-lg p-4 hover:shadow-sm transition-all duration-200 bg-white"
                        >
                          <div className="flex justify-between items-start">
                            <div className="flex items-start gap-4">
                              <Avatar className="rounded-[8px] h-16 w-16 border-2 border-purple-100">
                                <AvatarFallback className="bg-purple-100 text-purple-800 text-lg font-bold">
                                  {item.productName
                                    .substring(0, 2)
                                    .toUpperCase()}
                                </AvatarFallback>
                              </Avatar>
                              <div>
                                <p className="text-base font-semibold text-gray-900 mb-1">
                                  {item.productName}
                                </p>
                                <div className="flex flex-wrap items-center gap-2 mb-2">
                                  <Badge
                                    variant="outline"
                                    className="bg-gray-100 text-gray-800 hover:bg-gray-100"
                                  >
                                    {item.skucode}
                                  </Badge>
                                  <Badge className="bg-blue-100 text-blue-800 hover:bg-blue-100">
                                    {item.category}
                                  </Badge>
                                  <Badge className="bg-purple-100 text-purple-800 hover:bg-purple-100">
                                    {item.subCategory}
                                  </Badge>
                                  {item.data.filter(
                                    (data) => data.type === "Chargers"
                                  )[0]?.data.cableType && (
                                    <Badge className="bg-green-100 text-green-800 hover:bg-green-100">
                                      {
                                        item.data.filter(
                                          (data) => data.type === "Chargers"
                                        )[0].data.cableType
                                      }
                                    </Badge>
                                  )}
                                </div>
                                <div className="flex flex-wrap items-center gap-4 mt-3">
                                  <div className="flex items-center">
                                    <p className="text-xs font-medium text-gray-500 mr-1">
                                      Price:
                                    </p>
                                    <p className="text-sm font-semibold text-green-600">
                                      {orderData.data.financialSummary.currency}{" "}
                                      {item.ratePerUnit}
                                    </p>
                                  </div>
                                  <div className="flex items-center">
                                    <p className="text-xs font-medium text-gray-500 mr-1">
                                      Total:
                                    </p>
                                    <p className="text-sm font-semibold text-blue-600">
                                      {orderData.data.financialSummary.currency}{" "}
                                      {item.totalValue}
                                    </p>
                                  </div>
                                </div>
                              </div>
                            </div>

                            <div className="flex flex-col items-end gap-2">
                              {/* Quantity Controls */}
                              <div className="flex items-center gap-2">
                                {editMode ? (
                                  <div className="flex items-center bg-gray-100 rounded-lg p-1">
                                    <Button
                                      variant="ghost"
                                      size="icon"
                                      className="h-8 w-8 rounded-l-lg"
                                      onClick={() =>
                                        updateItemQuantity(
                                          item.itemId,
                                          (item.quantity || 1) - 1
                                        )
                                      }
                                      disabled={(item.quantity || 1) <= 1}
                                    >
                                      <Minus className="h-3 w-3" />
                                    </Button>
                                    <span className="w-8 text-center font-medium">
                                      {item.quantity || 1}
                                    </span>
                                    <Button
                                      variant="ghost"
                                      size="icon"
                                      className="h-8 w-8 rounded-r-lg"
                                      onClick={() =>
                                        updateItemQuantity(
                                          item.itemId,
                                          (item.quantity || 1) + 1
                                        )
                                      }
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
                                    Qty: {item.quantity || 1}
                                  </Badge>
                                )}
                              </div>
                            </div>
                          </div>
                          
                          {/* Return specific information */}
                          <div className="mt-4 pt-3 border-t border-dashed border-gray-200">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                              {/* Return Reason */}
                              <div>
                                <Label className="text-xs font-medium text-gray-500 mb-1">
                                  Return Reason
                                </Label>
                                {editMode ? (
                                  <Select
                                    value={item.returnReason || "Defective"}
                                    onValueChange={(value) => updateReturnReason(item.itemId, value)}
                                  >
                                    <SelectTrigger className="w-full h-9 text-sm">
                                      <SelectValue placeholder="Select reason" />
                                    </SelectTrigger>
                                    <SelectContent>
                                      {returnReasons.map((reason) => (
                                        <SelectItem key={reason} value={reason}>
                                          {reason}
                                        </SelectItem>
                                      ))}
                                    </SelectContent>
                                  </Select>
                                ) : (
                                  <p className="text-sm font-medium">
                                    {item.returnReason || "Defective"}
                                  </p>
                                )}
                              </div>
                              
                              {/* Return Action */}
                              <div>
                                <Label className="text-xs font-medium text-gray-500 mb-1">
                                  Return Action
                                </Label>
                                {editMode ? (
                                  <Select
                                    value={item.returnAction || "Replace"}
                                    onValueChange={(value) => updateReturnAction(item.itemId, value)}
                                  >
                                    <SelectTrigger className="w-full h-9 text-sm">
                                      <SelectValue placeholder="Select action" />
                                    </SelectTrigger>
                                    <SelectContent>
                                      {returnActions.map((action) => (
                                        <SelectItem key={action} value={action}>
                                          {action}
                                        </SelectItem>
                                      ))}
                                    </SelectContent>
                                  </Select>
                                ) : (
                                  <p className="text-sm font-medium">
                                    {item.returnAction || "Replace"}
                                  </p>
                                )}
                              </div>
                              
                              {/* Notes */}
                              <div className="md:col-span-2">
                                <Label className="text-xs font-medium text-gray-500 mb-1">
                                  Notes
                                </Label>
                                {editMode ? (
                                  <Textarea
                                    value={item.notes || ""}
                                    onChange={(e) => updateItemNotes(item.itemId, e.target.value)}
                                    placeholder="Add notes about this return item"
                                    className="text-sm min-h-[60px] resize-none"
                                  />
                                ) : (
                                  <p className="text-sm text-gray-700">
                                    {item.notes || "No notes provided"}
                                  </p>
                                )}
                              </div>
                            </div>
                          </div>
                        </div>
                      ))}
                      {orderData.data.items.length === 0 && (
                        <div className="text-center py-12 border rounded-lg">
                          <Package className="h-12 w-12 mx-auto text-gray-300 mb-3" />
                          <p className="text-gray-500">
                            No items in this order
                          </p>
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
                      <Icon
                        icon="heroicons:clock"
                        className="h-5 w-5 text-amber-600"
                      />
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
                              <p className="text-base font-semibold capitalize">
                                {stage.type}
                              </p>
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
                            {stage.status === "completed" &&
                              stage.createdBy && (
                                <div className="mt-3 flex items-center gap-2">
                                  <Avatar className="h-6 w-6">
                                    <AvatarFallback className="bg-blue-100 text-blue-800 text-xs">
                                      {stage.createdBy.employeeId.substring(
                                        0,
                                        2
                                      )}
                                    </AvatarFallback>
                                  </Avatar>
                                  <p className="text-xs text-gray-500">
                                    By: {stage.createdBy.employeeId} (
                                    {stage.createdBy.departmentId})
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
                <Badge
                  variant="outline"
                  className="bg-blue-50 border-blue-200 text-blue-700 flex items-center gap-1"
                >
                  <Icon
                    icon="heroicons:identification"
                    className="h-3.5 w-3.5"
                  />
                  ID: {orderData._id}
                </Badge>
                <Badge
                  variant="outline"
                  className="bg-gray-50 border-gray-200 text-gray-700 flex items-center gap-1"
                >
                  <Icon icon="heroicons:clock" className="h-3.5 w-3.5" />
                  Updated: {formatDate(orderData.updatedAt)}
                </Badge>
              </div>
              <div className="flex gap-3">
                <DialogClose asChild>
                  <Button
                    variant="outline"
                    className="rounded-md"
                    onClick={handleModalClose}
                  >
                    <X className="h-4 w-4 mr-2" />
                    Close
                  </Button>
                </DialogClose>
                {editMode && (
                  <Button
                    onClick={saveChanges}
                    disabled={loading}
                    className="bg-blue-600 hover:bg-blue-700 rounded-md"
                  >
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
              Search for items to add to this order. Select multiple items if
              needed.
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
                {selectedItems.length} item
                {selectedItems.length !== 1 ? "s" : ""} selected
              </p>
              {selectedItems.length > 0 && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setSelectedItems([])}
                  className="text-red-600 hover:text-red-700 hover:bg-red-50"
                >
                  <X className="h-3.5 w-3.5 mr-1" />
                  Clear Selection
                </Button>
              )}
            </div>
            <ScrollArea className="h-[350px] border rounded-md">
              {productList && productList.length > 0 ? (
                <div className="grid grid-cols-1 divide-y">
                  {productList
                    .filter(
                      (product) =>
                        product.productName
                          ?.toLowerCase()
                          .includes(searchQuery.toLowerCase()) ||
                        product.skucode
                          ?.toLowerCase()
                          .includes(searchQuery.toLowerCase())
                    )
                    .map((product) => (
                      <div
                        key={product._id}
                        className={`flex items-center justify-between gap-3 p-3 hover:bg-gray-50 cursor-pointer transition-colors ${
                          selectedItems.some((item) => item._id === product._id)
                            ? "bg-blue-50 border-l-4 border-blue-500"
                            : ""
                        }`}
                      >
                        <div className="flex items-center gap-3">
                          <Avatar className="rounded-[8px] h-12 w-12">
                            <AvatarFallback className="bg-blue-100 text-blue-800 font-medium">
                              {product.productName
                                .substring(0, 2)
                                .toUpperCase()}
                            </AvatarFallback>
                          </Avatar>
                          <div>
                            <p className="text-sm font-semibold text-gray-900 mb-1">
                              {product.productName}
                            </p>
                            <div className="flex items-center gap-2">
                              <Badge
                                variant="outline"
                                className="bg-gray-100 text-xs px-1.5 py-0"
                              >
                                {product.skucode}
                              </Badge>
                              <p className="text-xs text-gray-500">
                                {product.category} • {product.subCategory}
                              </p>
                            </div>
                            <div className="flex items-center gap-4 mt-1">
                              <div className="flex items-center">
                                <p className="text-xs font-medium text-gray-500 mr-1">
                                  Price:
                                </p>
                                <p className="text-xs font-semibold text-green-600">
                                  ₹{product.main?.rate || 0}
                                </p>
                              </div>
                              <div className="flex items-center">
                                <p className="text-xs font-medium text-gray-500 mr-1">
                                  Stock:
                                </p>
                                <p className="text-xs font-semibold">
                                  {product.main?.quantity || 0}
                                </p>
                              </div>
                            </div>
                          </div>
                        </div>
                        <Button
                          variant={
                            selectedItems.some(
                              (item) => item._id === product._id
                            )
                              ? "destructive"
                              : "outline"
                          }
                          size="sm"
                          onClick={(e) => {
                            e.stopPropagation();
                            if (
                              selectedItems.some(
                                (item) => item._id === product._id
                              )
                            ) {
                              setSelectedItems(
                                selectedItems.filter(
                                  (item) => item._id !== product._id
                                )
                              );
                            } else {
                              setSelectedItems([...selectedItems, product]);
                            }
                          }}
                          disabled={product.main?.quantity <= 0}
                          className={
                            selectedItems.some(
                              (item) => item._id === product._id
                            )
                              ? ""
                              : "border-dashed"
                          }
                        >
                          {selectedItems.some(
                            (item) => item._id === product._id
                          ) ? (
                            <>
                              <X className="h-3.5 w-3.5 mr-1" />
                              Remove
                            </>
                          ) : (
                            <>
                              <Plus className="h-3.5 w-3.5 mr-1" />
                              {product.main?.quantity <= 0
                                ? "Out of Stock"
                                : "Add"}
                            </>
                          )}
                        </Button>
                      </div>
                    ))}
                </div>
              ) : (
                <p className="text-center text-gray-500 py-8">
                  No products available
                </p>
              )}
              {productList &&
                productList.length > 0 &&
                productList.filter(
                  (product) =>
                    product.productName
                      ?.toLowerCase()
                      .includes(searchQuery.toLowerCase()) ||
                    product.skucode
                      ?.toLowerCase()
                      .includes(searchQuery.toLowerCase())
                ).length === 0 && (
                  <div className="text-center py-12">
                    <SearchX className="h-12 w-12 mx-auto text-gray-300 mb-3" />
                    <p className="text-gray-500">
                      No products found matching your search
                    </p>
                    <p className="text-gray-400 text-sm mt-1">
                      Try a different search term
                    </p>
                  </div>
                )}
            </ScrollArea>
          </div>
          <DialogFooter className="flex justify-between items-center">
            <div>
              {selectedItems.length > 0 && (
                <p className="text-sm text-gray-600">
                  Total value:{" "}
                  <span className="font-semibold text-green-600">
                    ₹
                    {selectedItems
                      .reduce(
                        (total, item) => total + (item.main?.rate || 0),
                        0
                      )
                      .toLocaleString()}
                  </span>
                </p>
              )}
            </div>
            <div className="flex gap-3">
              <Button
                variant="outline"
                onClick={() => setShowAddItemModal(false)}
              >
                Cancel
              </Button>
              <Button
                onClick={addItemToOrder}
                disabled={selectedItems.length === 0}
                className="bg-blue-600 hover:bg-blue-700"
              >
                <Plus className="h-4 w-4 mr-1" />
                Add {selectedItems.length} Item
                {selectedItems.length !== 1 ? "s" : ""} to Order
              </Button>
            </div>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Verify Order Modal */}
      <Dialog open={showVerifyModal} onOpenChange={setShowVerifyModal}>
        <DialogContent className="max-w-5xl rounded-lg">
          <ScrollArea className=" max-h-[60vh] overflow-y-auto p-4">
            <DialogHeader>
              <DialogTitle className="text-xl font-bold flex items-center gap-2">
                <CheckCircle2 className="h-5 w-5 text-blue-600" />
                Verify Order #{orderData.orderCode}
              </DialogTitle>
              <DialogDescription>
                Please verify customer details and order items before
                proceeding.
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-6 mt-2">
              {/* Customer Verification Section */}
              <div className="border rounded-lg overflow-hidden">
                <div className="bg-blue-50 p-3 border-b">
                  <h3 className="font-medium">Customer Verification</h3>
                </div>
                <div className="p-4 space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label className="text-sm text-gray-500">
                        Customer Name
                      </Label>
                      <div className="font-medium">
                        {orderData.data.customer.name}
                      </div>
                    </div>
                    <div>
                      <Label className="text-sm text-gray-500">
                        Contact Number
                      </Label>
                      <div className="font-medium">
                        {orderData.data.customer.contactNumber}
                      </div>
                    </div>
                    <div>
                      <Label className="text-sm text-gray-500">Email</Label>
                      <div className="font-medium">
                        {orderData.data.customer.email}
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Order Items Verification */}
              <div className="border rounded-lg overflow-hidden">
                <div className="bg-blue-50 p-3 border-b">
                  <h3 className="font-medium">Order Items Verification</h3>
                </div>
                <div className="p-4">
                  <ScrollArea className="h-[200px]">
                    <div className="space-y-3">
                      {orderData.data.items.map((item, index) => (
                        <div
                          key={item.itemId}
                          className="flex justify-between items-center border-b pb-3"
                        >
                          <div className="flex items-center gap-3">
                            <span className="bg-blue-100 text-blue-800 w-6 h-6 rounded-full flex items-center justify-center text-sm font-medium">
                              {index + 1}
                            </span>
                            <div>
                              <p className="font-medium">{item.productName}</p>
                              <p className="text-sm text-gray-500">
                                {item.skucode} • Qty: {item.quantitySelected}
                              </p>
                            </div>
                          </div>
                          <div className="text-right">
                            <p className="font-medium">
                              {orderData.data.financialSummary.currency}{" "}
                              {item.totalValue}
                            </p>
                            <p className="text-sm text-gray-500">
                              @{item.ratePerUnit} each
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </ScrollArea>
                  <div className="mt-4 flex justify-between border-t pt-3">
                    <span className="font-medium">Total Amount:</span>
                    <span className="font-bold text-blue-700">
                      {orderData.data.financialSummary.currency}{" "}
                      {orderData.data.financialSummary.grandTotal}
                    </span>
                  </div>
                </div>
              </div>

              {/* Verification Notes */}
              <div>
                <Label htmlFor="verifyNotes" className="text-sm font-medium">
                  Verification Notes
                </Label>
                <Textarea
                  id="verifyNotes"
                  placeholder="Add any notes regarding the verification process"
                  value={verifyNotes}
                  onChange={(e) => setVerifyNotes(e.target.value)}
                  className="mt-1"
                />
              </div>
            </div>
            <DialogFooter className="mt-6 mb-4">
              <Button
                variant="outline"
                onClick={() => setShowVerifyModal(false)}
              >
                Cancel
              </Button>
              <Button
                onClick={verifyOrder}
                disabled={verifyLoading}
                className="bg-blue-600 hover:bg-blue-700"
              >
                {verifyLoading ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Verifying...
                  </>
                ) : (
                  <>
                    <CheckCircle2 className="mr-2 h-4 w-4" />
                    Confirm Verification
                  </>
                )}
              </Button>
            </DialogFooter>
          </ScrollArea>
        </DialogContent>
      </Dialog>

      {/* Pack Order Modal */}
      <Dialog open={showPackModal} onOpenChange={setShowPackModal}>
        <DialogContent className="max-w-xl">
          <DialogHeader>
            <DialogTitle className="text-xl font-bold flex items-center gap-2">
              <Package className="h-5 w-5 text-purple-600" />
              Pack Order #{orderData.orderCode}
            </DialogTitle>
            <DialogDescription>
              Confirm that all items are packed correctly before proceeding.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-6">
            {/* Packing Checklist */}
            <div className="border rounded-lg overflow-hidden">
              <div className="bg-purple-50 p-3 border-b">
                <h3 className="font-medium">Packing Checklist</h3>
              </div>
              <div className="p-4">
                <ScrollArea className="h-[200px]">
                  <div className="space-y-3">
                    {packingItems.map((item, index) => (
                      <div
                        key={item.itemId}
                        className="flex justify-between items-center border-b pb-3"
                      >
                        <div className="flex items-center gap-3">
                          <div className="flex items-center h-6">
                            <input
                              type="checkbox"
                              id={`pack-item-${item.itemId}`}
                              checked={item.isPacked}
                              onChange={() => {
                                setPackingItems(
                                  packingItems.map((i) =>
                                    i.itemId === item.itemId
                                      ? { ...i, isPacked: !i.isPacked }
                                      : i
                                  )
                                );
                              }}
                              className="h-4 w-4 text-purple-600 rounded"
                            />
                          </div>
                          <div>
                            <label
                              htmlFor={`pack-item-${item.itemId}`}
                              className="font-medium cursor-pointer"
                            >
                              {item.productName}
                            </label>
                            <p className="text-sm text-gray-500">
                              {item.skucode} • Qty: {item.quantitySelected}
                            </p>
                          </div>
                        </div>
                        <Badge
                          className={
                            item.isPacked
                              ? "bg-green-100 text-green-800"
                              : "bg-gray-100 text-gray-800"
                          }
                        >
                          {item.isPacked ? "Packed" : "Not Packed"}
                        </Badge>
                      </div>
                    ))}
                  </div>
                </ScrollArea>
                <div className="mt-4 flex justify-between border-t pt-3">
                  <span className="font-medium">Packing Progress:</span>
                  <span className="font-bold text-purple-700">
                    {packingItems.filter((item) => item.isPacked).length} of{" "}
                    {packingItems.length} items
                  </span>
                </div>
              </div>
            </div>

            {/* Packing Notes */}
            <div>
              <Label htmlFor="packNotes" className="text-sm font-medium">
                Packing Notes
              </Label>
              <Textarea
                id="packNotes"
                placeholder="Add any notes regarding the packing process"
                value={packNotes}
                onChange={(e) => setPackNotes(e.target.value)}
                className="mt-1"
              />
            </div>
          </div>
          <DialogFooter className="mt-6">
            <Button variant="outline" onClick={() => setShowPackModal(false)}>
              Cancel
            </Button>
            <Button
              onClick={packOrder}
              disabled={
                packLoading || packingItems.some((item) => !item.isPacked)
              }
              className="bg-purple-600 hover:bg-purple-700 text-white"
            >
              {packLoading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Processing...
                </>
              ) : packingItems.some((item) => !item.isPacked) ? (
                <>
                  <AlertCircle className="mr-2 h-4 w-4" />
                  Pack All Items First
                </>
              ) : (
                <>
                  <Package className="mr-2 h-4 w-4" />
                  Confirm Packing
                </>
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Deliver Order Modal */}
      <Dialog open={showDeliverModal} onOpenChange={setShowDeliverModal}>
        <DialogContent size="lg">
          <DialogHeader>
            <DialogTitle className="text-xl font-bold flex items-center gap-2">
              <Truck className="h-5 w-5 text-green-600" />
              Deliver Order #{orderData.orderCode}
            </DialogTitle>
            <DialogDescription>
              Confirm delivery details before marking the order as delivered.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-6">
            <ScrollArea className="h-[360px]">
              {/* Delivery Information */}
              <div className="border rounded-lg overflow-hidden">
                <div className="bg-green-50 p-3 border-b">
                  <h3 className="font-medium">Delivery Information</h3>
                </div>
                <div className="p-4 space-y-4">
                  <div>
                    <Label
                      htmlFor="deliveryDate"
                      className="text-sm font-medium"
                    >
                      Delivery Date
                    </Label>
                    <Input
                      id="deliveryDate"
                      type="date"
                      value={deliveryDate}
                      onChange={(e) => setDeliveryDate(e.target.value)}
                      className="mt-1"
                      required
                    />
                  </div>

                  <div>
                    <Label className="text-sm font-medium">
                      Delivery Address
                    </Label>
                    <div className="mt-1 p-3 bg-gray-50 rounded-md">
                      <p className="font-medium">
                        {orderData.data.customer.name}
                      </p>
                      <p className="text-sm text-gray-700 mt-1">
                        {orderData.data.customer.address}
                      </p>
                      <p className="text-sm text-gray-700 mt-1">
                        {orderData.data.customer.contactNumber}
                      </p>
                    </div>
                  </div>

                  <div>
                    <Label
                      htmlFor="deliveryNotes"
                      className="text-sm font-medium"
                    >
                      Delivery Notes
                    </Label>
                    <Textarea
                      id="deliveryNotes"
                      placeholder="Add any notes regarding the delivery process"
                      value={deliveryNotes}
                      onChange={(e) => setDeliveryNotes(e.target.value)}
                      className="mt-1"
                    />
                  </div>
                </div>
              </div>

              {/* Order Summary */}
              <div className="border rounded-lg overflow-hidden">
                <div className="bg-green-50 p-3 border-b">
                  <h3 className="font-medium">Order Summary</h3>
                </div>
                <div className="p-4">
                  <div className="space-y-2">
                    <div className="flex justify-between">
                      <span className="text-gray-600">Total Items:</span>
                      <span className="font-medium">
                        {orderData.data.items.length} items
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Payment Method:</span>
                      <span className="font-medium">
                        {orderData.data.payment}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Order Type:</span>
                      <span className="font-medium">
                        {orderData.data.orderType}
                      </span>
                    </div>
                    <div className="flex justify-between border-t pt-2 mt-2">
                      <span className="font-medium">Total Amount:</span>
                      <span className="font-bold text-green-700">
                        {orderData.data.financialSummary.currency}{" "}
                        {orderData.data.financialSummary.grandTotal}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </ScrollArea>
          </div>
          <DialogFooter className="mt-6">
            <Button
              variant="outline"
              onClick={() => setShowDeliverModal(false)}
            >
              Cancel
            </Button>
            <Button
              onClick={deliverOrder}
              disabled={deliverLoading || !deliveryDate}
              className="bg-green-600 hover:bg-green-700 text-white"
            >
              {deliverLoading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Processing...
                </>
              ) : !deliveryDate ? (
                <>
                  <AlertCircle className="mr-2 h-4 w-4" />
                  Enter Delivery Date
                </>
              ) : (
                <>
                  <Truck className="mr-2 h-4 w-4" />
                  Confirm Delivery
                </>
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </Dialog>
  );
};

export default ViewOrder;
