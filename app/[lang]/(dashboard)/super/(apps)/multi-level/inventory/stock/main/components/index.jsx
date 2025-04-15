"use client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import DatePickerWithRange from "@/components/date-picker-with-range";
import Cards from "./statsheader";

import Table from "./table";

const Main = ({productList, session}) => {
  return (
    <div className=" space-y-5">
         {/* <div className="flex flex-wrap gap-4 items-center justify-between">
        <div className="text-2xl font-medium text-default-800">
          Inventory Summary
        </div>
        <DatePickerWithRange />
      </div> */}
      {/* <Card>
        <CardContent className="p-4">
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
            <Cards />
          </div>
        </CardContent>
      </Card> */}
      <Card>
        <CardHeader>
          <CardTitle>Inventory Items</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <Table productList={productList} session={session}/>
        </CardContent>
      </Card>
    </div>
  );
};

export default Main;
