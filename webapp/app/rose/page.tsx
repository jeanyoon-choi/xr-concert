import type { Metadata } from "next";
import ExperimentNavigation from "@/components/navigation";
import { getNavigationItems } from "@/components/navigation/experiments";

export const metadata: Metadata = { title: "rose" };

export default function RoseIndexPage() {
  return <ExperimentNavigation experiments={getNavigationItems("rose")} scope="rose" />;
}
