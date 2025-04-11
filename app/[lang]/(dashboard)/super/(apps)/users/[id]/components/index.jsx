"use client";
import React from "react";
import TaskBreadCrumbs from "./bread-crumbs";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import Table from "./table";
const Main = ({ session, department,employeeList }) => {

  return (
    <>
      <div className="flex flex-wrap mb-7">
        <div className="text-xl font-medium text-default-900 flex-1">Teams</div>
        <div className="flex-none">
          <TaskBreadCrumbs />
        </div>
      </div>

      <div className="app-height flex gap-6 relative overflow-hidden">
          <Card className="flex-1 overflow-x-auto">
          <Table
            session={session}
            department={department}
            data={department.teams}
            employeeList={employeeList}
          />
        </Card>
      </div>

    </>
  );
};

export default Main;
