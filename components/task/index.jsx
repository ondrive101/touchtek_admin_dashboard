"use client";
import * as React from "react";
import { Plus } from "lucide-react";
import { Nav } from "./sidebar";
import { cn } from "@/lib/utils";
import { Loader2 } from "lucide-react";

import { Separator } from "@/components/ui/separator";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { TooltipProvider } from "@/components/ui/tooltip";
import SprintView from "./view";
import { Tree } from "@/components/ui/tree";
import { File, Folder, Home } from "lucide-react";
import LayoutLoader from "@/components/layout-loader";
import Blank from "@/components/blank";
import {
  ResizableHandle,
  ResizablePanel,
  ResizablePanelGroup,
} from "@/components/ui/resizable";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Icon } from "@iconify/react";
import { useMediaQuery } from "@/hooks/use-media-query";
import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { toast } from "react-hot-toast";
import {
  getTaskGroups,
  createTaskProject,
  createTaskGroup,
  getTaskProject,
} from "@/action/task/controller";

const Task = ({ session, departmentEmployees, navCollapsedSize }) => {
  const [isCollapsed, setIsCollapsed] = React.useState(false);
  const [selectedSprint, setSelectedSprint] = useState();
  const [showSidebar, setShowSidebar] = React.useState(false);
  const [loading, setLoading] = useState(false);
  const isDesktop = useMediaQuery("(max-width: 1280px)");
  const {
    data: taskGroups,
    isLoading: taskGroupsLoading,
    error: taskGroupsError,
    refetch: taskGroupsRefetch,
  } = useQuery({
    queryKey: ["task-groups-Query", session],
    queryFn: () => getTaskGroups(session),
    enabled: !!session,
  });

  console.log("taskGroups", taskGroups);
  if (taskGroupsLoading) {
    return <LayoutLoader />;
  }

  if (taskGroupsError) {
    return (
      <div className="text-red-500 text-center mt-4">
        Failed to load projects
      </div>
    );
  }

  // With this:
  const defaultLayout = [265, 440, 655];
  const total = defaultLayout.reduce((a, b) => a + b, 0);
  const layoutInPercentages = defaultLayout.map((val) =>
    parseFloat(((val / total) * 100).toFixed(2))
  );

  const groupNavigationData = taskGroups?.data
    ?.map((item) => ({
      id: item._id,
      label: item.title,
      type: "folder",
      icon: <Folder />,
      children: item.projects.map((project) => ({
        id: project._id,
        label: project.title,
        type: "item",
        icon: <File />,
      })),
    }))
    .sort((a, b) => a.order - b.order);

  const handleTabClick = (tabValue) => {
    setActiveTab(tabValue);
  };

  const handleSprintSelect = async (node) => {
    try {
      setLoading(true);

      const response = await getTaskProject(node.id, session);
      if (response.status === "success") {
        setSelectedSprint(response.data);
        console.log("response.data", response.data);
        setLoading(false);
      }
      if (response.status === "fail" || response.status === "error") {
        toast.error(response.message, {
          autoClose: 1000,
        });
        setLoading(false);
      }
    } catch (error) {
      console.log(error);
      setLoading(false);
      toast.error(error.message, {
        autoClose: 1000,
      });
    }
  };

  const handleCheck = (checkedData) => {
    console.log("Checked data:", checkedData);
  };

  const handleCreateProject = async (data) => {
    try {
      setLoading(true);
      const payload = {
        type: data.type,
        data: data.data,
      };

      const response = await createTaskProject(payload, session);
      if (response.status === "success") {
        toast.success("Project created successfully", {
          autoClose: 1000,
        });
        await taskGroupsRefetch();
        setLoading(false);
      }
      if (response.status === "fail" || response.status === "error") {
        toast.error(response.message, {
          autoClose: 1000,
        });
        setLoading(false);
      }
    } catch (error) {
      console.log(error);
      setLoading(false);
      toast.error(error.message, {
        autoClose: 1000,
      });
    }
  };

  return (
    <>
      {taskGroups?.data?.length > 0 ? (
        <div className="app-height overflow-hidden  relative z-10">
          {/*small screens */}
          {isDesktop && showSidebar && (
            <div
              className=" bg-background/60 backdrop-filter
         backdrop-blur-sm absolute w-full flex-1 inset-0 z-[99] rounded-md"
              onClick={() => setShowSidebar(false)}
            ></div>
          )}
          {isDesktop && showSidebar && (
            <div
              className={cn(
                "absolute h-full top-0 md:w-[260px] w-[200px] z-[999]",
                {
                  "left-0": isDesktop && showSidebar,
                  "-left-full": isDesktop && !showSidebar,
                }
              )}
            >
              <Card className="h-full pb-0 overflow-auto no-scrollbar">
                <CardContent>{/* make it for small screens */}</CardContent>
              </Card>
            </div>
          )}
          <TooltipProvider delayDuration={0}>
            {/* large screens */}
            <ResizablePanelGroup
              direction="horizontal"
              onLayout={(sizes) => {
                document.cookie = `react-resizable-panels:layout=${JSON.stringify(
                  sizes
                )}`;
              }}
              className="relative "
            >
              {!isDesktop && (
                <ResizablePanel
                  defaultSize={layoutInPercentages[0]}
                  collapsedSize={navCollapsedSize}
                  collapsible={true}
                  minSize={15}
                  maxSize={20}
                  onCollapse={(collapsed) => {
                    setIsCollapsed(collapsed);
                    document.cookie = `react-resizable-panels:collapsed=${JSON.stringify(
                      true
                    )}`;
                  }}
                  className={cn(
                    "",
                    isCollapsed &&
                      "min-w-[50px] transition-all duration-300 ease-in-out "
                  )}
                >
                  <Card className="h-full overflow-auto no-scrollbar">
                    <CardContent
                      className={cn("", {
                        "px-2": isCollapsed,
                      })}
                    >
                      <Nav
                        isCollapsed={isCollapsed}
                        data={groupNavigationData}
                        onSelect={handleSprintSelect}
                      />
                    </CardContent>
                  </Card>
                </ResizablePanel>
              )}
              {!isDesktop && <ResizableHandle withHandle />}
              <ResizablePanel defaultSize={layoutInPercentages[1]} minSize={30}>
                {selectedSprint ? (
                  <Card className=" h-full">
                    <CardContent className=" overflow-y-auto no-scrollbar h-full px-0">
                      <SprintView project={selectedSprint}/>
                    </CardContent>
                  </Card>
                ) : (
                  <Card className=" h-full">
                    <CardContent className="h-full flex justify-center items-center">
                      <div className="text-center flex flex-col items-center">
                        <Icon
                          icon="uiw:message"
                          className="text-7xl text-default-300"
                        />
                        <div className="mt-4 text-lg font-medium text-default-500">
                          No sprint selected
                        </div>
                        <p className="mt-1 text-sm font-medium text-default-400">
                          Please select a sprint to view its details
                        </p>
                      </div>
                    </CardContent>
                  </Card>
                )}
              </ResizablePanel>
            </ResizablePanelGroup>
          </TooltipProvider>
        </div>
      ) : (
        <Blank className="max-w-[353px] mx-auto space-y-4">
          <div className=" text-xl font-semibold text-default-900">
            No Task Projects Here
          </div>
          <div className=" text-default-600 text-sm">
            There is no task project create. If you create a new task project
            then click this button & create new board.
          </div>

          {loading ? (
            <Button>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Loading ...
            </Button>
          ) : (
            <Button
              onClick={() => handleCreateProject({ type: "main", data: {} })}
            >
              <Plus className="w-4 h-4 mr-1" /> Create Project
            </Button>
          )}
        </Blank>
      )}
    </>
  );
};

export default Task;
