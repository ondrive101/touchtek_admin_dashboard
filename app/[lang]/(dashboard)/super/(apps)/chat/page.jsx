import { getUsersList_SuperAdmin} from "@/config/main.config";
import {getDepartmentList, getEmployeeList} from "@/action/superadmin/controller";
import Main from "./main"
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";

export default async function UserPage({ params }) {
  const session = await getServerSession(authOptions);
  return (
    <div>
      <Main session={session}/>
    </div>
  );
}
