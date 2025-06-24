"use client";
import React, { useTransition, useState } from "react";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { ScrollArea } from "@/components/ui/scroll-area";
import { toast } from "react-hot-toast";
import dayjs from "dayjs";
import { updateTask } from "@/action/task/controller";


// Import components
import TabView from "./TabView";

const ViewTask = ({ task, boards, taskDetailOpen, setTaskDetailOpen, project,session,refetchSprint }) => {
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

  const getBoardNameById = (boardId) => {
    const foundBoard = boards?.find((board) => board.boardId === boardId);
    return foundBoard ? foundBoard.name : "Unknown Board";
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
    setAttachments(attachments.filter((attachment) => attachment.id !== attachmentId));
  };



   // Handle comment submission
   const handleAddComment = () => {
    if (!newComment.trim()) return;

    const comment = {
      id: Date.now(),
      text: newComment,
      author: session?.user.name,
      employeeCode: session?.user.id,
      timestamp: new Date(),
    };

    startTransition(async () => {
      try {
        const taskData = {
          type: "comment",
          task,
          data: { comment },
        };

        const response = await updateTask(taskData, session);

        if (response.status === "success") {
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
  // Handle comment deletion
  const handleDeleteComment = (commentId) => {
    startTransition(async () => {
      try {
        const taskData = {
          type: "deleteComment",
          task,
          data: { commentId: commentId },
        };

        const response = await updateTask(taskData, session);

        if (response.status === "success") {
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
        const taskData = {
          type: "editComment",
          task,
          data: { commentId: commentId, text: editedCommentText },
        };

        const response = await updateTask(taskData, session);

        if (response.status === "success") {
          toast.success(response.message, {
            duration: 1000,
          });
          setComments(comments.map((comment) =>
            comment.id === commentId ? { ...comment, text: editedCommentText } : comment
          ));
          setEditingComment(null);
          setEditedCommentText("");

          await refetchSprint();
        }
        if (response.status === "fail" || response.status === "error") {
          toast.error(response.message, {
            autoClose: 1000,
          });
          setEditingComment(null);
          setEditedCommentText("");
          await refetchSprint();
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
    startTransition(async () => {
      try {
        const taskData = {
          type: "updateStatus",
          task,
          data: { status: newStatus },
        };

        const response = await updateTask(taskData, session);

        if (response.status === "success") {
          toast.success(response.message, {
            duration: 1000,
          });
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

        console.log('taskData', taskData)

        const response = await updateTask(taskData, session);

        if (response.status === "success") {
          toast.success(response.message, {
            duration: 1000,
          });
          setEditMode(false);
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
    <Dialog open={taskDetailOpen} onOpenChange={setTaskDetailOpen}>
      <DialogContent size="5xl" className="p-0 overflow-hidden border-none [&>button]:hidden">
        <ScrollArea className="max-h-[90vh]">
          <div className="p-6">
            <TabView
              task={task}
              name={name}
              project={project}
              description={description}
              editMode={editMode}
              editedTask={editedTask}
              setEditedTask={setEditedTask}
              attachments={attachments}
              handleFileUpload={handleFileUpload}
              handleDeleteAttachment={handleDeleteAttachment}
              comments={comments}
              newComment={newComment}
              setNewComment={setNewComment}
              handleAddComment={handleAddComment}
              handleEditComment={handleEditComment}
              handleDeleteComment={handleDeleteComment}
              editingComment={editingComment}
              editedCommentText={editedCommentText}
              setEditedCommentText={setEditedCommentText}
              handleSaveComment={handleSaveComment}
              handleCancelEditComment={handleCancelEditComment}
              status={status}
              priority={priority}
              dueDate={dueDate}
              handleTaskStatusUpdate={handleTaskStatusUpdate}
              assignedEmployees={assignedEmployees}
              createdAt={createdAt}
              boardName={getBoardNameById(boardId)}
              handleEditClick={handleEditClick}
              handleSaveEdit={handleSaveEdit}
              handleCancelEdit={handleCancelEdit}
            />
          </div>
        </ScrollArea>
      </DialogContent>
    </Dialog>
  );
};

export default ViewTask;
