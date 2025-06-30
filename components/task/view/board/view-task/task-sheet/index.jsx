"use client";
import { Sheet, SheetContent, SheetHeader } from "@/components/ui/sheet";

import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import avatar1 from "@/public/images/avatar/avatar-4.jpg";
import dayjs from "dayjs";

import { Icon } from "@iconify/react";
import { Button } from "@/components/ui/button";


import { ScrollArea } from "@/components/ui/scroll-area";
import TaskDetail from "../TaskDetail"


import { useState } from "react";
import { cn } from "@/lib/utils";

import { X } from "lucide-react";

const TaskSheet = ({ open, setOpen, task, boards, taskDetailOpen, setTaskDetailOpen, session, refetchSprint }) => {
  const [description, setDescription] = useState('');
  const [comment, setComment] = useState('');

  const userAvatar = "https://storage.googleapis.com/a1aa/image/5ec5d009-ec7e-478e-3dee-bcdd111f6d15.jpg";
  const userEmail = "harshvardhan@touchtek.in";

 
  return (
    <Sheet open={open}>
      <SheetContent
        side="right"
        onClose={() => setOpen(false)}
        closeIcon={<X className="h-4 w-4 relative top-4" />}
        className={cn("w-[85%] md:max-w-[600px] p-0")}
      >
        <SheetHeader className="sm:flex-row justify-between gap-3 space-y-0 border-b border-default-200  px-2 xl:px-5 py-5">

          <div className="flex items-center gap-2 border-b border-gray-200 ">
            <Button className="bg-teal-500 hover:bg-teal-600 " size="xs">
              <Icon icon="heroicons:check-circle" className="size-6 mr-2 " />
              Complete
            </Button>
            <Button color="secondary" variant="outline" size="xs">
              <Icon icon="heroicons:check-circle" className="size-6 mr-2                                                " />
              Priority
            </Button>
       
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
                        {task?.createdByDepartment?.employeeName?.charAt(0) || 'U'}
                      </AvatarFallback>
                    </Avatar>
              <span className="capitalize">{task?.createdByDepartment?.employeeName}</span>
            </div>
            <div className="flex items-center gap-3">
              <Icon icon="heroicons:calendar" className="h-4 w-4 " />
              <span className="w-28">Created At</span>
              <span>{dayjs(task?.createdAt).format("DD-MMM-YYYY HH:mm")}</span>
            </div>
            <div className="flex items-center gap-3">
              <Icon icon="heroicons:calendar" className="h-4 w-4 " />
              <span className="w-28">Due Date</span>
              <span>{dayjs(task?.dueDate).format("DD-MMM-YYYY HH:mm")}</span>
            </div>
            <div className="flex items-center gap-3">
              <Icon icon="heroicons:folder-open" className="h-4 w-4 " />
              <span className="w-28">Project</span>
              <span className="text-gray-400 cursor-pointer hover:underline"></span>
            </div>
            <div className="flex items-center gap-3">
              <Icon icon="heroicons:clock" className="h-4 w-4" />
              <span className="w-28">Estimated Time</span>
              <span></span>
            </div>
            <div className="flex items-center gap-3">
              <Icon icon="heroicons:clock" className="h-4 w-4 " />
              <span className="w-28">Actual Time</span>
              <span></span>
              {/* <button className="ml-2 flex items-center gap-1 bg-gray-100 text-gray-600 text-xs rounded-md px-2 py-1">
                <Icon icon="heroicons:play" className="h-4 w-4 p-2 bg-teal-500 text-white rounded-md  " />
                Start Timer
              </button> */}
            </div>
            <div className="flex items-center gap-2 text-gray-600 cursor-pointer text-sm mt-4">
              <Icon icon="heroicons:plus" className="h-4 w-4 " />
              <span>Add subtask</span>
            </div>
          </div>
          <div className="mt-6 text-xs text-gray-600 font-semibold">Description</div>
          <textarea 
            className="w-full mt-1 text-sm text-gray-400 resize-none border-0 focus:ring-0 focus:outline-none border border-gray-300 rounded-md p-2" 
            placeholder="Write task description..." 
            rows="4"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          ></textarea>
        </div>
      </div>

      {/* Bottom section */}
      <div className="border-t border-gray-200 ">
        <div className="flex border-b border-gray-300 text-sm font-semibold text-gray-700">
          <button className="py-3 px-4 border-b-2 border-transparent hover:border-gray-400">
            All Activities
          </button>
          <button className="py-3 px-4 border-b-2 border-blue-700 text-black">
            Comments
          </button>
        </div>
        <div className="p-4 overflow-y-auto max-h-48">
          <div className="flex gap-3">
            <img 
              src={userAvatar}
              alt="User avatar with short black hair and light skin tone" 
              className="w-6 h-6 rounded-full"
              width="24"
              height="24"
            />
            <div className="text-sm">
              <div className="font-bold text-gray-900 leading-none">
                {userEmail}
                <span className="font-normal text-gray-500 ml-2">Today 10:35 PM</span>
              </div>
              <div>hello</div>
            </div>
          </div>
        </div>
      </div>

      {/* Comment input */}
      <div className="border-t border-gray-200 px-6 py-3">
        <input 
          type="text"
          className="w-full text-sm text-gray-400 border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-1 focus:ring-teal-500" 
          placeholder="Comment..."
          value={comment}
          onChange={(e) => setComment(e.target.value)}
        />
      </div>

        {/* <TaskDetail /> */}

      </SheetContent>
    </Sheet>
  );
};

export default TaskSheet;
