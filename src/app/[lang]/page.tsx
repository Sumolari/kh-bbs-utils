import { connection } from "next/server";
import { PageLayout } from "../layout/page-layout";
import { MeldApp } from "../meld/meld-app";

/**
 * The server renders the whole page for each request, with the character, tab and filters of the URL
 * and an empty inventory. The HTML is readable before the JavaScript loads; the saved inventory and
 * the controls start to work when it loads.
 */
export default async function Page() {
  await connection();
  return (
    <PageLayout>
      <MeldApp />
    </PageLayout>
  );
}
