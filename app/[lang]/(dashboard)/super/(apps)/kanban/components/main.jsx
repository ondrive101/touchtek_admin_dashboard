"use client";
// import TaskBoard from "@/components/task-board";
import TaskBoard from "@/components/task";
import { usePathname } from "next/navigation";


const Main = ({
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
   
      />
    </>
  );
};

export default Main;
