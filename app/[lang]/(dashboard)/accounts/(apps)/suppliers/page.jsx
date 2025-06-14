import Main from "./components/main";
import { getServerSession } from "next-auth";
import { getSupplierList } from "@/action/account/controller";
import { authOptions } from "@/lib/auth";

export default async function UserPage({ params }) {
  const session = await getServerSession(authOptions);
  const suppliersList = await getSupplierList(session);
  console.log(suppliersList)



  return (
    <div>
      <Main list={[]} session={session}/>
    </div>
  );
}
