import React from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { FileText, Paperclip, MessageSquare, CalendarDays, Clock, Users, Edit, XCircle, History } from "lucide-react";
import Description from "./Description";
import Attachments from "./Attachments";
import Comments from "./Comments";
import Timeline from "./Timeline";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Avatar, AvatarFallback, AvatarGroup } from "@/components/ui/avatar";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { DialogClose } from "@/components/ui/dialog";
import { cn } from "@/lib/utils";

const TabView = ({
  task,
  name,
  description,
  editMode,
  editedTask,
  setEditedTask,
  attachments,
  handleFileUpload,
  handleDeleteAttachment,
  comments,
  newComment,
  setNewComment,
  handleAddComment,
  handleEditComment,
  handleDeleteComment,
  editingComment,
  editedCommentText,
  setEditedCommentText,
  handleSaveComment,
  handleCancelEditComment,
  status,
  priority,
  dueDate,
  handleTaskStatusUpdate,
  assignedEmployees,
  createdAt,
  boardName,
  handleEditClick,
  handleSaveEdit,
  handleCancelEdit,
  project,
}) => {

  console.log('taskin tabview', task)
  console.log('projectin tabview', project)
  const getStatusColor = (status) => {
    switch (status) {
      case "completed":
        return "bg-emerald-500";
      case "in-progress":
        return "bg-blue-500";
      case "pending":
        return "bg-amber-500";
      default:
        return "bg-gray-500";
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case "completed":
        return <FileText className="h-5 w-5 text-emerald-500" />;
      case "in-progress":
        return <Clock className="h-5 w-5 text-blue-500" />;
      case "pending":
        return <Clock className="h-5 w-5 text-amber-500" />;
      default:
        return null;
    }
  };

  return (
    <Tabs defaultValue="overview" className="w-full">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-semibold">View Task</h1>
        <DialogClose className="h-8 w-8 rounded-full hover:bg-gray-100 flex items-center justify-center">
          <XCircle className="h-5 w-5" />
        </DialogClose>
      </div>

      <TabsList className="grid w-full grid-cols-4 mb-8">
        <TabsTrigger value="overview" className="flex items-center gap-2">
          <FileText className="h-4 w-4" />
          Overview
        </TabsTrigger>
        <TabsTrigger value="attachments" className="flex items-center gap-2">
          <Paperclip className="h-4 w-4" />
          Attachments
          {attachments.length > 0 && (
            <Badge variant="secondary" className="ml-1">
              {attachments.length}
            </Badge>
          )}
        </TabsTrigger>
        <TabsTrigger value="comments" className="flex items-center gap-2">
          <MessageSquare className="h-4 w-4" />
          Comments
          {comments.length > 0 && (
            <Badge variant="secondary" className="ml-1">
              {comments.length}
            </Badge>
          )}
        </TabsTrigger>
        <TabsTrigger value="timeline" className="flex items-center gap-2">
          <History className="h-4 w-4" />
          Timeline
        </TabsTrigger>
      </TabsList>

      <TabsContent value="overview" className="space-y-6">
        <Card>
          <CardContent className="p-6">
            {!editMode ? (
              <div className="space-y-4">
                <div className="flex items-center gap-3">
                  <Badge variant="outline" className={cn("px-3 py-1 border-2", {
                    "border-emerald-500 text-emerald-600 bg-emerald-50": status === "completed",
                    "border-blue-500 text-blue-600 bg-blue-50": status === "in-progress",
                    "border-amber-500 text-amber-600 bg-amber-50": status === "pending",
                  })}>
                    <div className="flex items-center gap-2">
                      {getStatusIcon(status)}
                      <span className="capitalize">{status.replace("-", " ")}</span>
                    </div>
                  </Badge>
                </div>
                <div>
                  <h2 className="text-2xl font-semibold flex items-center gap-2 mb-1">
                    {name}
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8 rounded-full hover:bg-gray-100"
                      onClick={handleEditClick}
                    >
                      <Edit className="h-4 w-4" />
                    </Button>
                  </h2>
                  <div className="flex items-center gap-6 text-gray-500 text-sm">
                    <div className="flex items-center gap-2">
                      <CalendarDays className="h-4 w-4" />
                      Created {createdAt ? new Date(createdAt).toLocaleDateString() : "recently"}
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              <div className="space-y-3">
                <input
                  type="text"
                  value={editedTask.name}
                  onChange={(e) =>
                    setEditedTask({
                      ...editedTask,
                      name: e.target.value,
                    })
                  }
                  className="w-full px-3 py-2 text-xl font-semibold bg-transparent rounded-md border border-gray-200 focus:border-primary focus:ring-1 focus:ring-primary"
                  placeholder="Task name"
                />
                <div className="flex gap-2">
                  <Button
                    size="sm"
                    className="bg-primary hover:bg-primary/90"
                    onClick={handleSaveEdit}
                  >
                    Save Changes
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    className="hover:bg-gray-100"
                    onClick={handleCancelEdit}
                  >
                    Cancel
                  </Button>
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        <div className="grid grid-cols-2 gap-6">
          <Card>
            <CardContent className="p-6">
              <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
                <FileText className="h-5 w-5 text-primary" />
                Description
              </h3>
              <Description
                description={description}
                editMode={editMode}
                editedTask={editedTask}
                setEditedTask={setEditedTask}
              />
            </CardContent>
          </Card>

          <div className="space-y-6">
            <Card>
              <CardContent className="p-6">
                <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
                  <Clock className="h-5 w-5 text-primary" />
                  Status & Priority
                </h3>
                <div className="space-y-4">
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-gray-700">Status</label>
                    <Select
                      defaultValue={status}
                      onValueChange={handleTaskStatusUpdate}
                      disabled={true}
                    >
                      <SelectTrigger className="w-full z-[1000]">
                        <SelectValue placeholder="Select status" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="pending">
                          <div className="flex items-center gap-2">
                            <span className="h-2 w-2 rounded-full bg-amber-500"></span>
                            <span>Pending</span>
                          </div>
                        </SelectItem>
                        <SelectItem value="in-progress">
                          <div className="flex items-center gap-2">
                            <span className="h-2 w-2 rounded-full bg-blue-500"></span>
                            <span>In Progress</span>
                          </div>
                        </SelectItem>
                        <SelectItem value="completed">
                          <div className="flex items-center gap-2">
                            <span className="h-2 w-2 rounded-full bg-emerald-500"></span>
                            <span>Completed</span>
                          </div>
                        </SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <label className="text-sm font-medium text-gray-700">Priority</label>
                    <Select
                      value={editMode ? editedTask.priority : priority}
                      onValueChange={(value) =>
                        editMode && setEditedTask({ ...editedTask, priority: value })
                      }
                      disabled={!editMode}
                    >
                      <SelectTrigger className="w-full">
                        <SelectValue placeholder="Select priority" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="low">
                          <div className="flex items-center gap-2">
                            <span className="h-2 w-2 rounded-full bg-green-500"></span>
                            <span>Low</span>
                          </div>
                        </SelectItem>
                        <SelectItem value="medium">
                          <div className="flex items-center gap-2">
                            <span className="h-2 w-2 rounded-full bg-blue-500"></span>
                            <span>Medium</span>
                          </div>
                        </SelectItem>
                        <SelectItem value="high">
                          <div className="flex items-center gap-2">
                            <span className="h-2 w-2 rounded-full bg-orange-500"></span>
                            <span>High</span>
                          </div>
                        </SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-6">
                <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
                  <CalendarDays className="h-5 w-5 text-primary" />
                  Due Date
                </h3>
                {!editMode ? (
                  <div className="flex items-center gap-2 text-gray-700">
                    {dueDate ? new Date(dueDate).toLocaleDateString() : "No due date"}
                  </div>
                ) : (
                  <input
                    type="date"
                    value={editedTask.dueDate || ""}
                    onChange={(e) =>
                      setEditedTask({
                        ...editedTask,
                        dueDate: e.target.value,
                      })
                    }
                    className="w-full px-3 py-2 rounded-md border border-gray-200 focus:border-primary"
                  />
                )}
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-6">
                <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
                  <Users className="h-5 w-5 text-primary" />
                  Assignees
                </h3>
                <div className="space-y-3">
                  {task?.assignedToFull?.length > 0 ? (
                    task?.assignedToFull.map((employee) => (
                      <div
                        key={employee.employeeCode}
                        className="flex items-center justify-between bg-gray-50 p-3 rounded-lg"
                      >
                        <div className="flex items-center gap-3">
                          <Avatar className="h-8 w-8 border-2 border-primary/10">
                            <AvatarFallback className="bg-primary/5 text-primary">
                              {employee.name?.charAt(0)}
                            </AvatarFallback>
                          </Avatar>
                          <div>
                            <p className="font-medium">{employee.name}</p>
                            <p className="text-xs text-gray-500">{employee.employeeCode}</p>
                          </div>
                        </div>
                      </div>
                    ))
                  ) : (
                    <p className="text-gray-500 text-center py-2">No assignees</p>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </TabsContent>

      <TabsContent value="attachments">
        <Card>
          <CardContent className="p-6">
            <Attachments
              attachments={attachments}
              handleFileUpload={handleFileUpload}
              handleDeleteAttachment={handleDeleteAttachment}
            />
          </CardContent>
        </Card>
      </TabsContent>

      <TabsContent value="comments">
        <Card>
          <CardContent className="p-6">
            <Comments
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
            />
          </CardContent>
        </Card>
      </TabsContent>

      <TabsContent value="timeline">
        <Timeline task={task}/>
      </TabsContent>
    </Tabs>
  );
};

export default TabView; 