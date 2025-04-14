import { getUsersList_SuperAdmin,getOrdersList_Purchase} from "@/config/main.config";
import Main from "./components/main";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";

export default async function CustomersPage({ params }) {
  const session = await getServerSession(authOptions);
   


  return (
    <div>
      <Main customerList={[]} session={session}/>
    </div>
  );
}
