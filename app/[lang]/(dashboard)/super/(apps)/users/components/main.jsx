"use client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

import BasicDataTable from "./table";

const Main = ({userList, session}) => {
  return (
    <div className=" space-y-5">
      <Card>
        <CardHeader>
          <CardTitle>User List</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <BasicDataTable userList={userList} session={session}/>
        </CardContent>
      </Card>
    </div>
  );
};

export default Main;
