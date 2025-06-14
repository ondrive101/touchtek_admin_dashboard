import Main from "./components/main";
import { getServerSession } from "next-auth";
import { getCustomerList } from "@/action/account/controller";
import { authOptions } from "@/lib/auth";

export default async function UserPage({ params }) {
  const session = await getServerSession(authOptions);
  const customersList = await getCustomerList(session);



  return (
    <div>
      <Main list={customersList?.data} session={session}/>
    </div>
  );
}
