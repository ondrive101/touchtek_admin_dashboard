import React from "react";
import { Paperclip, PlusCircle } from "lucide-react";
import { Icon } from "@iconify/react";
import { Button } from "@/components/ui/button";

const Attachments = ({ attachments, handleFileUpload, handleDeleteAttachment }) => {
  return (
    <div className="space-y-3">
      <h3 className="text-md font-medium text-gray-700 flex items-center gap-2">
        <Paperclip className="h-4 w-4 text-gray-500" />
        Attachments
      </h3>
      <div className="p-4 bg-gray-50 rounded-lg">
        {attachments.length > 0 ? (
          <div className="space-y-2">
            {attachments.map((attachment) => (
              <div
                key={attachment.id}
                className="flex items-center justify-between p-2 border border-gray-200 rounded-md"
              >
                <div className="flex items-center gap-2">
                  <Icon
                    icon={
                      attachment.type.includes("image")
                        ? "heroicons:photo"
                        : "heroicons:document"
                    }
                    className="h-5 w-5 text-gray-500"
                  />
                  <span className="text-sm font-medium">
                    {attachment.name}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-xs text-gray-500">
                    {Math.round(attachment.size / 1024)} KB
                  </span>
                  <div className="flex items-center">
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-6 w-6 rounded-full"
                    >
                      <Icon
                        icon="heroicons:arrow-down-tray"
                        className="h-4 w-4 text-gray-500"
                      />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-6 w-6 rounded-full text-red-500 hover:bg-red-50"
                      onClick={() => handleDeleteAttachment(attachment.id)}
                    >
                      <Icon
                        icon="heroicons:trash"
                        className="h-4 w-4"
                      />
                    </Button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center py-6">
            <p className="text-gray-500 mb-3">No attachments yet</p>
            <div className="relative">
              <input
                type="file"
                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                onChange={handleFileUpload}
                multiple
              />
              <Button
                variant="outline"
                size="sm"
                className="flex items-center gap-1"
              >
                <PlusCircle className="h-4 w-4" />
                Add Files
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Attachments; 