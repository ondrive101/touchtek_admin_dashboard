import { getBoards, getDepartmentEmployees } from "@/action/superadmin/controller";
import { getProjects } from "@/action/task/controller";
import KanbanBreadCrumbs from "./bread-crumbs";
import Main from "./components/main";
import { authOptions } from "@/lib/auth";
import { getServerSession } from "next-auth";


const Kanban = async () => {
  // const tasks = await getTasks();
  // const subTasks = await getSubtasks();
  // const comments = await getComments();
  const session = await getServerSession(authOptions);
  const projects = await getProjects(session);
  const boards = await getBoards(session);
  const departmentEmployees = await getDepartmentEmployees(session);



  return (
    <>
      <div className="flex flex-wrap mb-7">
        <div className="text-xl font-medium text-default-900 flex-1">
          Tasks
        </div>
        <div className="flex-none">
          <KanbanBreadCrumbs />
        </div>
      </div>
      <Main
        boards={boards?.data}
        tasks={[]}
        subTasks={[]}
        comments={[]}
        session={session}
        departmentEmployees={departmentEmployees?.data}
        projects={projects?.data}
      />
    </>
  );
};

export default Kanban;
