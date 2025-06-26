// import BreadCrumbs from "./bread-crumbs";
import { getCustomerList,getProductList,getSalesOrderList } from "@/action/crm/controller";
import BreadCrumbs from "@/components/bread-crumbs";
import Main from "./components/main";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { HomeIcon } from "lucide-react";

const DashboardPage = async () => {

  const session = await getServerSession(authOptions)
  const salesOrderList = await getSalesOrderList(session)
  console.log(salesOrderList)
  return (
    <>
    <BreadCrumbs
      values={[
        {
          title: "Home",
          href: "/crm/dashboard",
          isOnlyIcon: true,
          icon: <HomeIcon className="w-4 h-4" />,
        },
        {
          title: "Dashboard",
          href: "/crm/dashboard",
          isOnlyIcon: false,
          icon: <HomeIcon className="w-5 h-5" />,
        },
      ]}
    />
      <Main salesOrderList={salesOrderList?.data}/>
    </>
  );
};

export default DashboardPage;
