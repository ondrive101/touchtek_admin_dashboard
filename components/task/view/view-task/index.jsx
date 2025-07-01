"use client";
import { Sheet, SheetContent, SheetHeader } from "@/components/ui/sheet";

import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import avatar1 from "@/public/images/avatar/avatar-4.jpg";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";

import dayjs from "dayjs";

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
  AtSign,
  Smile,
} from "lucide-react";

const TaskSheet = ({ open, setOpen, task, boards, session, refetchSprint }) => {
  // console.log("task in sheet", task);

  const [comment, setComment] = useState("");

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
        onClose={() => setOpen(false)}
        closeIcon={<X className="h-4 w-4 relative top-4" />}
        className={cn("w-[85%] md:max-w-[600px] p-0")}
      >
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
                    {task?.createdByDepartment?.employeeName?.charAt(0) || "U"}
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
                <span>{dayjs(task?.dueDate).format("DD-MMM-YYYY HH:mm")}</span>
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
          defaultValue="home"
          className="w-full p-2 border-b border-gray-200"
        >
          <TabsList className="border-b border-gray-200">
            <TabsTrigger
              value="home"
              className="relative dark:bg-transparent before:absolute before:top-full before:left-0 before:h-px before:w-full data-[state=active]:before:bg-primary"
            >
              All activity
            </TabsTrigger>
            <TabsTrigger
              value="profile"
              className="relative dark:bg-transparent before:absolute before:top-full before:left-0 before:h-px before:w-full data-[state=active]:before:bg-primary"
            >
              Comments
            </TabsTrigger>
          </TabsList>
          <TabsContent value="home">
            Aliqua id fugiat nostrud irure ex duis ea quis id quis ad et. Sunt
            qui esse pariatur duis deserunt mollit dolore cillum minim tempor
            enim. Elit aute irure tempor cupidatat incididunt sint deserunt ut
            voluptate aute id deserunt nisi.
          </TabsContent>
          <TabsContent value="profile">
            {task?.data?.comments?.length > 0 ? (
              task?.data?.comments?.map((comment) => (
                <div className="p-4 overflow-y-auto max-h-48">
                  <div className="flex gap-3">
                    <Avatar className="h-6 w-6">
                      <AvatarImage src={avatar1?.src} />
                      <AvatarFallback className="capitalize">
                        {task?.createdByDepartment?.employeeName?.charAt(0) ||
                          "U"}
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
                      <div>{comment?.text}</div>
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
          </TabsContent>
        </Tabs>

        {/* Comment input */}
        <div className=" border border-gray-200 my-4 mx-2 rounded-md">
          <input
            type="text"
            className="w-full text-sm text-gray-400  rounded-md px-3 py-2 focus:outline-none"
            placeholder="Comment..."
            value={comment}
            onChange={(e) => setComment(e.target.value)}
          />
          <div
            className="flex items-center justify-between px-3 py-2 text-gray-400 text-xs"
            aria-label="comment actions"
          >
            <div className="flex space-x-4">
              <Icon icon="heroicons:plus" className="h-4 w-4" />
              <CaseSensitiveIcon className="h-4 w-4" />
              <Link2 className="h-4 w-4" />
              <Mic className="h-4 w-4" />
              <AtSign className="h-4 w-4" />
              <Smile className="h-4 w-4" />
            </div>
            <div className="flex items-center space-x-3">
              <span className="text-gray-500">Send on Enter</span>
              <Icon icon="heroicons:ellipsis-horizontal" className="h-4 w-4" />
            </div>
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
};

export default TaskSheet;
