import React from "react";
import { FileText } from "lucide-react";
import { Textarea } from "@/components/ui/textarea";

const Description = ({ description, editMode, editedTask, setEditedTask }) => {
  return (
    <div className="space-y-3">
     {!editMode ? (
        <div className="p-4 bg-gray-50 rounded-lg text-gray-700 min-h-[100px] border border-gray-100 shadow-sm">
          {description || "No description provided."}
        </div>
      ) : (
        <Textarea
          value={editedTask.description}
          onChange={(e) =>
            setEditedTask({
              ...editedTask,
              description: e.target.value,
            })
          }
          className="min-h-[100px] rounded-md border-gray-200 focus:border-primary"
          placeholder="Enter task description"
        />
      )}
    </div>
  );
};

export default Description; 