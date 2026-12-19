import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { normaliseCompany } from "@/lib/visitLink";
import { VisitPing } from "./VisitPing";

export const metadata: Metadata = {
  robots: { index: false, follow: false },
  alternates: { canonical: "/" },
};

export default function CompanyLink({ params }: { params: { company: string } }) {
  const company = normaliseCompany(params.company);
  if (!company) redirect("/");

  return (
    <div className="container-page py-20 md:py-28">
      <VisitPing company={company} />
      {/* Without JavaScript the visitor still reaches the site; no email is sent. */}
      <noscript>
        <meta httpEquiv="refresh" content="0;url=/" />
      </noscript>
      <a href="/" className="text-muted underline">
        Recep Ulaş Uzun
      </a>
    </div>
  );
}
