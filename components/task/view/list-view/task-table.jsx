"use client";
import React, { useTransition } from "react";
import { useState } from "react";
import TaskView from "../view-task";
import { cn } from "@/lib/utils";
import { toast } from "react-hot-toast";
import { ChevronDown, Plus, Trash2, X } from "lucide-react";
import avatar1 from "@/public/images/avatar/avatar-4.jpg";
import Attachments from "../view-task/attachments";
import {
  Avatar,
  AvatarFallback,
  AvatarGroup,
  AvatarImage,
} from "@/components/ui/avatar";
import {
  revalidateCurrentPath,
  updateTask,
  addTaskFile,
  getDepartmentEmployees,
} from "@/action/task/controller";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
} from "@/components/ui/command";
import {
  Popover,
  PopoverClose,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  Tooltip,
  TooltipArrow,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { TableCell, TableRow } from "@/components/ui/table";
import { Checkbox } from "@/components/ui/checkbox";

import { Badge } from "@/components/ui/badge";
import { Icon } from "@iconify/react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import dayjs from "dayjs";

const TaskTable = ({
  tasks,
  columns,
  handleTaskClick,
  refetchSprint,
  onUpdateTask,
  project,
  session,
  departmentEmployees,
}) => {
  const [editingCell, setEditingCell] = useState(null); // Track which cell is being edited
  const [editValue, setEditValue] = useState(""); // Store the current input value
  const [isPending, startTransition] = useTransition();
  const [loading, setLoading] = React.useState(false);
  // console.log('taskinh', tasks)

  const startEditing = (taskId, columnKey, initialValue) => {
    setEditingCell({ taskId, columnKey });
    setEditValue(initialValue || "");
  };

  const stopEditing = () => {
    setEditingCell(null);
    setEditValue("");
  };

  const handleSave = (taskId, columnKey, value) => {
    // Call the parent component's update function to save the new value
    // onUpdateTask(taskId, { [columnKey]: value });
    stopEditing();
  };

  // Save edited task data
  const handleSaveEditTask = (task, editedTask) => {
    startTransition(async () => {
      try {
        setLoading(true);
        // Prepare the task data
        const taskData = {
          type: "editTask",
          task: {
            _id: task._id,
            boardId: task.boardId,
            projectId: task.projectId,
          },
          data: {
            ...editedTask,
          },
        };

        console.log("payload", taskData);

        // Call the API to create or update task
        const response = await updateTask(taskData, session);

        if (response.status === "success") {
          // Show success message
          toast.success("task updated successfully", {
            duration: 1000,
          });

          refetchSprint();
          stopEditing();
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
        toast.error(error.message || "Something went wrong", {
          duration: 3000,
        });
      }
    });
  };

  return (
    <>
      {tasks.map((task) => (
        <TableRow key={task._id || task.id} className="!p-0 text-sm">
          {columns.map((column) => {
            const key = column?.columnDef?.accessorKey;
            let cellValue;

            // Check if the current cell is being edited
            const isEditing =
              editingCell?.taskId === task._id &&
              editingCell?.columnKey === key;

            // Handle nested access and rendering of editable fields
            switch (key) {
              case "name":
                cellValue = isEditing ? (
                  <Input
                    value={editValue}
                    onChange={(e) => setEditValue(e.target.value)}
                    onBlur={() => handleSave(task._id, key, editValue)}
                    onKeyPress={(e) => {
                      if (e.key === "Enter")
                        handleSave(task._id, key, editValue);
                    }}
                    autoFocus
                    className="w-full"
                  />
                ) : (
                  <div
                    className="flex items-center gap-2 sticky left-0 z-10 bg-white"
                    onClick={() => handleTaskClick(task)}
                  >
                    <Checkbox />
                    <span className="font-medium capitalize">{task.name}</span>
                  </div>
                );
                break;

              case "createdBy":
                cellValue = (
                  <div className="flex items-center gap-2">
                    <Avatar className="h-8 w-8">
                      <AvatarImage src={avatar1?.src} />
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
              case "assignedTo":
                cellValue = (
                  <div className="flex items-center gap-2">
                    <Avatar className="h-8 w-8">
                      <AvatarImage src={avatar1?.src} />
                      <AvatarFallback className="capitalize">
                        {task.assignedToFull[0]?.name?.charAt(0) || "U"}
                      </AvatarFallback>
                    </Avatar>
                    <span className="font-medium capitalize">
                      {task.assignedToFull[0]?.name}
                    </span>
                  </div>
                );
                break;

              case "status":
                cellValue = (
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button
                        type="button"
                        variant="soft"
                        className="flex items-center gap-1 text-sm font-medium  h-6 whitespace-nowrap"
                      >
                        {task.status}
                        <ChevronDown className="w-4 h-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent className="w-[50px]" align="start">
                      {project?.boards?.map((board) => (
                        <DropdownMenuItem
                          onSelect={() => {
                            handleSaveEditTask(task, {
                              boardId: board.boardId,
                            });
                          }}
                          className="text-[10px] leading-[14px] font-semibold  text-default-600 py-1"
                          key={`key-dropdown-${board}`}
                        >
                          {board?.name}
                        </DropdownMenuItem>
                      ))}
                    </DropdownMenuContent>
                  </DropdownMenu>
                );
                break;

              case "type":
                cellValue = isEditing ? (
                  <Input
                    value={editValue}
                    onChange={(e) => setEditValue(e.target.value)}
                    onBlur={() => handleSave(task._id, key, editValue)}
                    onKeyPress={(e) => {
                      if (e.key === "Enter")
                        handleSave(task._id, key, editValue);
                    }}
                    autoFocus
                    className="w-full"
                  />
                ) : (
                  <Badge
                    color="secondary"
                    onClick={() => startEditing(task._id, key, task.type)}
                  >
                    <span className="capitalize">{task.type}</span>
                  </Badge>
                );
                break;

              case "priority":
                cellValue = (
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button
                        type="button"
                        variant="soft"
                        className="flex items-center gap-1 text-sm font-medium  h-6 whitespace-nowrap"
                      >
                        {task.priority}
                        <ChevronDown className="w-4 h-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent className="w-[50px]" align="start">
                      {["high", "medium", "low", "urgent"]?.map((priority) => (
                        <DropdownMenuItem
                          onSelect={() => {
                            handleSaveEditTask(task, { priority });
                          }}
                          className="text-[10px] leading-[14px] font-semibold  text-default-600 py-1"
                          key={`key-dropdown-${priority}`}
                        >
                          {priority}
                        </DropdownMenuItem>
                      ))}
                    </DropdownMenuContent>
                  </DropdownMenu>
                );
                break;

              case "forwardTo":
                cellValue = (
                  <div className="flex items-center gap-3">
                    <AvatarGroup
                      max={3}
                      total={task.forwardTo.length}
                      countClass="w-8 h-8"
                    >
                      {task.forwardTo.map((user) => (
                        <TooltipProvider>
                          <Tooltip>
                            <TooltipTrigger asChild>
                              <Avatar className="h-8 w-8 ring-1 ring-background ring-offset-[2px]  ring-offset-background">
                                <AvatarImage src={avatar1?.src} />
                                <AvatarFallback>AB</AvatarFallback>
                              </Avatar>
                            </TooltipTrigger>
                            <TooltipContent color="primary">
                              <p>{user.forwardTo.name}</p>
                              <TooltipArrow className=" fill-primary" />
                            </TooltipContent>
                          </Tooltip>
                        </TooltipProvider>
                      ))}
                    </AvatarGroup>

                    <Popover>
                      <PopoverTrigger>
                        <Button
                          type="button"
                          size="icon"
                          className="h-8 w-8 bg-default-100 rounded-full hover:bg-default-200"
                        >
                          <Icon
                            icon="heroicons:user-plus"
                            className="w-5 h-5 text-primary"
                          />
                        </Button>
                      </PopoverTrigger>
                      <PopoverContent className="p-0">
                        <div className="flex justify-between items-center bg-default-50  border-b border-default-300 px-3 py-2">
                          <div className=" text-sm font-medium text-default-900 ">
                            Forward To
                          </div>
                          <PopoverClose>
                            <Button
                              type="button"
                              size="icon"
                              className="w-6 h-6 bg-default-400 rounded-full"
                            >
                              <X className="w-4 h-4" />
                            </Button>
                          </PopoverClose>
                        </div>
                        <Command>
                          <div className="p-2">
                            <CommandInput
                              placeholder="Search By Name..."
                              inputWrapper="border border-default-200 rounded-md"
                              className="h-9"
                            ></CommandInput>
                          </div>
                          <CommandEmpty>No new members.</CommandEmpty>
                          <CommandGroup>
                            {departmentEmployees?.map((item, index) => (
                              <CommandItem
                                key={`assigned-members-${index}`}
                                value={item.name}
                                onSelect={() =>
                                  handleSaveEditTask(task, {
                                    forwardTo: {
                                      employeeCode: item.employeeCode,
                                      name: item.name,
                                    },
                                  })
                                }
                                className="gap-2"
                              >
                                <Avatar className="w-8 h-8">
                                  <AvatarImage src={avatar1?.src} />
                                  <AvatarFallback>SN</AvatarFallback>
                                </Avatar>
                                <span className="font-base capitalize text-default-900">
                                  {item.name}
                                </span>
                              </CommandItem>
                            ))}
                          </CommandGroup>
                        </Command>
                      </PopoverContent>
                    </Popover>
                  </div>
                );
                break;
              case "departmentBy":
                cellValue = task.createdByDepartment ? (
                  <span className="capitalize">
                    {task.createdByDepartment.departmentName}
                  </span>
                ) : (
                  "----"
                );
                break;

              case "dueDate":
                cellValue = isEditing ? (
                  <Input
                    type="datetime-local"
                    value={editValue}
                    onChange={(e) => setEditValue(e.target.value)}
                    onBlur={() =>
                      handleSaveEditTask(task, { dueDate: editValue })
                    }
                    onKeyPress={(e) => {
                      if (e.key === "Enter")
                        handleSaveEditTask(task, { dueDate: editValue });
                    }}
                    autoFocus
                    className="w-full"
                  />
                ) : (
                  <span
                    onClick={() =>
                      startEditing(
                        task._id,
                        key,
                        task.dueDate
                          ? dayjs(task.dueDate).format("YYYY-MM-DDTHH:mm")
                          : ""
                      )
                    }
                  >
                    {task.dueDate
                      ? dayjs(task.dueDate).format("DD-MM-YYYY hh:mm A")
                      : "----"}
                  </span>
                );
                break;

              case "verifiedAt":
                cellValue = task.verifiedAt
                  ? dayjs(task.verifiedAt).format("DD-MM-YYYY hh:mm A")
                  : "";
                break;

              case "completedAt":
                cellValue = task.completedAt
                  ? dayjs(task.completedAt).format("DD-MM-YYYY hh:mm A")
                  : "";
                break;

              case "files":
                cellValue = (
                  <div className="flex items-center gap-3">
                    {/* <AvatarGroup
                      max={3}
                      total={task.files.length}
                      countClass="w-8 h-8"
                    >
                      <Avatar className="h-8 w-8 ring-1 ring-background ring-offset-[2px]  ring-offset-background">
                        <AvatarImage src={avatar1?.src} />
                        <AvatarFallback>AB</AvatarFallback>
                      </Avatar>
                    </AvatarGroup> */}
                    <Attachments
                      task={task}
                      session={session}
                      refetchSprint={refetchSprint}
                    />
                  </div>
                );
                break;

              case "estimatedTime":
                cellValue = isEditing ? (
                  <Input
                    value={editValue}
                    onChange={(e) => setEditValue(e.target.value)}
                    onBlur={() => handleSave(task._id, key, editValue)}
                    onKeyPress={(e) => {
                      if (e.key === "Enter")
                        handleSave(task._id, key, editValue);
                    }}
                    autoFocus
                    className="w-full"
                  />
                ) : (
                  <span
                    onClick={() =>
                      startEditing(task._id, key, task.estimatedTime || "0h")
                    }
                  >
                    {task.estimatedTime || "0h"}
                  </span>
                );
                break;

              case "actualTime":
                cellValue = isEditing ? (
                  <Input
                    value={editValue}
                    onChange={(e) => setEditValue(e.target.value)}
                    onBlur={() => handleSave(task._id, key, editValue)}
                    onKeyPress={(e) => {
                      if (e.key === "Enter")
                        handleSave(task._id, key, editValue);
                    }}
                    autoFocus
                    className="w-full"
                  />
                ) : (
                  <span
                    onClick={() =>
                      startEditing(task._id, key, task.actualTime || "0h")
                    }
                  >
                    {task.actualTime || "0h"}
                  </span>
                );
                break;

              // case "actions":
              //   cellValue = (
              //     <div className="flex gap-2 justify-center">
              //       <Button
              //         size="icon"
              //         variant="ghost"
              //         className="h-7 w-7"
              //         onClick={() => handleTaskClick(task)}
              //       >
              //         <Icon icon="heroicons:eye" className="h-4 w-4" />
              //       </Button>
              //     </div>
              //   );
              //   break;

              default:
                cellValue = null;
            }

            return (
              <TableCell
                key={column.id}
                className={cn(
                  "border border-default-200",
                  column.id === "name" &&
                    "sticky left-0 z-10 bg-white min-w-[200px]"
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
