"use client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import DatePickerWithRange from "@/components/date-picker-with-range";
import BasicDataTable from "./table";

const Main = ({orderList, session}) => {
  return (
    <div className=" space-y-5">
      <Card>
        <CardHeader>
          <CardTitle>Purchase Orders</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <BasicDataTable ordersList={orderList} session={session}/>
        </CardContent>
      </Card>
    </div>
  );
};

export default Main;
