import { getCustomerList,getProductList,getSalesOrderList } from "@/action/crm/controller";
import Main from "./components/main";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";



export default async function OutwardPage({ params }) {
  const session = await getServerSession(authOptions);
  const customerList = await getCustomerList(session)
  const salesOrderList = await getSalesOrderList(session)
  const productList = await getProductList(session)
  console.log(salesOrderList)



  return (
    <div>
      <Main session={session} customerList={customerList?.data} productList={productList?.data} orderList={salesOrderList?.data}/>
    </div>
  );
  
}

