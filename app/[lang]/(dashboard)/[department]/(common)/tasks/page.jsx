import BreadCrumbs from "@/components/bread-crumbs";
import Main from "./components/main";
import { authOptions } from "@/lib/auth";
import { getServerSession } from "next-auth";
import { HomeIcon } from "lucide-react";
import Unauthorized from "@/components/unauthorised";


const Kanban = async ({params}) => {
  const session = await getServerSession(authOptions);
  const {department} = params;

  console.log('session', session)
  if(session?.user?.department !== department) {
    return  <Unauthorized errorCode={5632}/>
  }

  return (
    <>
      <BreadCrumbs
          values={[
            {
              title: "Home",
              href: `/${department}/dashboard`,
              isOnlyIcon: true,
              icon: <HomeIcon className="w-4 h-4" />,
            },
            {
              title: "tasks",
              href: `/${department}/tasks`,
              isOnlyIcon: false,
              icon: <HomeIcon className="w-5 h-5" />,
            },
          ]}
        />
    
    
      <Main
        session={session}
      />
    </>
  );
};

export default Kanban;
