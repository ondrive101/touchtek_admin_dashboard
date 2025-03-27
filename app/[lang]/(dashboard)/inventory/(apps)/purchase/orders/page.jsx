import { getPurchaseOrdersList_Inventory} from "@/config/main.config";
import Main from "./components/Main";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";

export default async function OrdersPage({ params }) {
  const session = await getServerSession(authOptions);
  const ordersList = await getPurchaseOrdersList_Inventory(session)



  return (
    <div>
      <Main orderList={ordersList?.data} session={session}/>
    </div>
  );
}
