"use client";
import React, { useTransition, useState } from "react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogClose,
} from "@/components/ui/dialog";
import { toast } from "react-hot-toast";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import dayjs from "dayjs";
import {
  revalidateCurrentPath,
  updateTask,
} from "@/action/superadmin/controller";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
} from "@/components/ui/card";
import { Icon } from "@iconify/react";
import {
  Calendar,
  ChevronDown,
  Link,
  List,
  MoreHorizontal,
  Clock,
  CheckCircle2,
  XCircle,
  FileText,
  Paperclip,
  MessageSquare,
  CheckSquare,
  PlayCircle,
  PauseCircle,
  Users,
  CalendarDays,
  Send,
  PlusCircle,
  AlertCircle,
  Edit,
} from "lucide-react";
import Image from "next/image";
import {
  Avatar,
  AvatarFallback,
  AvatarGroup,
  AvatarImage,
} from "@/components/ui/avatar";
import { Checkbox } from "@/components/ui/checkbox";

import {
  Tooltip,
  TooltipArrow,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { getWords, cn } from "@/lib/utils";

import { Textarea } from "@/components/ui/textarea";
// import AssignMembers from "./common/assign-members";
import DeleteConfirmationDialog from "@/components/delete-confirmation-dialog";

const prioritiesColorMap = {
  high: "success",
  low: "destructive",
  medium: "warning",
};

// dnd
import { SortableContext, useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";

const Task = ({
  task,
  onUpdateTask,
  boards,
  pathname,
  session,
  refetchSprint,
}) => {
  // console.log("task", task);

  const [open, setOpen] = React.useState(false);
  const [taskDetailOpen, setTaskDetailOpen] = React.useState(false);
  const [comments, setComments] = React.useState(task?.data?.comments || []);
  const [newComment, setNewComment] = React.useState("");
  const [loading, setLoading] = React.useState(true);
  const [timerRunning, setTimerRunning] = React.useState(false);
  const [isPending, startTransition] = useTransition();
  const [timeSpent, setTimeSpent] = React.useState(0);
  const [attachments, setAttachments] = React.useState([]);
  const [editMode, setEditMode] = React.useState(false);
  const [editedTask, setEditedTask] = React.useState({});
  const [editingComment, setEditingComment] = React.useState(null);
  const [editedCommentText, setEditedCommentText] = React.useState("");
  const timerRef = React.useRef(null);
  const {
    taskId,
    name,
    description,
    priority,
    status,
    assignedTo,
    multipleAssignees,
    boardId,
    assignedEmployees,
    dueDate,
    image,
    data,
    createdByDepartment,
  } = task;

  const createdAt = data?.timeline?.find(
    (item) => item.action === "created"
  )?.time;

  const handleMoveTask = (task, boardId) => {
    console.log("handleMoveTask");
  };

  const getBoardNameById = (boardId) => {
    const foundBoard = boards?.find((board) => board.boardId === boardId);
    return foundBoard ? foundBoard.name : "Unknown Board";
  };
  // dnd
  const {
    setNodeRef,
    attributes,
    listeners,
    transform,
    transition,
    isDragging,
  } = useSortable({
    id: taskId,
    data: {
      type: "Task",
      task,
      
    },
  });
  const style = {
    transition,
    transform: CSS.Transform.toString(transform),
  };

  // Timer functions
  const startTimer = () => {
    if (timerRunning) return;

    setTimerRunning(true);
    timerRef.current = setInterval(() => {
      setTimeSpent((prev) => prev + 1);
    }, 1000);
  };

  const pauseTimer = () => {
    if (!timerRunning) return;

    setTimerRunning(false);
    clearInterval(timerRef.current);
  };

  const formatTime = (seconds) => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;
    return `${hours.toString().padStart(2, "0")}:${minutes
      .toString()
      .padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
  };

  const handleSubmit = (type) => {
    startTransition(async () => {
      try {
        // Prepare the task data
        const taskData = {
          type: type,
          task,
          data: {},
        };

        console.log("taskData", taskData);

        // Call the API to create or update task
        const response = await updateTask(taskData, session);

        if (response.status === "success") {
          // Show success message
          toast.success(response.message, {
            duration: 1000,
          });

          setOpen(false);

          await refetchSprint();
        }
        if (response.status === "fail" || response.status === "error") {
          toast.error(response.message, {
            autoClose: 1000,
          });
        }
      } catch (error) {
        console.log(error);
        toast.error(error.message || "Something went wrong", {
          duration: 3000,
        });
      }
    });
  };

  //   Handle comment submission
  const handleAddComment = () => {
    if (!newComment.trim()) return;

    const comment = {
      id: Date.now(),
      text: newComment,
      author: session?.user.name, // Replace with actual user info
      timestamp: new Date(),
      avatar: "/path/to/avatar.jpg", // Replace with actual avatar path
    };

    startTransition(async () => {
      try {
        // Prepare the task data
        const taskData = {
          type: "comment",
          task,
          data: { comment },
        };

        // Call the API to create or update task
        const response = await updateTask(taskData, session);

        if (response.status === "success") {
          // Show success message
          toast.success(response.message, {
            duration: 1000,
          });

          setComments([...comments, comment]);
          setNewComment("");
        }
        if (response.status === "fail" || response.status === "error") {
          toast.error(response.message, {
            autoClose: 1000,
          });
        }
      } catch (error) {
        console.log(error);
        toast.error(error.message || "Something went wrong", {
          duration: 3000,
        });
      }
    });
  };

  // Handle file upload
  const handleFileUpload = (e) => {
    const files = Array.from(e.target.files);
    const newAttachments = files.map((file) => ({
      id: Date.now() + Math.random(),
      name: file.name,
      size: file.size,
      type: file.type,
      url: URL.createObjectURL(file),
    }));

    setAttachments([...attachments, ...newAttachments]);
  };

  // Handle attachment deletion
  const handleDeleteAttachment = (attachmentId) => {
    setAttachments(
      attachments.filter((attachment) => attachment.id !== attachmentId)
    );
  };

  // Handle comment deletion
  const handleDeleteComment = (commentId) => {
    startTransition(async () => {
      try {
        // Prepare the task data
        const taskData = {
          type: "deleteComment",
          task,
          data: { commentId: commentId },
        };

        // Call the API to create or update task
        const response = await updateTask(taskData, session);

        if (response.status === "success") {
          // Show success message
          toast.success(response.message, {
            duration: 1000,
          });

          setComments(comments.filter((comment) => comment.id !== commentId));
        }
        if (response.status === "fail" || response.status === "error") {
          toast.error(response.message, {
            autoClose: 1000,
          });
        }
      } catch (error) {
        console.log(error);
        toast.error(error.message || "Something went wrong", {
          duration: 3000,
        });
      }
    });
  };

  // Handle comment edit
  const handleEditComment = (comment) => {
    setEditingComment(comment.id);
    setEditedCommentText(comment.text);
  };

  // Save edited comment
  const handleSaveComment = (commentId) => {
    startTransition(async () => {
      try {
        // Prepare the task data
        const taskData = {
          type: "editComment",
          task,
          data: { commentId: commentId, text: editedCommentText },
        };

        // Call the API to create or update task
        const response = await updateTask(taskData, session);

        if (response.status === "success") {
          // Show success message
          toast.success(response.message, {
            duration: 1000,
          });

          setEditingComment(null);
          setEditedCommentText("");

          // Revalidate the path to refresh the data
          await revalidateCurrentPath(pathname);
        }
        if (response.status === "fail" || response.status === "error") {
          toast.error(response.message, {
            autoClose: 1000,
          });
        }
      } catch (error) {
        console.log(error);
        toast.error(error.message || "Something went wrong", {
          duration: 3000,
        });
      }
    });
  };

  // Cancel comment editing
  const handleCancelEditComment = () => {
    setEditingComment(null);
    setEditedCommentText("");
  };

  // Handle task status update
  const handleTaskStatusUpdate = (newStatus) => {
    setTaskDetailOpen(false); // Close dialog after update
  };

  // Initialize edit mode with current task data
  const handleEditClick = () => {
    setEditedTask({
      name: name,
      description: description,
      priority: priority,
      dueDate: dueDate,
    });
    setEditMode(true);
  };

  // Save edited task data
  const handleSaveEdit = () => {
    startTransition(async () => {
      try {
        // Prepare the task data
        const taskData = {
          type: "editTask",
          task,
          data: {
            name: editedTask?.name,
            description: editedTask?.description,
            priority: editedTask?.priority,
            dueDate: dayjs(editedTask?.dueDate).format("YYYY-MM-DD"),
          },
        };

        // Call the API to create or update task
        const response = await updateTask(taskData, session);

        if (response.status === "success") {
          // Show success message
          toast.success(response.message, {
            duration: 1000,
          });
          setEditMode(false);
          // Revalidate the path to refresh the data
          await revalidateCurrentPath(pathname);
        }
        if (response.status === "fail" || response.status === "error") {
          toast.error(response.message, {
            autoClose: 1000,
          });
        }
      } catch (error) {
        console.log(error);
        toast.error(error.message || "Something went wrong", {
          duration: 3000,
        });
      }
    });
  };

  // Cancel edit mode
  const handleCancelEdit = () => {
    setEditMode(false);
  };

  // Clean up timer on unmount
  React.useEffect(() => {
    return () => {
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
    };
  }, []);

  return (
    <>
      <DeleteConfirmationDialog
        open={open}
        onClose={() => setOpen(false)}
        loading={loading}
        onConfirm={() => handleSubmit("delete")}
        defaultToast={false}
      />

      <Card
        ref={setNodeRef}
        style={style}
        {...attributes}
        {...listeners}
        className={cn(
          "shadow  border-default-200  p-3 cursor-pointer group relative",
          {
            "opacity-50": isDragging,
          }
        )}
        onClick={(e) => {
          e.stopPropagation();
          if (task?.type === "incoming") {
            setTaskDetailOpen(true);
          }
          if (task?.type === "outgoing") {
            setTaskDetailOpen(true);
          }
        }}
      >
        <CardHeader className="space-x-0 space-y-0 p-0 flex-row items-center justify-between mb-0 border-none">
          {/* left header */}
          <div className="flex items-center gap-1">
            <div className="text-[10px] leading-[14px] font-semibold uppercase text-default-600 border border-default-200 px-1.5  rounded-sm">
              {getWords(name)}
            </div>

            <div className="text-[10px] leading-[14px] font-semibold uppercase text-default-600">
              <Badge className="text-[10px] px-1 py-0 rounded leading-4 capitalize">
                {task?.type}
              </Badge>
            </div>
          </div>

          {/* right header */}
          <div className="flex items-center gap-1">
            {session?.user?.id === task.createdByDepartment.employeeId && (
              <Button
                size="icon"
                variant="ghost"
                className="group"
                color="default"
                onClick={(e) => {
                  e.stopPropagation();
                  if (task?.type === "incoming") {
                    setTaskDetailOpen(true);
                  }
                  if (task?.type === "outgoing") {
                    setTaskDetailOpen(true);
                  }
                }}
              >
                <Icon icon="heroicons:pencil" className="h-5 w-5 " />
              </Button>
            )}

            {session?.user?.id === task.createdByDepartment.employeeId && (
              <Button
                size="icon"
                variant="ghost"
                className="group"
                color="destructive"
                onClick={(e) => {
                  e.stopPropagation();
                  setOpen(true);
                }}
              >
                <Icon icon="heroicons:trash" className="h-5 w-5 " />
              </Button>
            )}
          </div>
        </CardHeader>
        <CardContent className="p-0">
          <div className="relative">
            <div className="text-sm font-semibold text-default-700 my-1 capitalize">
              {name}
            </div>
          </div>
          <div className="text-[13px] text-default-500">{description}</div>
          {image && (
            <div className="h-[190px] w-full mt-3 rounded">
              <Image
                alt={name}
                src={image}
                className="h-full w-full object-cover rounded"
              />
            </div>
          )}

          <div className="flex flex-wrap items-center gap-1 mt-2">
            <Badge
              color={prioritiesColorMap[priority] || "default"}
              className="text-[10px] px-1 py-0 rounded leading-4 capitalize"
            >
              {priority}
            </Badge>
            <Badge
              color={
                status === "completed"
                  ? "success"
                  : status === "pending"
                  ? "warning"
                  : "default"
              }
              className="text-[10px] px-1 py-0 rounded leading-4 capitalize"
            >
              {status}
            </Badge>
          </div>
          <div className="mt-4 flex items-center gap-4">
            <div onClick={(e) => e.stopPropagation()}>
              {/* <AssignMembers /> */}
            </div>
            {assignedEmployees?.length > 0 && (
              <AvatarGroup
                total={assignedEmployees?.length}
                max={3}
                countClass="w-5 h-5"
              >
                {assignedEmployees?.map((employee, i) => (
                  <TooltipProvider key={`assign-employee-task-${i}`}>
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <Avatar className="w-5 h-5 ring-1 ring-background ring-offset-[2px] ring-offset-background">
                          <AvatarFallback>
                            {employee.name?.charAt(0)}
                          </AvatarFallback>
                        </Avatar>
                      </TooltipTrigger>
                      <TooltipContent side="bottom" className="py-[2px] px-1">
                        <p className="text-xs font-medium">{employee.name}</p>
                        <p className="text-xs text-muted-foreground">
                          {employee.employeeCode}
                        </p>
                        <TooltipArrow className="fill-primary" />
                      </TooltipContent>
                    </Tooltip>
                  </TooltipProvider>
                ))}
              </AvatarGroup>
            )}

            <div
              className="flex items-center gap-1 text-xs text-default-600"
              onClick={(e) => e.stopPropagation()}
            >
              <Icon
                icon="heroicons:user-group"
                className="w-3.5 h-3.5 text-default-500"
              />
              {task?.createdByDepartment?.employeeName}
            </div>
          </div>
        </CardContent>
        <CardFooter className="p-0 mt-2">
          <div className="w-full flex flex-wrap items-center justify-between gap-x-3 gap-y-2">
            <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
              {boardId && (
                <div className="flex items-center gap-1 text-xs text-default-600">
                  <List className="w-3.5 h-3.5 text-default-500" />
                  {getBoardNameById(boardId)}
                </div>
              )}

              <div className="flex items-center gap-1 text-xs text-default-600">
                <Icon
                  icon="heroicons:clock"
                  className="w-3.5 h-3.5 text-default-500"
                />
                {new Date(createdAt).toLocaleDateString()}
              </div>

              {dueDate && dueDate !== "Invalid Date" && dueDate !== null && (
                <div className="flex items-center gap-1 text-xs text-default-600">
                  <Icon
                    icon="heroicons:calendar"
                    className="w-3.5 h-3.5 text-default-500"
                  />
                  {new Date(dueDate).toLocaleDateString()}
                </div>
              )}
            </div>
          </div>
        </CardFooter>
      </Card>
    </>
  );
};

export default Task;
