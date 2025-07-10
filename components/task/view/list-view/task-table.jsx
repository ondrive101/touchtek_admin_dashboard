"use client";
import * as React from "react";
import { useState } from "react";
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
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import dayjs from "dayjs";

const TaskTable = ({ tasks, columns, handleTaskClick, onUpdateTask }) => {
  const [editingCell, setEditingCell] = useState(null); // Track which cell is being edited
  const [editValue, setEditValue] = useState(""); // Store the current input value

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

  return (
    <>
      {tasks.map((task) => (
        <TableRow key={task._id || task.id} className="!p-0 text-sm">
          {columns.map((column) => {
            const key = column?.columnDef?.accessorKey;
            let cellValue;

            // Check if the current cell is being edited
            const isEditing = editingCell?.taskId === task._id && editingCell?.columnKey === key;

            // Handle nested access and rendering of editable fields
            switch (key) {
              case "name":
                cellValue = isEditing ? (
                  <Input
                    value={editValue}
                    onChange={(e) => setEditValue(e.target.value)}
                    onBlur={() => handleSave(task._id, key, editValue)}
                    onKeyPress={(e) => {
                      if (e.key === "Enter") handleSave(task._id, key, editValue);
                    }}
                    autoFocus
                    className="w-full"
                  />
                ) : (
                  <div
                    className="flex items-center gap-2 sticky left-0 z-10 bg-white"
                    onClick={() => startEditing(task._id, key, task.name)}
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
                      <AvatarImage src={task.createdByDepartment?.employeeImage} />
                      <AvatarFallback className="capitalize">
                        {task.createdByDepartment?.employeeName?.charAt(0) || "U"}
                      </AvatarFallback>
                    </Avatar>
                    <span className="font-medium capitalize">
                      {task.createdByDepartment?.employeeName}
                    </span>
                  </div>
                );
                break;

              case "status":
                cellValue = isEditing ? (
                  <Select
                    value={editValue}
                    onValueChange={(value) => {
                      setEditValue(value);
                      handleSave(task._id, key, value);
                    }}
                  >
                    <SelectTrigger className="w-full" size="sm">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="completed">Completed</SelectItem>
                      <SelectItem value="pending">Pending</SelectItem>
                      <SelectItem value="in-progress">In Progress</SelectItem>
                    </SelectContent>
                  </Select>
                ) : (
                  <Badge
                    color={
                      task.status === "completed"
                        ? "success"
                        : task.status === "pending"
                        ? "warning"
                        : ""
                    }
                    onClick={() => startEditing(task._id, key, task.status)}
                  >
                    <span className="capitalize">{task.status}</span>
                  </Badge>
                );
                break;

              case "type":
                cellValue = isEditing ? (
                  <Input
                    value={editValue}
                    onChange={(e) => setEditValue(e.target.value)}
                    onBlur={() => handleSave(task._id, key, editValue)}
                    onKeyPress={(e) => {
                      if (e.key === "Enter") handleSave(task._id, key, editValue);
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
                cellValue = isEditing ? (
                  <Select
                    value={editValue}
                    onValueChange={(value) => {
                      setEditValue(value);
                      handleSave(task._id, key, value);
                    }}
                  >
                    <SelectTrigger className="w-full" size="sm">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="high">High</SelectItem>
                      <SelectItem value="medium">Medium</SelectItem>
                      <SelectItem value="low">Low</SelectItem>
                    </SelectContent>
                  </Select>
                ) : (
                  <Badge
                    color={
                      task.priority === "high"
                        ? "destructive"
                        : task.priority === "medium"
                        ? "warning"
                        : "success"
                    }
                    onClick={() => startEditing(task._id, key, task.priority)}
                  >
                    <span className="capitalize">{task.priority}</span>
                  </Badge>
                );
                break;

              case "departmentBy":
                cellValue = task.createdByDepartment ? (
                  <span className="capitalize">{task.createdByDepartment.departmentName}</span>
                ) : (
                  "----"
                );
                break;

              case "forwardTo":
                cellValue = task.forwardTo ? <span className="capitalize"></span> : "";
                break;

              case "dueDate":
                cellValue = isEditing ? (
                  <Input
                    type="datetime-local"
                    value={editValue}
                    onChange={(e) => setEditValue(e.target.value)}
                    onBlur={() => handleSave(task._id, key, editValue)}
                    onKeyPress={(e) => {
                      if (e.key === "Enter") handleSave(task._id, key, editValue);
                    }}
                    autoFocus
                    className="w-full"
                  />
                ) : (
                  <span onClick={() => startEditing(task._id, key, task.dueDate ? dayjs(task.dueDate).format("YYYY-MM-DDTHH:mm") : "")}>
                    {task.dueDate ? dayjs(task.dueDate).format("DD-MM-YYYY hh:mm A") : ""}
                  </span>
                );
                break;

              case "verifiedAt":
                cellValue = task.verifiedAt ? dayjs(task.verifiedAt).format("DD-MM-YYYY hh:mm A") : "";
                break;

              case "completedAt":
                cellValue = task.completedAt ? dayjs(task.completedAt).format("DD-MM-YYYY hh:mm A") : "";
                break;

              case "files":
                cellValue = task.files ? task.files.length : "";
                break;

              case "estimatedTime":
                cellValue = isEditing ? (
                  <Input
                    value={editValue}
                    onChange={(e) => setEditValue(e.target.value)}
                    onBlur={() => handleSave(task._id, key, editValue)}
                    onKeyPress={(e) => {
                      if (e.key === "Enter") handleSave(task._id, key, editValue);
                    }}
                    autoFocus
                    className="w-full"
                  />
                ) : (
                  <span onClick={() => startEditing(task._id, key, task.estimatedTime || "0h")}>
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
                      if (e.key === "Enter") handleSave(task._id, key, editValue);
                    }}
                    autoFocus
                    className="w-full"
                  />
                ) : (
                  <span onClick={() => startEditing(task._id, key, task.actualTime || "0h")}>
                    {task.actualTime || "0h"}
                  </span>
                );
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
                  <div className="flex gap-2 justify-center">
                    <Button
                      size="icon"
                      variant="ghost"
                      className="h-7 w-7"
                      onClick={() => handleTaskClick(task)}
                    >
                      <Icon icon="heroicons:eye" className="h-4 w-4" />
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