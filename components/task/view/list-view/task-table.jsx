"use client";
import * as React from "react";
import {
  TableCell,
  TableRow,
} from "@/components/ui/table";
import { Checkbox } from "@/components/ui/checkbox";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Icon } from "@iconify/react";

const TaskTable = ({ tasks, project, session }) => {
  console.log('tasks',tasks);
  return (
    <>
      {tasks.map((task) => (
        <TableRow key={task.id}  className="!p-0 text-sm">
          <TableCell className="border border-default-200" padding="list">
            <div className="flex items-center gap-2">
              <Checkbox />
              <span className="font-medium capitalize">{task.name}</span>
            </div>
          </TableCell>
          <TableCell className="border border-default-200" padding="sm">
          <div className="flex items-center gap-2">
            <Avatar className="h-8 w-8">
              <AvatarImage src={task.assignedTo?.image} />
              <AvatarFallback>
                {task.assignedTo?.name?.charAt(0) || 'U'}
              </AvatarFallback>
            </Avatar>
            <span className="font-medium capitalize">{task.name}</span>
            </div>
          </TableCell>
          <TableCell className="border border-default-200" padding="sm">
            <Badge variant={task.priority?.toLowerCase()}>
              {task.priority}
            </Badge>
          </TableCell>
          <TableCell className="border border-default-200" padding="sm">
            {task.dueDate}
          </TableCell>
          <TableCell className="border border-default-200" padding="sm">
            <Avatar className="h-8 w-8">
              <AvatarImage src={task.followers?.[0]?.image} />
              <AvatarFallback>
                {task.followers?.[0]?.name?.charAt(0) || 'F'}
              </AvatarFallback>
            </Avatar>
          </TableCell>
          <TableCell className="border border-default-200" padding="sm">
            <button className="text-muted-foreground hover:text-foreground">
              <Icon icon="heroicons:ellipsis-horizontal" className="w-4 h-4" />
            </button>
          </TableCell>
        </TableRow>
      ))}
    </>
  );
};

export default TaskTable;
