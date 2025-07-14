import React, { useState, useEffect } from "react";
import { Dialog, DialogContent, DialogTrigger } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Icon } from "@iconify/react";
import NotificationSidebar from "./NotificationSidebar";
import NotificationTask from "./NotificationTask";
import NotificationPracticeBox from "./NotificationPracticeBox";
import TaskView from "@/components/task/view/view-task";
import { getNotificationMessages } from "@/action/reqQ/controller";
import { useSession } from "next-auth/react";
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

function insertDateDividers(messagesRaw) {
  // Step 1: Normalize and parse all message timestamps
  const messages = messagesRaw.map((msg) => {
    if (msg.isDateDivider) return msg; // already a divider
    const parsedTime = dayjs(msg.time, [
      "YYYY-MM-DD HH:mm:ss",
      "Today at HH:mm",
      "Yesterday at HH:mm",
      "HH:mm a",
    ]);
    return { ...msg, parsedTime };
  });

  // Step 2: Sort messages by date (latest first)
  messages.sort((a, b) => {
    if (a.isDateDivider || b.isDateDivider) return 0;
    return b.parsedTime.valueOf() - a.parsedTime.valueOf();
  });

  // Step 3: Insert date dividers
  const finalMessages = [];
  let lastDateKey = null;

  for (const msg of messages) {
    if (msg.isDateDivider) continue;

    const time = msg.parsedTime;
    let dateLabel = "";

    if (time.isToday()) {
      dateLabel = "Today";
    } else if (time.isYesterday()) {
      dateLabel = "Yesterday";
    } else {
      dateLabel = time.format("MMMM D, YYYY");
    }

    if (dateLabel !== lastDateKey) {
      finalMessages.push({
        isDateDivider: true,
        content: dateLabel,
      });
      lastDateKey = dateLabel;
    }

    finalMessages.push({ ...msg });
  }

  return finalMessages;
}

const Notification = () => {
  const [activeChannel, setActiveChannel] = useState("tasks");
  const [activeChannelMessages, setActiveChannelMessages] = useState([]);
  const [taskDetailOpen, setTaskDetailOpen] = React.useState(false);
  const [selectedTask, setSelectedTask] = React.useState(null);
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState([]);
  const session = useSession();

  const {
    data: notificationData,
    isLoading: notificationLoading,
    error: notificationError,
    refetch: notificationRefetch,
  } = useQuery({
    queryKey: ["notification-Query", session],
    queryFn: () => getNotificationMessages(activeChannel, session?.data),
    enabled: !!activeChannel,
  });

  useEffect(() => {
    if (notificationData) {
      setActiveChannelMessages(notificationData?.data);
      console.log('messages received', notificationData?.data)
    }
  }, [notificationData]);

  useEffect(() => {
    const fetchNotificationMessages = async () => {
      try {
        setLoading(true);
        const payload = {
          channel: activeChannel,
        };

        const response = await getNotificationMessages(
          activeChannel,
          session?.data
        );
        if (response.status === "success") {
          setActiveChannelMessages(response?.data);
        } else {
          toast.error(response.message, {
            autoClose: 1000,
          });
        }
      } catch (error) {
        console.log(error);
        toast.error(error.message, {
          autoClose: 1000,
        });
      } finally {
        setLoading(false);
      }
    };

    if (activeChannel) {
      fetchNotificationMessages();
    }
  }, [activeChannel]);

  const handleChannelChange = (channelId) => {
    setActiveChannel(channelId);
  };

  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          className="relative md:h-9 md:w-9 h-8 w-8 hover:bg-default-100 dark:hover:bg-default-200 
                data-[state=open]:bg-default-100  dark:data-[state=open]:bg-default-200 
                 hover:text-primary text-default-500 dark:text-default-800  rounded-full  "
        >
          <Bell className="h-5 w-5 " />
        </Button>
      </DialogTrigger>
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
            />
          )}
          <aside className="w-full md:w-[320px] p-6 flex flex-col space-y-6 bg-white rounded-tr-2xl rounded-br-2xl">
            <NotificationPracticeBox />
          </aside>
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
  );
};

export default Notification;
