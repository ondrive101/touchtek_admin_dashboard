import { Button } from "@/components/ui/button";
import dayjs from "dayjs";
import { Plus, Search, Edit3, Trash2, X, Eye, StickyNote, GripVertical, Calendar, Clock } from "lucide-react";
import { Loader2, Move } from "lucide-react";
import React, { useTransition, useState, useRef } from "react";
import { toast } from "react-hot-toast";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useForm, Controller } from "react-hook-form";
import { useEffect } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogClose,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { ScrollArea } from "@/components/ui/scroll-area";
import { cn } from "@/lib/utils";
import { Icon } from "@iconify/react";
import { Badge } from "@/components/ui/badge";

// Dummy data for sticky notes (removed priority)
const DUMMY_NOTES = [
  {
    id: "1",
    title: "Project Meeting Notes",
    content: "Discussed the new feature requirements with the team. Need to finalize the UI mockups by Friday and start development next week. Key points covered:\n\n• User authentication flow\n• Database schema updates\n• API endpoints design\n• Testing strategy\n\nNext meeting scheduled for Monday at 2 PM.",
    color: "#fbbf24",
    createdAt: "2024-01-15T10:30:00Z",
    updatedAt: "2024-01-15T14:20:00Z",
  },
  {
    id: "2", 
    title: "Bug Fix Reminder",
    content: "Fix the authentication issue in the login component. Check the JWT token validation logic. The error occurs when users try to login with expired tokens.",
    color: "#f472b6",
    createdAt: "2024-01-16T09:15:00Z",
  },
  {
    id: "3",
    title: "Code Review Tasks",
    content: "Review pull requests #123, #124, and #125. Focus on security and performance improvements. Pay special attention to:\n\n• Input validation\n• SQL injection prevention\n• Memory optimization",
    color: "#4ade80",
    createdAt: "2024-01-17T11:45:00Z",
  },
  {
    id: "4",
    title: "Learning Goals",
    content: "Learn about React Server Components and Next.js 14 features. Complete the advanced TypeScript course. Resources:\n\n• React docs\n• Next.js documentation\n• TypeScript handbook",
    color: "#60a5fa",
    createdAt: "2024-01-18T08:30:00Z",
    updatedAt: "2024-01-18T16:45:00Z",
  },
  {
    id: "5",
    title: "Weekend Plans",
    content: "Work on personal portfolio website. Update the design and add new projects showcase. Consider using:\n\n• Framer Motion for animations\n• Tailwind CSS for styling\n• Vercel for deployment",
    color: "#a78bfa",
    createdAt: "2024-01-19T15:20:00Z",
  },
];

// Zod schema for sticky note validation (removed priority)
const stickyNoteSchema = z.object({
  title: z.string().min(1, "Title is required").max(100, "Title too long"),
  content: z.string().min(1, "Content is required").max(1000, "Content too long"),
  color: z.string().default("#fbbf24"),
});

const STICKY_NOTE_COLORS = [
  { name: "Sunny Yellow", value: "#fbbf24", bg: "bg-gradient-to-br from-yellow-100 to-yellow-200", border: "border-yellow-300", shadow: "shadow-yellow-100" },
  { name: "Rose Pink", value: "#f472b6", bg: "bg-gradient-to-br from-pink-100 to-pink-200", border: "border-pink-300", shadow: "shadow-pink-100" },
  { name: "Mint Green", value: "#4ade80", bg: "bg-gradient-to-br from-green-100 to-green-200", border: "border-green-300", shadow: "shadow-green-100" },
  { name: "Ocean Blue", value: "#60a5fa", bg: "bg-gradient-to-br from-blue-100 to-blue-200", border: "border-blue-300", shadow: "shadow-blue-100" },
  { name: "Lavender Purple", value: "#a78bfa", bg: "bg-gradient-to-br from-purple-100 to-purple-200", border: "border-purple-300", shadow: "shadow-purple-100" },
  { name: "Coral Orange", value: "#fb923c", bg: "bg-gradient-to-br from-orange-100 to-orange-200", border: "border-orange-300", shadow: "shadow-orange-100" },
];

