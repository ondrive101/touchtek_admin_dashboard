"use client";
import TaskBoard from "@/components/task";
import { usePathname } from "next/navigation";

const Main = ({ session }) => {
  return (
    <>
      <TaskBoard session={session}/>
    </>
  );
};

export default Main;
