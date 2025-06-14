import Main from "./components/main";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";

export default async function UserPage({ params }) {
  const session = await getServerSession(authOptions);




  return (
    <div>
      <Main session={session}/>
    </div>
  );
}
