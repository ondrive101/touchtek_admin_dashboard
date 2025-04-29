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
import { Loader2, Search, Plus, Trash2, X, Minus, ShoppingCart, RefreshCw, RotateCw } from "lucide-react";
import { Icon } from "@iconify/react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import day from "dayjs";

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
  AvatarImage,
} from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { createReturnOrder } from "@/action/crm/controller";

const paymentTypes = ["Cash", "Credit Card", "Bank Transfer"];
const orderTypes = ["Standard", "Urgent", "Scheduled"];
const orderStatuses = ["Pending"];
const returnReasonOptions = ["Defective", "Wrong Item", "Not as Described", "Changed Mind", "Other"];
const returnActionOptions = ["Replace", "Repair", "Refund"];


const CreateReturnOrder = ({ session, customerList, productList,salesOrderList }) => {
  console.log("customerList", customerList);
  console.log("productList", productList);
  console.log("salesOrderList", salesOrderList);

  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    customer: "",
    orderStatus: "Pending",
    orderType: "",
    returnDate: day().format("YYYY-MM-DD"),
    returnNote: "",
  });
  
  const [returnItems, setReturnItems] = useState([]);
  const [productSearchQuery, setProductSearchQuery] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [customerSearchInput, setCustomerSearchInput] = useState("");
  const [foundCustomers, setFoundCustomers] = useState([]);
  const [selectedCustomer, setSelectedCustomer] = useState(null);
  const [customerNotFound, setCustomerNotFound] = useState(false);
  const [returnReasons, setReturnReasons] = useState({});
  const [returnActions, setReturnActions] = useState({});
  const [customerOrders, setCustomerOrders] = useState([]);
  const [availableProducts, setAvailableProducts] = useState([]);

  const handleInputChange = (name, value, type) => {
    if (type === "select-one") {
      const selectedValue = value;

      if (name === "customer") {
        setFormData({
          ...formData,
          customer: selectedValue,
        });
      }

      if (name === "orderStatus") {
        setFormData({
          ...formData,
          orderStatus: selectedValue,
        });
      }

      if (name === "payment") {
        setFormData({
          ...formData,
          payment: selectedValue,
        });
      }

      if (name === "orderType") {
        setFormData({
          ...formData,
          orderType: selectedValue,
        });
      }
    }

    setFormData({
      ...formData,
      [name]: value,
    });
  };



  const resetForm = () => {
    setFormData({
      customer: "",
      orderStatus: "Pending",
      orderType: "",
      returnDate: day().format("YYYY-MM-DD"),
      returnNote: "",
    });
    setReturnItems([]);
    setProductSearchQuery("");
    setCustomerSearchInput("");
    setFoundCustomers([]);
    setSelectedCustomer(null);
    setCustomerNotFound(false);
    setCustomerOrders([]);
    setAvailableProducts([]);
    setReturnReasons({});
    setReturnActions({});
  };

  // Function to search for customers by ID or name
  const searchCustomer = () => {
    if (!customerSearchInput.trim()) {
      toast.error("Please enter a customer ID or name", {
        autoClose: 1000,
      });
      return;
    }

    const searchTerm = customerSearchInput.trim().toLowerCase();

  
    
    // Find all matching customers
    const matchingCustomers = customerList.filter(
      (customer) =>
        customer.customerId?.toLowerCase() === searchTerm ||
        customer.name?.toLowerCase().includes(searchTerm)
    );

    if (matchingCustomers.length > 0) {
      setFoundCustomers(matchingCustomers);
      setCustomerNotFound(false);
      
      // If only one customer found, select it automatically
      if (matchingCustomers.length === 1) {
        selectCustomer(matchingCustomers[0]);
        toast.success(`Customer found: ${matchingCustomers[0].name}`, {
          autoClose: 1000,
        });
      } else {
        toast.success(`${matchingCustomers.length} customers found`, {
          autoClose: 1000,
        });
      }
    } else {
      setFoundCustomers([]);
      setSelectedCustomer(null);
      setFormData({
        ...formData,
        customer: "",
      });
      setCustomerNotFound(true);
      toast.error("Customer not found", {
        autoClose: 1000,
      });
    }
  };

  // Function to select a customer from the list
  const selectCustomer = (customer) => {
    setSelectedCustomer(customer);
    setFormData({
      ...formData,
      customer: customer._id,
    });
    setFoundCustomers([]);
    
    // Filter sales orders for this customer
    const customerSalesOrders = salesOrderList.filter(
      order => order.data.customer.id === customer._id && order.status === "completed"
    );
    
    if (customerSalesOrders.length === 0) {
      toast.error("This customer has not placed any orders yet", {
        autoClose: 2000,
      });
      setCustomerOrders([]);
      setAvailableProducts([]);
      return;
    }
    
    setCustomerOrders(customerSalesOrders);
    
    // Extract all products the customer has ordered
    const orderedProducts = [];
    customerSalesOrders.forEach(order => {
      order.data.items.forEach(item => {
        // Find the full product details from productList
        const fullProduct = productList.find(product => product._id === item.itemId);
        if (fullProduct) {
          // Add order information to the product
          orderedProducts.push({
            ...fullProduct,
            orderCode: order.orderCode,
            orderDate: order.createdAt,
            quantityOrdered: item.quantitySelected,
            originalRate: item.ratePerUnit
          });
        }
      });
    });
    
    setAvailableProducts(orderedProducts);
    toast.success(`Found ${orderedProducts.length} products ordered by this customer`, {
      autoClose: 1000,
    });
  };

  // Function to clear customer search
  const clearCustomerSearch = () => {
    setCustomerSearchInput("");
    setFoundCustomers([]);
    setSelectedCustomer(null);
    setCustomerNotFound(false);
    setCustomerOrders([]);
    setAvailableProducts([]);
    setFormData({
      ...formData,
      customer: "",
    });
  };

  // Function to filter products based on search input and customer's ordered products
  const filteredProducts = availableProducts.filter((item) =>
    item.skucode?.toLowerCase().includes(productSearchQuery.toLowerCase()) || 
    item.productName?.toLowerCase().includes(productSearchQuery.toLowerCase())
  );

  // Function to add product to the return items table
  const addProductToReturn = (product) => {
    const existingItem = returnItems.find((item) => item._id === product._id);

    if (existingItem) {
      // If product already exists, show a message
      toast.error(`${product.productName || product.skucode} already in return list`, {
        autoClose: 1000,
      });
      return;
    } else {
      // Add new product with default values
      setReturnItems([
        ...returnItems, 
        { 
          ...product, 
          quantity: 1,
          ratePerUnit: product.originalRate || product.main?.rate || 0,
          totalValue: product.originalRate || product.main?.rate || 0,
          returnReason: "Defective",
          returnAction: "Replace",
          orderCode: product.orderCode,
          orderDate: product.orderDate,
          notes: ""
        }
      ]);

      // Set default return reason and action
      setReturnReasons({
        ...returnReasons,
        [product._id]: "Defective"
      });

      setReturnActions({
        ...returnActions,
        [product._id]: "Replace"
      });
    }

    // Show success alert
    toast.success(`${product.productName || product.skucode} added to return list`, {
      autoClose: 1000,
    });
  };

  // Function to remove product from the return items table
  const removeProductFromReturn = (id) => {
    const itemToRemove = returnItems.find((item) => item._id === id);
    setReturnItems(returnItems.filter((item) => item._id !== id));

    // Show alert
    toast.success(`${itemToRemove.productName || itemToRemove.skucode} removed from return list`, {
      autoClose: 1000,
    });
  };

  // Function to update product quantity and recalculate total
  const updateQuantity = (id, quantity) => {
    if (quantity <= 0) {
      toast.error("Quantity must be greater than 0", {
        autoClose: 1000,
      });
      return;
    }
    
    setReturnItems(
      returnItems.map((item) =>
        item._id === id
          ? { 
              ...item, 
              quantity: quantity,
              totalValue: quantity * item.ratePerUnit
            }
          : item
      )
    );
  };



  // Function to update return reason
  const updateReturnReason = (id, reason) => {
    setReturnReasons({
      ...returnReasons,
      [id]: reason
    });
    
    setReturnItems(
      returnItems.map((item) =>
        item._id === id
          ? { 
              ...item, 
              returnReason: reason
            }
          : item
      )
    );
  };

  // Function to update return action
  const updateReturnAction = (id, action) => {
    setReturnActions({
      ...returnActions,
      [id]: action
    });
    
    setReturnItems(
      returnItems.map((item) =>
        item._id === id
          ? { 
              ...item, 
              returnAction: action
            }
          : item
      )
    );
  };


 
  const handleSubmit = async () => {
    try {
      // Validate all required fields
      if (!formData.customer) {
        toast.error("Customer is required", {
          autoClose: 1000,
        });
        return;
      }
      if (!formData.orderStatus) {
        toast.error("Order Status is required", {
          autoClose: 1000,
        });
        return;
      }
 
      if (!formData.orderType) {
        toast.error("Order Type is required", {
          autoClose: 1000,
        });
        return;
      }
      if (!formData.returnDate) {
        toast.error("Return Date is required", {
          autoClose: 1000,
        });
        return;
      }
      if (!returnItems.length) {
        toast.error("At least one product is required", {
          autoClose: 1000,
        });
        return;
      }

      // Find the selected customer from the list
      const customerDetails = customerList.find((customer) => customer._id === formData.customer);

      // Prepare return items data
      const returnItemsData = returnItems.map((item) => {
        const itemTotal = (item.quantity || 1) * (item.ratePerUnit || 0);
        
        return {
          itemId: item._id,
          productName: item.productName,
          category: item.category,
          productCode: item.productCode,
          skucode: item.skucode,
          subCategory: item.subCategory,
          quantity: item.quantity || 1,
          data: item.data,
          ratePerUnit: 0,
          totalValue: 0,
          returnReason: item.returnReason || "Defective",
          returnAction: item.returnAction || "Replace",
          notes: item.notes || "",
        };
      });

      // Calculate subtotal
      const subtotal = returnItemsData.reduce((sum, item) => sum + item.totalValue, 0);
      const grandTotal = subtotal;

      // Create the comprehensive return order object
      const returnOrderData = {
        // Order metadata
        returnDate: formData.returnDate,
        orderStatus: formData.orderStatus,
        orderType: formData.orderType,
        returnNote: formData.returnNote,
        createdAt: new Date().toISOString(),
        
        // Customer information
        customer: {
          id: customerDetails._id,
          customerId: customerDetails.customerId,
          name: customerDetails.name,
          email: customerDetails.email,
          contactNumber: customerDetails.contactNumber,
          address: customerDetails.streetAddress ? 
            `${customerDetails.streetAddress}, ${customerDetails.city || ''}, ${customerDetails.state || ''}` : 
            'No address provided'
        },
        
        // Return items
        items: returnItemsData,
        
        // Financial details
        financialSummary: {
          subtotal: subtotal,
          grandTotal: grandTotal,
          currency: "INR"
        },
        
        // Related orders
        relatedOrders: customerOrders.map(order => ({
          orderId: order._id,
          orderCode: order.orderCode,
          orderDate: order.createdAt
        }))
      };

      console.log(returnOrderData);
      // const response = await createReturnOrder(returnOrderData, session);

      // if (response.status === "success") {
      //   toast.success("Return order created successfully", {
      //     autoClose: 1000,
      //   });
      //   resetForm();
      //   setShowModal(false);
      // }
      // if (response.status === "fail") {
      //   toast.error(response.message, {
      //     autoClose: 1000,
      //   });
      //   setLoading(false);
      // }


      
    } catch (error) {
      console.log(error);
      setLoading(false);
      toast.error(error.response?.data?.msg || "An error occurred while creating the return order", {
        autoClose: 1000,
      });
    }
  };

  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button size="md" className="rounded-lg text-default-200 font-medium" onClick={() => setShowModal(true)}>
          <RefreshCw className="w-5 h-5 ltr:mr-2 rtl:ml-2" />
          Create Return Order
        </Button>
      </DialogTrigger>

      {showModal && (
        <DialogContent size="full" onInteractOutside={() => resetForm()}>
          <ScrollArea className="h-[700px] p-5 ">
          <DialogHeader>
            <div className="flex items-center gap-3 p-2">
              <div className="h-12 w-12 rounded-sm border border-border grid place-content-center bg-blue-50">
                <Icon
                  icon="heroicons:shopping-cart"
                  className="w-5 h-5 text-blue-500"
                />
              </div>
              <div>
                <div className="text-base font-semibold text-default-700 mb-1">
                  Create New Return Order
                </div>
                <p className="text-xs text-default-500">
                  Search for customers and add products to be returned
                </p>
              </div>
            </div>
          </DialogHeader>

          <div className="space-y-6">
            {/* Supplier and Order Details Section */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {/* Customer Selection */}
              <Card className="col-span-1 shadow-sm">
                <CardHeader className="pb-3">
                  <CardTitle className="text-base font-medium">Customer Information</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <div className="flex gap-2">
                      <Input
                        type="text"
                        placeholder="Search by Customer ID or Name"
                        value={customerSearchInput}
                        onChange={(e) => setCustomerSearchInput(e.target.value)}
                        className="w-full"
                      />
                      <Button 
                        type="button" 
                        onClick={searchCustomer}
                        className="whitespace-nowrap bg-blue-500 hover:bg-blue-600"
                      >
                        <Search className="w-4 h-4 mr-2" />
                        Search
                      </Button>
                    </div>
                    
                    {/* Display multiple customers if found */}
                    {foundCustomers.length > 1 && (
                      <div className="border rounded-md p-3 bg-gray-50 mt-2">
                        <h3 className="font-medium text-sm mb-2">Found {foundCustomers.length} customers:</h3>
                        <ScrollArea className="h-[150px]">
                          {foundCustomers.map((customer) => (
                            <div 
                              key={customer._id}
                              className="border-b last:border-0 p-2 hover:bg-gray-100 cursor-pointer"
                              onClick={() => selectCustomer(customer)}
                            >
                              <div className="flex justify-between">
                                <h4 className="font-medium">{customer.name}</h4>
                                <span className="text-xs bg-blue-100 text-blue-800 px-2 py-0.5 rounded">
                                  {customer.customerId}
                                </span>
                              </div>
                              <div className="text-xs text-gray-600 mt-1">
                                {customer.contactNumber} • {customer.email || 'No email'}
                              </div>
                            </div>
                          ))}
                        </ScrollArea>
                      </div>
                    )}
                    
                    {/* Display selected customer */}
                    {selectedCustomer && (
                      <div className="border rounded-md p-3 bg-blue-50">
                        <div className="flex justify-between items-start mb-2">
                          <div>
                            <h3 className="font-semibold text-base">{selectedCustomer.name}</h3>
                            <p className="text-sm text-gray-600">ID: {selectedCustomer.customerId}</p>
                          </div>
                          <Button 
                            variant="ghost" 
                            size="sm" 
                            onClick={clearCustomerSearch}
                            className="h-8 w-8 p-0 text-gray-500 hover:text-red-500"
                          >
                            <X className="h-4 w-4" />
                          </Button>
                        </div>
                        <div className="grid grid-cols-1 gap-y-1 text-sm">
                          <div>
                            <span className="text-gray-500">Email:</span> {selectedCustomer.email || 'N/A'}
                          </div>
                          <div>
                            <span className="text-gray-500">Contact:</span> {selectedCustomer.contactNumber || 'N/A'}
                          </div>
                          <div>
                            <span className="text-gray-500">Address:</span> {selectedCustomer.streetAddress ? `${selectedCustomer.streetAddress}, ${selectedCustomer.city || ''}, ${selectedCustomer.state || ''}` : 'N/A'}
                          </div>
                        </div>
                      </div>
                    )}
                    
                    {customerNotFound && (
                      <div className="border border-red-200 rounded-md p-3 bg-red-50 text-center">
                        <p className="text-red-600">No customer found with the provided ID or name</p>
                        <Button 
                          variant="ghost" 
                          size="sm" 
                          onClick={clearCustomerSearch}
                          className="mt-2 text-xs"
                        >
                          Clear Search
                        </Button>
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>

              {/* Return Order Details */}
              <Card className="col-span-1 md:col-span-2 shadow-sm">
                <CardHeader className="pb-3">
                  <CardTitle className="text-base font-medium">Return Order Details</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div>
                      <Label className="text-sm font-medium mb-2 block">
                        Order Status
                      </Label>
                      <Select
                        defaultValue="Pending"
                        onValueChange={(data) =>
                          handleInputChange("orderStatus", data, "select-one")
                        }
                      >
                        <SelectTrigger className="w-full">
                          <SelectValue placeholder="Order Status" />
                        </SelectTrigger>
                        <SelectContent className="z-[1000]">
                          {orderStatuses.map((status) => (
                            <SelectItem key={status} value={status}>
                              {status}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    
                

                    <div>
                      <Label className="text-sm font-medium mb-2 block">Order Type</Label>
                      <Select
                        onValueChange={(data) =>
                          handleInputChange("orderType", data, "select-one")
                        }
                      >
                        <SelectTrigger className="w-full">
                          <SelectValue placeholder="Order Type" />
                        </SelectTrigger>
                        <SelectContent className="z-[1000]">
                          {orderTypes.map((type) => (
                            <SelectItem key={type} value={type}>
                              {type}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>

                    <div></div>
                    <div className="col-span-3">
                      <Label className="text-sm font-medium mb-2 block">Return Note</Label>
                      <Textarea
                        placeholder="Type any additional notes about the return here..."
                        className="resize-none"
                        onChange={(data) =>
                          handleInputChange("returnNote", data.target.value, "input")
                        }
                      />
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Product Search Section */}
            <Card className="shadow-sm">
              <CardHeader className="pb-3">
                <div className="flex justify-between items-center">
                  <CardTitle className="text-base font-medium">Add Products for Return</CardTitle>
                  <div className="flex items-center gap-2">
                    <Badge variant="outline" className="font-normal">
                      {returnItems.length} items in return
                    </Badge>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {/* Search Input */}
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                    <Input
                      type="text"
                      placeholder="Search products by code or name..."
                      value={productSearchQuery}
                      onChange={(e) => setProductSearchQuery(e.target.value)}
                      className="pl-10"
                    />
                  </div>

                  {/* Products List */}
                  <div className="border rounded-md">
                    <ScrollArea className="h-[200px]">
                      {filteredProducts.length > 0 ? (
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2 p-2">
                          {filteredProducts.map((item) => (
                            <div
                              key={item._id}
                              className="flex items-center justify-between p-2 hover:bg-gray-50 rounded-md border"
                            >
                              <div className="flex items-center gap-3">
                                <Avatar className="rounded-md h-10 w-10 bg-blue-100">
                                  <AvatarImage src={item.image} />
                                  <AvatarFallback className="bg-blue-100 text-blue-600">
                                    {item.productName?.substring(0, 2) || item.skucode?.substring(0, 2) || "PD"}
                                  </AvatarFallback>
                                </Avatar>
                                <div>
                                  <p className="text-sm font-medium">
                                    {item.productName || item.skucode}
                                  </p>
                                  <p className="text-xs text-gray-500">
                                    {item.skucode} • {item.subCategory || 'N/A'}
                                  </p>
                                  {item.shortDescription && (
                                    <p className="text-xs text-gray-600 italic mt-1">
                                      {item.shortDescription.length > 30 
                                        ? `${item.shortDescription.substring(0, 30)}...` 
                                        : item.shortDescription}
                                    </p>
                                  )}
                                </div>
                              </div>
                              <Button
                                size="sm"
                                variant="ghost"
                                className="h-8 text-blue-600 hover:text-blue-800 hover:bg-blue-50"
                                onClick={() => addProductToReturn(item)}
                              >
                                <RefreshCw className="h-4 w-4 mr-1" />
                                Return
                              </Button>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <div className="flex flex-col items-center justify-center h-[200px] text-center">
                          <p className="text-gray-500">No products found</p>
                        </div>
                      )}
                    </ScrollArea>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Return Items Table Section */}
            <Card className="shadow-sm">
              <CardHeader className="pb-3">
                <CardTitle className="text-base font-medium">Return Items</CardTitle>
              </CardHeader>
              <CardContent>
                {returnItems.length > 0 ? (
                  <div className="space-y-4">
                    <div className="border rounded-md overflow-hidden">
                      <Table>
                        <TableHeader>
                          <TableRow>
                            <TableHead className="text-center">Product</TableHead>
                            <TableHead><div className="text-left">Category</div></TableHead>
                            <TableHead><div className="text-center">Return Reason</div></TableHead>
                            <TableHead><div className="text-center">Action</div></TableHead>
                            <TableHead><div className="text-center">Quantity</div></TableHead>
                            <TableHead className="text-center w-[80px]">Actions</TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {returnItems.map((item) => (
                            <TableRow key={item._id}>
                              <TableCell className="text-center">
                                <div className="flex items-center gap-3">
                                  <Avatar className="rounded-md h-10 w-10 bg-blue-100">
                                    <AvatarImage src={item.image} />
                                    <AvatarFallback className="bg-blue-100 text-blue-600">
                                      {item.productName?.substring(0, 2) || item.skucode?.substring(0, 2) || "PD"}
                                    </AvatarFallback>
                                  </Avatar>
                                  <div className="text-left">
                                    <p className="font-medium">{item.productName || item.skucode}</p>
                                    <p className="text-xs text-gray-500">{item.skucode}</p>
                                  </div>
                                </div>
                              </TableCell>
                              <TableCell className="text-center">
                              <div className="text-left">
                                    <p className="font-medium">{item.category}</p>
                                    <p className="text-xs text-gray-500">{item.subCategory}</p>
                                  </div>
                              </TableCell>
                              <TableCell className="text-center">
                                <Select
                                  value={item.returnReason || "Defective"}
                                  onValueChange={(value) => updateReturnReason(item._id, value)}
                                >
                                  <SelectTrigger className="w-full">
                                    <SelectValue />
                                  </SelectTrigger>
                                  <SelectContent className="z-[1000]">
                                    {returnReasonOptions.map((reason) => (
                                      <SelectItem key={reason} value={reason}>{reason}</SelectItem>
                                    ))}
                                  </SelectContent>
                                </Select>
                              </TableCell>
                              <TableCell className="text-center">
                                <Select
                                  value={item.returnAction || "Replace"}
                                  onValueChange={(value) => updateReturnAction(item._id, value)}
                                >
                                  <SelectTrigger className="w-full">
                                    <SelectValue />
                                  </SelectTrigger>
                                  <SelectContent className="z-[1000]">
                                    {returnActionOptions.map((action) => (
                                      <SelectItem key={action} value={action}>{action}</SelectItem>
                                    ))}
                                  </SelectContent>
                                </Select>
                              </TableCell>
                              
                              <TableCell className="text-center">
                                <div className="flex items-center justify-center gap-2">
                                  <Button
                                    variant="outline"
                                    size="icon"
                                    className="h-7 w-7"
                                    onClick={() => updateQuantity(item._id, Math.max(1, (item.quantity || 1) - 1))}
                                  >
                                    <Minus className="h-3 w-3" />
                                  </Button>
                                  <Input
                                    type="number"
                                    min="1"
                                    value={item.quantity || 1}
                                    onChange={(e) => updateQuantity(item._id, parseInt(e.target.value) || 1)}
                                    className="w-16 text-center"
                                  />
                                  <Button
                                    variant="outline"
                                    size="icon"
                                    className="h-7 w-7"
                                    onClick={() => updateQuantity(item._id, (item.quantity || 1) + 1)}
                                  >
                                    <Plus className="h-3 w-3" />
                                  </Button>
                                </div>
                              </TableCell>
                              <TableCell className="text-center">
                                <Button
                                  variant="ghost"
                                  size="icon"
                                  className="h-8 w-8 text-red-500 hover:text-red-700 hover:bg-red-50 mx-auto"
                                  onClick={() => removeProductFromReturn(item._id)}
                                >
                                  <Trash2 className="h-4 w-4" />
                                </Button>
                              </TableCell>
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                    </div>

                    {/* Return Order Summary */}
                    <div className="flex justify-end p-4 bg-gray-50 rounded-md">
                      <div className="w-80 space-y-2">
                        <div className="flex justify-between items-center">
                          <span className="text-gray-600">Total Items:</span>
                          <span className="font-medium">{returnItems.length}</span>
                        </div>
                        <div className="flex justify-between items-center">
                          <span className="text-gray-600">Subtotal:</span>
                          <span className="font-medium">
                            ₹{returnItems.reduce((sum, item) => sum + ((item.quantity || 1) * (item.ratePerUnit || 0)), 0).toLocaleString()}
                          </span>
                        </div>
                        

                        
                        <div className="flex justify-between items-center border-t border-gray-300 pt-2 mt-2">
                          <span className="text-gray-700 font-medium">Total Amount:</span>
                          <span className="text-lg font-semibold text-blue-600">
                            ₹{returnItems.reduce((sum, item) => {
                              const itemTotal = (item.quantity || 1) * (item.ratePerUnit || 0);
                              return sum + itemTotal;
                            }, 0).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="flex flex-col items-center justify-center py-12 text-center">
                    <RefreshCw className="h-12 w-12 text-gray-300 mb-2" />
                    <p className="text-gray-500 mb-4">Your return list is empty</p>
                    <p className="text-sm text-gray-400 max-w-md">Search and add products from the section above to create your return order.</p>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Footer */}
          <DialogFooter className="flex justify-between items-center pt-4 border-t">
            <div className="text-sm text-gray-500">
              {selectedCustomer ? (
                <span>Creating return order for <span className="font-medium">{selectedCustomer.name}</span></span>
              ) : (
                <span>Please select a customer</span>
              )}
            </div>
            <div className="flex gap-3">
              <DialogClose asChild>
                <Button variant="outline" type="button" onClick={resetForm}>
                  Cancel
                </Button>
              </DialogClose>

              {loading ? (
                <Button disabled className="bg-blue-500 hover:bg-blue-600">
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Processing...
                </Button>
              ) : (
                <Button type="button" onClick={handleSubmit} className="bg-blue-500 hover:bg-blue-600">
                  Create Return Order
                </Button>
              )}
            </div>
          </DialogFooter>
          </ScrollArea>
        </DialogContent>
      )}
    </Dialog>
  );
};

export default CreateReturnOrder;
