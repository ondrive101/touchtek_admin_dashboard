import { getCustomerById_Sales} from "@/config/main.config";
import Main from "./components/viewCustomer";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";

export default async function StockPage({ params }) {
  const session = await getServerSession(authOptions);
  const id = params.id;
  const customer = await getCustomerById_Sales(id, session);



  return (
    <div>
      <Main session={session} customer={customer?.data}/>
    </div>
  );
}
