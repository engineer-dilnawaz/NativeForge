import { brand } from "@/config/site";

/** Injects --brand CSS variables from config (single place to set brand color). */
export function BrandStyles() {
  const css = `
    :root {
      --brand: ${brand.color};
      --brand-foreground-light: ${brand.colorForegroundLight};
      --brand-foreground-dark: ${brand.colorForegroundDark};
    }
  `;

  return <style dangerouslySetInnerHTML={{ __html: css }} />;
}
