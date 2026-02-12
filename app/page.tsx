import Dashboard from "@/components/Dashboard";
import type { WfoData } from "@/lib/types";
import runsData from "@/data/runs.json";

export default function Home() {
  return <Dashboard data={runsData as WfoData} />;
}
