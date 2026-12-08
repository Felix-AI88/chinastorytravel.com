import { LegalPage } from "@/components/site/LegalPage";
import { privacyPolicy } from "@/content/legal";
import { getSiteConfig } from "@/lib/settings";
import { pageMeta } from "@/lib/seo";

export const revalidate = 300;
export const metadata = pageMeta({ title: "Privacy & Cookie Policy", description: "How we collect, use and protect your personal information.", path: "/privacy-policy" });

export default async function Page() {
  const s = await getSiteConfig();
  return <LegalPage title="Privacy & Cookie Policy" body={privacyPolicy(s)} reviewed={s.legalPagesReviewed} />;
}
