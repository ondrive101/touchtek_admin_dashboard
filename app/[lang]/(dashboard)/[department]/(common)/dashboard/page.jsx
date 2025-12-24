
import BreadCrumbs from "@/components/bread-crumbs";

import { HomeIcon } from "lucide-react";

const Page = async ({ params }) => {
  const { department } = params;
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
            title: "dashboad",
            href: `/${department}/dashboad`,
            isOnlyIcon: false,
            icon: <HomeIcon className="w-5 h-5" />,
          },
        ]}
      />

    </>
  );
};

export default Page;
