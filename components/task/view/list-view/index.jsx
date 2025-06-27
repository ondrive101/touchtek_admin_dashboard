"use client";
import React from "react";
import {
  ChevronDown,
  Plus,
  Search,
  X,
  Columns,
} from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Icon } from "@iconify/react";
import TaskTable from "./task-table";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Checkbox } from "@/components/ui/checkbox";

const TaskList = ({ project, session }) => {
  // Change single show state to an object that tracks each group's state
  const [collapsedGroups, setCollapsedGroups] = React.useState({});
  const [searchQuery, setSearchQuery] = React.useState("");
  const [groupBy, setGroupBy] = React.useState("dueDate");

  // Helper function to toggle specific group
  const toggleGroup = (groupName) => {
    setCollapsedGroups(prev => ({
      ...prev,
      [groupName]: !prev[groupName]
    }));
  };

  // Helper function to group tasks by due date
  const groupTasksByDate = (tasks) => {
    const groups = {
      Previous: [],
      Today: [],
      Upcoming: [],
      "No dates set": []
    };

    tasks?.forEach(task => {
      if (!task.dueDate) {
        groups["No dates set"].push(task);
      } else {
        const dueDate = new Date(task.dueDate);
        const today = new Date();
        
        if (dueDate < today) {
          groups.Previous.push(task);
        } else if (dueDate.toDateString() === today.toDateString()) {
          groups.Today.push(task);
        } else {
          groups.Upcoming.push(task);
        }
      }
    });

    return groups;
  };

  const groupedTasks = groupTasksByDate(project?.tasks);

  const columns = [
    { key: 'name', label: 'Name' , icon: 'heroicons:user' },
    { key: 'createdBy', label: 'Created By' , icon: 'heroicons:users' },
    { key: 'priority', label: 'Priority' , icon: 'heroicons:arrow-path' },
    { key: 'dates', label: 'Dates' , icon: 'heroicons:calendar' },
    { key: 'assignedTo', label: 'Assigned To' , icon: 'heroicons:users' },
    { key: 'actions', label: 'Actions' , icon: 'heroicons:ellipsis-horizontal-16-solid' },
  ];

  return (

    <>
      {/* Top Controls */}
      <div className="flex flex-wrap items-center gap-2 mb-3 pl-4">
      {/* Add Button */}
      <button className="inline-flex items-center gap-1 bg-primary hover:bg-primary/90 text-white text-sm font-semibold rounded px-3 py-1.5">
        <Plus className="w-4 h-4" />
        Add
        <ChevronDown className="w-3 h-3 ml-1" />
      </button>

      {/* Search Input */}
      <div className="relative flex-1 min-w-[180px] max-w-xs">
        <Input
          type="search"
          placeholder="Search"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="pl-9"
        />
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground w-4 h-4" />
      </div>

      {/* Filter Button */}
      <button className="inline-flex items-center gap-1 bg-secondary/20 text-muted-foreground text-xs rounded px-2 py-1">
        <Icon icon="heroicons:funnel" className="w-3 h-3" />
        Filter : 2
        <X className="w-3 h-3 ml-1 hover:text-foreground" />
      </button>

      {/* Group By Button */}
      <button className="inline-flex items-center gap-1 bg-secondary/20 text-muted-foreground text-xs rounded px-2 py-1">
        <Icon icon="heroicons:squares-2x2" className="w-3 h-3" />
        Group by : Due date
        <X className="w-3 h-3 ml-1 hover:text-foreground" />
      </button>

      {/* Sort Button */}
      <button className="inline-flex items-center gap-1 bg-secondary/20 text-muted-foreground text-xs rounded px-2 py-1">
        <Icon icon="heroicons:arrows-up-down" className="w-3 h-3" />
        Sort: Created At
        <X className="w-3 h-3 ml-1 hover:text-foreground" />
      </button>

      {/* Columns Button */}
      <div className="flex items-center gap-1 text-muted-foreground text-sm select-none">
        <Columns className="w-4 h-4" />
        Columns
      </div>
    </div>

    {/* Main Table with Header */}
    <div>
      <Table>
      <TableHeader>
        <TableRow>
          {
            columns.map(column => (
              <TableHead key={column.key} className="border border-default-300 text-xs font-semibold ltr:last:border-r-0 ltr:first:border-l-0 h-9">
                <div className="flex items-center gap-2">
                  <Icon icon={column.icon} className="w-4 h-4 text-muted-foreground" />
                  {column.label}
                </div>
              </TableHead>
            ))
          }
        </TableRow>
      </TableHeader>
    

        {/* Task Groups */}
        <TableBody>
          {Object.entries(groupedTasks).map(([groupName, tasks]) => (
            <React.Fragment key={groupName}>
              {/* Group Header */}
              <TableRow>
                <TableCell colSpan={6} className="py-4 border-0 ">
                  <div 
                    className="font-semibold text-foreground cursor-pointer select-none flex items-center"
                    onClick={() => toggleGroup(groupName)}
                  >
                    <ChevronDown 
                      className={`w-4 h-4 mr-1 transition-transform ${collapsedGroups[groupName] ? '-rotate-90' : ''}`} 
                    />
                    {groupName}
                  </div>
                </TableCell>
              </TableRow>

              {/* Tasks */}
              {!collapsedGroups[groupName] && tasks.length > 0 && (
                <TaskTable
                  tasks={tasks}
                  project={project}
                  session={session}
                />
              )}

         
            </React.Fragment>
          ))}
        </TableBody>
      </Table>
    </div>
    </>
  );
};

export default TaskList;
