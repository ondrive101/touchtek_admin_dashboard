import React from "react";
import { MessageSquare, Send, Edit } from "lucide-react";
import { Icon } from "@iconify/react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { ScrollArea } from "@/components/ui/scroll-area";

const Comments = ({
  comments,
  newComment,
  setNewComment,
  handleAddComment,
  handleEditComment,
  handleDeleteComment,
  editingComment,
  editedCommentText,
  setEditedCommentText,
  handleSaveComment,
  handleCancelEditComment,
}) => {
  return (
    <div className="space-y-3">
      <h3 className="text-md font-medium text-gray-700 flex items-center gap-2">
        <MessageSquare className="h-4 w-4 text-gray-500" />
        Comments
      </h3>
      <div className="space-y-4">
        {comments.length > 0 ? (
          <ScrollArea className="h-[250px]">
          <div className="space-y-4">
            {comments.map((comment) => (
              <div key={comment.id} className="flex gap-3">
                <Avatar className="h-8 w-8">
                  <AvatarImage src={comment.avatar} />
                  <AvatarFallback>{comment.author[0]}</AvatarFallback>
                </Avatar>
                <div className="flex-1">
                  <div className="bg-gray-50 p-3 rounded-lg relative group">
                    <div className="flex justify-between items-center mb-1">
                      <span className="font-medium text-sm capitalize">
                        {comment.author}
                      </span>
                      <div className="flex items-center gap-1">
                        {comment.edited && (
                          <span className="text-xs text-gray-400 italic mr-1">
                            (edited)
                          </span>
                        )}
                        <span className="text-xs text-gray-500">
                          {new Date(comment.timestamp).toLocaleString()}
                        </span>
                        <div className="opacity-0 group-hover:opacity-100 transition-opacity flex">
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-5 w-5 rounded-full hover:bg-gray-200"
                            onClick={() => handleEditComment(comment)}
                          >
                            <Edit className="h-3 w-3 text-gray-500" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-5 w-5 rounded-full hover:bg-red-100"
                            onClick={() => handleDeleteComment(comment.id)}
                          >
                            <Icon
                              icon="heroicons:trash"
                              className="h-3 w-3 text-red-500"
                            />
                          </Button>
                        </div>
                      </div>
                    </div>
                    {editingComment === comment.id ? (
                      <div className="mt-1">
                        <Textarea
                          value={editedCommentText}
                          onChange={(e) => setEditedCommentText(e.target.value)}
                          className="min-h-[60px] text-sm"
                        />
                        <div className="flex justify-end gap-2 mt-2">
                          <Button
                            size="sm"
                            variant="outline"
                            className="h-7 text-xs px-2"
                            onClick={handleCancelEditComment}
                          >
                            Cancel
                          </Button>
                          <Button
                            size="sm"
                            className="h-7 text-xs px-2 bg-primary"
                            onClick={() => handleSaveComment(comment.id)}
                          >
                            Save
                          </Button>
                        </div>
                      </div>
                    ) : (
                      <p className="text-sm text-gray-700">{comment.text}</p>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
          </ScrollArea>
        ) : (
          <p className="text-center text-gray-500 py-4">No comments yet</p>
        )}

        <div className="flex gap-3 mt-4">
          <Avatar className="h-8 w-8">
            <AvatarFallback>U</AvatarFallback>
          </Avatar>
          <div className="flex-1 relative">
            <Textarea
              placeholder="Add a comment..."
              className="min-h-[80px] pr-10"
              value={newComment}
              onChange={(e) => setNewComment(e.target.value)}
            />
            <Button
              size="icon"
              className="absolute bottom-2 right-2 h-6 w-6 rounded-full bg-primary hover:bg-primary/90"
              onClick={handleAddComment}
            >
              <Send className="h-3 w-3 text-white" />
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Comments; 