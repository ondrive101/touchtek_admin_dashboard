"use client";
import TaskBoard from "@/components/task-board";
import { usePathname } from "next/navigation";
import { useEffect } from "react";
import {
  connectSocket,
  disconnectSocket,
  subscribeToContactList,
} from "@/components/chat/chat-config";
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

  useEffect(() => {
    // connect socket
    const socket = connectSocket(session);


    // get contact list
    subscribeToContactList((data) => {
      console.log("Received contacts:", data);
    });

    return () => {
      disconnectSocket();
    };
  }, []);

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
