import { getUsersList_SuperAdmin,getOrdersList_Purchase} from "@/config/main.config";
import Main from "./components/main";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";

export default async function OrdersPage({ params }) {
  const session = await getServerSession(authOptions);
    const ordersList = await getOrdersList_Purchase(session)
    


  return (
    <div>
      <Main ordersList={ordersList?.data} session={session}/>
    </div>
  );
}
