"use client";
import React from "react";
import { Plus } from "lucide-react";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import TaskHeader from "./task-header";
import { useState } from "react";
import Board from "./board";
import Task from "./task";
import CreateBoard from "./create-borad";
import AddTask from "./add-task-new";
import Blank from "@/components/blank";
import { Button } from "@/components/ui/button";
// import AddTask from "./add-task";
import TaskSheet from "./task-sheet";
import TaskTable from "./task-list/task-table";
import TaskList from "./task-list";
import { toast } from "react-hot-toast";
import { useQuery } from '@tanstack/react-query'
// dnd
import {
  DndContext,
  DragEndEvent,
  DragOverEvent,
  DragOverlay,
  DragStartEvent,
  PointerSensor,
  useSensor,
  useSensors,
  closestCorners,
} from "@dnd-kit/core";
import { SortableContext, arrayMove } from "@dnd-kit/sortable";
import {
  revalidateCurrentPath,
  swapBoard,
} from "@/action/superadmin/controller";
import { getProjects } from "@/action/task/controller";


const wait = () => new Promise((resolve) => setTimeout(resolve, 1000));
const TaskBoard = ({
  boards,
  tasks,
  subTasks,
  comments,
  pathname,
  session,
  departmentEmployees,
  projects,
}) => {
  const [isPending, startTransition] = React.useTransition();
  const [taskView, setTaskView] = useState("kanban");
  const [incomingOutgoingView, setIncomingOutgoingView] = useState("all");
  const [open, setOpen] = useState(false);
  // for task create modal
  const [open2, setOpen2] = useState(false);
  // update task
  const [open3, setOpen3] = useState(false);
  // for board
  const [selectedBoardId, setSelectedBoardId] = React.useState(null);
  const [selectedBoard, setSelectedBoard] = React.useState(null);
  // for task
  const [selectedTaskId, setSelectedTaskId] = React.useState(null);
  const [selectedTask, setSelectedTask] = React.useState(null);
  const [selectedBoardForTask, setSelectedBoardForTask] = React.useState(null);









  // handler task view
  const taskViewHandler = (value) => {
    setTaskView(value);
  };


  // handler incoming/outgoing view
  const incomingOutgoingViewHandler = (value) => {
    console.log(value);
    setIncomingOutgoingView(value);
  };
  // handle create board
  const openCreateBoard = () => {
    setSelectedBoardId(null);
    setSelectedBoard(null);
    setOpen(true);
  };
  // handle edit board
  const openEdit = (board) => {
    setSelectedBoardId(board.id);
    setSelectedBoard(board);
    setOpen(true);
  };

  // handle close create board
  const closeCreateBoard = () => {
    setSelectedBoardId(null);
    setSelectedBoard(null);
    setOpen(false);
    wait().then(() => (document.body.style.pointerEvents = "auto"));
  };

  // handle task board opener
  const handleTaskOpener = (boardId) => {
    setSelectedTaskId(null);
    setSelectedTask(null);
    setSelectedBoardForTask(boardId);
    setSelectedBoard(boards.find((board) => board.id === boardId));
    setOpen2(true);
  };

  const closeTaskHandler = () => {
    setSelectedTaskId(null);
    setSelectedTask(null);
    setSelectedBoardForTask(null);
    setSelectedBoard(null);
    setOpen2(false);
  };

  // update task handler
  const updateTaskHandler = (task) => {
    setSelectedTaskId(task.id);
    setSelectedTask(task);
    setOpen3(true);
  };
  const closeUpdateTaskHandler = () => {
    setSelectedTaskId(null);
    setSelectedTask(null);
    setOpen3(false);
  };

  // dnd

  const boardsId = React.useMemo(
    () => boards.map((board) => board.id),
    [boards]
  );

  const tasksIds = React.useMemo(() => tasks.map((task) => task.id), [tasks]);
  const [activeBoard, setActiveBoard] = React.useState(null);
  const handleDragStart = (event) => {
    if (event.active.data.current?.type === "Column") {
      setActiveBoard(event.active.data.current.board);
      return;
    }
  };
  const handleDragEnd = (event) => {
    const { active, over } = event;
    if (!over) return;

    const activeBoardId = active.id;

    const overBoardId = over.id;

    if (activeBoardId === overBoardId) return;

    const oldIndex = boardsId.indexOf(activeBoardId);

    const newIndex = boardsId.indexOf(overBoardId);

    if (oldIndex !== newIndex) {
      let data = {
        activeBoardId,
        overBoardId,
      };
      var result;
      startTransition(async () => {
        try {
          const payload = {
            activeBoardId,
            overBoardId,
          };

          const response = await swapBoard(payload, session);

          if (response.status === "success") {
            toast.success("Board updated successfully", {
              autoClose: 1000,
            });
            await revalidateCurrentPath(pathname);
          }
          if (response.status === "fail" || response.status === "error") {
            toast.error(response.message, {
              autoClose: 1000,
            });
          }
        } catch (error) {
          console.log(error);
          toast.error(error.message, {
            autoClose: 1000,
          });
        }
      });
    }
  };
  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 10,
      },
    })
  );
  const onDragOver = (event) => {
    console.log("drag over");
  };
  
  const { data: projectsData, isLoading: projectsLoading, error: projectsError } = useQuery({
    queryKey: ["projectssg", session],
    queryFn: () => getProjects(session),
    enabled: !!session,
  });
  if (projectsLoading) return <p>Loading...</p>
  if (projectsError instanceof Error) return <p>Error: {projectsError.message}</p>
  console.log(projectsData);
  return (
    <>
      {boards?.length > 0 ? (
        <Card className="overflow-y-auto">
          <CardHeader className="border-none pt-6 mb-6">
            <TaskHeader
              taskView={taskView}
              taskViewHandler={taskViewHandler}
              openCreateBoard={openCreateBoard}
              session={session}
              projects={projects}
              pathname={pathname}
              incomingOutgoingView={incomingOutgoingView}
              incomingOutgoingViewHandler={incomingOutgoingViewHandler}
            />
          </CardHeader>
          <CardContent>
            {taskView === "kanban" && (
              <DndContext
                sensors={sensors}
                onDragStart={handleDragStart}
                onDragEnd={handleDragEnd}
                collisionDetection={closestCorners}
                onDragOver={onDragOver}
              >
                <div className="overflow-x-auto">
                  <div className="flex flex-nowrap gap-6">
                    <SortableContext items={boardsId}>
                      {boards?.map((board, i) => (
                        <Board
                          key={`board-id-${board?.id}`}
                          board={board}
                          onEdit={openEdit}
                          taskHandler={handleTaskOpener}
                          isTaskOpen={open2}
                          showButton={board.name === "To-do"}
                          pathname={pathname}
                          session={session}
                        >
                          <SortableContext items={tasksIds}>
                            {board?.tasks?.map((task, j) => (
                              <Task
                                key={`task-key-${j}`}
                                task={task}
                                onUpdateTask={updateTaskHandler}
                                boards={boards}
                                pathname={pathname}
                                session={session}
                              />
                            ))}
                          </SortableContext>
                        </Board>
                      ))}
                    </SortableContext>
                  </div>
                </div>
              </DndContext>
            )}

            {taskView === "list" && boards.map((board, i) => <></>)}
          </CardContent>
        </Card>
      ) : (
        <Blank className="max-w-[353px] mx-auto space-y-4">
          <div className=" text-xl font-semibold text-default-900">
            No Task Here
          </div>
          <div className=" text-default-600 text-sm">
            There is no task create. If you create a new task then click this
            button & create new board.
          </div>
          <Button onClick={openCreateBoard}>
            <Plus className="w-4 h-4 mr-1" /> Create Board
          </Button>
        </Blank>
      )}

   

      <AddTask
        open={open2}
        onClose={closeTaskHandler}
        boardId={selectedBoardForTask}
        board={selectedBoard}
        pathname={pathname}
        session={session}
        departmentEmployees={departmentEmployees}
      />

      {/* update task  modal/sheet */}
      <CreateBoard
        open={open}
        onClose={closeCreateBoard}
        board={selectedBoard}
        boardId={selectedBoardId}
        pathname={pathname}
        session={session}
      />
      {/* update task  modal/sheet */}
      <TaskSheet
        open={open3}
        onClose={closeUpdateTaskHandler}
        task={selectedTask}
        taskId={selectedTaskId}
        subTasks={subTasks}
        comments={comments}
      />
    </>
  );
};

export default TaskBoard;
