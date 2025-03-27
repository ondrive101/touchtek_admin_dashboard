"use client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import DatePickerWithRange from "@/components/date-picker-with-range";
import Stats from "./statsheader";
import { Button } from "@/components/ui/button";
import { Plus, Send } from "lucide-react";
import Link from "next/link";

import BasicDataTable from "./table";

const Main = ({ customerList, session }) => {
  return (
    <div className=" space-y-5">
      <div className="flex flex-wrap gap-4 items-center justify-between">
        <div className="text-xl font-medium text-default-800">
          Customers Summary
        </div>
        <Link href="/sales/customers/add-customer">
        <Button size="md" className="rounded-lg text-default-200 font-medium">
            <Plus className="w-5 h-5 ltr:mr-2 rtl:ml-2 " />
            Add New Customer
          </Button>
          </Link>
      </div>
     <div>
      <Stats customerList={customerList} session={session}/>
     </div>
      <Card className="rounded-lg shadow-none">
        <CardContent className="p-4 pt-8">
          <BasicDataTable customerList={customerList} session={session} />
        </CardContent>
      </Card>
    </div>
  );
};

export default Main;
