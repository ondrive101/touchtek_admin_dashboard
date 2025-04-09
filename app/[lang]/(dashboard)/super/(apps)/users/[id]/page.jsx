import { getCustomerById_Sales} from "@/config/main.config";
import {getDepartmentById} from "@/action/superadmin/controller";

import Main from "./components/index";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";

export default async function StockPage({ params }) {
  const session = await getServerSession(authOptions);
  const id = params.id;
  const department = await getDepartmentById(id, session);
  console.log(department.data)


  return (
    <div>
      <Main session={session} department={department.data}/>
    </div>
  );
}
 