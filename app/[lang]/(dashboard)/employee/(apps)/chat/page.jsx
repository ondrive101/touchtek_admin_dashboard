import Main from "./components/main"
import { getServerSession } from "next-auth";
import BreadCrumbs from "@/components/bread-crumbs";
import { authOptions } from "@/lib/auth";
import { HomeIcon } from "lucide-react";

export default async function UserPage({ params }) {
  const session = await getServerSession(authOptions);
  return (
    <div>
        <BreadCrumbs
           values={[
             {
               title: "Home",
               href: "/employee/kanban",
               isOnlyIcon: true,
               icon: <HomeIcon className="w-4 h-4" />,
             },
             {
               title: "Chat",
               href: "/employee/chat",
               isOnlyIcon: false,
               icon: <HomeIcon className="w-5 h-5" />,
             },
           ]}
         />
      <Main session={session}/>
    </div>
  );
}
