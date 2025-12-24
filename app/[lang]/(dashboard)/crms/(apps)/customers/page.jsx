import {getCustomerList } from "@/action/crm/controller";
import Main from "./components/main";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";

export default async function CustomersPage({ params }) {
  const session = await getServerSession(authOptions);
  const customerList = await getCustomerList(session)

  return (
    <div>
      <Main customerList={customerList?.data} session={session}/>
    </div>
  );
}
