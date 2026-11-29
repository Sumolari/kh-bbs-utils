import Link from "next/link";
import { type ComponentProps, useSyncExternalStore } from "react";

// The controls that change the query string are links, so a click always opens the right URL, also
// before hydration or without JavaScript. After hydration, a click only adds a history entry:
// Next.js gives the new URL to useSearchParams, and the page renders again with the data that it
// already has. A Link navigation would request the page from the server, because the page renders
// for each request.
// Next.js starts to watch history.pushState in an effect after hydration. React runs the effects
// before the next render, so a link that renders as hydrated always comes after that effect. Until
// then, Link does its usual navigation, which is slower but correct.

function subscribeToNothing() {
  return () => {};
}

/** False in the server HTML and during hydration, true after. */
export function useHydrated() {
  return useSyncExternalStore(
    subscribeToNothing,
    () => true,
    () => false,
  );
}

/**
 * A link to the same page with another query string, with the role tab, radio or checkbox. As on
 * those native controls, Space activates it when the key goes up, so a held key clicks only once.
 */
export function QueryLink({
  href,
  onKeyDown,
  ...props
}: Omit<ComponentProps<typeof Link>, "href" | "prefetch" | "onNavigate"> & {
  href: string;
}) {
  const hydrated = useHydrated();
  return (
    <Link
      {...props}
      href={href}
      prefetch={false}
      onKeyDown={(event) => {
        // Space scrolls the page by default.
        if (event.key === " ") event.preventDefault();
        onKeyDown?.(event);
      }}
      onKeyUp={(event) => {
        if (event.key === " ") event.currentTarget.click();
      }}
      onNavigate={
        hydrated
          ? (event) => {
              event.preventDefault();
              window.history.pushState(null, "", href);
            }
          : undefined
      }
    />
  );
}
