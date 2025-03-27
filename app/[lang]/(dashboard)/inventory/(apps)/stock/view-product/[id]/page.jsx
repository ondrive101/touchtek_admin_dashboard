import { getProductBy_Id_Inventory} from "@/config/main.config";
import Main from "./components/product";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";

export default async function ProductViewPage({ params }) {
  const session = await getServerSession(authOptions);
  const product = await getProductBy_Id_Inventory(params.id, session)

  return (
    <div>
      <Main session={session} product={product?.data}/>
    </div>
  );
}
