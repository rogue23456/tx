import type { Metadata } from "next";
import Dashboard from "@/components/Dashboard";

export const metadata: Metadata = {
  title: "Amazon 商机探测器",
  description: "Amazon沙特/阿联酋市场商机追踪与管理",
};

export default function Home() {
  return <Dashboard />;
}
