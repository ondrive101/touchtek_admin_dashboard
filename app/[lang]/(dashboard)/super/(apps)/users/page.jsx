import { getUsersList_SuperAdmin} from "@/config/main.config";
import {getDepartmentList} from "@/action/superadmin/controller";
import Main from "./components/main";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";

export default async function UserPage({ params }) {
  const session = await getServerSession(authOptions);
  const UsersList = await getUsersList_SuperAdmin(session);
  const DepartmentList = await getDepartmentList(session);


  return (
    <div>
      <Main userList={UsersList?.data} session={session} departmentList={DepartmentList?.data}/>
    </div>
  );
}
