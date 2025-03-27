import { getCustomerList_Sales} from "@/config/main.config";
import Main from "./components/addCustomer";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";

export default async function StockPage({ params }) {
  const session = await getServerSession(authOptions);




  return (
    <div>
      <Main session={session}/>
    </div>
  );
}
