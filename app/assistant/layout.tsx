import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "How the assistant is tested",
  description: "The test set behind the 'Ask about Recep' assistant: facts, lists, questions the site cannot answer, prompt injection and language, scored by rules.",
};

export default function AssistantLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
