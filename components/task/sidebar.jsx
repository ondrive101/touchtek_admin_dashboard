"use client";

import Link from "next/link";
import { Icon } from "@iconify/react";
import { cn } from "@/lib/utils";
import {
  ChevronRight,
  Check,
  Minus,
  Search,
  FolderPlus,
  X,
  Home,
  BarChart3,
  FolderOpen,
  CheckSquare,
  Users,
  FileText,
  Image,
  Video,
  Settings,
  User,
  Bell,
  HelpCircle,
  Folder,
} from "lucide-react";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { useState, useEffect } from "react";
import { Tree } from "@/components/ui/tree";
import { Input } from "@/components/ui/input";

// Navigation data for the sidebar
const navigationData = [
  {
    id: "projects",
    label: "Projects",
    type: "folder",
    icon: <Folder />,
    children: [
      { id: "touchtek-tcl", label: "Touchtek-TCL", icon: <FolderOpen />,type: "item", href: "/projects" },
      { id: "web-design", label: "Web Design", icon: <CheckSquare />, type: "item", href: "/tasks", badge: "12" },
      { id: "e-commerce", label: "E-commerce", icon: <Users />, type: "item", href: "/team" },
    ],
  },
  {
    id: "shared",
    label: "Shared",
    icon: <Folder />,
    type: "folder",
    children: [
      { id: "touchtek-tcl", label: "Touchtek-TCL", icon: <FolderOpen />,type: "item", href: "/projects" },
      { id: "web-design", label: "Web Design", icon: <CheckSquare />, type: "item", href: "/tasks", badge: "12" },
      { id: "e-commerce", label: "E-commerce", icon: <Users />, type: "item", href: "/team" },
    ],
  },
  {
    id: "personal",
    label: "Personal",
    icon: <Folder />,
    type: "folder",
    children: [
      { id: "projects", label: "Projects", icon: <FolderOpen />, type: "item", href: "/projects" },
      { id: "tasks", label: "Tasks", icon: <CheckSquare />, type: "item", href: "/tasks", badge: "12" },
      { id: "team", label: "Team", icon: <Users />, type: "item", href: "/team" },
    ],
  },
  { id: "notifications", label: "Notifications", icon: <Bell />, href: "/notifications", badge: "3", type: "item" },
];


export function Nav({ isCollapsed = false,onSelect }) {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedItems, setSelectedItems] = useState(new Set());
  const [filteredData, setFilteredData] = useState(navigationData);

  // Filter data based on search
  useEffect(() => {
    if (!searchQuery) {
      setFilteredData(navigationData);
      return;
    }

    const query = searchQuery.toLowerCase();
    const filtered = navigationData
      .map((item) => {
        if (item.children) {
          const filteredChildren = item.children.filter(
            (child) =>
              child.label.toLowerCase().includes(query) || child.id.toLowerCase().includes(query)
          );
          if (filteredChildren.length > 0 || item.label.toLowerCase().includes(query)) {
            return {
              ...item,
              children: filteredChildren.length > 0 ? filteredChildren : item.children,
            };
          }
          return null;
        } else {
          if (item.label.toLowerCase().includes(query) || item.id.toLowerCase().includes(query)) {
            return item;
          }
          return null;
        }
      })
      .filter(Boolean);

    setFilteredData(filtered);
  }, [searchQuery]);

  if (isCollapsed) {
    return (
      <div data-collapsed={isCollapsed}
      className="group flex flex-col gap-4 py-2 data-[collapsed=true]:py-2">
        {navigationData.map((link, index) => (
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
      </div>
      {/* Tree Navigation */}
      <div className="flex-1 overflow-auto pb-4 pt-2">
        <Tree
          data={filteredData}
          onSelect={onSelect}
          defaultExpandedKeys={["projects"]}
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