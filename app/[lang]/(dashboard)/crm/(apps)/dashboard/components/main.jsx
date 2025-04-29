"use client"
import React, { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import {
  ShoppingCart,
  Package,
  Check,
  TruckIcon,
  AlertCircle,
  ChevronDown,
  Plus,
  BarChart3,
  PieChart,
  Calendar,
  Users,
  DollarSign,
  Clock,
  ArrowUp,
  ArrowDown,
  Filter,
  RefreshCw,
  Bell,
  Settings,
  ChevronRight,
  Layers,
  Activity,
  Hand,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "@/components/ui/card";
import Link from "next/link";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Separator } from "@/components/ui/separator";
import { ScrollArea } from "@/components/ui/scroll-area";
import { format } from "date-fns";

const OrderDashboard = ({salesOrderList}) => {
  const [timeFilter, setTimeFilter] = useState("Today");
  
  // Process sales order data
  const orders = salesOrderList || [];
  
  // Count orders by stage
  const countByStage = {
    received: 0,
    punched: 0,
    verification: 0,
    packing: 0,
    delivery: 0
  };
  
  // Process orders to determine their current stage
  orders.forEach(order => {
    const stages = order.data.stage || [];
    let currentStage = "received";
    
    // Find the last completed stage
    stages.forEach(stage => {
      if (stage.status === "completed") {
        currentStage = stage.type;
      }
    });
    
    // Increment the count for this stage
    if (countByStage.hasOwnProperty(currentStage)) {
      countByStage[currentStage]++;
    }
  });
  
  // Calculate total orders
  const totalOrders = orders.length;
  
  // Calculate orders that need verification
  const needVerification = orders.filter(order => {
    const stages = order.data.stage || [];
    return stages.some(stage => stage.type === "verification" && stage.status === "pending");
  }).length;
  
  // Calculate orders ready to pack
  const readyToPack = orders.filter(order => {
    const stages = order.data.stage || [];
    return stages.some(stage => stage.type === "verification" && stage.status === "completed") &&
           stages.some(stage => stage.type === "packing" && stage.status === "pending");
  }).length;
  
  // Calculate orders out for delivery
  const outForDelivery = orders.filter(order => {
    const stages = order.data.stage || [];
    return stages.some(stage => stage.type === "packing" && stage.status === "completed") &&
           stages.some(stage => stage.type === "delivery" && stage.status === "pending");
  }).length;
  
  const statsCards = [
    {
      title: "Orders Today",
      value: totalOrders,
      change: `${totalOrders > 0 ? '+' : ''}${Math.round((totalOrders/100) * 100)}% from yesterday`,
      trend: "up",
      icon: <ShoppingCart className="h-5 w-5 text-blue-500" />,
      bgColor: "bg-blue-50"
    },
    {
      title: "To Be Verified",
      value: needVerification,
      change: `${needVerification > 0 ? needVerification : 0} pending`,
      trend: "warning",
      icon: <AlertCircle className="h-5 w-5 text-yellow-500" />,
      bgColor: "bg-yellow-50"
    },
    {
      title: "Ready to Pack",
      value: readyToPack,
      change: `${readyToPack > 0 ? readyToPack : 0} processed`,
      trend: "up",
      icon: <Package className="h-5 w-5 text-green-500" />,
      bgColor: "bg-green-50"
    },
    {
      title: "Out for Delivery",
      value: outForDelivery,
      change: `${outForDelivery > 0 ? outForDelivery : 0} today`,
      trend: "neutral",
      icon: <TruckIcon className="h-5 w-5 text-purple-500" />,
      bgColor: "bg-purple-50"
    }
  ];

  const pipelineStages = [
    { name: "Received", count: totalOrders, icon: <ShoppingCart className="h-5 w-5" />, color: "bg-blue-500" },
    { name: "Punched", count: countByStage.punched, icon: <Hand className="h-5 w-5" />, color: "bg-yellow-500" },
    { name: "Verified", count: countByStage.verification, icon: <Check className="h-5 w-5" />, color: "bg-green-500" },
    { name: "Packed", count: countByStage.packing, icon: <Package className="h-5 w-5" />, color: "bg-blue-500" },
    { name: "Delivered", count: countByStage.delivery, icon: <TruckIcon className="h-5 w-5" />, color: "bg-purple-500" }
  ];

  // Map orders to the format needed for the recent orders table
  const recentOrders = orders.map(order => {
    // Determine current status
    let status = "Received";
    let action = "Punch";
    let statusColor = "bg-blue-100 text-blue-800";
    
    const stages = order.data.stage || [];
    stages.forEach(stage => {
      if (stage.status === "completed") {
        switch(stage.type) {
          case "punched":
            status = "Punched";
            action = "Verify";
            statusColor = "bg-yellow-100 text-yellow-800";
            break;
          case "verification":
            status = "Verified";
            action = "Pack";
            statusColor = "bg-green-100 text-green-800";
            break;
          case "packing":
            status = "Packed";
            action = "Ship";
            statusColor = "bg-blue-100 text-blue-800";
            break;
          case "delivery":
            status = "Shipped";
            action = "Track";
            statusColor = "bg-purple-100 text-purple-800";
            break;
        }
      }
    });
    
    // Calculate total items
    const totalItems = order.data.items.reduce((sum, item) => sum + item.quantitySelected, 0);
    
    return {
      id: order.orderCode,
      customer: order.data.customer.name,
      items: totalItems,
      value: `₹${order.data.financialSummary.grandTotal.toLocaleString()}`,
      status,
      action,
      statusColor
    };
  });

  // Filter orders that need to be punched (assuming all orders in the system are already punched)
  const pendingOrders = [];
  
  // Filter orders that need verification
  const pendingVerifications = orders
    .filter(order => {
      const stages = order.data.stage || [];
      return stages.some(stage => stage.type === "verification" && stage.status === "pending");
    })
    .map(order => {
      // Calculate total items
      const totalItems = order.data.items.reduce((sum, item) => sum + item.quantitySelected, 0);
      
      return {
        id: order.orderCode,
        customer: order.data.customer.name,
        items: totalItems,
        value: `₹${order.data.financialSummary.grandTotal.toLocaleString()}`,
        priority: "Standard",
        priorityColor: ""
      };
    });

  // Get the current date for the dashboard header
  const currentDate = new Date();
  const formattedDate = format(currentDate, 'MMMM d, yyyy');
  
  return (
    <div className="space-y-8 p-6 bg-slate-50">
      {/* Dashboard Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Order Dashboard</h1>
          <p className="text-muted-foreground">{formattedDate}</p>
        </div>
        <div className="flex items-center space-x-2 mt-4 md:mt-0">
          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger asChild>
                <Button variant="outline" size="icon" className="bg-white">
                  <RefreshCw className="h-4 w-4" />
                </Button>
              </TooltipTrigger>
              <TooltipContent>
                <p>Refresh Data</p>
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>
          
          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger asChild>
                <Button variant="outline" size="icon" className="bg-white">
                  <Bell className="h-4 w-4" />
                </Button>
              </TooltipTrigger>
              <TooltipContent>
                <p>Notifications</p>
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>
          
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" className="bg-white">
                <Filter className="h-4 w-4 mr-2" />
                Filter
                <ChevronDown className="h-4 w-4 ml-2" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem>Today</DropdownMenuItem>
              <DropdownMenuItem>This Week</DropdownMenuItem>
              <DropdownMenuItem>This Month</DropdownMenuItem>
              <DropdownMenuItem>Custom Range</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
          
          <Button className="bg-blue-600 hover:bg-blue-700">
            <Plus className="h-4 w-4 mr-2" />
            New Order
          </Button>
        </div>
      </div>
      
      <div className="space-y-8">
          {/* Stats Cards with darker colors */}
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {statsCards.map((card, index) => {
              // Define darker background colors based on card type
              const bgColor = 
                card.title === "Orders Today" ? "bg-blue-600" :
                card.title === "To Be Verified" ? "bg-amber-600" :
                card.title === "Ready to Pack" ? "bg-green-600" :
                "bg-purple-600";
              
              const textColor = "text-white";
              const iconBgColor = "bg-white/20";
              const iconColor = "text-white";
              
              return (
                <Card key={index} className={`overflow-hidden shadow-md ${bgColor} border-none`}>
                  <CardContent className="p-6">
                    <div className="flex justify-between items-start">
                      <div>
                        <p className="text-sm font-medium text-white/80 flex items-center">
                          {card.title}
                          <TooltipProvider>
                            <Tooltip>
                              <TooltipTrigger asChild>
                                <span className="ml-1 cursor-help text-white/60">ⓘ</span>
                              </TooltipTrigger>
                              <TooltipContent>
                                <p>Statistics for {card.title.toLowerCase()}</p>
                              </TooltipContent>
                            </Tooltip>
                          </TooltipProvider>
                        </p>
                        <h3 className={`text-3xl font-bold mt-2 ${textColor}`}>{card.value}</h3>
                      </div>
                      <div className={`rounded-full p-3 ${iconBgColor}`}>
                        {React.cloneElement(card.icon, { className: `h-5 w-5 ${iconColor}` })}
                      </div>
                    </div>
                    <div className="mt-4 flex items-center">
                      {card.trend === "up" ? (
                        <ArrowUp className="h-4 w-4 text-white mr-1" />
                      ) : card.trend === "warning" ? (
                        <AlertCircle className="h-4 w-4 text-white mr-1" />
                      ) : (
                        <Activity className="h-4 w-4 text-white mr-1" />
                      )}
                      <p className="text-sm text-white/80">
                        {card.change}
                      </p>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
          {/* Order Processing Pipeline - Redesigned with subtle colors */}
          <Card className="shadow-md overflow-hidden border">
            <CardHeader className="flex flex-row items-center justify-between pb-4 bg-slate-50 border-b">
              <div>
                <CardTitle className="text-xl font-medium">Order Processing Pipeline</CardTitle>
                <CardDescription>Track orders through each stage of fulfillment</CardDescription>
              </div>
              <div className="flex items-center gap-2">
                <Select value={timeFilter} onValueChange={setTimeFilter}>
                  <SelectTrigger className="w-[140px] h-9 bg-white">
                    <Calendar className="h-4 w-4 mr-2 text-slate-500" />
                    <SelectValue placeholder="Today" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Today">Today</SelectItem>
                    <SelectItem value="This Week">This Week</SelectItem>
                    <SelectItem value="This Month">This Month</SelectItem>
                    <SelectItem value="This Year">This Year</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </CardHeader>
            <CardContent className="p-8 bg-white">
              {/* Pipeline visualization - Redesigned with subtle colors */}
              <div className="relative mb-12">
                {/* Progress bar connecting all stages */}
                <div className="absolute top-12 left-0 right-0 h-2 bg-gray-100 rounded-full">
                  <div className="h-full bg-gradient-to-r from-blue-200 via-purple-200 to-green-200 rounded-full" style={{ width: '75%' }}></div>
                </div>
                
                {/* Pipeline stages with enhanced styling */}
                <div className="grid grid-cols-5 relative z-10">
                  {pipelineStages.map((stage, index) => {
                    // Calculate percentage of total orders
                    const totalOrdersCount = pipelineStages.reduce((sum, s) => sum + s.count, 0);
                    const percentage = totalOrdersCount > 0 ? Math.round((stage.count / totalOrdersCount) * 100) : 0;
                    
                    // Define colors for each stage with transparency
                    const stageColors = {
                      Received: { bg: "bg-blue-100", light: "bg-blue-50", text: "text-blue-600" },
                      Punched: { bg: "bg-amber-100", light: "bg-amber-50", text: "text-amber-600" },
                      Verified: { bg: "bg-green-100", light: "bg-green-50", text: "text-green-600" },
                      Packed: { bg: "bg-indigo-100", light: "bg-indigo-50", text: "text-indigo-600" },
                      Delivered: { bg: "bg-purple-100", light: "bg-purple-50", text: "text-purple-600" }
                    };
                    
                    const colors = stageColors[stage.name] || { bg: "bg-gray-100", light: "bg-gray-50", text: "text-gray-600" };
                    const isActive = stage.count > 0;
                    
                    return (
                      <div key={index} className="flex flex-col items-center">
                        <div className={`rounded-full p-5 ${isActive ? colors.bg : 'bg-gray-100'} mb-6 shadow-sm transition-all duration-300 hover:scale-105 cursor-pointer relative border border-gray-100`}>
                          {React.cloneElement(stage.icon, { className: `h-6 w-6 ${colors.text}` })}
                        
                        </div>
                        <div className="text-center">
                          <p className="text-sm font-medium">{stage.name}</p>
                          <div className="mt-1">
                            <p className={`text-xl font-bold ${colors.text}`}>{stage.count}</p>
                            <div className="flex items-center justify-center gap-1 mt-1">
                              <div className={`h-1.5 w-1.5 rounded-full ${isActive ? colors.bg : 'bg-gray-300'}`}></div>
                              <p className="text-xs text-muted-foreground">{percentage}%</p>
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
              
              {/* Summary statistics - Redesigned with darker colors */}
              <div className="grid grid-cols-3 gap-8 mt-8 pt-8 border-t">
                <div className="bg-blue-50 rounded-lg p-4 text-center shadow-sm">
                  <Clock className="h-5 w-5 text-blue-500 mx-auto mb-2" />
                  <p className="text-sm font-medium text-blue-700">Processing Time</p>
                  <p className="text-2xl font-bold mt-1 text-blue-800">2.4 <span className="text-sm font-normal">days</span></p>
                </div>
                <div className="bg-green-50 rounded-lg p-4 text-center shadow-sm">
                  <Activity className="h-5 w-5 text-green-500 mx-auto mb-2" />
                  <p className="text-sm font-medium text-green-700">Completion Rate</p>
                  <p className="text-2xl font-bold mt-1 text-green-800">75<span className="text-sm font-normal">%</span></p>
                </div>
                <div className="bg-amber-50 rounded-lg p-4 text-center shadow-sm">
                  <Package className="h-5 w-5 text-amber-500 mx-auto mb-2" />
                  <p className="text-sm font-medium text-amber-700">Orders Pending</p>
                  <p className="text-2xl font-bold mt-1 text-amber-800">{totalOrders - countByStage.delivery}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Recent Orders - Enhanced with subtle colors */}
          <Card className="shadow-sm border">
            <CardHeader className="flex flex-row items-center justify-between pb-2 border-b bg-slate-50">
              <div>
                <CardTitle className="text-lg font-medium">Recent Orders</CardTitle>
                <CardDescription>Latest customer orders and their status</CardDescription>
              </div>
              <div className="flex items-center gap-2">
                <Link href="#" className="text-sm text-blue-600 hover:underline flex items-center">
                  View All <ChevronRight className="h-4 w-4 ml-1" />
                </Link>
                <Button size="sm" className="h-9 bg-white text-slate-700 border border-slate-200 hover:bg-slate-50">
                  <Plus className="h-4 w-4 mr-1" /> New Order
                </Button>
              </div>
            </CardHeader>
            <CardContent className="p-0">
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="bg-muted/50">
                      <th className="px-4 py-3 text-left text-xs font-medium text-muted-foreground">ORDER ID</th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-muted-foreground">CUSTOMER</th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-muted-foreground">ITEMS</th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-muted-foreground">VALUE</th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-muted-foreground">STATUS</th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-muted-foreground">ACTION</th>
                    </tr>
                  </thead>
                  <tbody>
                    {recentOrders.map((order, index) => {
                      // Generate initials for avatar
                      const nameParts = order.customer.split(' ');
                      const initials = nameParts.length > 1 
                        ? `${nameParts[0][0]}${nameParts[1][0]}` 
                        : nameParts[0].substring(0, 2);
                      
                      // Determine status color for the row highlight - more subtle
                      const statusHighlight = 
                        order.status === "Shipped" ? "border-l-purple-200" :
                        order.status === "Packed" ? "border-l-blue-200" :
                        order.status === "Verified" ? "border-l-green-200" :
                        order.status === "Punched" ? "border-l-amber-200" :
                        "border-l-gray-200";
                      
                      return (
                        <tr 
                          key={index} 
                          className={`border-b last:border-0 border-l-4 ${statusHighlight} hover:bg-muted/30 transition-colors`}
                        >
                          <td className="px-4 py-3 text-sm font-medium">{order.id}</td>
                          <td className="px-4 py-3">
                            <div className="flex items-center gap-2">
                              <Avatar className="h-8 w-8">
                                <AvatarFallback className="bg-primary/10 text-primary text-xs">{initials}</AvatarFallback>
                              </Avatar>
                              <div>
                                <p className="text-sm font-medium">{order.customer}</p>
                              </div>
                            </div>
                          </td>
                          <td className="px-4 py-3">
                            <div className="flex items-center">
                              <span className="text-sm">{order.items}</span>
                              <span className="ml-1 text-xs text-muted-foreground">items</span>
                            </div>
                          </td>
                          <td className="px-4 py-3">
                            <div className="text-sm font-medium">{order.value}</div>
                          </td>
                          <td className="px-4 py-3">
                            <Badge variant="outline" className={`bg-opacity-50 border-0 font-medium ${order.status === "Shipped" ? "bg-purple-50 text-purple-600" : order.status === "Packed" ? "bg-blue-50 text-blue-600" : order.status === "Verified" ? "bg-green-50 text-green-600" : order.status === "Punched" ? "bg-amber-50 text-amber-600" : "bg-gray-50 text-gray-600"}`}>
                              {order.status}
                            </Badge>
                          </td>
                          <td className="px-4 py-3">
                            <Button variant="outline" size="sm" className="h-8 rounded-lg">
                              {order.action}
                            </Button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
              
              {/* Order summary footer */}
              <div className="p-4 border-t bg-muted/20">
                <div className="flex justify-between items-center">
                  <div className="text-sm text-muted-foreground">
                    Showing <span className="font-medium">{recentOrders.length}</span> of <span className="font-medium">{totalOrders}</span> orders
                  </div>
                  <div className="flex gap-1">
                    <Button variant="outline" size="sm" disabled>
                      Previous
                    </Button>
                    <Button variant="outline" size="sm">
                      Next
                    </Button>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Pending Actions - Enhanced with darker colors */}
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            {/* Order Punch */}
            <Card className="shadow-md overflow-hidden">
              <CardHeader className="pb-2 border-b bg-blue-50">
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle className="text-lg font-medium flex items-center">
                      <ShoppingCart className="h-5 w-5 mr-2 text-blue-600" />
                      Order Punch
                    </CardTitle>
                    <CardDescription>Orders waiting to be processed</CardDescription>
                  </div>
                  <Badge variant="outline" className="bg-blue-100 text-blue-800 border-0 font-medium">
                    {pendingOrders.length} pending
                  </Badge>
                </div>
              </CardHeader>
              <CardContent className="p-0">
                <ScrollArea className="h-[320px]">
                  <div className="p-4 space-y-4">
                    {pendingOrders.length > 0 ? (
                      pendingOrders.map((order, index) => {
                        // Generate initials for avatar
                        const nameParts = order.customer.split(' ');
                        const initials = nameParts.length > 1 
                          ? `${nameParts[0][0]}${nameParts[1][0]}` 
                          : nameParts[0].substring(0, 2);
                        
                        return (
                          <div key={index} className="border rounded-lg p-4 hover:shadow-md transition-shadow bg-white">
                            <div className="flex items-start gap-3">
                              <Avatar className="h-10 w-10">
                                <AvatarFallback className="bg-blue-100 text-blue-800">{initials}</AvatarFallback>
                              </Avatar>
                              <div className="flex-1">
                                <div className="flex justify-between items-start mb-2">
                                  <div>
                                    <div className="font-medium">{order.id}</div>
                                    <div className="text-sm text-muted-foreground">{order.customer}</div>
                                  </div>
                                  <Badge variant="outline" className={`${order.priorityColor || 'bg-blue-50'} border-0`}>
                                    {order.priority || 'Standard'}
                                  </Badge>
                                </div>
                                <div className="flex justify-between items-center mt-3">
                                  <div className="flex items-center gap-4">
                                    <div className="flex flex-col">
                                      <span className="text-xs text-muted-foreground">Items</span>
                                      <span className="font-medium">{order.items}</span>
                                    </div>
                                    <Separator orientation="vertical" className="h-8" />
                                    <div className="flex flex-col">
                                      <span className="text-xs text-muted-foreground">Value</span>
                                      <span className="font-medium">{order.value}</span>
                                    </div>
                                  </div>
                                  <Button size="sm" className="bg-blue-100 text-blue-800 hover:bg-blue-200 rounded-full">
                                    Punch Now
                                  </Button>
                                </div>
                              </div>
                            </div>
                          </div>
                        );
                      })
                    ) : (
                      <div className="flex flex-col items-center justify-center py-8 text-center">
                        <div className="rounded-full bg-blue-50 p-3 mb-3">
                          <Check className="h-6 w-6 text-blue-500" />
                        </div>
                        <h3 className="text-lg font-medium">All Caught Up!</h3>
                        <p className="text-sm text-muted-foreground mt-1">No orders waiting to be punched</p>
                      </div>
                    )}
                  </div>
                </ScrollArea>
                <div className="p-4 border-t bg-muted/20">
                  <Button variant="outline" className="w-full text-sm">
                    View All ({pendingOrders.length})
                  </Button>
                </div>
              </CardContent>
            </Card>

            {/* Verification */}
            <Card className="shadow-md overflow-hidden">
              <CardHeader className="pb-2 border-b bg-amber-50">
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle className="text-lg font-medium flex items-center">
                      <AlertCircle className="h-5 w-5 mr-2 text-amber-600" />
                      Verification
                    </CardTitle>
                    <CardDescription>Orders waiting to be verified</CardDescription>
                  </div>
                  <Badge variant="outline" className="bg-yellow-100 text-yellow-800 border-0 font-medium">
                    {pendingVerifications.length} pending
                  </Badge>
                </div>
              </CardHeader>
              <CardContent className="p-0">
                <ScrollArea className="h-[320px]">
                  <div className="p-4 space-y-4">
                    {pendingVerifications.length > 0 ? (
                      pendingVerifications.map((order, index) => {
                        // Generate initials for avatar
                        const nameParts = order.customer.split(' ');
                        const initials = nameParts.length > 1 
                          ? `${nameParts[0][0]}${nameParts[1][0]}` 
                          : nameParts[0].substring(0, 2);
                        
                        // Calculate time since order was placed (mock data)
                        const waitTime = Math.floor(Math.random() * 24) + 1;
                        
                        return (
                          <div key={index} className="border rounded-lg p-4 hover:shadow-md transition-shadow bg-white">
                            <div className="flex items-start gap-3">
                              <Avatar className="h-10 w-10">
                                <AvatarFallback className="bg-amber-100 text-amber-800">{initials}</AvatarFallback>
                              </Avatar>
                              <div className="flex-1">
                                <div className="flex justify-between items-start mb-2">
                                  <div>
                                    <div className="font-medium">{order.id}</div>
                                    <div className="text-sm text-muted-foreground">{order.customer}</div>
                                  </div>
                                  <Badge variant="outline" className={`${order.priorityColor || 'bg-amber-50'} border-0`}>
                                    {order.priority || 'Standard'}
                                  </Badge>
                                </div>
                                <div className="mt-2 flex items-center">
                                  <Clock className="h-3 w-3 text-muted-foreground mr-1" />
                                  <span className="text-xs text-muted-foreground">Waiting for {waitTime} {waitTime === 1 ? 'hour' : 'hours'}</span>
                                </div>
                                <div className="flex justify-between items-center mt-3">
                                  <div className="flex items-center gap-4">
                                    <div className="flex flex-col">
                                      <span className="text-xs text-muted-foreground">Items</span>
                                      <span className="font-medium">{order.items}</span>
                                    </div>
                                    <Separator orientation="vertical" className="h-8" />
                                    <div className="flex flex-col">
                                      <span className="text-xs text-muted-foreground">Value</span>
                                      <span className="font-medium">{order.value}</span>
                                    </div>
                                  </div>
                                  <Button size="sm" className="bg-yellow-100 text-yellow-800 hover:bg-yellow-200 rounded-full">
                                    Verify Now
                                  </Button>
                                </div>
                              </div>
                            </div>
                          </div>
                        );
                      })
                    ) : (
                      <div className="flex flex-col items-center justify-center py-8 text-center">
                        <div className="rounded-full bg-amber-50 p-3 mb-3">
                          <Check className="h-6 w-6 text-amber-500" />
                        </div>
                        <h3 className="text-lg font-medium">All Caught Up!</h3>
                        <p className="text-sm text-muted-foreground mt-1">No orders waiting for verification</p>
                      </div>
                    )}
                  </div>
                </ScrollArea>
                <div className="p-4 border-t bg-muted/20">
                  <Button variant="outline" className="w-full text-sm">
                    View All ({pendingVerifications.length})
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Additional Order Status Sections */}
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            {/* Orders Waiting to be Packed */}
            <Card className="shadow-md overflow-hidden">
              <CardHeader className="pb-2 border-b bg-green-50">
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle className="text-lg font-medium flex items-center">
                      <Package className="h-5 w-5 mr-2 text-green-600" />
                      Orders Waiting to be Packed
                    </CardTitle>
                    <CardDescription>Orders that have been verified and ready for packing</CardDescription>
                  </div>
                  <Badge variant="outline" className="bg-green-100 text-green-800 border-0 font-medium">
                    {readyToPack} pending
                  </Badge>
                </div>
              </CardHeader>
              <CardContent className="p-0">
                <ScrollArea className="h-[320px]">
                  <div className="p-4 space-y-4">
                    {readyToPack > 0 ? (
                      [...Array(Math.min(readyToPack, 5))].map((_, index) => {
                        // Generate mock data for display
                        const mockOrder = {
                          id: `ORD-${10000 + index}`,
                          customer: ["John Smith", "Alice Johnson", "Robert Davis", "Emily Wilson", "Michael Brown"][index],
                          items: Math.floor(Math.random() * 10) + 1,
                          value: `₹${(Math.floor(Math.random() * 10000) + 1000).toLocaleString()}`,
                          priority: Math.random() > 0.7 ? "High" : "Standard",
                          waitTime: Math.floor(Math.random() * 12) + 1
                        };
                        
                        // Generate initials for avatar
                        const nameParts = mockOrder.customer.split(' ');
                        const initials = nameParts.length > 1 
                          ? `${nameParts[0][0]}${nameParts[1][0]}` 
                          : nameParts[0].substring(0, 2);
                        
                        return (
                          <div key={index} className="border rounded-lg p-4 hover:shadow-md transition-shadow bg-white">
                            <div className="flex items-start gap-3">
                              <Avatar className="h-10 w-10">
                                <AvatarFallback className="bg-green-100 text-green-800">{initials}</AvatarFallback>
                              </Avatar>
                              <div className="flex-1">
                                <div className="flex justify-between items-start mb-2">
                                  <div>
                                    <div className="font-medium">{mockOrder.id}</div>
                                    <div className="text-sm text-muted-foreground">{mockOrder.customer}</div>
                                  </div>
                                  <Badge variant="outline" className={`${mockOrder.priority === 'High' ? 'bg-red-50 text-red-700' : 'bg-green-50'} border-0`}>
                                    {mockOrder.priority}
                                  </Badge>
                                </div>
                                <div className="mt-2 flex items-center">
                                  <Check className="h-3 w-3 text-green-500 mr-1" />
                                  <span className="text-xs text-green-600">Verified {mockOrder.waitTime} {mockOrder.waitTime === 1 ? 'hour' : 'hours'} ago</span>
                                </div>
                                <div className="flex justify-between items-center mt-3">
                                  <div className="flex items-center gap-4">
                                    <div className="flex flex-col">
                                      <span className="text-xs text-muted-foreground">Items</span>
                                      <span className="font-medium">{mockOrder.items}</span>
                                    </div>
                                    <Separator orientation="vertical" className="h-8" />
                                    <div className="flex flex-col">
                                      <span className="text-xs text-muted-foreground">Value</span>
                                      <span className="font-medium">{mockOrder.value}</span>
                                    </div>
                                  </div>
                                  <Button size="sm" className="bg-green-100 text-green-800 hover:bg-green-200 rounded-full">
                                    Pack Now
                                  </Button>
                                </div>
                              </div>
                            </div>
                          </div>
                        );
                      })
                    ) : (
                      <div className="flex flex-col items-center justify-center py-8 text-center">
                        <div className="rounded-full bg-green-50 p-3 mb-3">
                          <Check className="h-6 w-6 text-green-500" />
                        </div>
                        <h3 className="text-lg font-medium">All Caught Up!</h3>
                        <p className="text-sm text-muted-foreground mt-1">No orders waiting to be packed</p>
                      </div>
                    )}
                  </div>
                </ScrollArea>
                <div className="p-4 border-t bg-muted/20">
                  <Button variant="outline" className="w-full text-sm">
                    View All ({readyToPack})
                  </Button>
                </div>
              </CardContent>
            </Card>

            {/* Orders Waiting to be Delivered */}
            <Card className="shadow-md overflow-hidden">
              <CardHeader className="pb-2 border-b bg-purple-50">
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle className="text-lg font-medium flex items-center">
                      <TruckIcon className="h-5 w-5 mr-2 text-purple-600" />
                      Orders Waiting to be Delivered
                    </CardTitle>
                    <CardDescription>Packed orders ready for shipping</CardDescription>
                  </div>
                  <Badge variant="outline" className="bg-purple-100 text-purple-800 border-0 font-medium">
                    {outForDelivery} pending
                  </Badge>
                </div>
              </CardHeader>
              <CardContent className="p-0">
                <ScrollArea className="h-[320px]">
                  <div className="p-4 space-y-4">
                    {outForDelivery > 0 ? (
                      [...Array(Math.min(outForDelivery, 5))].map((_, index) => {
                        // Generate mock data for display
                        const mockOrder = {
                          id: `ORD-${20000 + index}`,
                          customer: ["David Miller", "Sarah Jones", "Thomas White", "Jennifer Lee", "Richard Taylor"][index],
                          items: Math.floor(Math.random() * 10) + 1,
                          value: `₹${(Math.floor(Math.random() * 15000) + 5000).toLocaleString()}`,
                          priority: Math.random() > 0.8 ? "Express" : "Standard",
                          packTime: Math.floor(Math.random() * 36) + 1
                        };
                        
                        // Generate initials for avatar
                        const nameParts = mockOrder.customer.split(' ');
                        const initials = nameParts.length > 1 
                          ? `${nameParts[0][0]}${nameParts[1][0]}` 
                          : nameParts[0].substring(0, 2);
                        
                        return (
                          <div key={index} className="border rounded-lg p-4 hover:shadow-md transition-shadow bg-white">
                            <div className="flex items-start gap-3">
                              <Avatar className="h-10 w-10">
                                <AvatarFallback className="bg-purple-100 text-purple-800">{initials}</AvatarFallback>
                              </Avatar>
                              <div className="flex-1">
                                <div className="flex justify-between items-start mb-2">
                                  <div>
                                    <div className="font-medium">{mockOrder.id}</div>
                                    <div className="text-sm text-muted-foreground">{mockOrder.customer}</div>
                                  </div>
                                  <Badge variant="outline" className={`${mockOrder.priority === 'Express' ? 'bg-indigo-50 text-indigo-700' : 'bg-purple-50'} border-0`}>
                                    {mockOrder.priority}
                                  </Badge>
                                </div>
                                <div className="mt-2 flex items-center">
                                  <Package className="h-3 w-3 text-purple-500 mr-1" />
                                  <span className="text-xs text-purple-600">Packed {mockOrder.packTime} {mockOrder.packTime === 1 ? 'hour' : 'hours'} ago</span>
                                </div>
                                <div className="flex justify-between items-center mt-3">
                                  <div className="flex items-center gap-4">
                                    <div className="flex flex-col">
                                      <span className="text-xs text-muted-foreground">Items</span>
                                      <span className="font-medium">{mockOrder.items}</span>
                                    </div>
                                    <Separator orientation="vertical" className="h-8" />
                                    <div className="flex flex-col">
                                      <span className="text-xs text-muted-foreground">Value</span>
                                      <span className="font-medium">{mockOrder.value}</span>
                                    </div>
                                  </div>
                                  <Button size="sm" className="bg-purple-100 text-purple-800 hover:bg-purple-200 rounded-full">
                                    Ship Now
                                  </Button>
                                </div>
                              </div>
                            </div>
                          </div>
                        );
                      })
                    ) : (
                      <div className="flex flex-col items-center justify-center py-8 text-center">
                        <div className="rounded-full bg-purple-50 p-3 mb-3">
                          <Check className="h-6 w-6 text-purple-500" />
                        </div>
                        <h3 className="text-lg font-medium">All Caught Up!</h3>
                        <p className="text-sm text-muted-foreground mt-1">No orders waiting to be delivered</p>
                      </div>
                    )}
                  </div>
                </ScrollArea>
                <div className="p-4 border-t bg-muted/20">
                  <Button variant="outline" className="w-full text-sm">
                    View All ({outForDelivery})
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
      </div>
    </div>
  );
};

export default OrderDashboard