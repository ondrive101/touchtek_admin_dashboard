"use client";
import { Sheet, SheetContent, SheetHeader } from "@/components/ui/sheet";
import React, { useTransition } from "react";
import { toast } from "react-hot-toast";
import { useEffect } from "react";

import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import avatar1 from "@/public/images/avatar/avatar-4.jpg";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";

import dayjs from "dayjs";
import { Loader2 } from "lucide-react";

import { Icon } from "@iconify/react";
import { Button } from "@/components/ui/button";

import { ScrollArea } from "@/components/ui/scroll-area";

import { useState } from "react";
import { cn } from "@/lib/utils";

import {
  X,
  Microphone,
  Link,
  CaseSensitiveIcon,
  Link2,
  Mic,
  Send,
  AtSign,
  Smile,
  Pause,
} from "lucide-react";
import {
  revalidateCurrentPath,
  updateTask,
  addTaskFile,
} from "@/action/task/controller";
import { Edit, Trash } from "lucide-react";

const handleAudioRecording = () => {
  let mediaRecorder = null;
  let audioChunks = [];
  let stream = null;

  const startRecording = async () => {
    try {
      stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      mediaRecorder = new MediaRecorder(stream);

      audioChunks = [];

      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          audioChunks.push(event.data);
        }
      };

      mediaRecorder.start();
      return { status: "recording" };
    } catch (error) {
      return {
        status: "error",
        message:
          "Failed to access microphone. Please ensure microphone permissions are granted.",
      };
    }
  };

  const stopRecording = () => {
    return new Promise((resolve, reject) => {
      if (!mediaRecorder || mediaRecorder.state !== "recording") {
        return reject({
          status: "error",
          message: "No active recording",
        });
      }

      mediaRecorder.onstop = () => {
        const audioBlob = new Blob(audioChunks, { type: "audio/webm" });
        stream?.getTracks().forEach((track) => track.stop());
        resolve({ status: "stopped", blob: audioBlob });
      };

      mediaRecorder.stop();
    });
  };

  return {
    start: startRecording,
    stop: stopRecording,
  };
};

