// import { getCustomerList_Sales,getProductList_Sales,getSalesOrderList_Sales} from "@/config/main.config";
import { getCustomerList } from "@/action/crm/controller";
import Main from "./components/main";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";



export default async function OutwardPage({ params }) {
  const session = await getServerSession(authOptions);
  const customerList = await getCustomerList(session)
  // const salesOrderList = await getSalesOrderList_Sales(session)
  // const productList = await getProductList_Sales(session)



  return (
    <div>
      <Main session={session} customerList={customerList?.data} productList={[]} salesOrderList={[]}/>
    </div>
  );
  
}

