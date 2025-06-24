import React from "react";
import { CalendarDays } from "lucide-react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";

const TaskSidebar = ({
  status,
  priority,
  dueDate,
  editMode,
  editedTask,
  setEditedTask,
  handleTaskStatusUpdate,
  assignedEmployees,
}) => {
  return (
    <div className="space-y-6">
      {/* Status Section */}
      <div className="space-y-2">
        <h3 className="text-sm font-medium text-gray-700">Status</h3>
        <Select
          defaultValue={status}
          onValueChange={(value) => {
            if (value !== status) {
              handleTaskStatusUpdate(value);
            }
          }}
          disabled={!editMode}
        >
          <SelectTrigger className="w-full bg-white border border-gray-200 shadow-sm">
            <SelectValue placeholder="Select status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="pending" className="flex items-center gap-2">
              <div className="flex items-center gap-2">
                <span className="h-3 w-3 rounded-full bg-amber-500"></span>
                <span>Pending</span>
              </div>
            </SelectItem>
            <SelectItem value="in-progress" className="flex items-center gap-2">
              <div className="flex items-center gap-2">
                <span className="h-3 w-3 rounded-full bg-blue-500"></span>
                <span>In Progress</span>
              </div>
            </SelectItem>
            <SelectItem value="completed" className="flex items-center gap-2">
              <div className="flex items-center gap-2">
                <span className="h-3 w-3 rounded-full bg-green-500"></span>
                <span>Completed</span>
              </div>
            </SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Priority Section */}
      <div className="space-y-2">
        <h3 className="text-sm font-medium text-gray-700">Priority</h3>
        {!editMode ? (
          <Select defaultValue={priority} disabled>
            <SelectTrigger className="w-full bg-white border border-gray-200 shadow-sm">
              <SelectValue placeholder="Select priority" />
            </SelectTrigger>
            <SelectContent className="z-[1000]">
              <SelectItem value="low" className="flex items-center gap-2">
                <div className="flex items-center gap-2">
                  <span className="h-3 w-3 rounded-full bg-green-500"></span>
                  <span>Low</span>
                </div>
              </SelectItem>
              <SelectItem value="medium" className="flex items-center gap-2">
                <div className="flex items-center gap-2">
                  <span className="h-3 w-3 rounded-full bg-blue-500"></span>
                  <span>Medium</span>
                </div>
              </SelectItem>
              <SelectItem value="high" className="flex items-center gap-2">
                <div className="flex items-center gap-2">
                  <span className="h-3 w-3 rounded-full bg-orange-500"></span>
                  <span>High</span>
                </div>
              </SelectItem>
              <SelectItem value="urgent" className="flex items-center gap-2">
                <div className="flex items-center gap-2">
                  <span className="h-3 w-3 rounded-full bg-red-500"></span>
                  <span>Urgent</span>
                </div>
              </SelectItem>
            </SelectContent>
          </Select>
        ) : (
          <Select
            value={editedTask.priority}
            onValueChange={(value) =>
              setEditedTask({ ...editedTask, priority: value })
            }
          >
            <SelectTrigger className="w-full bg-white border border-gray-200 shadow-sm">
              <SelectValue placeholder="Select priority" />
            </SelectTrigger>
            <SelectContent className="z-[1000]">
              <SelectItem value="low" className="flex items-center gap-2">
                <div className="flex items-center gap-2">
                  <span className="h-3 w-3 rounded-full bg-green-500"></span>
                  <span>Low</span>
                </div>
              </SelectItem>
              <SelectItem value="medium" className="flex items-center gap-2">
                <div className="flex items-center gap-2">
                  <span className="h-3 w-3 rounded-full bg-blue-500"></span>
                  <span>Medium</span>
                </div>
              </SelectItem>
              <SelectItem value="high" className="flex items-center gap-2">
                <div className="flex items-center gap-2">
                  <span className="h-3 w-3 rounded-full bg-orange-500"></span>
                  <span>High</span>
                </div>
              </SelectItem>
              <SelectItem value="urgent" className="flex items-center gap-2">
                <div className="flex items-center gap-2">
                  <span className="h-3 w-3 rounded-full bg-red-500"></span>
                  <span>Urgent</span>
                </div>
              </SelectItem>
            </SelectContent>
          </Select>
        )}
      </div>

      {/* Due Date Section */}
      <div className="space-y-2">
        <h3 className="text-sm font-medium text-gray-700">Due Date</h3>
        {!editMode ? (
          <div className="flex items-center gap-2 p-2 bg-gray-50 rounded-md border border-gray-100 shadow-sm">
            <CalendarDays className="h-4 w-4 text-primary" />
            <span className="text-sm">
              {dueDate ? new Date(dueDate).toLocaleDateString() : "No due date"}
            </span>
          </div>
        ) : (
          <input
            type="date"
            value={editedTask.dueDate || ""}
            onChange={(e) =>
              setEditedTask({
                ...editedTask,
                dueDate: e.target.value,
              })
            }
            className="w-full px-3 py-2 bg-white rounded-md border border-gray-200 shadow-sm focus:border-primary"
          />
        )}
      </div>

      {/* Assignees Section */}
      <div className="space-y-2">
        <h3 className="text-sm font-medium text-gray-700">Assignees</h3>
        <div className="p-3 bg-gray-50 rounded-md">
          {assignedEmployees?.length > 0 ? (
            <div className="space-y-2">
              {assignedEmployees.map((employee) => (
                <div
                  key={employee.connectionID}
                  className="flex items-center justify-between"
                >
                  <div className="flex items-center gap-2">
                    <Avatar className="h-6 w-6">
                      <AvatarFallback>
                        {employee.name?.charAt(0)}
                      </AvatarFallback>
                    </Avatar>
                    <div>
                      <p className="text-sm font-medium">{employee.name}</p>
                      <p className="text-xs text-gray-500">
                        {employee.employeeCode}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="flex items-center justify-center py-2">
              <p className="text-sm text-gray-500">No assignees</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default TaskSidebar; 