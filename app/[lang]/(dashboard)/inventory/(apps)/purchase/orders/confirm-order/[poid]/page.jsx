import { getPurchaseOrderById_Inventory} from "@/config/main.config";
import Main from "./components/confirmOrder";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";

export default async function CreateOrderPage({ params }) {
  const session = await getServerSession(authOptions);
  const order = await getPurchaseOrderById_Inventory(params.poid, session)


  return (
    <div>
      <Main session={session} order={order?.data}/>
    </div>
  );
}
