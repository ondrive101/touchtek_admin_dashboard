import { getCustomerList_Sales} from "@/config/main.config";
import Main from "./components/main";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";

export default async function CustomersPage({ params }) {
  const session = await getServerSession(authOptions);

  const customerList = await getCustomerList_Sales(session)

  
   


  return (
    <div>
      <Main customerList={customerList?.data} session={session}/>
    </div>
  );
}
