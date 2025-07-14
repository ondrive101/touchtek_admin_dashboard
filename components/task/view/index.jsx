"use client";
import React from "react";
import { Card, CardFooter } from "@/components/ui/card";
import { useState } from "react";
import ProjectHeader from "./project-header";
import PageLink from "./page-link";
import Team from "./team";
import ListView from "./list-view";
import Board from "./board";
import Overview from "./overview";
import { Button } from "@/components/ui/button";
import { ArrowBigDownDash, ArrowBigUpDash } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import {

  getDepartmentEmployees,
} from "@/action/task/controller";
import { cn } from "@/lib/utils";
import { Loader2 } from "lucide-react";


const ProjectLayout = ({
  project,
  session,
  refetchSprint,
  filter,
  setFilter,
}) => {
  const [incomingOutgoing, setIncomingOutgoing] = React.useState("");
  const [activeTab, setActiveTab] = useState("list");
  const [selectedEmployee, setSelectedEmployee] = useState(null);
    const {
      data: departmentEmployees,
      isLoading: departmentEmployeesLoading,
      error: departmentEmployeesError,
      refetch: departmentEmployeesRefetch,
    } = useQuery({
      queryKey: ["department-employee", session],
      queryFn: () => getDepartmentEmployees(session),
      enabled: !!session,
    });
  
    if (departmentEmployeesLoading) {
      return <Loader2 className="animate-spin" />;
    }
  
    if (departmentEmployeesError) {
      return <div>Error fetching department employees</div>;
    }
  // console.log("selectedEmployee", selectedEmployee);
  const handleDeselectEmployee = () => {
    setSelectedEmployee(null);
  };

  return (
    <div>
      <Card className="mb-4 ">
        <CardFooter className="gap-x-4 gap-y-3  lg:gap-x-6 pb-0 pt-2 flex-wrap">
          <div className="flex-1">
            <div className="flex flex-wrap justify-between gap-4">
              <div className="flex items-center justify-between text-xl font-medium text-default-950 gap-2">
                {/* Project Title */}
                <h1 className="truncate capitalize">{project?.title}</h1>

                {/* Selected Employee with Deselect Button */}
                {selectedEmployee && (
                  <div className="flex items-center gap-2 bg-blue-100  px-3 py-1 rounded-md">
                    <span className="capitalize text-sm">
                      {selectedEmployee?.name}
                    </span>
                    <button
                      onClick={handleDeselectEmployee}
                      className="text-default-500 hover:text-red-600 text-xs"
                    >
                      ✕
                    </button>
                  </div>
                )}
              </div>

              <div className="flex items-center gap-1 rounded border p-1 bg-muted">
                <Button
                  variant="ghost"
                  size="xs"
                  className={cn(
                    "px-2 text-xs",
                    incomingOutgoing === "incoming" && "bg-primary text-white"
                  )}
                  onClick={() =>
                    setIncomingOutgoing((prev) =>
                      prev === "incoming" ? "" : "incoming"
                    )
                  }
                >
                  <ArrowBigDownDash className="w-4 h-4 mr-1" />
                  Incoming
                </Button>

                <Button
                  variant="ghost"
                  size="sm"
                  className={cn(
                    "px-2 text-xs",
                    incomingOutgoing === "outgoing" && "bg-primary text-white"
                  )}
                  onClick={() =>
                    setIncomingOutgoing((prev) =>
                      prev === "outgoing" ? "" : "outgoing"
                    )
                  }
                >
                  <ArrowBigUpDash className="w-4 h-4 mr-1" />
                  Outgoing
                </Button>
              </div>
            </div>
          </div>
          <PageLink
            activeTab={activeTab}
            setActiveTab={setActiveTab}
            session={session}
          />
        </CardFooter>
      </Card>
      {activeTab === "team" && (
        <Team
          project={project}
          session={session}
          selectedEmployee={selectedEmployee}
          setSelectedEmployee={setSelectedEmployee}
          setActiveTab={setActiveTab}
        />
      )}
      {activeTab === "board" && (
        <Board
          project={project}
          session={session}
          refetchSprint={refetchSprint}
          filter={filter}
          setFilter={setFilter}
          incomingOutgoing={incomingOutgoing}
          setIncomingOutgoing={setIncomingOutgoing}
        />
      )}
      {activeTab === "list" && (
        <ListView
          project={project}
          session={session}
          refetchSprint={refetchSprint}
          incomingOutgoing={incomingOutgoing}
          setIncomingOutgoing={setIncomingOutgoing}
          selectedEmployee={selectedEmployee}
          departmentEmployees={departmentEmployees?.data}
          setSelectedEmployee={setSelectedEmployee}
        />
      )}
      {activeTab === "overview" && (
        <Overview project={project} session={session} />
      )}
    </div>
  );
};

export default ProjectLayout;
