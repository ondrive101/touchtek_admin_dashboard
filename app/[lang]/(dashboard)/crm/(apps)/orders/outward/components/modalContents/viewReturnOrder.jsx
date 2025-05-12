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
import dayjs from "dayjs";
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
  updateSalesReturnOrderStage,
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
  console.log("return order ", order);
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
    "Defective",
    "Wrong Item",
    "Not as Described",
    "Damaged",
    "Changed Mind",
    "Other",
  ]);
  const [returnActions] = useState([
    "Replace",
    "Refund",
    "Repair",
    "Store Credit",
  ]);

  // Role-specific modal states
  const [showVerifyModal, setShowVerifyModal] = useState(false);
  const [showPackModal, setShowPackModal] = useState(false);
  const [showDeliverModal, setShowDeliverModal] = useState(false);
  const [showPickupModal, setShowPickupModal] = useState(false);
  const [showPickupReceivedModal, setShowPickupReceivedModal] = useState(false);
  const [showDeliveryModal, setShowDeliveryModal] = useState(false);

  const [verifyNotes, setVerifyNotes] = useState("");
  const [packNotes, setPackNotes] = useState("");
  const [deliveryNotes, setDeliveryNotes] = useState("");
  const [pickupNotes, setPickupNotes] = useState("");
  const [pickupReceivedNotes, setPickupReceivedNotes] = useState("");
  const [deliveryItemNotes, setDeliveryItemNotes] = useState("");

  const [deliveryDate, setDeliveryDate] = useState("");
  const [pickupDate, setPickupDate] = useState("");

  const [packingItems, setPackingItems] = useState([]);
  const [pickupItems, setPickupItems] = useState([]);
  const [receivedItems, setReceivedItems] = useState([]);
  const [verificationItems, setVerificationItems] = useState([]);
  const [deliveryItems, setDeliveryItems] = useState([]);
  const [showVerificationModal, setShowVerificationModal] = useState(false);
  const [verificationNotes, setVerificationNotes] = useState("");
  const [verificationAction, setVerificationAction] = useState("replace"); // replace or repair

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
    // Initialize packing items and pickup items from order items
    if (orderData.data.items) {
      const itemsWithStatus = orderData.data.items.map((item) => ({
        ...item,
        isPacked: false,
        isSelectedForPickup: true, // Default all items selected for pickup
        isReceived: false, // Default all items not received
        qualityRating: 100, // Default quality rating is 100%
      }));

      setPackingItems(itemsWithStatus);
      setPickupItems(itemsWithStatus);
      setReceivedItems(itemsWithStatus);
      setVerificationItems(itemsWithStatus);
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
      await new Promise((resolve) => setTimeout(resolve, 1000));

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
    setShowPickupModal(false);
    setShowPickupReceivedModal(false);
    setShowVerificationModal(false);
    setShowDeliveryModal(false);
    setVerifyNotes("");
    setPackNotes("");
    setDeliveryNotes("");
    setPickupNotes("");
    setPickupReceivedNotes("");
    setVerificationNotes("");
    setDeliveryItemNotes("");
    setVerificationAction("replace");
    setDeliveryDate("");
    setPickupDate("");
    setPackingItems([]);
    setPickupItems([]);
    setReceivedItems([]);
    setVerificationItems([]);
    setDeliveryItems([]);
    await revalidateCurrentPath(pathname);
  };

  //handle to update stage in db
  const handleSubmitUpdateStage = async (payload, modalType) => {
    try {
      // Here you would typically make an API call to schedule the pickup

      const response = await updateSalesReturnOrderStage(
        payload,
        session,
        "/orders/outward"
      );

      if (response.status === "success") {
        toast.success("order updated successfully", {
          autoClose: 1000,
        });

        modalType === "pickup-initiated" && setShowPickupModal(false);
        modalType === "pickup-received" && setShowPickupReceivedModal(false);
        modalType === "verification" && setShowVerificationModal(false);
        modalType === "delivery" && setShowDeliveryModal(false);
        await revalidateCurrentPath(pathname);
      }
      if (response.status === "fail" || response.status === "error") {
        toast.error(response.message, {
          autoClose: 1000,
        });
      }
    } catch (error) {
      console.log(error);
      toast.error(error.message, {
        autoClose: 1000,
      });
    }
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
      await new Promise((resolve) => setTimeout(resolve, 1000));

      toast.success("Return order placed on hold", {
        autoClose: 1000,
      });

      setHoldLoading(false);
      setOrderData((prev) => ({
        ...prev,
        status: "on-hold",
      }));
    } catch (error) {
      console.log(error);
      toast.error(error.message || "Failed to place order on hold", {
        autoClose: 1000,
      });
      setHoldLoading(false);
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
                  {(orderData.status === "in-progress" ||
                    orderData.status === "verified") && (
                    <Button
                      variant="secondary"
                      size="icon"
                      className="bg-white/10 hover:bg-white/20 text-white border-none h-8 w-8 flex items-center justify-center p-0"
                      onClick={() => {
                        // Reset pickup items to current order items with all selected
                        setPickupItems(
                          orderData.data.items.map((item) => ({
                            ...item,
                            isSelectedForPickup: true,
                          }))
                        );
                        setPickupDate("");
                        setPickupNotes("");
                        setShowPickupModal(true);
                      }}
                      title="Schedule Pickup"
                    >
                      <PackageCheck className="h-4 w-4" />
                    </Button>
                  )}

                  {/* Pickup Received Button */}
                  {(orderData.status === "in-progress" ||
                    orderData.status === "verified" ||
                    orderData.data.stage.find(
                      (stage) => stage.type === "pickup-initiated"
                    )?.status === "completed") && (
                    <Button
                      variant="secondary"
                      size="icon"
                      className="bg-white/10 hover:bg-white/20 text-white border-none h-8 w-8 flex items-center justify-center p-0"
                      onClick={() => {
                        // Reset received items to current order items with none received
                        setReceivedItems(
                          orderData.data.items.map((item) => ({
                            ...item,
                            isReceived: false,
                          }))
                        );
                        setPickupReceivedNotes("");
                        setShowPickupReceivedModal(true);
                      }}
                      title="Mark Items Received"
                    >
                      <BoxSelect className="h-4 w-4" />
                    </Button>
                  )}

                  {/* Verification Button */}
                  {orderData.data.stage.find(
                    (stage) => stage.type === "verification"
                  )?.status === "pending" && (
                    <Button
                      variant="secondary"
                      size="icon"
                      className="bg-white/10 hover:bg-white/20 text-white border-none h-8 w-8 flex items-center justify-center p-0"
                      onClick={() => {
                        // Initialize verification items with default quality ratings
                        setVerificationItems(
                          orderData.data.items.map((item) => ({
                            ...item,
                            qualityRating: 100, // Default to 100% quality
                          }))
                        );
                        setVerificationNotes("");
                        setVerificationAction("replace");
                        setShowVerificationModal(true);
                      }}
                      title="Verify Returned Items"
                    >
                      <CheckCircle2 className="h-4 w-4" />
                    </Button>
                  )}

                  {/* Delivery Button */}
                  {orderData.data.stage.find(
                    (stage) => stage.type === "delivery"
                  )?.status === "pending" && (
                    <Button
                      variant="secondary"
                      size="icon"
                      className="bg-white/10 hover:bg-white/20 text-white border-none h-8 w-8 flex items-center justify-center p-0"
                      onClick={() => {
                        // Initialize delivery items from order items
                        setDeliveryItems(
                          orderData.data.items.map((item) => ({
                            ...item,
                            isSelected: true, // Default all items selected for delivery
                          }))
                        );
                        setDeliveryDate("");
                        setDeliveryItemNotes("");
                        setShowDeliveryModal(true);
                      }}
                      title="Schedule Delivery"
                    >
                      <Truck className="h-4 w-4" />
                    </Button>
                  )}

                  {/* Verify Button */}
                  {isAdminTeam && !isVerified && isPunched && (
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
                  ) : orderData.status !== "on-hold" &&
                    orderData.status !== "cancelled" ? (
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
                  ) : orderData.status === "cancelled" ||
                    orderData.status === "on-hold" ||
                    orderData.status === "completed" ? (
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
              </TabsList>

              <TabsContent value="details" className="mt-2">
                {/* Hero section with order summary */}
                <div className="relative overflow-hidden rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 text-white p-6 mb-6">
                  <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full -translate-y-1/2 translate-x-1/4 blur-2xl"></div>
                  <div className="absolute bottom-0 left-0 w-32 h-32 bg-white/10 rounded-full translate-y-1/2 -translate-x-1/4 blur-xl"></div>

                  <div className="relative z-10 flex justify-between items-start">
                    <div>
                      <h3 className="text-xl font-bold flex items-center gap-2 mb-2">
                        <Icon
                          icon="heroicons:document-text"
                          className="h-5 w-5 text-indigo-200"
                        />
                        Return Order #{orderData.orderCode}
                      </h3>
                      <div className="flex flex-wrap items-center gap-4 text-indigo-100 text-sm mt-2">
                        <div className="flex items-center gap-1">
                          <Icon icon="heroicons:calendar" className="h-4 w-4" />
                          <span>{formatDate(orderData.createdAt)}</span>
                        </div>
                        <div className="flex items-center gap-1">
                          <Icon
                            icon="heroicons:currency-rupee"
                            className="h-4 w-4"
                          />
                          <span>
                            {orderData.data.financialSummary.currency}{" "}
                            {orderData.data.financialSummary.grandTotal.toLocaleString()}
                          </span>
                        </div>
                        <div className="flex items-center gap-1">
                          <Icon
                            icon="heroicons:shopping-bag"
                            className="h-4 w-4"
                          />
                          <span>{orderData.data.items.length} items</span>
                        </div>
                      </div>
                    </div>
                    <div className="flex flex-col items-end">
                      <Badge className="bg-white/20 text-white border-none mb-2">
                        {orderData.status.toUpperCase()}
                      </Badge>
                      <p className="text-xs text-indigo-200">
                        Series: {orderData.orderSeries}
                      </p>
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
                              <Icon
                                icon="heroicons:user"
                                className="h-6 w-6 text-blue-600"
                              />
                            </div>
                            <div className="flex-1">
                              <p className="text-xs font-medium text-blue-500 uppercase tracking-wider">
                                Customer Name
                              </p>
                              <p className="text-base font-semibold text-gray-800">
                                {orderData.data.customer.name}
                              </p>
                            </div>
                          </div>

                          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                            <div className="flex items-center gap-3 p-3 rounded-xl bg-blue-50 hover:bg-blue-100 transition-colors duration-300 transform hover:scale-[1.02]">
                              <div className="bg-white p-2 rounded-full shadow-sm">
                                <Icon
                                  icon="heroicons:envelope"
                                  className="h-5 w-5 text-blue-600"
                                />
                              </div>
                              <div>
                                <p className="text-xs font-medium text-blue-500">
                                  Email
                                </p>
                                <p className="text-sm text-gray-800 truncate max-w-[140px]">
                                  {orderData.data.customer.email || "N/A"}
                                </p>
                              </div>
                            </div>

                            <div className="flex items-center gap-3 p-3 rounded-xl bg-blue-50 hover:bg-blue-100 transition-colors duration-300 transform hover:scale-[1.02]">
                              <div className="bg-white p-2 rounded-full shadow-sm">
                                <Icon
                                  icon="heroicons:phone"
                                  className="h-5 w-5 text-blue-600"
                                />
                              </div>
                              <div>
                                <p className="text-xs font-medium text-blue-500">
                                  Phone
                                </p>
                                <p className="text-sm text-gray-800">
                                  {orderData.data.customer.contactNumber}
                                </p>
                              </div>
                            </div>
                          </div>

                          <div className="flex items-start gap-3 p-3 rounded-xl bg-blue-50 hover:bg-blue-100 transition-colors duration-300 transform hover:scale-[1.02]">
                            <div className="bg-white p-2 rounded-full shadow-sm mt-1">
                              <Icon
                                icon="heroicons:map-pin"
                                className="h-5 w-5 text-blue-600"
                              />
                            </div>
                            <div>
                              <p className="text-xs font-medium text-blue-500">
                                Address
                              </p>
                              <p className="text-sm text-gray-800">
                                {orderData.data.customer.address ||
                                  "No address provided"}
                              </p>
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
                                  <Icon
                                    icon="heroicons:tag"
                                    className="h-5 w-5 text-purple-600"
                                  />
                                </div>
                                <p className="text-xs font-medium text-purple-500">
                                  Order Type
                                </p>
                              </div>
                              <Badge className="bg-purple-200 text-purple-700 hover:bg-purple-300">
                                {orderData.data.orderType}
                              </Badge>
                            </div>
                            <div className="flex items-center justify-between mt-1">
                              <div className="flex items-center gap-2">
                                <div className="bg-white p-2 rounded-full shadow-sm">
                                  <Icon
                                    icon="heroicons:credit-card"
                                    className="h-5 w-5 text-purple-600"
                                  />
                                </div>
                                <p className="text-xs font-medium text-purple-500">
                                  Payment
                                </p>
                              </div>
                              <Badge className="bg-green-100 text-green-700 hover:bg-green-200">
                                {orderData.data.payment}
                              </Badge>
                            </div>
                          </div>

                          <div className="flex flex-col gap-3 p-4 rounded-xl bg-gradient-to-br from-purple-50 to-purple-100 hover:from-purple-100 hover:to-purple-200 transition-colors duration-300 transform hover:scale-[1.02]">
                            <div className="flex items-center gap-2">
                              <div className="bg-white p-2 rounded-full shadow-sm">
                                <Icon
                                  icon="heroicons:hashtag"
                                  className="h-5 w-5 text-purple-600"
                                />
                              </div>
                              <div>
                                <p className="text-xs font-medium text-purple-500">
                                  Order Series
                                </p>
                                <p className="text-sm font-semibold text-gray-800">
                                  {orderData.orderSeries}
                                </p>
                              </div>
                            </div>
                          </div>
                        </div>

                        {/* Financial summary with animation */}
                        <div className="mt-5 p-4 rounded-xl bg-gradient-to-r from-green-50 to-emerald-100 hover:from-green-100 hover:to-emerald-200 transition-all duration-300 transform hover:scale-[1.02]">
                          <div className="flex items-center justify-between mb-3">
                            <h4 className="text-sm font-semibold text-emerald-700 flex items-center gap-1">
                              <Icon
                                icon="heroicons:currency-rupee"
                                className="h-4 w-4"
                              />
                              Financial Summary
                            </h4>
                            <Badge className="bg-emerald-200 text-emerald-700 hover:bg-emerald-300">
                              {orderData.data.financialSummary.currency}
                            </Badge>
                          </div>
                          <div className="grid grid-cols-2 gap-3">
                            <div className="bg-white/60 p-3 rounded-lg">
                              <p className="text-xs text-emerald-600 font-medium">
                                Total Items
                              </p>
                              <p className="text-lg font-bold text-emerald-800">
                                {orderData.data.items.length}
                              </p>
                            </div>
                            <div className="bg-white/60 p-3 rounded-lg">
                              <p className="text-xs text-emerald-600 font-medium">
                                Grand Total
                              </p>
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
                            <Icon
                              icon="heroicons:calendar"
                              className="h-3.5 w-3.5 mr-1"
                            />
                            Created: {formatDate(orderData.createdAt)}
                          </Badge>
                        </div>
                        <Badge className="bg-blue-100 text-blue-700 hover:bg-blue-200">
                          <Icon
                            icon="heroicons:clock"
                            className="h-3.5 w-3.5 mr-1"
                          />
                          Updated: {formatDate(orderData.updatedAt)}
                        </Badge>
                      </div>

                      <div className="relative pl-8 space-y-6 before:absolute before:left-4 before:top-0 before:bottom-0 before:w-0.5 before:bg-gradient-to-b before:from-amber-300 before:to-amber-100">
                        {orderData.data.stage.map((stage, index) => (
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
                                <div className="flex items-center gap-2">
                                  {stage.status === "completed" ? (
                                    <Badge className="bg-green-100 text-green-800 hover:bg-green-200">
                                      <CheckCircle2 className="h-3 w-3 mr-1" />
                                      Completed
                                    </Badge>
                                  ) : stage.status === "pending" ? (
                                    <>
                                      <Badge className="bg-amber-100 text-amber-800 hover:bg-amber-200">
                                        <Clock className="h-3 w-3 mr-1" />
                                        Pending
                                      </Badge>
                                      {(!stage.subStages ||
                                        stage.subStages.length === 0) && (
                                        <Button
                                          size="sm"
                                          variant="outline"
                                          className="h-7 px-2 rounded-md bg-green-50 hover:bg-green-100 text-green-700 border-green-200 flex items-center gap-1"
                                          title="Confirm this stage"
                                          onClick={() => {
                                            stage.type === "verification" &&
                                              setShowVerificationModal(true);
                                    
                                            if (stage.type === "delivery") {
                                              // Initialize delivery items from order items
                                              setDeliveryItems(
                                                orderData.data.items.map(
                                                  (item) => ({
                                                    ...item,
                                                    isSelected: true, // Default all items selected for delivery
                                                  })
                                                )
                                              );
                                            setDeliveryDate("");
                                            setDeliveryItemNotes("");
                                            setShowDeliveryModal(true);
                                            }
                                          }}
                                        >
                                          <CheckCircle2 className="h-3 w-3" />
                                          Confirm
                                        </Button>
                                      )}
                                    </>
                                  ) : (
                                    <Badge className="bg-blue-100 text-blue-800 hover:bg-blue-200">
                                      <Clock className="h-3 w-3 mr-1" />
                                      In Progress
                                    </Badge>
                                  )}
                                </div>
                              </div>
                              <p className="text-xs text-gray-500 mt-1">
                                {stage.status === "completed"
                                  ? `Completed on ${formatDate(stage.date)}`
                                  : stage.status === "pending"
                                  ? "Pending completion"
                                  : "Currently in progress"}
                              </p>

                              {/* Render substages if they exist */}
                              {stage.subStages &&
                                stage.subStages.length > 0 && (
                                  <div className="mt-3 pl-4 space-y-3 border-l-2 border-dashed border-gray-200">
                                    <AnimatePresence>
                                      {stage.subStages.map(
                                        (subStage, subIndex) => (
                                          <motion.div
                                            key={`${index}-${subIndex}`}
                                            initial={{ opacity: 0, y: 10 }}
                                            animate={{ opacity: 1, y: 0 }}
                                            exit={{ opacity: 0, y: -10 }}
                                            transition={{ duration: 0.2 }}
                                            className="relative"
                                          >
                                            <div className="absolute left-[-20px] top-1 h-4 w-4 rounded-full flex items-center justify-center">
                                              {subStage.status ===
                                              "completed" ? (
                                                <div className="h-4 w-4 rounded-full bg-green-400 flex items-center justify-center shadow-sm">
                                                  <CheckCircle2 className="h-2.5 w-2.5 text-white" />
                                                </div>
                                              ) : subStage.status ===
                                                "pending" ? (
                                                <div className="h-4 w-4 rounded-full bg-amber-300 flex items-center justify-center shadow-sm">
                                                  <Clock className="h-2.5 w-2.5 text-white" />
                                                </div>
                                              ) : (
                                                <div className="h-4 w-4 rounded-full bg-blue-400 flex items-center justify-center shadow-sm">
                                                  <Clock className="h-2.5 w-2.5 text-white" />
                                                </div>
                                              )}
                                            </div>
                                            <div className="bg-gray-50 p-2 rounded-lg shadow-sm hover:shadow transition-all duration-300">
                                              <div className="flex justify-between items-center">
                                                <p className="text-xs font-medium capitalize text-gray-700">
                                                  {subStage.type.replace(
                                                    `${stage.type}-`,
                                                    ""
                                                  )}
                                                </p>
                                                <div className="flex items-center gap-1.5">
                                                  {subStage.status ===
                                                  "completed" ? (
                                                    <Badge className="bg-green-50 text-green-700 hover:bg-green-100 text-xs py-0 px-1.5">
                                                      <CheckCircle2 className="h-2.5 w-2.5 mr-1" />
                                                      Done
                                                    </Badge>
                                                  ) : subStage.status ===
                                                    "pending" ? (
                                                    <>
                                                      <Badge className="bg-amber-50 text-amber-700 hover:bg-amber-100 text-xs py-0 px-1.5">
                                                        <Clock className="h-2.5 w-2.5 mr-1" />
                                                        Pending
                                                      </Badge>
                                                      <Button
                                                        variant="soft"
                                                        size="icon"
                                                        className=" border-none h-8 w-8 flex items-center justify-center p-0"
                                                        title={
                                                          stage.type ===
                                                            "pickup" &&
                                                          subStage.type.includes(
                                                            "initiated"
                                                          )
                                                            ? "Schedule Pickup"
                                                            : stage.type ===
                                                                "pickup" &&
                                                              subStage.type.includes(
                                                                "received"
                                                              )
                                                            ? "Mark Items Received"
                                                            : "Confirm this substage"
                                                        }
                                                        onClick={() => {
                                                          // If this is the pickup initiation substage, open the pickup modal
                                                          if (
                                                            stage.type ===
                                                              "pickup" &&
                                                            subStage.type.includes(
                                                              "initiated"
                                                            )
                                                          ) {
                                                            // Reset pickup items to current order items with all selected
                                                            setPickupItems(
                                                              orderData.data.items.map(
                                                                (item) => ({
                                                                  ...item,
                                                                  isSelectedForPickup: true,
                                                                })
                                                              )
                                                            );
                                                            setPickupDate("");
                                                            setPickupNotes("");
                                                            setShowPickupModal(
                                                              true
                                                            );
                                                          }
                                                          // If this is the pickup received substage, open the pickup received modal
                                                          else if (
                                                            stage.type ===
                                                              "pickup" &&
                                                            subStage.type.includes(
                                                              "received"
                                                            )
                                                          ) {
                                                            // Reset received items to current order items with none received
                                                            setReceivedItems(
                                                              orderData.data.items.map(
                                                                (item) => ({
                                                                  ...item,
                                                                  isReceived: false,
                                                                })
                                                              )
                                                            );
                                                            setPickupReceivedNotes(
                                                              ""
                                                            );
                                                            setShowPickupReceivedModal(
                                                              true
                                                            );
                                                          }
                                                          // If this is the verification stage, open the verification modal
                                                          else if (
                                                            stage.type ===
                                                            "verification"
                                                          ) {
                                                            // Initialize verification items with default quality ratings
                                                            setVerificationItems(
                                                              orderData.data.items.map(
                                                                (item) => ({
                                                                  ...item,
                                                                  qualityRating: 100, // Default to 100% quality
                                                                })
                                                              )
                                                            );
                                                            setVerificationNotes(
                                                              ""
                                                            );
                                                            setVerificationAction(
                                                              "replace"
                                                            );
                                                            setShowVerificationModal(
                                                              true
                                                            );
                                                          }
                                                        }}
                                                      >
                                                        {stage.type ===
                                                          "pickup" &&
                                                        subStage.type.includes(
                                                          "initiated"
                                                        ) ? (
                                                          <PackageCheck className="h-5 w-5" />
                                                        ) : (
                                                          <Check className="h-2.5 w-2.5" />
                                                        )}
                                                      </Button>
                                                    </>
                                                  ) : (
                                                    <Badge className="bg-blue-50 text-blue-700 hover:bg-blue-100 text-xs py-0 px-1.5">
                                                      <Clock className="h-2.5 w-2.5 mr-1" />
                                                      Active
                                                    </Badge>
                                                  )}
                                                </div>
                                              </div>
                                              {subStage.status ===
                                                "completed" &&
                                                subStage.date && (
                                                  <p className="text-[10px] text-gray-500 mt-0.5">
                                                    {formatDate(subStage.date)}
                                                  </p>
                                                )}
                                            </div>
                                          </motion.div>
                                        )
                                      )}
                                    </AnimatePresence>
                                  </div>
                                )}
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
                                    onValueChange={(value) =>
                                      updateReturnReason(item.itemId, value)
                                    }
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
                                    onValueChange={(value) =>
                                      updateReturnAction(item.itemId, value)
                                    }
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
                                    onChange={(e) =>
                                      updateItemNotes(
                                        item.itemId,
                                        e.target.value
                                      )
                                    }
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

      {/* Pickup Modal */}
      <Dialog open={showPickupModal} onOpenChange={setShowPickupModal}>
        <DialogContent className="max-w-3xl rounded-lg">
          <DialogHeader>
            <DialogTitle className="text-xl font-bold flex items-center gap-2">
              <PackageCheck className="h-5 w-5 text-blue-600" />
              Schedule Pickup
            </DialogTitle>
            <DialogDescription>
              Schedule a pickup for this return order. Select items and provide
              pickup details.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-6 py-4">
            {/* Pickup Date */}
            <div className="space-y-2">
              <Label htmlFor="pickup-date" className="text-sm font-medium">
                Pickup Date <span className="text-red-500">*</span>
              </Label>
              <Input
                id="pickup-date"
                type="datetime-local"
                value={pickupDate}
                onChange={(e) => setPickupDate(e.target.value)}
                className="w-full"
                required
              />
            </div>

            {/* Items Selection */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Label className="text-sm font-medium">Items for Pickup</Label>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    // Toggle all items
                    const allSelected = pickupItems.every(
                      (item) => item.isSelectedForPickup
                    );
                    setPickupItems(
                      pickupItems.map((item) => ({
                        ...item,
                        isSelectedForPickup: !allSelected,
                      }))
                    );
                  }}
                  className="text-xs h-7"
                >
                  {pickupItems.every((item) => item.isSelectedForPickup) ? (
                    <>Deselect All</>
                  ) : (
                    <>Select All</>
                  )}
                </Button>
              </div>

              <ScrollArea className="h-[200px] border rounded-md p-2">
                <div className="space-y-2">
                  {pickupItems.map((item, index) => (
                    <div
                      key={item.itemId}
                      className={`p-3 rounded-lg border ${
                        item.isSelectedForPickup
                          ? "border-blue-200 bg-blue-50"
                          : "border-gray-200"
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <input
                            type="checkbox"
                            id={`pickup-item-${item.itemId}`}
                            checked={item.isSelectedForPickup}
                            onChange={() => {
                              const updatedItems = [...pickupItems];
                              updatedItems[index] = {
                                ...updatedItems[index],
                                isSelectedForPickup:
                                  !updatedItems[index].isSelectedForPickup,
                              };
                              setPickupItems(updatedItems);
                            }}
                            className="h-4 w-4 text-blue-600 rounded"
                          />
                          <div>
                            <p className="font-medium text-sm">
                              {item.productName}
                            </p>
                            <div className="flex items-center gap-2 mt-1">
                              <Badge variant="outline" className="text-xs">
                                {item.skucode}
                              </Badge>
                              <span className="text-xs text-gray-500">
                                Qty: {item.quantity}
                              </span>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </ScrollArea>
            </div>

            {/* Notes */}
            <div className="space-y-2">
              <Label htmlFor="pickup-notes" className="text-sm font-medium">
                Pickup Notes
              </Label>
              <Textarea
                id="pickup-notes"
                placeholder="Add any notes or instructions for the pickup..."
                value={pickupNotes}
                onChange={(e) => setPickupNotes(e.target.value)}
                className="min-h-[100px]"
              />
            </div>
          </div>

          <DialogFooter className="flex justify-between items-center border-t pt-4">
            <div>
              <p className="text-sm text-gray-500">
                {pickupItems.filter((item) => item.isSelectedForPickup).length}{" "}
                of {pickupItems.length} items selected for pickup
              </p>
            </div>
            <div className="flex gap-3">
              <Button
                variant="outline"
                onClick={() => setShowPickupModal(false)}
              >
                Cancel
              </Button>
              <Button
                onClick={async () => {
                  // Process pickup scheduling
                  if (!pickupDate) {
                    toast.error("Please select a pickup date");
                    return;
                  }

                  if (
                    pickupItems.filter((item) => item.isSelectedForPickup)
                      .length === 0
                  ) {
                    toast.error("Please select at least one item for pickup");
                    return;
                  }

                  const payload = {
                    id: orderData._id,
                    type: "pickup-initiated", //this is substage inside main stage if isSubStage is true, else main and type will be same
                    main: "pickup", //this is main stage
                    isSubStage: true,
                    status: "completed",
                    data: {
                      pickupDate: dayjs(pickupDate).format(
                        "YYYY-MM-DD HH:mm:ss"
                      ),
                      note: pickupNotes,
                      items: pickupItems.filter(
                        (item) => item.isSelectedForPickup
                      ),
                    },
                  };

                  await handleSubmitUpdateStage(payload, "pickup-initiated");
                }}
                disabled={
                  !pickupDate ||
                  pickupItems.filter((item) => item.isSelectedForPickup)
                    .length === 0
                }
                className="bg-blue-600 hover:bg-blue-700"
              >
                Schedule Pickup
              </Button>
            </div>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Pickup Received Modal */}
      <Dialog
        open={showPickupReceivedModal}
        onOpenChange={setShowPickupReceivedModal}
      >
        <DialogContent className="max-w-3xl rounded-lg">
          <DialogHeader>
            <DialogTitle className="text-xl font-bold flex items-center gap-2">
              <BoxSelect className="h-5 w-5 text-blue-600" />
              Mark Items Received in Warehouse
            </DialogTitle>
            <DialogDescription>
              Mark which items have been received in the warehouse for this
              return order.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-6 py-4">
            {/* Items Selection */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Label className="text-sm font-medium">Received Items</Label>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    // Toggle all items
                    const allReceived = receivedItems.every(
                      (item) => item.isReceived
                    );
                    setReceivedItems(
                      receivedItems.map((item) => ({
                        ...item,
                        isReceived: !allReceived,
                      }))
                    );
                  }}
                  className="text-xs h-7"
                >
                  {receivedItems.every((item) => item.isReceived) ? (
                    <>Deselect All</>
                  ) : (
                    <>Select All</>
                  )}
                </Button>
              </div>

              <ScrollArea className="h-[300px] border rounded-md p-2">
                <div className="space-y-2">
                  {receivedItems.map((item, index) => (
                    <div
                      key={item.itemId}
                      className={`p-3 rounded-lg border ${
                        item.isReceived
                          ? "border-green-200 bg-green-50"
                          : "border-gray-200"
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <input
                            type="checkbox"
                            id={`received-item-${item.itemId}`}
                            checked={item.isReceived}
                            onChange={() => {
                              const updatedItems = [...receivedItems];
                              updatedItems[index] = {
                                ...updatedItems[index],
                                isReceived: !updatedItems[index].isReceived,
                              };
                              setReceivedItems(updatedItems);
                            }}
                            className="h-4 w-4 text-green-600 rounded"
                          />
                          <div>
                            <p className="font-medium text-sm">
                              {item.productName}
                            </p>
                            <div className="flex items-center gap-2 mt-1">
                              <Badge variant="outline" className="text-xs">
                                {item.skucode}
                              </Badge>
                              <span className="text-xs text-gray-500">
                                Qty: {item.quantity}
                              </span>
                            </div>
                            {item.returnReason && (
                              <div className="mt-1">
                                <span className="text-xs text-gray-500">
                                  Return reason:{" "}
                                  <span className="font-medium">
                                    {item.returnReason}
                                  </span>
                                </span>
                              </div>
                            )}
                            {item.returnAction && (
                              <div className="mt-0.5">
                                <span className="text-xs text-gray-500">
                                  Action:{" "}
                                  <span className="font-medium">
                                    {item.returnAction}
                                  </span>
                                </span>
                              </div>
                            )}
                          </div>
                        </div>
                        <div>
                          <Badge
                            className={
                              item.isReceived
                                ? "bg-green-100 text-green-800"
                                : "bg-gray-100 text-gray-800"
                            }
                          >
                            {item.isReceived ? "Received" : "Pending"}
                          </Badge>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </ScrollArea>
            </div>

            {/* Notes */}
            <div className="space-y-2">
              <Label
                htmlFor="pickup-received-notes"
                className="text-sm font-medium"
              >
                Warehouse Receipt Notes
              </Label>
              <Textarea
                id="pickup-received-notes"
                placeholder="Add any notes about the condition of received items..."
                value={pickupReceivedNotes}
                onChange={(e) => setPickupReceivedNotes(e.target.value)}
                className="min-h-[100px]"
              />
            </div>
          </div>

          <DialogFooter className="flex justify-between items-center border-t pt-4">
            <div>
              <p className="text-sm text-gray-500">
                {receivedItems.filter((item) => item.isReceived).length} of{" "}
                {receivedItems.length} items marked as received
              </p>
            </div>
            <div className="flex gap-3">
              <Button
                variant="outline"
                onClick={() => setShowPickupReceivedModal(false)}
              >
                Cancel
              </Button>
              <Button
                onClick={async () => {
                  // Process received items
                  if (
                    receivedItems.filter((item) => item.isReceived).length === 0
                  ) {
                    toast.error("Please mark at least one item as received");
                    return;
                  }

                  const payload = {
                    id: orderData._id,
                    type: "pickup-received", // this is substage inside main stage if isSubStage is true, else main and type will be same
                    main: "pickup", // this is main stage
                    isSubStage: true,
                    status: "completed",
                    data: {
                      receivedDate: dayjs().format("YYYY-MM-DD HH:mm:ss"),
                      note: pickupReceivedNotes,
                      items: receivedItems.filter((item) => item.isReceived),
                    },
                  };

                  await handleSubmitUpdateStage(payload, "pickup-received");
                }}
                disabled={
                  receivedItems.filter((item) => item.isReceived).length === 0
                }
                className="bg-green-600 hover:bg-green-700"
              >
                <CheckCircle2 className="h-4 w-4 mr-2" />
                Mark Items Received
              </Button>
            </div>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Verification Modal */}
      <Dialog
        open={showVerificationModal}
        onOpenChange={setShowVerificationModal}
      >
        <DialogContent className="max-w-3xl rounded-lg">
          <DialogHeader>
            <DialogTitle className="text-xl font-bold flex items-center gap-2">
              <CheckCircle2 className="h-5 w-5 text-blue-600" />
              Verify Returned Items Quality
            </DialogTitle>
            <DialogDescription>
              Assess the quality of each returned item and decide whether to
              replace or repair them.
            </DialogDescription>
          </DialogHeader>

          <ScrollArea className="h-[550px] border rounded-md p-2">
            <div className="space-y-6 py-4">
              {/* Quality Assessment */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <Label className="text-base font-medium">
                    Quality Assessment
                  </Label>
                  <div className="flex items-center gap-2 text-xs">
                    <span className="flex items-center gap-1">
                      <span className="h-3 w-3 rounded-full bg-green-500"></span>
                      100% - Like New
                    </span>
                    <span className="flex items-center gap-1">
                      <span className="h-3 w-3 rounded-full bg-yellow-500"></span>
                      50% - Moderate Issues
                    </span>
                    <span className="flex items-center gap-1">
                      <span className="h-3 w-3 rounded-full bg-orange-500"></span>
                      20% - Major Issues
                    </span>
                    <span className="flex items-center gap-1">
                      <span className="h-3 w-3 rounded-full bg-red-500"></span>
                      0% - Unusable
                    </span>
                  </div>
                </div>

                <ScrollArea className="h-[300px] border rounded-md p-2">
                  <div className="space-y-4">
                    {verificationItems.map((item, index) => (
                      <div
                        key={item.itemId}
                        className="p-4 rounded-lg border border-gray-200 bg-white shadow-sm"
                      >
                        <div className="flex items-start justify-between gap-4">
                          <div className="flex-1">
                            <div className="flex items-center gap-2">
                              <h4 className="font-medium text-gray-900">
                                {item.productName}
                              </h4>
                              <Badge variant="outline" className="text-xs">
                                {item.skucode}
                              </Badge>
                            </div>
                            <div className="mt-1 flex items-center gap-4 text-sm text-gray-500">
                              <span>Quantity: {item.quantity}</span>
                              <span>
                                Return Reason:{" "}
                                {item.returnReason || "Not specified"}
                              </span>
                            </div>
                          </div>
                          <div className="text-right">
                            <Badge
                              className={`
                              ${
                                item.qualityRating === 100
                                  ? "bg-green-100 text-green-800"
                                  : ""
                              }
                              ${
                                item.qualityRating === 50
                                  ? "bg-yellow-100 text-yellow-800"
                                  : ""
                              }
                              ${
                                item.qualityRating === 20
                                  ? "bg-orange-100 text-orange-800"
                                  : ""
                              }
                              ${
                                item.qualityRating === 0
                                  ? "bg-red-100 text-red-800"
                                  : ""
                              }
                            `}
                            >
                              Quality: {item.qualityRating}%
                            </Badge>
                          </div>
                        </div>

                        <div className="mt-4">
                          <Label className="text-sm font-medium mb-2 block">
                            Quality Rating
                          </Label>
                          <div className="flex items-center justify-between gap-2">
                            <Button
                              type="button"
                              variant={
                                item.qualityRating === 100
                                  ? "default"
                                  : "outline"
                              }
                              size="sm"
                              className={`flex-1 ${
                                item.qualityRating === 100
                                  ? "bg-green-600 hover:bg-green-700"
                                  : "hover:bg-green-50"
                              }`}
                              onClick={() => {
                                const updatedItems = [...verificationItems];
                                updatedItems[index] = {
                                  ...updatedItems[index],
                                  qualityRating: 100,
                                };
                                setVerificationItems(updatedItems);
                              }}
                            >
                              100%
                            </Button>
                            <Button
                              type="button"
                              variant={
                                item.qualityRating === 50
                                  ? "default"
                                  : "outline"
                              }
                              size="sm"
                              className={`flex-1 ${
                                item.qualityRating === 50
                                  ? "bg-yellow-600 hover:bg-yellow-700"
                                  : "hover:bg-yellow-50"
                              }`}
                              onClick={() => {
                                const updatedItems = [...verificationItems];
                                updatedItems[index] = {
                                  ...updatedItems[index],
                                  qualityRating: 50,
                                };
                                setVerificationItems(updatedItems);
                              }}
                            >
                              50%
                            </Button>
                            <Button
                              type="button"
                              variant={
                                item.qualityRating === 20
                                  ? "default"
                                  : "outline"
                              }
                              size="sm"
                              className={`flex-1 ${
                                item.qualityRating === 20
                                  ? "bg-orange-600 hover:bg-orange-700"
                                  : "hover:bg-orange-50"
                              }`}
                              onClick={() => {
                                const updatedItems = [...verificationItems];
                                updatedItems[index] = {
                                  ...updatedItems[index],
                                  qualityRating: 20,
                                };
                                setVerificationItems(updatedItems);
                              }}
                            >
                              20%
                            </Button>
                            <Button
                              type="button"
                              variant={
                                item.qualityRating === 0 ? "default" : "outline"
                              }
                              size="sm"
                              className={`flex-1 ${
                                item.qualityRating === 0
                                  ? "bg-red-600 hover:bg-red-700"
                                  : "hover:bg-red-50"
                              }`}
                              onClick={() => {
                                const updatedItems = [...verificationItems];
                                updatedItems[index] = {
                                  ...updatedItems[index],
                                  qualityRating: 0,
                                };
                                setVerificationItems(updatedItems);
                              }}
                            >
                              0%
                            </Button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </ScrollArea>
              </div>

              {/* Action Selection */}
              <div className="space-y-2">
                <Label className="text-base font-medium">Action to Take</Label>
                <div className="flex gap-4">
                  <div className="flex items-center gap-2">
                    <input
                      type="radio"
                      id="action-replace"
                      name="verification-action"
                      checked={verificationAction === "replace"}
                      onChange={() => setVerificationAction("replace")}
                      className="h-4 w-4 text-blue-600"
                    />
                    <Label
                      htmlFor="action-replace"
                      className="text-sm font-medium cursor-pointer"
                    >
                      Replace with New Items
                    </Label>
                  </div>
                  <div className="flex items-center gap-2">
                    <input
                      type="radio"
                      id="action-repair"
                      name="verification-action"
                      checked={verificationAction === "repair"}
                      onChange={() => setVerificationAction("repair")}
                      className="h-4 w-4 text-blue-600"
                    />
                    <Label
                      htmlFor="action-repair"
                      className="text-sm font-medium cursor-pointer"
                    >
                      Repair and Return to Customer
                    </Label>
                  </div>
                </div>
              </div>

              {/* Notes */}
              <div className="space-y-2">
                <Label
                  htmlFor="verification-notes"
                  className="text-base font-medium"
                >
                  Verification Notes
                </Label>
                <Textarea
                  id="verification-notes"
                  placeholder="Add any notes about the condition of items and verification process..."
                  value={verificationNotes}
                  onChange={(e) => setVerificationNotes(e.target.value)}
                  className="min-h-[100px]"
                />
              </div>
            </div>
          </ScrollArea>

          <DialogFooter className="flex justify-between items-center border-t pt-4">
            <div>
              <p className="text-sm text-gray-500">
                {
                  verificationItems.filter((item) => item.qualityRating < 100)
                    .length
                }{" "}
                of {verificationItems.length} items have quality issues
              </p>
            </div>
            <div className="flex gap-3">
              <Button
                variant="outline"
                onClick={() => setShowVerificationModal(false)}
              >
                Cancel
              </Button>
              <Button
                onClick={async () => {
                  const payload = {
                    id: orderData._id,
                    type: "verification",
                    main: "verification",
                    isSubStage: false,
                    status: "completed",
                    data: {
                      verificationDate: dayjs().format("YYYY-MM-DD HH:mm:ss"),
                      note: verificationNotes,
                      action: verificationAction,
                      items: verificationItems.map((item) => ({
                        itemId: item.itemId,
                        productName: item.productName,
                        skucode: item.skucode,
                        quantity: item.quantity,
                        qualityRating: item.qualityRating,
                        returnReason: item.returnReason,
                        returnAction: item.returnAction,
                      })),
                    },
                  };

                  await handleSubmitUpdateStage(payload, "verification");
                }}
                className="bg-blue-600 hover:bg-blue-700"
              >
                <CheckCircle2 className="h-4 w-4 mr-2" />
                Complete Verification
              </Button>
            </div>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delivery Modal */}
      <Dialog open={showDeliveryModal} onOpenChange={setShowDeliveryModal}>
        <DialogContent className="max-w-3xl rounded-lg">
          <DialogHeader>
            <DialogTitle className="text-xl font-bold flex items-center gap-2">
              <Truck className="h-5 w-5 text-blue-600" />
              Schedule Delivery
            </DialogTitle>
            <DialogDescription>
              Schedule delivery of replacement items to the customer.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-6 py-4">
            {/* Delivery Date */}
            <div className="space-y-2">
              <Label htmlFor="delivery-date" className="text-sm font-medium">
                Delivery Date <span className="text-red-500">*</span>
              </Label>
              <Input
                id="delivery-date"
                type="datetime-local"
                value={deliveryDate}
                onChange={(e) => setDeliveryDate(e.target.value)}
                className="w-full"
                required
              />
            </div>

            {/* Items Selection */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Label className="text-sm font-medium">
                  Items for Delivery
                </Label>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    // Toggle all items
                    const allSelected = deliveryItems.every(
                      (item) => item.isSelected
                    );
                    setDeliveryItems(
                      deliveryItems.map((item) => ({
                        ...item,
                        isSelected: !allSelected,
                      }))
                    );
                  }}
                  className="text-xs h-7"
                >
                  {deliveryItems.every((item) => item.isSelected) ? (
                    <>Deselect All</>
                  ) : (
                    <>Select All</>
                  )}
                </Button>
              </div>

              <ScrollArea className="h-[300px] border rounded-md p-2">
                <div className="space-y-2">
                  {deliveryItems.map((item, index) => (
                    <div
                      key={item.itemId}
                      className={`p-3 rounded-lg border ${
                        item.isSelected
                          ? "border-blue-200 bg-blue-50"
                          : "border-gray-200"
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <input
                            type="checkbox"
                            id={`delivery-item-${item.itemId}`}
                            checked={item.isSelected}
                            onChange={() => {
                              const updatedItems = [...deliveryItems];
                              updatedItems[index] = {
                                ...updatedItems[index],
                                isSelected: !updatedItems[index].isSelected,
                              };
                              setDeliveryItems(updatedItems);
                            }}
                            className="h-4 w-4 text-blue-600 rounded"
                          />
                          <div>
                            <p className="font-medium text-sm">
                              {item.productName}
                            </p>
                            <div className="flex items-center gap-2 mt-1">
                              <Badge variant="outline" className="text-xs">
                                {item.skucode}
                              </Badge>
                              <span className="text-xs text-gray-500">
                                Qty: {item.quantity}
                              </span>
                            </div>
                            {item.returnReason && (
                              <div className="mt-1">
                                <span className="text-xs text-gray-500">
                                  Return reason:{" "}
                                  <span className="font-medium">
                                    {item.returnReason}
                                  </span>
                                </span>
                              </div>
                            )}
                            {item.returnAction && (
                              <div className="mt-0.5">
                                <span className="text-xs text-gray-500">
                                  Action:{" "}
                                  <span className="font-medium">
                                    {item.returnAction}
                                  </span>
                                </span>
                              </div>
                            )}
                          </div>
                        </div>
                        <div>
                          <Badge
                            className={
                              item.isSelected
                                ? "bg-blue-100 text-blue-800"
                                : "bg-gray-100 text-gray-800"
                            }
                          >
                            {item.isSelected ? "Selected" : "Not Selected"}
                          </Badge>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </ScrollArea>
            </div>

            {/* Notes */}
            <div className="space-y-2">
              <Label htmlFor="delivery-notes" className="text-sm font-medium">
                Delivery Notes
              </Label>
              <Textarea
                id="delivery-notes"
                placeholder="Add any notes or instructions for the delivery..."
                value={deliveryItemNotes}
                onChange={(e) => setDeliveryItemNotes(e.target.value)}
                className="min-h-[100px]"
              />
            </div>
          </div>

          <DialogFooter className="flex justify-between items-center border-t pt-4">
            <div>
              <p className="text-sm text-gray-500">
                {deliveryItems.filter((item) => item.isSelected).length} of{" "}
                {deliveryItems.length} items selected for delivery
              </p>
            </div>
            <div className="flex gap-3">
              <Button
                variant="outline"
                onClick={() => setShowDeliveryModal(false)}
              >
                Cancel
              </Button>
              <Button
                onClick={async () => {
                  // Process delivery scheduling
                  if (!deliveryDate) {
                    toast.error("Please select a delivery date");
                    return;
                  }

                  if (
                    deliveryItems.filter((item) => item.isSelected).length === 0
                  ) {
                    toast.error("Please select at least one item for delivery");
                    return;
                  }

                  const payload = {
                    id: orderData._id,
                    type: "delivery",
                    main: "delivery",
                    isSubStage: false,
                    status: "completed",
                    data: {
                      deliveryDate: dayjs(deliveryDate).format(
                        "YYYY-MM-DD HH:mm:ss"
                      ),
                      note: deliveryItemNotes,
                      items: deliveryItems.filter((item) => item.isSelected),
                    },
                  };

                  await handleSubmitUpdateStage(payload, "delivery");
                }}
                disabled={
                  !deliveryDate ||
                  deliveryItems.filter((item) => item.isSelected).length === 0
                }
                className="bg-blue-600 hover:bg-blue-700"
              >
                <Truck className="h-4 w-4 mr-2" />
                Schedule Delivery
              </Button>
            </div>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </Dialog>
  );
};

export default ViewOrder;
