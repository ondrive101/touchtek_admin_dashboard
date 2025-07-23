import React, { useState, useEffect } from "react";
import { Dialog, DialogContent, DialogTrigger } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Icon } from "@iconify/react";
import NotificationSidebar from "./NotificationSidebar";
import NotificationTask from "./NotificationTask";
import NotificationPracticeBox from "./NotificationPracticeBox";
import TaskView from "@/components/task/view/view-task";
import { getNotificationMessages } from "@/action/reqQ/controller";
import {
  Tooltip,
  TooltipArrow,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { useSession } from "next-auth/react";
import { Badge } from "@/components/ui/badge";
import { toast } from "react-hot-toast";
import { Bell } from "@/components/svg";

import dayjs from "dayjs";
import relativeTime from "dayjs/plugin/relativeTime";
import isToday from "dayjs/plugin/isToday";
import isYesterday from "dayjs/plugin/isYesterday";
import { useQuery } from "@tanstack/react-query";

dayjs.extend(relativeTime);
dayjs.extend(isToday);
dayjs.extend(isYesterday);

const Notification = () => {
  const [open, setOpen] = useState(false);
  const [activeChannel, setActiveChannel] = useState("tasks");
  const [activeChannelMessages, setActiveChannelMessages] = useState([]);
  const [taskDetailOpen, setTaskDetailOpen] = React.useState(false);
  const [selectedTask, setSelectedTask] = React.useState(null);
  const [taskCount, setTaskCount] = React.useState(0);
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState([]);
  const session = useSession();
  const onClose = () => {
    setOpen(false);
  };


  // console.log('session in notification', session)

  const {
    data: notificationData,
    isLoading: notificationLoading,
    error: notificationError,
    refetch: notificationRefetch,
  } = useQuery({
    queryKey: ["notification-Query", activeChannel, session?.data?.user?.email],
    queryFn: () => getNotificationMessages(activeChannel, session?.data),
    enabled: !!session?.data,
  });

  useEffect(() => {
    if (notificationData) {
      setActiveChannelMessages(notificationData?.data);
      // console.log('messages received', notificationData?.data)

      const filteredMessages = notificationData?.data?.filter((msg) => {
        const userBoardMap = msg.perUserBoardMap?.[session?.data?.user?.id];

        // For tagged users, they might not have perUserBoardMap entry
        if (msg.user === "tagged") {
          // Tagged messages are shown in notifications unless explicitly archived
          return (
            !userBoardMap ||
            userBoardMap.archive === false ||
            userBoardMap.archive === undefined
          );
        }

        if (userBoardMap) {
          return (
            userBoardMap.archive === false || userBoardMap.archive === undefined
          );
        }
        return false; // Handle case where userBoardMap doesn't exist for non-tagged users
      });

      setTaskCount(filteredMessages?.length);
    }
  }, [notificationData]);

  const handleChannelChange = (channelId) => {
    setActiveChannel(channelId);
  };

  return (
    <>
      <TooltipProvider>
        <Tooltip>
          <TooltipTrigger asChild>
            <Button
              variant="ghost"
              size="icon"
              className="relative md:h-9 md:w-9 h-8 w-8 hover:bg-default-100 dark:hover:bg-default-200 
                data-[state=open]:bg-default-100  dark:data-[state=open]:bg-default-200 
                 hover:text-primary text-default-500 dark:text-default-800  rounded-full  "
                 onClick={() => {
                  setOpen(true);
                  notificationRefetch();
                 }}
            >
              <Bell className="h-4 w-4 " />
              <Badge className=" w-3 h-3 p-0 text-xs  font-medium  items-center justify-center absolute left-[calc(100%-18px)] bottom-[calc(100%-16px)] ring-2 ring-primary-foreground">
                {taskCount}
              </Badge>
            </Button>
          </TooltipTrigger>
          <TooltipContent>
            <TooltipArrow className="fill-primary" />
            <p>Notification</p>
          </TooltipContent>
        </Tooltip>
      </TooltipProvider>
      <Dialog open={open} onOpenChange={onClose}>
      
        <DialogContent size="full">
          <div className="w-full bg-white rounded-2xl flex flex-col md:flex-row shadow-lg overflow-hidden">
            <NotificationSidebar
              activeChannel={activeChannel}
              onChannelChange={handleChannelChange}
            />

            {activeChannel === "tasks" && (
              <NotificationTask
                activeChannel={activeChannel}
                messages={activeChannelMessages}
                setSelectedTask={setSelectedTask}
                setTaskDetailOpen={setTaskDetailOpen}
                session={session?.data}
                notificationRefetch={notificationRefetch}
              />
            )}
            {/* <aside className="w-full md:w-[320px] p-6 flex flex-col space-y-6 bg-white rounded-tr-2xl rounded-br-2xl">
            <NotificationPracticeBox />
          </aside> */}
          </div>
        </DialogContent>

        <TaskView
          task={selectedTask}
          open={taskDetailOpen}
          setOpen={setTaskDetailOpen}
          project={selectedTask?.project}
          session={session?.data}
          refetchSprint={notificationRefetch}
        />
      </Dialog>
    </>
  );
};

export default Notification;
