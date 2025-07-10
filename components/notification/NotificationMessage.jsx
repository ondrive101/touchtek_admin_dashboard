import React from "react";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import dayjs from "dayjs";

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

// export const NotificationTaskMessage = ({ avatar, username, level, time, message, isModerator }) => {
// const formattedMessage = message?.action === "created" ? `created task ${message?.taskName}` : message?.action === "accepted" ? `accepted task ${message?.taskName}` : message?.action === "comment" ? `commented on task ${message?.taskName}` :message?.action === "edit-comment" ? `edited comment on task ${message?.taskName}` :message?.action === "edit-task" ? `edited task ${message?.taskName}` : "";

//   return (
//     <article className="flex space-x-3">
//       <div className="w-9 h-9 rounded-full overflow-hidden flex-shrink-0">
//         {typeof avatar === 'string' ? (
//           <img alt={`Profile avatar of ${username}`} className="w-full h-full object-cover" src={avatar} />
//         ) : (
//           <div className="w-full h-full flex items-center justify-center bg-[#e0e7ff] text-[#2563eb] font-semibold text-sm">
//             {username[0]}
//           </div>
//         )}
//       </div>
//       <div className="flex-1">
//         <div className="flex items-center space-x-2">
//           <h3 className="font-semibold text-[#334155] capitalize">{username}</h3>
//           <span className="text-[10px] font-semibold text-[#94a3b8] bg-[#f1f5f9] rounded-md px-1.5 py-[1px]">
//               LVL {level}
//             </span>
//           <time className="ml-auto text-[10px] text-gray-400 font-normal">{time}</time>
//         </div>
//         <p className="mt-1 leading-relaxed">{formattedMessage}</p>
//       </div>
//     </article>
//   );
// };

export const NotificationTaskMessage = ({ message }) => {
  // const formattedMessage = message?.action === "created" ? `created task ${message?.taskName}` : message?.action === "accepted" ? `accepted task ${message?.taskName}` : message?.action === "comment" ? `commented on task ${message?.taskName}` :message?.action === "edit-comment" ? `edited comment on task ${message?.taskName}` :message?.action === "edit-task" ? `edited task ${message?.taskName}` : "";

  return (
    <div className="mt-6 bg-[#f8fafc] rounded-md border border-gray-200 p-5">
      <div className="flex justify-between items-start">
        <div className="flex items-center space-x-2 text-gray-500 text-xs">
          <i className="far fa-clock"></i>
          <span>Task</span>
        </div>
        <button
          className="flex items-center space-x-1 border border-gray-300 rounded-md px-3 py-1 text-xs text-gray-700 hover:bg-gray-100 transition-colors duration-200"
          type="button"
        >
          <i className="far fa-folder-open"></i>
          <span>Unarchive</span>
        </button>
      </div>
      <h3 className="mt-2 font-bold text-xs text-[#1e293b] leading-tight uppercase">
        {message?.name}
      </h3>
      <div className="mt-2 text-[10px] text-gray-600 space-y-1 leading-tight">
        {message?.data?.activity?.map((activity, index) => (
          <p key={index}>
            <strong>{activity?.by?.name}</strong>
            {activity?.action === "create-task"
              ? " created task"
              : activity?.action === "edit-task"
              ? " edited task"
              : ""}
            {activity?.action === "edit-task" &&
              ": " +
                Object.entries(activity.content.newText)
                  .map(([key, value]) => `${key} to "${value}"`)
                  .join(", ")}
            <span className="ml-1 text-[9px] text-[#94a3b8]">
              {dayjs(activity?.time).format("dddd, MMMM D, YYYY h:mm A")}
            </span>
          </p>
        ))}
      </div>

      {/* Comments */}
      <div className="mt-4 space-y-4">
        {/* Comment 1 */}
        <div className="flex items-start space-x-3">
          <img
            alt="Profile picture of pdmkarmabir@touchtek.in, a person with short hair and beard"
            className="w-6 h-6 rounded-full object-cover"
            height="24"
            src="https://storage.googleapis.com/a1aa/image/c03fca43-9c61-41ee-8478-c73086c8529c.jpg"
            width="24"
          />
          <div className="text-[10px] text-gray-600 flex-1">
            <p>
              <strong className="text-[11px] text-[#1e293b]">
                pdmkarmabir@touchtek.in
              </strong>
              <span className="ml-2 text-[9px] text-[#94a3b8]">
                Last Thu, July 3, 2025 4:02 PM
              </span>
            </p>
            <p className="text-[11px] font-semibold text-[#1e293b] mt-1 leading-tight">
              OK
            </p>
          </div>
        </div>

        {/* Comment 2 */}
        <div className="flex items-start space-x-3">
          <img
            alt="Profile picture of Neeraj Goel, a person with short hair and glasses"
            className="w-6 h-6 rounded-full object-cover"
            height="24"
            src="https://storage.googleapis.com/a1aa/image/f0e44fa4-b36b-43de-3420-a1757cf2b791.jpg"
            width="24"
          />
          <div className="text-[10px] text-gray-600 flex-1">
            <p>
              <strong className="text-[11px] text-[#1e293b]">
                Neeraj Goel
              </strong>
              <span className="ml-2 text-[9px] text-[#94a3b8]">
                Last Sat, July 5, 2025 3:45 PM
              </span>
            </p>
            <p className="text-[11px] font-semibold text-[#1e293b] mt-1 leading-tight">
              KAB TAK READY HOGA SHOW ME DEISGN
            </p>
          </div>
        </div>

        {/* Comment 3 */}
        <div className="flex items-start space-x-3">
          <img
            alt="Profile picture of Neeraj Goel, a person with short hair and glasses"
            className="w-6 h-6 rounded-full object-cover"
            height="24"
            src="https://storage.googleapis.com/a1aa/image/f0e44fa4-b36b-43de-3420-a1757cf2b791.jpg"
            width="24"
          />
          <div className="text-[10px] text-gray-600 flex-1">
            <p>
              <strong className="text-[11px] text-[#1e293b]">
                Neeraj Goel
              </strong>
              <span className="ml-2 text-[9px] text-[#94a3b8]">
                Last Sat, July 5, 2025 3:45 PM
              </span>
            </p>
            <p className="text-[11px] font-semibold text-[#1e293b] mt-1 leading-tight">
              ALSO ATTACHED PROOF
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
