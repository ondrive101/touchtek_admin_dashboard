import React from 'react';
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";

export const NotificationBirthdayMessage = ({ avatar, username, level, time, message, isModerator }) => {
  return (
    <article className="flex space-x-3">
      <div className="w-9 h-9 rounded-full overflow-hidden flex-shrink-0">
        {typeof avatar === 'string' ? (
          <img alt={`Profile avatar of ${username}`} className="w-full h-full object-cover" src={avatar} />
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
          <time className="ml-auto text-[10px] text-gray-400 font-normal">{time}</time>
        </div>
        <p className="mt-1 leading-relaxed">{message}</p>
      </div>
    </article>
  );
};

export const NotificationTaskMessage = ({ avatar, username, level, time, message, isModerator }) => {
const formattedMessage = message?.action === "created" ? `created task ${message?.taskName}` : message?.action === "accepted" ? `accepted task ${message?.taskName}` : message?.action === "comment" ? `commented on task ${message?.taskName}` :message?.action === "edit-comment" ? `edited comment on task ${message?.taskName}` :message?.action === "edit-task" ? `edited task ${message?.taskName}` : "";

  return (
    <article className="flex space-x-3">
      <div className="w-9 h-9 rounded-full overflow-hidden flex-shrink-0">
        {typeof avatar === 'string' ? (
          <img alt={`Profile avatar of ${username}`} className="w-full h-full object-cover" src={avatar} />
        ) : (
          <div className="w-full h-full flex items-center justify-center bg-[#e0e7ff] text-[#2563eb] font-semibold text-sm">
            {username[0]}
          </div>
        )}
      </div>
      <div className="flex-1">
        <div className="flex items-center space-x-2">
          <h3 className="font-semibold text-[#334155] capitalize">{username}</h3>
          <span className="text-[10px] font-semibold text-[#94a3b8] bg-[#f1f5f9] rounded-md px-1.5 py-[1px]">
              LVL {level}
            </span>
          <time className="ml-auto text-[10px] text-gray-400 font-normal">{time}</time>
        </div>
        <p className="mt-1 leading-relaxed">{formattedMessage}</p>
      </div>
    </article>
  );
};
