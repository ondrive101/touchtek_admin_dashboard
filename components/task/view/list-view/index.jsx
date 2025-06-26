"use client";
import React from "react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import TaskTable from "./task-table";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import {
  ChevronDown,
  Plus,
  Trash2,
  Minus,
} from "lucide-react";
import { deleteBoardAction } from "@/action/project-action";
import DeleteConfirmationDialog from "@/components/delete-confirmation-dialog";
import { Icon } from "@iconify/react";
import { cn } from "@/lib/utils";
const TaskList = ({project, session}) => {
  console.log('project', project)
  const [show, setShow] = React.useState(true);
 
  return (
    <>
    <Card className="overflow-y-auto">
    <CardContent>
    {project?.boards?.map((board, i) => (
      <div
        className={cn("border-l-2   rounded-l-xl mt-8 border-l-primary")}
      >
        <div
          className={cn(
            "p-4 max-w-[306px] border     flex items-center gap-2 cursor-pointer",
            {
              "rounded-t-xl border-b-0 ": show,
              " rounded-xl": !show,
            }
          )}
          onClick={() => setShow(!show)}
        >
          <span className={cn("text-default-700 transition-transform duration-300", {
            "-rotate-90": !show
          })}>
            <ChevronDown className="w-4 h-4 " />
          </span>

          <span className="font-semibold text-default-800 capitalize flex-1">
            {board?.name} ({project?.tasks?.filter(task => task.boardId === board.boardId).length})
          </span>
          <button type="button">
            {show ? (
              <Plus className="w-4 h-4 " />
            ) : (
              <Minus className="w-4 h-4" />
            )}
          </button>

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Icon
                icon="heroicons:ellipsis-horizontal-16-solid"
                className="w-4 h-4 cursor-pointer"
              />
            </DropdownMenuTrigger>
            <DropdownMenuContent className="w-[196px]" align="end">
              <DropdownMenuItem onSelect={() => {}}>
                <Icon
                  icon="heroicons:pencil-square"
                  className="w-3.5 h-3.5 mr-1 text-default-700"
                />
                Edit
              </DropdownMenuItem>
              <DropdownMenuItem onSelect={() => {}}>
                <Trash2 className="w-3.5 h-3.5 mr-1 text-default-600" />
                Delete
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>

        <Collapsible open={show} onOpenChange={setShow}>
          <CollapsibleContent className="CollapsibleContent">
          <TaskTable
               board={board}
               tasks={project?.tasks?.filter(task => task.boardId === board.boardId)}
               project={project}
               session={session}
               />
          </CollapsibleContent>
        </Collapsible>
      </div>
    ))}
      </CardContent>

      </Card>
    </>
  );
};

export default TaskList;
