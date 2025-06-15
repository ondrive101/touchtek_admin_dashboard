import Main from "./components/main";
import { getServerSession } from "next-auth";
import { getCustomerBy_Id } from "@/action/account/controller";
import { authOptions } from "@/lib/auth";

export default async function UserPage({ params }) {
  const session = await getServerSession(authOptions);
  const customer = await getCustomerBy_Id(params.id, session);

  console.log(customer)




  return (
    <div>
      <Main session={session} customer={customer?.data}/>
    </div>
  );
}
