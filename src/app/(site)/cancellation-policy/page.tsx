import { LegalPage } from "@/components/site/LegalPage";
import { cancellationPolicy } from "@/content/legal";
import { getBusinessSettings, getSiteConfig } from "@/lib/settings";
import { pageMeta } from "@/lib/seo";

export const revalidate = 300;
export const metadata = pageMeta({ title: "Cancellation & Refund Policy", description: "Our cancellation, change and refund terms.", path: "/cancellation-policy" });

export default async function Page() {
  const [s, b] = await Promise.all([getSiteConfig(), getBusinessSettings()]);
  return <LegalPage title="Cancellation & Refund Policy" body={cancellationPolicy(s, b)} reviewed={s.legalPagesReviewed} />;
}
