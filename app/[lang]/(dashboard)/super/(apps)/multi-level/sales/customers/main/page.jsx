import Main from "./components/main";
import { getServerSession } from "next-auth";
import { getEmployeeList } from "@/action/superadmin/controller";
import { authOptions } from "@/lib/auth";

export default async function UserPage({ params }) {
  const session = await getServerSession(authOptions);
  const emloyeeList = await getEmployeeList(session);


  return (
    <div>
      <Main list={emloyeeList.data} session={session}/>
    </div>
  );
}
