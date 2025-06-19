import { getBoards, getDepartmentEmployees } from "@/action/superadmin/controller";
import { getProjects } from "@/action/task/controller";

import Main from "./components/main";
import { authOptions } from "@/lib/auth";
import { getServerSession } from "next-auth";


const Kanban = async () => {
  const session = await getServerSession(authOptions);
  const departmentEmployees = await getDepartmentEmployees(session);



  return (
    <>
      <Main
        session={session}
        departmentEmployees={departmentEmployees?.data}
      />
    </>
  );
};

export default Kanban;
