import { VIEWS, viewSegments } from "@/meld/url-state";
import { PageLayout } from "../../layout/page-layout";
import { MeldApp } from "../../meld/meld-app";

export const dynamicParams = false;

export function generateStaticParams() {
  return VIEWS.map((view) => ({ view: viewSegments(view) }));
}

/**
 * The build writes one HTML file for each language and view, such as /es/terra/inventory. The low
 * filter is in the query, so the browser applies it after the JavaScript loads.
 */
export default function Page() {
  return (
    <PageLayout>
      <MeldApp />
    </PageLayout>
  );
}