const StickyNotes = () => {
  const [open, setOpen] = useState(false);
  const [detailsOpen, setDetailsOpen] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const [notes, setNotes] = useState(DUMMY_NOTES);
  const [selectedNote, setSelectedNote] = useState(null);
  const [isPending, startTransition] = useTransition();
  const [loading, setLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [showAddForm, setShowAddForm] = useState(false);
  const [selectedColor, setSelectedColor] = useState(STICKY_NOTE_COLORS[0]);
  const [draggedNote, setDraggedNote] = useState(null);

  const {
    register,
    handleSubmit,
    reset,
    control,
    formState: { errors },
    setValue,
    watch,
  } = useForm({
    resolver: zodResolver(stickyNoteSchema),
    defaultValues: {
      title: "",
      content: "",
      color: STICKY_NOTE_COLORS[0].value,
    },
  });

  const onClose = () => {
    setOpen(false);
    setShowAddForm(false);
    setSearchQuery("");
    reset();
  };

  const onDetailsClose = () => {
    setDetailsOpen(false);
    setSelectedNote(null);
  };

  const onEditClose = () => {
    setEditOpen(false);
    setSelectedNote(null);
    reset();
  };

  // Filter notes based on search query
  const filteredNotes = notes.filter((note) =>
    note.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    note.content.toLowerCase().includes(searchQuery.toLowerCase())
  );

  // Mock API delay function
  const mockDelay = () => new Promise(resolve => setTimeout(resolve, 1000));

  const handleCardClick = (note) => {
    setSelectedNote(note);
    setDetailsOpen(true);
  };

  const handleEditClick = (note) => {
    setSelectedNote(note);
    setValue("title", note.title);
    setValue("content", note.content);
    setValue("color", note.color);
    const color = STICKY_NOTE_COLORS.find(c => c.value === note.color);
    setSelectedColor(color || STICKY_NOTE_COLORS[0]);
    setDetailsOpen(false);
    setEditOpen(true);
  };

  const handleAddNote = async (data) => {
    const noteData = {
      ...data,
      id: Math.random().toString(36).substr(2, 9),
      createdAt: new Date().toISOString(),
    };

    startTransition(async () => {
      try {
        setLoading(true);
        await mockDelay();

        setNotes(prevNotes => [...prevNotes, noteData]);
        toast.success("Sticky note added successfully", { duration: 1000 });
        setShowAddForm(false);
        reset();
        setLoading(false);
      } catch (error) {
        console.error(error);
        toast.error("Something went wrong", { duration: 3000 });
        setLoading(false);
      }
    });
  };

  const handleEditNote = async (data) => {
    if (!selectedNote) return;

    const noteData = {
      ...data,
      updatedAt: new Date().toISOString(),
    };

    startTransition(async () => {
      try {
        setLoading(true);
        await mockDelay();

        setNotes(prevNotes =>
          prevNotes.map(note =>
            note.id === selectedNote.id ? { ...note, ...noteData } : note
          )
        );

        toast.success("Sticky note updated successfully", { duration: 1000 });
        setEditOpen(false);
        setSelectedNote(null);
        reset();
        setLoading(false);
      } catch (error) {
        console.error(error);
        toast.error("Something went wrong", { duration: 3000 });
        setLoading(false);
      }
    });
  };

  const handleDeleteNote = async (noteId) => {
    if (!window.confirm("Are you sure you want to delete this note?")) {
      return;
    }

    startTransition(async () => {
      try {
        setLoading(true);
        await mockDelay();

        setNotes(prevNotes => prevNotes.filter(note => note.id !== noteId));
        toast.success("Sticky note deleted successfully", { duration: 1000 });
        setDetailsOpen(false);
        setSelectedNote(null);
        setLoading(false);
      } catch (error) {
        console.error(error);
        toast.error("Something went wrong", { duration: 3000 });
        setLoading(false);
      }
    });
  };

  const startAdding = () => {
    setShowAddForm(true);
    reset();
    setSelectedColor(STICKY_NOTE_COLORS[0]);
    setValue("color", STICKY_NOTE_COLORS[0].value);
  };

  const cancelAdding = () => {
    setShowAddForm(false);
    reset();
  };

  const getColorClass = (colorValue) => {
    const color = STICKY_NOTE_COLORS.find(c => c.value === colorValue);
    return color ? color : STICKY_NOTE_COLORS[0];
  };

  // Drag and Drop handlers
  const handleDragStart = (e, note) => {
    setDraggedNote(note);
    e.dataTransfer.effectAllowed = "move";
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = "move";
  };

  const handleDrop = (e, targetNote) => {
    e.preventDefault();
    
    if (!draggedNote || draggedNote.id === targetNote.id) return;

    const draggedIndex = notes.findIndex(note => note.id === draggedNote.id);
    const targetIndex = notes.findIndex(note => note.id === targetNote.id);

    const newNotes = [...notes];
    newNotes.splice(draggedIndex, 1);
    newNotes.splice(targetIndex, 0, draggedNote);

    setNotes(newNotes);
    setDraggedNote(null);
    toast.success("Note reordered successfully", { duration: 1000 });
  };

  return (
    <>
      <div className="relative">
        <Button
          type="button"
          size="icon"
          className="h-10 w-10 rounded-xl bg-gradient-to-r from-yellow-400 to-orange-500 hover:from-yellow-500 hover:to-orange-600 shadow-lg hover:shadow-xl transition-all duration-200"
          onClick={() => setOpen(true)}
        >
          <Icon icon="heroicons:document-text" className="w-5 h-5 text-white" />
        </Button>
        {notes.length > 0 && (
          <div className="absolute -top-2 -right-2 bg-gradient-to-r from-purple-500 to-pink-500 text-white text-xs rounded-full w-6 h-6 flex items-center justify-center shadow-lg animate-pulse">
            {notes.length}
          </div>
        )}
      </div>

      {/* Main Dialog */}
      <Dialog open={open} onOpenChange={onClose}>
        <DialogContent hiddenCloseIcon size="xl" className="max-w-4xl">
          <ScrollArea className="max-h-[90vh] overflow-y-auto p-2">
            <div className="mb-2 px-2">
              <div className="-mx-6 -mt-6 bg-gradient-to-r from-yellow-50 to-orange-50 border-b border-yellow-200 px-6 py-6">
                <div className="flex justify-between items-center">
                  <div className="flex items-center gap-4 mt-2">
                    <div className="bg-gradient-to-br from-yellow-400 to-orange-500 p-3 rounded-xl shadow-lg">
                      <StickyNote className="h-8 w-8 text-white" />
                    </div>
                    <div>
                      <DialogTitle className="text-2xl font-bold bg-gradient-to-r from-gray-800 to-gray-600 bg-clip-text text-transparent">
                        Sticky Notes
                      </DialogTitle>
                      <p className="text-gray-600 mt-1 flex items-center gap-2">
                        <Badge variant="secondary" className="px-2 py-1">
                          {notes.length} notes
                        </Badge>
                        <span className="text-sm">Stay organized with your thoughts</span>
                      </p>
                    </div>
                  </div>
                  <Button
                    variant="ghost" 
                    size="icon"
                    className="w-10 h-10 rounded-full hover:bg-red-50 hover:text-red-500 transition-all duration-200"
                    onClick={onClose}
                  >
                    <X className="w-5 h-5" />
                  </Button>
                </div>

                {/* Search Bar */}
                <div className="mt-6 flex gap-4">
                  <div className="relative flex-1">
                    <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                    <Input
                      placeholder="Search your notes..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="pl-12 h-12 bg-white/80 backdrop-blur border-gray-200 rounded-xl shadow-sm focus:shadow-md transition-all duration-200"
                    />
                  </div>
                  {!showAddForm && (
                    <Button 
                      onClick={startAdding} 
                      className="h-12 px-6 bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 rounded-xl shadow-lg hover:shadow-xl transition-all duration-200"
                    >
                      <Plus className="w-5 h-5 mr-2" />
                      Create Note
                    </Button>
                  )}
                </div>
              </div>
            </div>

            <div className="space-y-8">
              {/* Add Note Form */}
              {showAddForm && (
                <div className="bg-gradient-to-br from-white to-gray-50 p-6 rounded-2xl border border-gray-200 shadow-xl">
                  <h3 className="text-xl font-semibold text-gray-800 mb-6 flex items-center gap-2">
                    <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                    Create New Note
                  </h3>
                  <form onSubmit={handleSubmit(handleAddNote)} className="space-y-6">
                    <div className="space-y-2">
                      <Label htmlFor="title" className="text-sm font-medium text-gray-700">Title</Label>
                      <Input
                        id="title"
                        {...register("title")}
                        placeholder="Enter a catchy title..."
                        className="h-12 rounded-xl border-gray-200 focus:border-blue-500 transition-all duration-200"
                      />
                      {errors.title && (
                        <p className="text-red-500 text-sm flex items-center gap-1">
                          <Icon icon="heroicons:exclamation-triangle" className="w-4 h-4" />
                          {errors.title.message}
                        </p>
                      )}
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="content" className="text-sm font-medium text-gray-700">Content</Label>
                      <Textarea
                        id="content"
                        {...register("content")}
                        placeholder="Write your thoughts here..."
                        rows={4}
                        className="rounded-xl border-gray-200 focus:border-blue-500 transition-all duration-200"
                      />
                      {errors.content && (
                        <p className="text-red-500 text-sm flex items-center gap-1">
                          <Icon icon="heroicons:exclamation-triangle" className="w-4 h-4" />
                          {errors.content.message}
                        </p>
                      )}
                    </div>

                    <div className="space-y-2">
                      <Label className="text-sm font-medium text-gray-700">Choose Color Theme</Label>
                      <div className="flex gap-3 flex-wrap">
                        {STICKY_NOTE_COLORS.map((color) => (
                          <button
                            key={color.value}
                            type="button"
                            className={cn(
                              "w-12 h-12 rounded-xl border-3 transition-all duration-200 hover:scale-110",
                              color.bg,
                              selectedColor.value === color.value
                                ? "border-gray-800 scale-110 shadow-lg"
                                : "border-gray-300 hover:border-gray-400"
                            )}
                            onClick={() => {
                              setSelectedColor(color);
                              setValue("color", color.value);
                            }}
                          />
                        ))}
                      </div>
                    </div>

                    <div className="flex justify-end gap-3 pt-4 border-t border-gray-200">
                      <Button 
                        type="button" 
                        variant="outline" 
                        onClick={cancelAdding}
                        className="px-6 h-12 rounded-xl"
                      >
                        Cancel
                      </Button>
                      <Button 
                        type="submit" 
                        disabled={loading || isPending}
                        className="px-6 h-12 bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700 rounded-xl"
                      >
                        {loading || isPending ? (
                          <>
                            <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                            Creating...
                          </>
                        ) : (
                          <>
                            <Plus className="w-5 h-5 mr-2" />
                            Create Note
                          </>
                        )}
                      </Button>
                    </div>
                  </form>
                </div>
              )}

              {/* Notes List - Single Column with Scrollbar */}
              {filteredNotes.length > 0 && (
                <div className="space-y-4">
                  <h3 className="text-lg font-semibold text-gray-800 mb-4">Your Notes</h3>
                  <ScrollArea className="h-[500px] w-full">
                    <div className="space-y-4 pr-4">
                      {filteredNotes.map((note) => {
                        const colorClasses = getColorClass(note.color);

                        return (
                          <div
                            key={note.id}
                            draggable
                            onDragStart={(e) => handleDragStart(e, note)}
                            onDragOver={handleDragOver}
                            onDrop={(e) => handleDrop(e, note)}
                            className={cn(
                              "group relative p-5 rounded-2xl border-2 shadow-lg hover:shadow-2xl transition-all duration-300 cursor-pointer transform hover:-translate-y-1",
                              colorClasses.bg,
                              colorClasses.border,
                              colorClasses.shadow,
                              draggedNote?.id === note.id ? "opacity-50 scale-95" : ""
                            )}
                            onClick={(e) => {
                              e.stopPropagation();
                              handleCardClick(note);
                            }}
                          >
                            {/* Drag Handle */}
                            <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity duration-200">
                              <GripVertical className="w-4 h-4 text-gray-400 cursor-grab active:cursor-grabbing" />
                            </div>

                            {/* Content */}
                            <h4 className="font-semibold text-gray-800 text-base mb-3 line-clamp-2 leading-tight pr-8">
                              {note.title}
                            </h4>
                            
                            <p className="text-gray-600 text-sm leading-relaxed line-clamp-3 mb-4">
                              {note.content}
                            </p>

                            {/* Footer */}
                            <div className="flex justify-between items-center text-xs text-gray-500 border-t border-gray-300/50 pt-3">
                              <div className="flex items-center gap-1">
                                <Calendar className="w-3 h-3" />
                                {dayjs(note.createdAt).format("MMM D, YYYY")}
                              </div>
                              {note.updatedAt && note.updatedAt !== note.createdAt && (
                                <div className="flex items-center gap-1 text-blue-600">
                                  <Clock className="w-3 h-3" />
                                  Edited
                                </div>
                              )}
                            </div>

                            {/* Hover Actions */}
                            <div className="absolute inset-0 bg-black/5 opacity-0 group-hover:opacity-100 transition-opacity duration-200 rounded-2xl pointer-events-none" />
                          </div>
                        );
                      })}
                    </div>
                  </ScrollArea>
                </div>
              )}

              {/* Empty States */}
              {filteredNotes.length === 0 && !showAddForm && (
                <div className="text-center py-16">
                  <div className="bg-gradient-to-br from-yellow-100 to-orange-100 p-6 rounded-full w-24 h-24 mx-auto mb-6 flex items-center justify-center shadow-xl">
                    <StickyNote className="w-12 h-12 text-yellow-600" />
                  </div>
                  <h3 className="text-xl font-semibold text-gray-800 mb-3">
                    {searchQuery ? "No matching notes found" : "Your note collection is empty"}
                  </h3>
                  <p className="text-gray-500 text-base mb-6 max-w-md mx-auto">
                    {searchQuery 
                      ? "Try different keywords or create a new note with your search term" 
                      : "Start capturing your ideas, reminders, and thoughts in beautiful sticky notes"
                    }
                  </p>
                  {searchQuery ? (
                    <Button
                      variant="outline"
                      onClick={() => setSearchQuery("")}
                      className="px-6 h-12 rounded-xl"
                    >
                      <X className="w-4 h-4 mr-2" />
                      Clear Search
                    </Button>
                  ) : (
                    <Button 
                      onClick={startAdding} 
                      className="px-8 h-12 bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 rounded-xl shadow-lg"
                    >
                      <Plus className="w-5 h-5 mr-2" />
                      Create Your First Note
                    </Button>
                  )}
                </div>
              )}
            </div>

            <DialogDescription className="py-0 px-1"></DialogDescription>
          </ScrollArea>
        </DialogContent>
      </Dialog>

      {/* Note Details Dialog */}
      <Dialog open={detailsOpen} onOpenChange={onDetailsClose}>
        <DialogContent hiddenCloseIcon size="lg" className="max-w-2xl">
          <ScrollArea className="max-h-[80vh] overflow-y-auto p-2">
            {selectedNote && (
              <div className="space-y-6">
                <div className="flex justify-between items-start">
                  <div className="flex items-center gap-3">
                    <div className={cn("w-4 h-4 rounded-full", getColorClass(selectedNote.color).bg.replace('bg-gradient-to-br from-', 'bg-').replace(/-100 to-.*/, '-400'))}></div>
                    <h2 className="text-2xl font-bold text-gray-800 leading-tight">
                      {selectedNote.title}
                    </h2>
                  </div>
                  <Button
                    variant="ghost" 
                    size="icon" 
                    className="rounded-full hover:bg-red-50 hover:text-red-500"
                    onClick={onDetailsClose}
                  >
                    <X className="w-5 h-5" />
                  </Button>
                </div>

                <div className="prose prose-gray max-w-none">
                  <p className="text-gray-600 leading-relaxed whitespace-pre-wrap text-base">
                    {selectedNote.content}
                  </p>
                </div>

                <div className="flex items-center justify-between text-sm text-gray-500 bg-gray-50 rounded-xl p-4">
                  <div className="flex items-center gap-4">
                    <div className="flex items-center gap-2">
                      <Calendar className="w-4 h-4" />
                      <span>Created {dayjs(selectedNote.createdAt).format("MMM D, YYYY")}</span>
                    </div>
                    {selectedNote.updatedAt && selectedNote.updatedAt !== selectedNote.createdAt && (
                      <div className="flex items-center gap-2">
                        <Clock className="w-4 h-4" />
                        <span>Last edited {dayjs(selectedNote.updatedAt).format("MMM D, YYYY")}</span>
                      </div>
                    )}
                  </div>
                </div>

                <div className="flex justify-end gap-3 pt-4 border-t border-gray-200">
                  <Button
                    variant="outline"
                    onClick={() => handleDeleteNote(selectedNote.id)}
                    disabled={loading || isPending}
                    className="px-6 h-11 text-red-600 border-red-200 hover:bg-red-50 rounded-xl"
                  >
                    <Trash2 className="w-4 h-4 mr-2" />
                    Delete
                  </Button>
                  <Button
                    onClick={() => handleEditClick(selectedNote)}
                    className="px-6 h-11 bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 rounded-xl"
                  >
                    <Edit3 className="w-4 h-4 mr-2" />
                    Edit Note
                  </Button>
                </div>
              </div>
            )}
          </ScrollArea>
        </DialogContent>
      </Dialog>

      {/* Edit Note Dialog */}
      <Dialog open={editOpen} onOpenChange={onEditClose}>
        <DialogContent hiddenCloseIcon size="lg" className="max-w-2xl">
          <ScrollArea className="max-h-[80vh] overflow-y-auto p-2">
            <div className="space-y-2 px-2">
              <div className="flex justify-between items-center">
                <h2 className="text-xl font-semibold text-gray-800">Edit Note</h2>
                <Button 
                  variant="ghost" 
                  size="icon" 
                  className="rounded-full hover:bg-red-50 hover:text-red-500"
                  onClick={onEditClose}
                >
                  <X className="w-5 h-5" />
                </Button>
              </div>

              <form onSubmit={handleSubmit(handleEditNote)} className="space-y-6">
                <div className="space-y-2">
                  <Label htmlFor="edit-title" className="text-sm font-medium text-gray-700">Title</Label>
                  <Input
                    id="edit-title"
                    {...register("title")}
                    placeholder="Enter title..."
                    className="h-11 rounded-xl"
                  />
                  {errors.title && (
                    <p className="text-red-500 text-sm">{errors.title.message}</p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="edit-content" className="text-sm font-medium text-gray-700">Content</Label>
                  <Textarea
                    id="edit-content"
                    {...register("content")}
                    placeholder="Write your content..."
                    rows={6}
                    className="rounded-xl"
                  />
                  {errors.content && (
                    <p className="text-red-500 text-sm">{errors.content.message}</p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label className="text-sm font-medium text-gray-700">Color Theme</Label>
                  <div className="flex gap-3 flex-wrap">
                    {STICKY_NOTE_COLORS.map((color) => (
                      <button
                        key={color.value}
                        type="button"
                        className={cn(
                          "w-10 h-10 rounded-xl border-2 transition-all duration-200",
                          color.bg,
                          selectedColor.value === color.value
                            ? "border-gray-800 scale-110"
                            : "border-gray-300"
                        )}
                        onClick={() => {
                          setSelectedColor(color);
                          setValue("color", color.value);
                        }}
                      />
                    ))}
                  </div>
                </div>

                <div className="flex justify-end gap-3 pt-4 border-t border-gray-200">
                  <Button 
                    type="button" 
                    variant="outline" 
                    onClick={onEditClose}
                    className="px-6 h-11 rounded-xl"
                  >
                    Cancel
                  </Button>
                  <Button 
                    type="submit" 
                    disabled={loading || isPending}
                    className="px-6 h-11 bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700 rounded-xl"
                  >
                    {loading || isPending ? (
                      <>
                        <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                        Saving...
                      </>
                    ) : (
                      "Save Changes"
                    )}
                  </Button>
                </div>
              </form>
            </div>
          </ScrollArea>
        </DialogContent>
      </Dialog>
    </>
  );
};

export default StickyNotes;
