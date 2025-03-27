import { getUsersList_SuperAdmin} from "@/config/main.config";
import Main from "./components/viewCustomer";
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
