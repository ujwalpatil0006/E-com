import type { Metadata } from "next";

import { CompareView } from "@/components/store/compare-view";

export const metadata: Metadata = {
  title: "Compare",
  description: "Compare VELORA pieces side by side.",
};

export default function ComparePage() {
  return <CompareView />;
}
