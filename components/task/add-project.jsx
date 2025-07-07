import { Button } from "@/components/ui/button";
import dayjs from "dayjs";
import isSameOrBefore from "dayjs/plugin/isSameOrBefore";
dayjs.extend(isSameOrBefore);
import { Plus, ChevronDown } from "lucide-react";

import React, { useTransition, useState } from "react";

import { toast } from "react-hot-toast";

import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";

import { useForm, Controller } from "react-hook-form";

import { revalidateCurrentPath, createTask } from "@/action/task/controller";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogClose,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";

import {
  X,
  CalendarIcon,
  Check,
  ChevronsUpDown,
  PenSquare,
  PlusSquare,
  FileText,
  CalendarDays,
  Users,
} from "lucide-react";
import { Label } from "@/components/ui/label";
import { getEmployeeAndProjectist } from "@/action/task/controller";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
} from "@/components/ui/command";

import { useQuery } from "@tanstack/react-query";

import { ScrollArea } from "@/components/ui/scroll-area";

import { cn } from "@/lib/utils";

import { useSession } from "next-auth/react";

const schema = z.object({
  name: z.string().min(2, { message: "Task name is required." }),
  description: z.string().optional(),
  dueDate: z.string().optional(),
  project: z.string().optional(),
  priority: z.string().optional(),
  assignedTo: z.array(z.string()).optional(),
  multipleAssignees: z.boolean().optional(),
  boardId: z.string().optional(),
  status: z.string().optional(),
});

const AddProject = ({ open, setOpen }) => {
  const [isPending, startTransition] = useTransition();

  const {
    register,
    handleSubmit,
    control,
    setValue,
    watch,
    reset,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(schema),
    defaultValues: {
      name: "",
      description: "",
      priority: "medium",
      assignedTo: [],
      multipleAssignees: false,
      status: "pending",
    },
  });

  const onClose = () => {
    setOpen(false);
    reset(); // Reset form when dialog closes
  };

  const onSubmit = (data) => {
    // validate all fields
    if (!data.name) {
      toast.error("Task name is required.");
      return;
    }
    if (!data.priority) {
      toast.error("Priority is required.");
      return;
    }
    if (!data.assignedTo) {
      toast.error("Please assign an employee.");
      return;
    }
    startTransition(async () => {
      try {
        // Prepare the task data
        const taskData = {
          ...data,
          boardId: project?.boards.find((board) => board.order === 1)?.boardId,
          projectId: project?._id,
          assignedTo: multipleAssignees
            ? selectedEmployees
            : selectedEmployees.slice(0, 1),
          dueDate: data.dueDate || null,
        };

        // Call the API to create or update task
        const response = await createTask(taskData, session?.data);

        if (response.status === "success") {
          // Show success message
          toast.success("Task created successfully", {
            duration: 1000,
          });

          // Close modal and reset form
          onClose();
          reset();
          setSelectedEmployees([]);
          setMultipleAssignees(false);
          refetchSprint();
        }
        if (response.status === "fail" || response.status === "error") {
          toast.error(response.message, {
            autoClose: 1000,
          });
        }
      } catch (error) {
        console.log(error);
        toast.error(error.message || "Something went wrong", {
          duration: 3000,
        });
      }
    });
  };

  return (
    <>
      <Dialog open={open} onOpenChange={onClose}>
        <DialogContent hiddenCloseIcon size="xl">
          <ScrollArea className=" max-h-[85vh] overflow-y-auto p-3">
            <div className="mb-4">
              <div className="-mx-6 -mt-6 bg-white border-b px-6 py-4">
                <div className="flex justify-between items-center">
                  <div className="flex items-center gap-3 mt-2">
                    <div className="bg-primary/10 p-2.5 rounded-md">
                      <PlusSquare className="h-6 w-6 text-primary" />
                    </div>
                    <div>
                      <DialogTitle className="text-xl font-semibold text-gray-800">
                        Create New Task
                      </DialogTitle>
                      <p className="text-gray-500 text-sm">
                        Fill in the details to create a new task
                      </p>
                    </div>
                  </div>
                  <DialogClose asChild>
                    <div
                      type="button"
                      size="icon"
                      className="w-8 h-8 rounded-md hover:bg-gray-100 flex items-center justify-center cursor-pointer transition-colors"
                    >
                      <X className="w-5 h-5 text-gray-500" />
                    </div>
                  </DialogClose>
                </div>
              </div>


              

            </div>
            <DialogDescription className="py-0 px-1">
              {/* CONTENT GOES HERE */}
            </DialogDescription>
          </ScrollArea>
        </DialogContent>
      </Dialog>
    </>
  );
};

export default AddProject;
