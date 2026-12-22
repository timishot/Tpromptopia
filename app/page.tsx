import Desk from "@/components/Desk";
import { everything } from "@/lib/store";

export default async function Home() {
  const entries = await everything();
  return <Desk key="home" entries={entries} start={entries[0].id} />;
}
