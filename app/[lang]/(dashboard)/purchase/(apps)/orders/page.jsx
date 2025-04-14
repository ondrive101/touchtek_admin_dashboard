// import { getUsersList_SuperAdmin,getOrdersList_Purchase} from "@/config/main.config";
import Main from "./components/main";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { getProductList, getCustomerList } from "@/action/purchase/controller";

export default async function OrdersPage({ params }) {
  const session = await getServerSession(authOptions);
  const customerList = await getCustomerList(session)
  const productList = await getProductList(session)

  console.log(customerList)

    


  return (
    <div>
      <Main ordersList={[]} session={session} customerList={customerList?.data} productList={productList?.data} />
    </div>
  );
}