const TaskSheet = ({ open, setOpen, task, boards, session, refetchSprint }) => {
  // const [open, setOpen] = React.useState(false);
  const [comments, setComments] = React.useState(task?.data?.comments || []);
  const [activity, setActivity] = React.useState(task?.data?.activity || []);
  const [newComment, setNewComment] = React.useState("");
  const [loading, setLoading] = React.useState(false);
  const [timerRunning, setTimerRunning] = React.useState(false);
  const [isPending, startTransition] = useTransition();
  const [timeSpent, setTimeSpent] = React.useState(0);
  const [attachments, setAttachments] = React.useState([]);
  const [editMode, setEditMode] = React.useState(false);
  const [editedTask, setEditedTask] = React.useState({});
  const [editingComment, setEditingComment] = React.useState(null);
  const [editedCommentText, setEditedCommentText] = React.useState("");
  const [recordedAudio, setRecordedAudio] = useState(null);
  const timerRef = React.useRef(null);
  // const [recorder, setRecorder] = useState(null);
  const [isRecording, setIsRecording] = useState(false);
  const [error, setError] = useState(null);

  const recorderRef = React.useRef(null);
  useEffect(() => {
    recorderRef.current = handleAudioRecording();
  }, []);

  const handleStart = async () => {
    if (!recorderRef.current) {
      setError("Recorder not initialized");
      return;
    }
    const result = await recorderRef.current.start();
    if (result.status === "recording") {
      setIsRecording(true);
      setError(null);
    } else {
      setError(result.message);
    }
  };

  const handleStop = async () => {
    if (!recorderRef.current) {
      setError("Recorder not initialized");
      return;
    }

    try {
      const result = await recorderRef.current.stop();
      if (result.status === "stopped") {
        setIsRecording(false);
        setError(null);
        setRecordedAudio(result.blob); // ✅ Store audio blob
      }
    } catch (err) {
      setError(err.message || "Failed to stop recording");
    }
  };

  console.log("task in taskveiw", task);
  React.useEffect(() => {
    if (task?.data?.comments) {
      // sort comments by timestamp in descending order
      const sortedComments = [...task.data.comments].sort((a, b) => {
        return new Date(b?.timestamp) - new Date(a?.timestamp);
      });
      console.log("sortedComments", sortedComments);
      setComments(sortedComments);
    }
  }, [task?.data?.comments]);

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
        setLoading(true);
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
          toast.success("Comment added successfully", {
            duration: 1000,
          });
          refetchSprint();

          const sortedComments = [...comments, comment].sort((a, b) => {
            return new Date(b?.timestamp) - new Date(a?.timestamp);
          });
          console.log("sortedComments", sortedComments);
          setComments(sortedComments);

          setNewComment("");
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

  const handleAddAudioComment = () => {
    if (!recordedAudio) return;

    const formDataObj = new FormData();
    formDataObj.append("file", recordedAudio);
    formDataObj.append("source", task?._id);
    formDataObj.append("type", "comment-audio");
    formDataObj.append("folder", "task/comments/audio");
    formDataObj.append("resource_type", "video");

    startTransition(async () => {
      try {
        setLoading(true);

        // Call the API to create or update task
        const response = await addTaskFile(formDataObj, session);

        if (response.status === "success") {
          console.log('response audio', response)
          // Show success message
          toast.success("Audio added successfully", {
            duration: 1000,
          });
          setRecordedAudio(null);
          setIsRecording(false);


          const sortedComments = [...comments, response.data].sort((a, b) => {
            return new Date(b?.timestamp) - new Date(a?.timestamp);
          });
          console.log("sortedComments", sortedComments);
          setComments(sortedComments);
          refetchSprint();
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

  const handleClose = () => {
    setOpen(false);
    setNewComment("");
  };

  const toggleFullScreen = () => {
    const doc = window.document;
    const docEl = doc.documentElement;

    const requestFullScreen =
      docEl.requestFullscreen ||
      docEl.mozRequestFullScreen ||
      docEl.webkitRequestFullScreen ||
      docEl.msRequestFullscreen;
    const cancelFullScreen =
      doc.exitFullscreen ||
      doc.mozCancelFullScreen ||
      doc.webkitExitFullscreen ||
      doc.msExitFullscreen;

    if (
      !doc.fullscreenElement &&
      !doc.mozFullScreenElement &&
      !doc.webkitFullscreenElement &&
      !doc.msFullscreenElement
    ) {
      requestFullScreen.call(docEl);
    } else {
      cancelFullScreen.call(doc);
    }
  };

  return (
    <Sheet open={open}>
      <SheetContent
        side="right"
        onClose={() => handleClose()}
        closeIcon={<X className="h-4 w-4 relative top-4" />}
        className={cn("w-[85%] md:max-w-[600px] p-0")}
      >
        <ScrollArea className="h-[90%]">
          <SheetHeader className="sm:flex-row justify-between gap-3 space-y-0 border-b border-default-200  px-2 xl:px-5 py-5">
            <div className="flex items-center gap-4 ">
              <Button className="bg-teal-500 hover:bg-teal-600 " size="xs">
                <Icon icon="heroicons:check-circle" className="size-6 mr-2 " />
                Complete
              </Button>
              <Button color="secondary" variant="outline" size="xs">
                <Icon
                  icon="heroicons:check-circle"
                  className="size-4 mr-2                                                "
                />
                Priority
              </Button>
              <div className="flex items-center gap-4">
                <Icon
                  icon="heroicons:eye"
                  className="size-5 text-gray-500 cursor-pointer"
                />
                <Avatar className="h-5 w-5">
                  <AvatarImage src={avatar1?.src} />
                  <AvatarFallback className="capitalize">
                    {task?.createdByDepartment?.employeeName?.charAt(0) || "U"}
                  </AvatarFallback>
                </Avatar>
                <div className="h-6 border-l border-gray-300"></div>
                <Icon
                  icon="heroicons:paper-clip"
                  className="size-5 text-gray-500 cursor-pointer"
                />
                <Icon
                  icon="heroicons:link"
                  className="size-5 text-gray-500 cursor-pointer"
                />
                <div className="h-6 border-l border-gray-300"></div>
                <Icon
                  icon="heroicons:ellipsis-horizontal"
                  className="size-5 text-gray-500 cursor-pointer"
                />
                <Icon
                  icon="heroicons:arrows-pointing-out"
                  className="size-5 text-gray-500 cursor-pointer"
                  onClick={toggleFullScreen}
                />
              </div>
            </div>
          </SheetHeader>

          {/* Main content */}
          <div className="flex flex-col md:flex-row flex-grow overflow-hidden">
            {/* Left content */}
            <div className="flex-grow px-6 py-4 overflow-y-auto">
              <h2 className="font-bold text-lg mb-4">{task?.name}</h2>
              <div className="space-y-3 text-sm text-gray-700">
                <div className="flex items-center gap-3">
                  <Icon icon="heroicons:user-group" className="h-4 w-4  " />
                  <span className="w-28">Created By</span>
                  <Avatar className="h-8 w-8">
                    <AvatarImage src={avatar1?.src} />
                    <AvatarFallback className="capitalize">
                      {task?.createdByDepartment?.employeeName?.charAt(0) ||
                        "U"}
                    </AvatarFallback>
                  </Avatar>
                  <span className="capitalize">
                    {task?.createdByDepartment?.employeeName}
                  </span>
                </div>
                <div className="flex items-center gap-3">
                  <Icon icon="heroicons:calendar" className="h-4 w-4 " />
                  <span className="w-28">Created At</span>
                  <span>
                    {dayjs(task?.createdAt).format("DD-MMM-YYYY HH:mm")}
                  </span>
                </div>
                <div className="flex items-center gap-3">
                  <Icon icon="heroicons:calendar" className="h-4 w-4 " />
                  <span className="w-28">Due Date</span>
                  <span>
                    {dayjs(task?.dueDate).format("DD-MMM-YYYY HH:mm")}
                  </span>
                </div>
                <div className="flex items-center gap-3">
                  <Icon icon="heroicons:folder-open" className="h-4 w-4 " />
                  <span className="w-28">Project</span>
                  <span className=" cursor-pointer hover:underline">
                    Daily Task
                  </span>
                </div>
                <div className="flex items-center gap-3">
                  <Icon icon="heroicons:clock" className="h-4 w-4" />
                  <span className="w-28">Estimated Time</span>
                  <span>0h</span>
                </div>
                <div className="flex items-center gap-3">
                  <Icon icon="heroicons:clock" className="h-4 w-4 " />
                  <span className="w-28">Actual Time</span>
                  <span>0h</span>
                  <button className="ml-2 flex items-center gap-1 bg-gray-100 text-gray-600 text-xs rounded-md px-2 py-1">
                    <Icon
                      icon="heroicons:play"
                      className="size-3 mr-1 text-gray-600 "
                    />
                    Start Timer
                  </button>
                </div>
                <div className="flex items-center gap-2 text-gray-600 cursor-pointer text-sm mt-4">
                  <Icon icon="heroicons:plus" className="h-4 w-4 " />
                  <span>Add subtask</span>
                </div>
              </div>
              <div className="mt-6 text-xs text-gray-600 font-semibold mb-2">
                Description
              </div>
              <Textarea placeholder="Type Here.." variant="ghost" />
            </div>
          </div>

          {/* Bottom section */}
          <Tabs
            defaultValue="comment"
            className="w-full p-2 border-b border-gray-200"
          >
            <TabsList className="border-b border-gray-200">
              <TabsTrigger
                value="activity"
                className="relative dark:bg-transparent before:absolute before:top-full before:left-0 before:h-px before:w-full data-[state=active]:before:bg-primary"
              >
                All activity
              </TabsTrigger>
              <TabsTrigger
                value="comment"
                className="relative dark:bg-transparent before:absolute before:top-full before:left-0 before:h-px before:w-full data-[state=active]:before:bg-primary"
              >
                Comments
              </TabsTrigger>
            </TabsList>
            <TabsContent value="activity">
            <ScrollArea className="h-[200px]">
                {task?.data?.activity?.length > 0 ? (
                  task?.data?.activity?.sort((a, b) => new Date(b.time) - new Date(a.time)).map((activity, index) => (
                    <div
                      className="p-4 overflow-y-auto max-h-48"
                      key={activity?.id}
                    >
                      <div className="flex gap-3">
                        <Avatar className="h-6 w-6">
                          <AvatarImage src={avatar1?.src} />
                          <AvatarFallback className="capitalize">
                            {task?.createdByDepartment?.employeeName?.charAt(
                              0
                            ) || "U"}
                          </AvatarFallback>
                        </Avatar>
                        <div className="text-sm">
                          <div className="font-bold text-gray-900 leading-none capitalize">
                            {activity?.by?.name} 
                            <span className="font-normal text-gray-500 ml-2">
                            {activity?.action === "comment-text" ? "commented" : "attached"} {" "}
                              {dayjs(activity?.time).format(
                                "D-MMM-YYYY HH:mm"
                              )}
                            </span>
                          </div>
                          <div>{activity?.action === "comment-audio" ? <audio controls src={activity?.content?.audio?.file} className="h-6 rounded-md w-full/2 mt-2" /> : activity?.action === "comment-text" ? activity?.content?.text : ""}</div>
                        </div>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="p-4 overflow-y-auto max-h-48">
                    <div className="flex gap-3">
                      <div className="text-sm">
                        <div className="font-medium text-gray-500 leading-none capitalize text-center">
                          No comments
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </ScrollArea>
            </TabsContent>
            <TabsContent value="comment">
              <ScrollArea className="h-[200px]">
                {comments?.length > 0 ? (
                  comments?.map((comment, index) => (
                    <div
                      className="p-4 overflow-y-auto max-h-48"
                      key={comment?.id}
                    >
                      <div className="flex gap-3">
                        <Avatar className="h-6 w-6">
                          <AvatarImage src={avatar1?.src} />
                          <AvatarFallback className="capitalize">
                            {task?.createdByDepartment?.employeeName?.charAt(
                              0
                            ) || "U"}
                          </AvatarFallback>
                        </Avatar>
                        <div className="text-sm">
                          <div className="font-bold text-gray-900 leading-none capitalize">
                            {comment?.author}
                            <span className="font-normal text-gray-500 ml-2">
                              {dayjs(comment?.timestamp).format(
                                "DD-MMM-YYYY HH:mm"
                              )}
                            </span>
                          </div>
                   
                          <div>{comment?.type === "audio" ? <audio controls src={comment?.data?.audio?.file} className="h-6 rounded-md w-full/2 mt-2" /> : comment?.text}</div>
                        </div>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="p-4 overflow-y-auto max-h-48">
                    <div className="flex gap-3">
                      <div className="text-sm">
                        <div className="font-medium text-gray-500 leading-none capitalize text-center">
                          No comments
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </ScrollArea>
              {/* Comment input */}
              <div className=" border border-gray-200 my-4 mx-2 rounded-md">
              {isRecording && <span className="text-red-500 text-xs ml-2">Recording...</span>}
                {recordedAudio ? (
                  <div className="flex items-center px-2 mt-2">
                    <audio
                      controls
                      src={URL.createObjectURL(recordedAudio)}
                      className="h-6 rounded-md w-full/2 mt-2"
                    />
                    <X
                      className="ml-2 h-4 w-4 text-gray-400 hover:text-red-500 cursor-pointer"
                      onClick={() => {
                        setRecordedAudio(null);
                        setIsRecording(false);
                      }}
                    />
                  </div>
                ) : (
                  <input
                    type="text"
                    className="w-full text-sm text-gray-400  rounded-md px-3 py-2 focus:outline-none"
                    placeholder="Comment..."
                    disabled={isRecording}
                    value={newComment}
                    onChange={(e) => setNewComment(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" && !e.shiftKey) {
                        e.preventDefault();
                        handleAddComment();
                      }
                    }}
                  />
                )}
                <div
                  className="flex items-center justify-between px-3 py-2 text-gray-400 text-xs"
                  aria-label="comment actions"
                >
                  <div className="flex space-x-4">
                    <Icon icon="heroicons:plus" className="h-4 w-4" />
                    <CaseSensitiveIcon className="h-4 w-4" />
                    <Link2 className="h-4 w-4" />

                    {isRecording ? (
                      <Pause
                        className="h-4 w-4 cursor-pointer text-red-500 hover:text-red-600"
                        onClick={handleStop}
                      />
                    ) : (
                      <Mic
                        className="h-4 w-4 cursor-pointer text-blue-500 hover:text-blue-600"
                        onClick={handleStart}
                      />
                    )}

                    <AtSign className="h-4 w-4" />
                    <Smile className="h-4 w-4" />
                  </div>
                  <div
                    className="flex items-center space-x-1 cursor-pointer"
                    onClick={() => {
                      if (recordedAudio) {
                        handleAddAudioComment();
                      } else {
                        handleAddComment();
                      }
                    }}
                  >
                    {loading ? (
                      <Loader2 className="h-3 w-3 animate-spin" />
                    ) : (
                      <span className="text-gray-500">Send</span>
                    )}
                    <Send className="h-3 w-3" />
                  </div>
                </div>
              </div>
            </TabsContent>
          </Tabs>
        </ScrollArea>
      </SheetContent>
    </Sheet>
  );
};

export default TaskSheet;
