"use client";
import TaskBoard from "@/components/task-board";
import { usePathname } from "next/navigation";
import { useEffect } from "react";

const Main = ({
  boards,
  tasks,
  subTasks,
  comments,
  session,
  departmentEmployees,
  projects,
}) => {
  const pathname = usePathname();


  return (
    <>
      <TaskBoard
        boards={boards}
        tasks={tasks}
        subTasks={subTasks}
        comments={comments}
        pathname={pathname}
        session={session}
        departmentEmployees={departmentEmployees}
        projects={projects}
      />
    </>
  );
};

export default Main;
