"use client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

import BasicDataTable from "./table";

const Main = ({userList, session,departmentList}) => {
  return (
    <div className=" space-y-5">
      <Card>
        <CardHeader>
          <CardTitle>Department List</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <BasicDataTable userList={userList} session={session} departmentList={departmentList}/>
        </CardContent>
      </Card>
    </div>
  );
};

export default Main;
