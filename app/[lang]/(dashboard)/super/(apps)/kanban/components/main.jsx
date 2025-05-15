"use client";
import TaskBoard from "@/components/task-board";
import { usePathname } from "next/navigation";

const Main = ({ boards, tasks, subTasks, comments, session, departmentEmployees }) => {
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
      />
    </>
  );
};

export default Main;
