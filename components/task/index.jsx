"use client";
import * as React from "react";
import { Plus } from "lucide-react";
import { Nav } from "./sidebar";
import { cn } from "@/lib/utils";
import { Separator } from "@/components/ui/separator";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { TooltipProvider } from "@/components/ui/tooltip";
import { Tree } from "@/components/ui/tree";
import { File, Folder, Home } from "lucide-react";
import {
  ResizableHandle,
  ResizablePanel,
  ResizablePanelGroup,
} from "@/components/ui/resizable";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Icon } from "@iconify/react";
import { useMediaQuery } from "@/hooks/use-media-query";
import { useState } from "react";

const Task = ({
  defaultLayout = [265, 440, 655],
  defaultCollapsed = false,
  navCollapsedSize,
}) => {


  const [isCollapsed, setIsCollapsed] = React.useState(defaultCollapsed);
  const [selectedSprint, setSelectedSprint] = useState();

  const handleTabClick = (tabValue) => {
    setActiveTab(tabValue);
  };


  const handleSprintSelect = (node) => {
  setSelectedSprint(node.id);
  };

  const handleCheck = (checkedData) => {
    console.log("Checked data:", checkedData);
  };

  const [showSidebar, setShowSidebar] = React.useState(false);

  const isDesktop = useMediaQuery("(max-width: 1280px)");

  return (
    <>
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
              <CardContent>
                {/* <Nav
                  isCollapsed={isCollapsed}
                  onNavClick={(value) => handleTabClick(value)}
                  links={[
                    {
                      title: "inbox",
                      icon: "heroicons:envelope",
                      label: 1,
                      value: "primary",
                      active: true,
                    },
                    {
                      title: "Starred",
                      icon: "heroicons:star",
                      label: "",
                      value: "starred",
                    },
                    {
                      title: "sent",
                      icon: "heroicons:paper-airplane",
                      label: 1,
                      value: "sent",
                    },
                    {
                      title: "drafts",
                      icon: "heroicons:pencil-square",
                      label: "",
                      value: "draft",
                    },
                    {
                      title: "importants",
                      icon: "heroicons:tag",
                      label: "",
                      value: "important",
                    },
                    {
                      title: "spam",
                      icon: "heroicons:exclamation-circle",
                      label: "",
                      value: "spam",
                    },
                    {
                      title: "trash",
                      icon: "heroicons:trash",
                      label: "",
                      value: "trash",
                    },
                  ]}
                /> */}
              </CardContent>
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
                defaultSize={defaultLayout[0]}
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
                      onSelect={handleSprintSelect}
                    />
                  </CardContent>
                </Card>
              </ResizablePanel>
            )}
            {!isDesktop && <ResizableHandle withHandle />}
            <ResizablePanel defaultSize={defaultLayout[1]} minSize={30}>

              {selectedSprint ? (
                <Card className=" h-full">
                  <CardContent className=" overflow-y-auto no-scrollbar h-full px-0"></CardContent>
                </Card>
              ) : (
                <Card className=" h-full">
                <CardContent className="h-full flex justify-center items-center">
                <div className="text-center flex flex-col items-center">
                  <Icon icon="uiw:message" className="text-7xl text-default-300" />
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
    </>
  );
};

export default Task;
