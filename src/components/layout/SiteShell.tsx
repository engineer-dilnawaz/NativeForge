import { AnalyticsProvider } from "@/components/analytics/AnalyticsProvider";
import { BrandStyles } from "@/components/layout/BrandStyles";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { SiteHeader } from "@/components/layout/SiteHeader";

type Props = {
  children: React.ReactNode;
};

export function SiteShell({ children }: Props) {
  return (
    <>
      <BrandStyles />
      <div className="flex min-h-full flex-1 flex-col">
        <AnalyticsProvider>
          <SiteHeader />
          <div className="flex flex-1 flex-col">{children}</div>
          <SiteFooter />
        </AnalyticsProvider>
      </div>
    </>
  );
}
