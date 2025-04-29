import BreadCrumbs from "./bread-crumbs";
import { getCustomerList,getProductList,getSalesOrderList } from "@/action/crm/controller";
import Main from "./components/main";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";

const DashboardPage = async () => {

  const session = await getServerSession(authOptions)
  const salesOrderList = await getSalesOrderList(session)
  console.log(salesOrderList)
  return (
    <>
      <div className="flex flex-wrap mb-7">
        <div className="text-xl font-medium text-default-900 flex-1">
          Admin Dashboard
        </div>
        <div className="flex-none">
          <BreadCrumbs />
        </div>
      </div>
      <Main salesOrderList={salesOrderList?.data}/>
    </>
  );
};

export default DashboardPage;
