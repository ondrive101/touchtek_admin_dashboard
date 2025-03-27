import DashBoardLayoutProvider from "@/provider/dashboard.layout.provider";
import { authOptions } from "@/lib/auth";
import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import { getDictionary } from "@/app/dictionaries";
import LayoutLoader from "@/components/layout-loader";




const layout = async ({ children, params: { lang } }) => {
  const session = await getServerSession(authOptions);

  if (!session?.user?.email && !session?.user?.role==="admin") {
    redirect("/");
  }



  const trans = await getDictionary(lang);



  return (
    <DashBoardLayoutProvider trans={trans}>{children}</DashBoardLayoutProvider>
  );
};

export default layout;
