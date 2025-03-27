import {getSalesOrderList_Inventory} from "@/config/main.config";
import Main from "./components/Main";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";

export default async function StockPage({ params }) {
  const session = await getServerSession(authOptions);
  const ordersList = await getSalesOrderList_Inventory(session)


  return (
    <div>
      <Main orderList={ordersList?.data} session={session}/>
    </div>
  );
}
