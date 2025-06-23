import { Bell } from "@/components/svg";
import avatar2 from "@/public/images/avatar/avatar-2.jpg";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import dayjs from "dayjs";
import isSameOrBefore from "dayjs/plugin/isSameOrBefore";
dayjs.extend(isSameOrBefore);
import { Plus } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import React, { useTransition, useState } from "react";

import { toast } from "react-hot-toast";

import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";

import { useForm, Controller } from "react-hook-form";


import {
  revalidateCurrentPath,
  createTask,
} from "@/action/superadmin/controller";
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
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
} from "@/components/ui/command";

import { useQuery } from "@tanstack/react-query";

import { ScrollArea } from "@/components/ui/scroll-area";
import Link from "next/link";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { cn } from "@/lib/utils";
import Image from "next/image";
import shortImage from "@/public/images/all-img/short-image-2.png";
import { getEmployeeList } from "@/action/reqQ/controller";
import { useSession } from "next-auth/react";
import { notifications } from "./notification-data";
const schema = z.object({
  name: z.string().min(2, { message: "Task name is required." }),
  description: z.string().optional(),
  dueDate: z.string().optional(),
  priority: z.string().optional(),
  assignedTo: z.array(z.string()).optional(),
  multipleAssignees: z.boolean().optional(),
  boardId: z.string().optional(),
  status: z.string().optional(),
});

const AddTask = () => {
  const [open, setOpen] = useState(false);
    const [isPending, startTransition] = useTransition();
    const [selectedEmployees, setSelectedEmployees] = useState([]);
    const [multipleAssignees, setMultipleAssignees] = useState(false);
    const [employeePopoverOpen, setEmployeePopoverOpen] = useState(false);

  const onClose = () => {
    setOpen(false);
  };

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
        boardId:  "",
      },
    });
  return (

    <>

    <Button
      variant="ghost"
      size="icon"
      className="relative md:h-9 md:w-9 h-8 w-8 hover:bg-default-100 dark:hover:bg-default-200
 data-[state=open]:bg-default-100  dark:data-[state=open]:bg-default-200
   hover:text-primary text-default-500 dark:text-default-800  rounded-full "
   onClick={() => setOpen(true)}
    >
      <Plus className="w-5 h-5 " />
    </Button>


{/* // add task */}
   <Dialog open={open} onOpenChange={onClose}>
      <DialogContent hiddenCloseIcon size="3xl">
        <ScrollArea className=" max-h-[85vh] overflow-y-auto p-3">
          <div className="mb-8">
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

            <div className="flex items-center justify-between px-1 pt-6 pb-3 border-b">
              <h3 className="text-base font-medium text-gray-700 flex items-center gap-2">
                <FileText className="h-5 w-5 text-primary" />
                Task Information
              </h3>
              <div className="flex items-center gap-3 text-xs text-gray-500">
                <div className="flex items-center">
                  <CalendarIcon className="h-3.5 w-3.5 mr-1 text-gray-400" />
                  {new Date().toLocaleDateString("en-US", {
                    month: "short",
                    day: "numeric",
                    year: "numeric",
                  })}
                </div>
                {/* {boardId && (
                  <div className="flex items-center">
                    <FileText className="h-3.5 w-3.5 mr-1 text-gray-400" />
                    Board ID: {boardId}
                  </div>
                )} */}
              </div>
            </div>
          </div>
          <DialogDescription className="py-0 px-1">
            <form
              onSubmit={(e) => {
                console.log("Form submitted event", e);
                return handleSubmit(onSubmit)(e);
              }}
              className="space-y-8"
            >
              {/* Task Name */}
              <div>
                <Label
                  htmlFor="taskName"
                  className="text-default-600 mb-1.5 font-medium"
                >
                  Task Name<span className="text-destructive ml-0.5">*</span>
                </Label>
                <Input
                  type="text"
                  {...register("name")}
                  id="taskName"
                  placeholder="Enter task name"
                  className={cn(
                    "rounded-md border-input/50 focus:border-primary",
                    {
                      "border-destructive focus:border-destructive":
                        errors.name,
                    }
                  )}
                />
                {errors.name && (
                  <p className="text-sm text-destructive mt-1">
                    {errors.name.message}
                  </p>
                )}
              </div>

              {/* Task Description */}
              <div>
                <Label
                  htmlFor="description"
                  className="text-default-600 mb-1.5 font-medium"
                >
                  Description
                </Label>
                <Textarea
                  {...register("description")}
                  id="description"
                  placeholder="Enter task description"
                  className="min-h-[100px] rounded-md border-input/50 focus:border-primary"
                />
              </div>

              <div>
                <Label className="text-default-600 mb-1.5 font-medium">
                  Priority
                </Label>
                <Controller
                  control={control}
                  name="priority"
                  render={({ field }) => (
                    <Select
                      onValueChange={field.onChange}
                      defaultValue={field.value}
                    >
                      <SelectTrigger className="border-input/50 rounded-md">
                        <SelectValue placeholder="Select priority" />
                      </SelectTrigger>
                      <SelectContent className="z-[1000]">
                        <SelectItem value="low" className="flex items-center">
                          <span className="w-2 h-2 rounded-full bg-green-500 mr-2"></span>
                          Low
                        </SelectItem>
                        <SelectItem
                          value="medium"
                          className="flex items-center"
                        >
                          <span className="w-2 h-2 rounded-full bg-blue-500 mr-2"></span>
                          Medium
                        </SelectItem>
                        <SelectItem value="high" className="flex items-center">
                          <span className="w-2 h-2 rounded-full bg-orange-500 mr-2"></span>
                          High
                        </SelectItem>
                        <SelectItem
                          value="urgent"
                          className="flex items-center"
                        >
                          <span className="w-2 h-2 rounded-full bg-red-500 mr-2"></span>
                          Urgent
                        </SelectItem>
                      </SelectContent>
                    </Select>
                  )}
                />
              </div>

              {/* Assignment Section */}
              <div className="pt-2">
                <div className="flex items-center gap-2 mb-4 pb-2 border-b">
                  <Users className="h-5 w-5 text-primary" />
                  <h3 className="text-md font-medium text-gray-700">
                    Assignment
                  </h3>
                </div>

                {/* Multiple Assignees Toggle */}
                {/* <div className="flex items-center justify-between p-3 mb-4 bg-muted/30 rounded-lg">
                  <Label
                    htmlFor="multipleAssignees"
                    className="text-default-700 font-medium"
                  >
                    Assign to multiple employees
                  </Label>
                  <Switch
                    id="multipleAssignees"
                    checked={multipleAssignees}
                    onCheckedChange={handleMultipleAssigneesChange}
                    className="data-[state=checked]:bg-primary"
                  />
                </div> */}

          
          
              </div>

              <div className="flex justify-end gap-4 pt-4 mt-2 border-t">
                <DialogClose asChild>
                  <Button
                    type="button"
                    variant="outline"
                    className="min-w-[120px] rounded-full"
                  >
                    Cancel
                  </Button>
                </DialogClose>
                <Button
                  type="submit"
                  className="min-w-[140px] rounded-full bg-primary hover:bg-primary/90"
                  disabled={isPending}
                >
                  {isPending ? (
                    <>
                      <span className="mr-2 h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent"></span>
                      Saving...
                    </>
                  ) : (
                    "Create Task"
                  )}
                </Button>
              </div>
            </form>
          </DialogDescription>
        </ScrollArea>
      </DialogContent>
    </Dialog>
    </>
  );
};

export default AddTask;
