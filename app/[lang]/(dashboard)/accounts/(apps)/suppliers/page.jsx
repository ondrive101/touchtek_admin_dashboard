import Main from "./components/main";
import { getServerSession } from "next-auth";
import { getSupplierList } from "@/action/account/controller";
import { authOptions } from "@/lib/auth";

export default async function UserPage({ params }) {
  const session = await getServerSession(authOptions);
  const suppliersList = await getSupplierList(session);
  return (
    <div>
      <Main list={suppliersList?.data} session={session}/>
    </div>
  );
}
