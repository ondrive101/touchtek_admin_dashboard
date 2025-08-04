import React from "react";
import {
  Avatar,
  AvatarFallback,
  AvatarGroup,
  AvatarImage,
} from "@/components/ui/avatar";
import { Eye } from "lucide-react";
import { Badge } from "@/components/ui/badge";

import dayjs from "dayjs";

import { ScrollArea } from "@/components/ui/scroll-area";
function insertDateDividers(messagesRaw = []) {
  // Step 1: Normalize and parse all message timestamps
  const messages = messagesRaw?.map((msg) => {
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
  messages?.sort((a, b) => {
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

export const NotificationBirthdayMessage = ({
  avatar,
  username,
  level,
  time,
  message,
  isModerator,
}) => {
  return (
    <article className="flex space-x-3">
      <div className="w-9 h-9 rounded-full overflow-hidden flex-shrink-0">
        {typeof avatar === "string" ? (
          <img
            alt={`Profile avatar of ${username}`}
            className="w-full h-full object-cover"
            src={avatar}
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center bg-[#e0e7ff] text-[#2563eb] font-semibold text-sm">
            {username[0]}
          </div>
        )}
      </div>
      <div className="flex-1">
        <div className="flex items-center space-x-2">
          <h3 className="font-semibold text-[#334155]">{username}</h3>
          <span className="text-[10px] font-semibold text-[#94a3b8] bg-[#f1f5f9] rounded-md px-1.5 py-[1px]">
            LVL {level}
          </span>
          <time className="ml-auto text-[10px] text-gray-400 font-normal">
            {time}
          </time>
        </div>
        <p className="mt-1 leading-relaxed">{message}</p>
      </div>
    </article>
  );
};

export const NotificationTaskMessage = ({
  message,
  handleTaskClick,
  session,
  handleArchiveClick,
}) => {
  console.log("message", message);
  // console.log("messageData", message?.data?.activity);
  // Normalize and merge activity + comment
  const unifiedMessages = [
    ...(message?.data?.activity || [])
      .filter((item) => item.source === "comment") // Only include activities with source === "comment"
      .map((item) => ({
        ...item,
        type: "activity",
      })),
    // ...(message?.data?.activity || [])
    // .filter((item) => item.source === "task") // Only include activities with source === "comment"
    // .map((item) => ({
    //   ...item,
    //   type: "task",
    // })),
  ];

  console.log("unifiedMessages", unifiedMessages);

  // Sort and insert date dividers
  const timelineItems = insertDateDividers(unifiedMessages);

  const userBoardMap = message?.perUserBoardMap?.[session?.user?.id];

  console.log("userBoardMap", userBoardMap);
  const handlePreviewFile = (fileUrl) => {
    // Open file in new tab for preview
    window.open(fileUrl, "_blank");
  };

  return (
    <div
      className="mt-2 bg-[#f8fafc] rounded-md border border-gray-200 p-2"
      // onClick={() => handleTaskClick(message)}
    >
      <div className="flex justify-between items-start">
        <div className="flex items-center space-x-2 text-gray-500 text-xs">
          {message?.group?.title !== 'Daily Task' && (

          <Badge className="bg-teal-500">
            <span className="capitalize cursor-pointer">
              {message?.group?.title}
            </span>
          </Badge>
          )}

          <Badge>
            <span className="capitalize cursor-pointer">
              {message?.project?.title}
            </span>
          </Badge>
        </div>
        <button
          className="flex items-center space-x-1 border border-gray-300 rounded-md px-3 py-1 text-xs text-gray-700 hover:bg-gray-100 transition-colors duration-200"
          type="button"
        >
          <i className="far fa-folder-open"></i>
          <span onClick={() => handleArchiveClick(message)}>
            {userBoardMap?.archive ? "Unarchive" : "Archive"}
          </span>
        </button>
      </div>
      <h3
        className="mt-2 font-bold text-xs text-[#1e293b] leading-tight uppercase"
        onClick={() => handleTaskClick(message)}
      >
        {message?.name}
      </h3>

      <div className="mt-4 space-y-4" onClick={() => handleTaskClick(message)}>
        <div className="bg-gradient-to-r from-slate-50 to-gray-50 rounded-lg p-2 border-l-4 border-blue-500  ">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-3 sm:gap-x-6 sm:gap-y-2 ">
            <div className="flex items-center gap-2 text-sm min-w-0">
              <div className="w-2 h-2 bg-blue-500 rounded-full flex-shrink-0"></div>
              <span className="text-gray-600">Creator</span>
              <span className="font-semibold text-gray-900 truncate">
                {message?.creatorName}
              </span>
            </div>

            <div className="flex items-center gap-2 text-sm min-w-0">
              <div className="w-2 h-2 bg-green-500 rounded-full flex-shrink-0"></div>
              <span className="text-gray-600">Assignee</span>
              <span className="font-semibold text-gray-900 truncate">
                {message?.assignToFull?.name}
              </span>
            </div>

            <div className="flex items-center gap-2 text-sm min-w-0">
              <div className="w-2 h-2 bg-orange-500 rounded-full flex-shrink-0"></div>
              <span className="text-gray-600">Due</span>
              <span className="font-semibold text-gray-900">
                {message?.dueDate ? (
                  dayjs(message.dueDate).format("MMM D, YYYY")
                ) : (
                  <span className="text-gray-500 italic">No due date</span>
                )}
              </span>
            </div>

            <div className="flex items-center gap-2 text-sm">
              <div
                className={`w-2 h-2 rounded-full flex-shrink-0 ${
                  message?.priority === "high"
                    ? "bg-red-500"
                    : message?.priority === "medium"
                    ? "bg-yellow-500"
                    : "bg-gray-400"
                }`}
              ></div>
              <span className="font-medium capitalize">
                {message?.priority || "normal"}
              </span>
            </div>
            <div className="flex items-center gap-2 text-sm min-w-0">
              <div className="w-2 h-2 bg-green-500 rounded-full flex-shrink-0"></div>
              <span className="text-gray-600">Time</span>
              <span className="font-semibold text-gray-900 truncate">
                {" "}
                {message?.createdAt
                  ? dayjs(message.createdAt).fromNow()
                  : "Recently created"}
              </span>
            </div>
          </div>
        </div>

        {timelineItems.map((item, index) =>
          item.isDateDivider ? (
            <div
              key={`divider-${index}`}
              className="flex items-center gap-2 select-none text-[10px] text-gray-400 uppercase font-semibold my-3"
            >
              <div className="flex-1 border-t border-gray-300"></div>
              <span>{item.content}</span>
              <div className="flex-1 border-t border-gray-300"></div>
            </div>
          ) : item.type === "activity" ? (
            <div class="flex items-start space-x-3">
              <Avatar className="h-[32px] w-[32px]">
                <AvatarImage src={session?.user?.image} />
                <AvatarFallback>{session?.user?.name || "User"}</AvatarFallback>
              </Avatar>

              <div class="text-[10px] text-gray-600 flex-1">
                <p>
                  <strong class="text-[12px] text-[#1e293b]">
                    {item?.by?.name}
                  </strong>
                  <span class="ml-2 text-[11px] text-[#94a3b8]">
                    {dayjs(item?.time).format("dddd, MMMM D, YYYY h:mm A")}
                  </span>
                </p>
                <p class="text-[12px] font-semibold text-[#1e293b] mt-1 leading-tight">
                  {item?.action === "comment-audio" ||
                  item?.action === "delete-comment-audio" ? (
                    <audio
                      controls
                      src={item?.content?.audio?.file}
                      className="h-6 rounded-md w-full/2 mt-2"
                    />
                  ) : item?.action === "comment-image" ||
                    item?.action === "delete-comment-image" ? (
                    <div className="flex items-center">
                      <div className="flex-shrink-0 mt-1">
                        {item?.content?.image?.file && (
                          <img
                            src={item?.content?.image?.file}
                            alt={item?.content?.image?.file}
                            className="w-28 h-28 object-cover rounded-lg border"
                          />
                        )}
                      </div>
                      <Eye
                        className="size-5 text-yellow-500 hover:text-yellow-600 cursor-pointer ml-2"
                        onClick={() =>
                          handlePreviewFile(item?.content?.image?.file)
                        }
                      />
                    </div>
                  ) : item?.action === "comment-text" ||
                    item?.action === "delete-comment-text" ? (
                    item?.content?.text
                  ) : (
                    ""
                  )}
                </p>
              </div>
            </div>
          ) : (
            <>
              {/* <p
                key={index}
                className="text-[10px] text-gray-600 leading-tight"
              >
                <strong>{item?.by?.name}</strong>
                {item?.action === "create-task"
                  ? " created task"
                  : item?.action === "edit-task"
                  ? " edited task"
                  : ""}
                <span className="ml-1 text-[9px] text-[#94a3b8]">
                  {dayjs(item?.time).format("dddd, MMMM D, YYYY h:mm A")}
                </span>
              </p> */}
            </>
          )
        )}
      </div>
    </div>
  );
};
