import { LegalPage } from "@/components/site/LegalPage";
import { terms } from "@/content/legal";
import { getBusinessSettings, getSiteConfig } from "@/lib/settings";
import { pageMeta } from "@/lib/seo";

export const revalidate = 300;
export const metadata = pageMeta({ title: "Terms & Conditions", description: "Booking terms and conditions.", path: "/terms" });

export default async function Page() {
  const [s, b] = await Promise.all([getSiteConfig(), getBusinessSettings()]);
  return <LegalPage title="Terms & Conditions" body={terms(s, b)} reviewed={s.legalPagesReviewed} />;
}
