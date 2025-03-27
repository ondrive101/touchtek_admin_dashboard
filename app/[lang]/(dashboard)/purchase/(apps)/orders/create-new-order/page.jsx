import { getUsersList_SuperAdmin,getSellerList_Purchase,getProductList_Purchase} from "@/config/main.config";
import Main from "./components/createOrder";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";

export default async function CreateOrderPage({ params }) {
  const session = await getServerSession(authOptions);
  const sellerList = await getSellerList_Purchase(session)
  const productList = await getProductList_Purchase(session)


  


  return (
    <div>
      <Main sellerList={sellerList?.data} productList={productList?.data} session={session}/>
    </div>
  );
}
