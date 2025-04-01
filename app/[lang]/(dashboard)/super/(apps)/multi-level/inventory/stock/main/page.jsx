import { getProductList_Inventory} from "@/config/main.config";
import Main from "./components/index";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";

export default async function StockPage({ params }) {
  const session = await getServerSession(authOptions);
  // const productList = await getProductList_Inventory(session)



  return (
    <div>
      <Main productList={[]} session={session}/>
    </div>
  );
}
