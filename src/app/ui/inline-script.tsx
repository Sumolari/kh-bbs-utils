"use client";

import { useSyncExternalStore } from "react";

const subscribeToNothing = () => () => {};

/**
 * True on the server and while React hydrates the server HTML; false when the browser renders alone,
 * for example after a language change.
 */
function useInServerHtml() {
  return useSyncExternalStore(
    subscribeToNothing,
    () => false,
    () => true,
  );
}

/**
 * A script that runs while the browser reads the server HTML, before the JavaScript bundle. A script
 * that React renders in the browser never runs (and React reports an error), so it is only in the
 * server HTML.
 */
export function InlineScript({ code }: { code: string }) {
  const inServerHtml = useInServerHtml();
  return inServerHtml ? (
    // biome-ignore lint/security/noDangerouslySetInnerHtml: only constant scripts from this project (src/theme-script.ts).
    <script dangerouslySetInnerHTML={{ __html: code }} />
  ) : null;
}
