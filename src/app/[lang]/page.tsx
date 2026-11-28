import { Suspense } from "react";
import { PageLayout } from "../layout/page-layout";
import { MeldApp, MeldAppFallback } from "../meld/meld-app";

export default function Page() {
  return (
    <PageLayout>
      <Suspense fallback={<MeldAppFallback />}>
        <MeldApp />
      </Suspense>
    </PageLayout>
  );
}
