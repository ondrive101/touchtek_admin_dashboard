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

const Main = ({ session,customerList ,productList,salesOrderList}) => {
  const [showData, setShowData] = useState(false);
  console.log(salesOrderList)

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div className="text-xl font-medium text-default-800">
          Orders Summary
        </div>
        <div className="flex items-center space-x-4">
        <CreateOrderModal session={session} customerList={customerList} productList={productList}/>
        <CreateReturnOrderModal session={session} customerList={customerList} salesOrderList={salesOrderList} productList={productList}/>

          <div className="flex items-center space-x-2">
            <span className="text-sm text-gray-600">
              {showData ? "Data View" : "No Data"}
            </span>
            <Switch checked={showData} onCheckedChange={setShowData} />
          </div>
        </div>
      </div>
      <div>
        <Stats salesOrderList={salesOrderList}/>
      </div>

      {!showData ? (
        <Card className="rounded-xl shadow-none flex items-center justify-center h-[475px]">
          <NoData />
        </Card>
      ) : (
        <Card className="rounded-lg shadow-none">
          <CardContent className="p-4 pt-8">
            <BasicDataTable  session={session} salesOrderList={salesOrderList}/>
          </CardContent>
        </Card>
      )}
    </div>
  );
};

export default Main;
