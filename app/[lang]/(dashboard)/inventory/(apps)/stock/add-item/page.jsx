import { getUsersList_SuperAdmin} from "@/config/main.config";
import Main from "./components/addItem";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";

export default async function StockPage({ params }) {
  const session = await getServerSession(authOptions);


  return (
    <div>
      <Main userList={[]} session={session}/>
    </div>
  );
}
