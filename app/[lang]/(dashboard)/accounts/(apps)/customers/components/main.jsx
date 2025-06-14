"use client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import Stats from "./statsheader";

import BasicDataTable from "./table";

const Main = ({ list, session }) => {
  return (
    <div className=" space-y-5">
            <div className="flex items-center justify-between">
              <div className="text-xl font-medium text-default-800">
                Customers Summary
              </div>
              <div className="flex items-center space-x-4">
              </div>
            </div>
      <div>
        <Stats customerList={list} session={session} />
      </div>
      <Card>
        <CardHeader>
          <CardTitle>Customers List</CardTitle>
        </CardHeader>

        <CardContent className="p-0">
          <BasicDataTable list={list} session={session} />
        </CardContent>
      </Card>
    </div>
  );
};

export default Main;
