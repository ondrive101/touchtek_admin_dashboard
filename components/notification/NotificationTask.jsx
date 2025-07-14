import React, { useState } from "react";
import {
  NotificationBirthdayMessage,
  NotificationTaskMessage,
} from "./NotificationMessage";
import { useSession } from "next-auth/react";
import TaskView from "@/components/task/view/view-task";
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

const NotificationMain = ({ activeChannel, messages, setSelectedTask, setTaskDetailOpen }) => {
  // State for navigation tabs
  const [activeTab, setActiveTab] = useState("notifications");
  const [activeSubTab, setActiveSubTab] = useState("all");

  console.log("messages", messages);

  const handleTaskClick = (task) => {
    // console.log('task in list', task)
    console.log('called clicked', task)
    setSelectedTask(task);
    setTaskDetailOpen(true);
  };

  // filter messages based on active tab each message have user field and its value like creator, assignTo, tagged
  let filteredMessages = [];
  if (activeSubTab === "all") {
    filteredMessages = messages;
  } else {
    console.log("activeSubTab", activeSubTab);
    filteredMessages = messages.filter((msg) => msg.user === activeSubTab);
  }

  return (
    <div className="flex-1 flex flex-col border-r border-gray-200 px-6 py-4 space-y-6 text-sm text-[#334155]">
      {/* Top Tabs */}
      <nav className="flex space-x-6 border-b border-gray-300 pb-3 text-sm font-semibold text-[#1e293b]">
        <button
          onClick={() => setActiveTab("notifications")}
          className={`pb-1 transition-colors duration-200 ${
            activeTab === "notifications"
              ? "border-b-2 border-black bg-gray-50 px-3 py-1 rounded-t-md"
              : "text-gray-600 font-normal hover:text-[#1e293b] hover:bg-gray-50 px-3 py-1 rounded-md"
          }`}
        >
          Notifications
        </button>
        <button
          onClick={() => setActiveTab("activity")}
          className={`pb-1 transition-colors duration-200 ${
            activeTab === "activity"
              ? "border-b-2 border-black bg-gray-50 px-3 py-1 rounded-t-md"
              : "text-gray-600 font-normal hover:text-[#1e293b] hover:bg-gray-50 px-3 py-1 rounded-md"
          }`}
        >
          All activity
        </button>
        <button
          onClick={() => setActiveTab("archive")}
          className={`pb-1 transition-colors duration-200 ${
            activeTab === "archive"
              ? "border-b-2 border-black bg-gray-50 px-3 py-1 rounded-t-md"
              : "text-gray-600 font-normal hover:text-[#1e293b] hover:bg-gray-50 px-3 py-1 rounded-md"
          }`}
        >
          Archive
        </button>
      </nav>

      {/* Sub Tabs */}
      <div className="flex items-center space-x-6 border-b border-gray-300 mt-3 pb-3 text-xs text-gray-600">
        <button
          onClick={() => setActiveSubTab("all")}
          className={`font-normal transition-colors duration-200 ${
            activeSubTab === "all"
              ? "bg-[#e0e7ff] text-[#4338ca] rounded px-3 py-1"
              : "text-[#1e293b] hover:underline hover:bg-gray-100 px-3 py-1 rounded"
          }`}
        >
          All
        </button>
        <button
          onClick={() => setActiveSubTab("assignTo")}
          className={`font-normal transition-colors duration-200 ${
            activeSubTab === "assignTo"
              ? "bg-[#e0e7ff] text-[#4338ca] rounded px-3 py-1"
              : "text-[#1e293b] hover:underline hover:bg-gray-100 px-3 py-1 rounded"
          }`}
        >
          Assigned to me
        </button>
        <button
          onClick={() => setActiveSubTab("creator")}
          className={`font-normal transition-colors duration-200 ${
            activeSubTab === "creator"
              ? "bg-[#e0e7ff] text-[#4338ca] rounded px-3 py-1"
              : "text-[#1e293b] hover:underline hover:bg-gray-100 px-3 py-1 rounded"
          }`}
        >
          Created by me
        </button>
        <button
          onClick={() => setActiveSubTab("tagged")}
          className={`font-normal transition-colors duration-200 ${
            activeSubTab === "tagged"
              ? "bg-[#e0e7ff] text-[#4338ca] rounded px-3 py-1"
              : "text-[#1e293b] hover:underline hover:bg-gray-100 px-3 py-1 rounded"
          }`}
        >
          @Mentioned
        </button>
        <div className="flex-grow"></div>
        <button className="flex items-center space-x-1 text-gray-600 hover:underline text-xs hover:bg-gray-100 px-2 py-1 rounded transition-colors duration-200">
          <svg
            aria-hidden="true"
            className="w-3 h-3"
            fill="none"
            stroke="currentColor"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth="2"
            viewBox="0 0 24 24"
          >
            <polyline points="6 9 12 15 18 9"></polyline>
          </svg>
          <span>Unarchive all</span>
        </button>
      </div>

      {/* Notification Card */}
      {filteredMessages?.map((message, index) => (
        <NotificationTaskMessage
          key={index}
          message={message}
          handleTaskClick={handleTaskClick}
        />
      ))}

 
    </div>
  );
};

export default NotificationMain;
