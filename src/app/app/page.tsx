import { FlowShell } from "@/components/app/flow-shell";

export const metadata = {
  title: "Reins · Run the agent flow",
  description: "Connect, fund, mandate, and run the agentic payment demo on Sui.",
};

export default function AppPage() {
  return <FlowShell />;
}
