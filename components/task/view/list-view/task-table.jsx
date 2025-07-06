"use client";
import * as React from "react";
import TaskView from "../view-task";
import { cn } from "@/lib/utils";
import {
  TableCell,
  TableRow,
} from "@/components/ui/table";
import { Checkbox } from "@/components/ui/checkbox";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Icon } from "@iconify/react";

import { Button } from "@/components/ui/button";
import dayjs from "dayjs";

const TaskTable = ({ tasks, columns, handleTaskClick }) => {
  console.log('tasks', tasks)
  

  return (
    <>

      {tasks.map((task) => (
        <TableRow key={task._id || task.id} className="!p-0 text-sm">
          {columns.map((column) => {
            const key = column?.columnDef?.accessorKey;
            let cellValue;

            // Handle nested access manually
            switch (key) {
              case "name":
                cellValue = (
                  <div className="flex items-center gap-2 sticky left-0 z-10 bg-white" onClick={() => handleTaskClick(task)}>
                    <Checkbox />
                    <span className="font-medium capitalize">{task.name}</span>
                  </div>
                );
                break;

              case "createdBy":
                cellValue = (
                  <div className="flex items-center gap-2">
                    <Avatar className="h-8 w-8">
                      <AvatarImage
                        src={task.createdByDepartment?.employeeImage}
                      />
                      <AvatarFallback className="capitalize">
                        {task.createdByDepartment?.employeeName?.charAt(0) ||
                          "U"}
                      </AvatarFallback>
                    </Avatar>
                    <span className="font-medium capitalize">
                      {task.createdByDepartment?.employeeName}
                    </span>
                  </div>
                );
                break;

              case "status":
                cellValue = (
                  <Badge
                    color={
                      task.status === "completed"
                        ? "success"
                        : task.status === "pending"
                        ? "warning"
                        : ""
                    }
                  >
                    <span className="capitalize">{task.status}</span>
                  </Badge>
                );
                break;
              
                case "type":
                  cellValue = (
                    <Badge
                      color="secondary"
                    >
                      <span className="capitalize">{task.type}</span>
                    </Badge>
                  );
                  break;
          
                 

              case "priority":
                cellValue = (
                  <Badge
                    color={
                      task.priority === "high"
                        ? "destructive"
                        : task.priority === "medium"
                        ? "warning"
                        : "success"
                    }
                  >
                    <span className="capitalize">{task.priority}</span>
                  </Badge>
                );
                break;
                case "departmentBy":
                cellValue = task.createdByDepartment ? <span className="capitalize">{task.createdByDepartment.departmentName}</span> : "----"
                break;
                case "forwardTo":
                cellValue = task.forwardTo ? <span className="capitalize"></span> : ""
                break;

              case "dueDate":
                cellValue = task.dueDate ? dayjs(task.dueDate).format("DD-MM-YYYY hh:mm A") : ""
                break;
                case "verifiedAt":
                  cellValue = task.verifiedAt ? dayjs(task.verifiedAt).format("DD-MM-YYYY hh:mm A") : ""
                  break;
                  case "completedAt":
                    cellValue = task.completedAt ? dayjs(task.completedAt).format("DD-MM-YYYY hh:mm A") : ""
                    break;
                    case "files":
                      cellValue = task.files ? task.files.length : ""
                      break;
                      case "estimatedTime":
                        cellValue = task.estimatedTime ? task.estimatedTime : "0h"
                        break;
                        case "actualTime":
                          cellValue = task.actualTime ? task.actualTime : "0h"
                          break;

              case "assignedTo":
                cellValue = (
                  <div className="flex items-center gap-2">
                    <Avatar className="h-8 w-8">
                      <AvatarImage src={task.assignedToFull?.[0]?.image} />
                      <AvatarFallback>
                        {task.assignedToFull?.[0]?.name?.charAt(0) || "F"}
                      </AvatarFallback>
                    </Avatar>
                    <span className="font-medium capitalize">
                      {task.assignedToFull?.[0]?.name}
                    </span>
                  </div>
                );
                break;

              case "actions":
                cellValue = (
                  <div className="flex gap-2  justify-center">
                    <Button
                      size="icon"
                      variant="ghost"
                      className=" h-7 w-7"
                      onClick={() => handleTaskClick(task)}
                    >
                      <Icon icon="heroicons:eye" className=" h-4 w-4  " />
                    </Button>
                  </div>
                );
                break;

              default:
                cellValue = null;
            }

            return (
              <TableCell
                key={column.id}
                className={cn(
                  "border border-default-200",
                  column.id === "name" && "sticky left-0 z-10 bg-white min-w-[200px]"
                )}
                padding="list"
              >
                {cellValue}
              </TableCell>
            );
          })}
        </TableRow>
      ))}
    </>
  );
};

export default TaskTable;
