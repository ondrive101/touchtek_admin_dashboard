import React from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Clock,
  MessageSquare,
  Edit3,
  UserPlus,
  RotateCcw,
  Calendar,
  Flag
} from "lucide-react";
import dayjs from "dayjs";
import { ScrollArea } from "@/components/ui/scroll-area";

const ICON_MAP = {
  created: RotateCcw,
  comment: MessageSquare,
  "edit-comment": Edit3,
  "edit-task": Edit3,
  assigned: UserPlus,
  dueDate: Calendar,
  priority: Flag
};

const COLOR_MAP = {
  created: "text-amber-500",
  comment: "text-purple-500",
  "edit-comment": "text-gray-500",
  "edit-task": "text-gray-500",
  assigned: "text-amber-500",
  dueDate: "text-indigo-500",
  priority: "text-red-500"
};

const Timeline = ({ task }) => {
  const timeline = task?.data?.timeline || [];

  return (
    <Card>
        <ScrollArea className="h-[400px]">
      <CardContent className="p-6">
        <div className="space-y-8">
          {timeline.map((item, index) => {
            const Icon = ICON_MAP[item.action] || Clock;
            const color = COLOR_MAP[item.action] || "text-gray-400";

            return (
              <div key={index} className="relative pl-8">
                {/* Vertical line */}
                {index !== timeline.length - 1 && (
                  <div className="absolute left-[15px] top-8 bottom-0 w-[2px] bg-gray-100" />
                )}

                {/* Timeline item */}
                <div className="relative flex gap-4">
                  {/* Icon */}
                  <div
                    className={`absolute left-[-30px] p-1 rounded-full bg-white ring-[2px] ring-gray-100 ${color}`}
                  >
                    <Icon size={16} aria-hidden />
                  </div>

                  {/* Content */}
                  <div className="flex-1 space-y-2">
                    <div className="flex items-start justify-between">
                      <div className="space-y-1">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="font-medium capitalize">{item.by?.name || "System"}</span>
                          <span className="text-gray-500">{item.action.replace(/-/g, " ")}</span>
                          {/* Render content summary */}
                          {item.action === "comment" && (
                            <span className="font-medium">{item.content}</span>
                          )}
                          {/* {item.action === "edit-comment" && (
                            <span className="text-sm text-gray-600">
                              edited comment
                            </span>
                          )} */}
                          {/* {item.action === "edit-task" && (
                            <span className="text-sm text-gray-600">
                              edited task fields
                            </span>
                          )} */}
                        </div>

                        {/* Detailed blocks */}
                        {/* {item.action === "comment" && (
                          <div className="mt-2 p-3 bg-gray-50 rounded-lg text-gray-700">
                            {item.content}
                          </div>
                        )} */}

                        {item.action === "edit-comment" && (
                          <div className="mt-2 p-3 bg-gray-50 rounded-lg text-gray-700">
                            <div><b>Old:</b> {item.content.oldText}</div>
                            <div><b>New:</b> {item.content.newText}</div>
                          </div>
                        )}

                        {item.action === "edit-task" && (
                          <div className="mt-2 p-3 bg-gray-50 rounded-lg text-gray-700 space-y-1 text-sm">
                            {Object.keys(item.content.newText).map((key) => {
                              const oldVal = item.content.oldText[key];
                              const newVal = item.content.newText[key];
                              return oldVal !== newVal ? (
                                <div key={key}>
                                  <b>{key}</b>: <span className="line-through text-red-500">{oldVal}</span> → <span className="text-green-600">{newVal}</span>
                                </div>
                              ) : null;
                            })}
                          </div>
                        )}
                      </div>

                      <span className="text-sm text-gray-500">
                        {dayjs(item.time).format("MMM D, YYYY h:mm A")}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </CardContent>
        </ScrollArea>
    </Card>
  );
};

export default Timeline;
