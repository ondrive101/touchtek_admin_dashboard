"use client";

import Link from "next/link";
import { Icon } from "@iconify/react";
import { cn } from "@/lib/utils";
import Notification from "@/components/notification";

import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { useState, useEffect } from "react";
import { Tree } from "@/components/ui/tree";
import { Input } from "@/components/ui/input";


export function Nav({ isCollapsed = false,onSelect,data,setGroupId,setShowCreateProject,setGroupClicked }) {
  const [searchQuery, setSearchQuery] = useState("");
  const [filteredData, setFilteredData] = useState(data);



  if (isCollapsed) {
    return (
      <div data-collapsed={isCollapsed}
      className="group flex flex-col gap-4 py-2 data-[collapsed=true]:py-2">
        {filteredData.map((link, index) => (
          <Tooltip key={index} delayDuration={0}>
            <TooltipTrigger asChild>
              <Link
                href={link.href || "#"} // Use link.href if available, fallback to "#"
                className={cn(
                  "p-2 rounded-md hover:bg-default-100",
                  link.href ? "text-default-600" : "text-default-400"
                )}
              >
                {link.icon} {/* Directly render the Lucide icon */}
              </Link>
            </TooltipTrigger>
            <TooltipContent
              side="right"
              className="flex items-center gap-4 capitalize"
            >
              {link.label}
              {link.badge && (
                <span className="bg-primary text-primary-foreground text-xs px-1.5 py-0.5 rounded-full">
                  {link.badge}
                </span>
              )}
            </TooltipContent>
          </Tooltip>
        ))}
      </div>
    );
  }
  return (
    <div className="w-56 bg-background flex flex-col p-2">
      {/* Header */}
      <div className="p-4 border-b border-default-200 flex items-center justify-between">
        <h2 className="text-lg font-semibold text-default-800">Groups</h2>
        {/* <Notification /> */}
      </div>
      {/* Tree Navigation */}
      <div className="flex-1 overflow-auto pb-4 pt-2">
        <Tree
          data={filteredData}
          onSelect={onSelect}
          defaultExpandedKeys={["projects"]}
          setGroupId={setGroupId}
          setShowCreateProject={setShowCreateProject}
          setGroupClicked={setGroupClicked}
          className="data-[open=true]:bg-primary data-[open=true]:text-primary-foreground"
        />
        {searchQuery && filteredData.length === 0 && (
          <div className="text-center py-8 text-default-500 text-sm">
            No items found for "{searchQuery}"
          </div>
        )}
      </div>
    </div>
  );
}