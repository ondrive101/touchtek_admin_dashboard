"use client";
import React, { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import DatePickerWithRange from "@/components/date-picker-with-range";
import Stats from "./statsheader";
import NoData from "./no-data";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Plus, Send } from "lucide-react";
import Link from "next/link";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

import BasicDataTable from "./table";
import CreateOrderModal from "./modalContents/createOrder";
import CreateReturnOrderModal from "./modalContents/createReturnOrder";

const Main = ({ session,customerList ,productList,orderList}) => {
  const [showData, setShowData] = useState(true);
  console.log('session', session)

  // Check if user belongs to specific teams
  const isReturnAndReplacementTeam = session?.user?.team === "return and replacement" && session?.user?.department === 'crm';
  const isPunchingTeam = session?.user?.team === "punching" && session?.user?.department === 'crm';
  const isAdminTeam = session?.user?.team === "admin" && session?.user?.department === 'crm';
  


  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div className="text-xl font-medium text-default-800">
          Orders Summary
        </div>
        <div className="flex items-center space-x-4">
          {isPunchingTeam || isAdminTeam && (
            <CreateOrderModal session={session} customerList={customerList} productList={productList} salesOrderList={orderList}/>
          )}
        
       
          

        {isReturnAndReplacementTeam || isAdminTeam && (
          <CreateReturnOrderModal session={session} customerList={customerList} salesOrderList={orderList} productList={productList}/>
        )}

          <div className="flex items-center space-x-2">
            <span className="text-sm text-gray-600">
              {showData ? "Data View" : "No Data"}
            </span>
            <Switch checked={showData} onCheckedChange={setShowData} />
          </div>
        </div>
      </div>
      <div>
        <Stats orderList={orderList}/>
      </div>

      {!showData ? (
        <Card className="rounded-xl shadow-none flex items-center justify-center h-[475px]">
          <NoData />
        </Card>
      ) : (
        <Card className="rounded-lg shadow-none">
          <CardContent className="p-4 pt-8">
            <BasicDataTable  session={session} orderList={orderList} productList={productList}/>
          </CardContent>
        </Card>
      )}
    </div>
  );
};

export default Main;
