import { type NextRequest, NextResponse } from "next/server";
import { DEFAULT_LANGUAGE, isLanguage, type Language } from "./i18n";

function detectLanguage(acceptLanguage: string | null): Language {
  const candidates = (acceptLanguage ?? "")
    .split(",")
    .map((entry) => {
      const [tag, ...params] = entry.trim().split(";");
      const q = params.find((param) => param.trim().startsWith("q="));
      return {
        language: tag.split("-")[0].toLowerCase(),
        quality: q ? Number(q.trim().slice(2)) : 1,
      };
    })
    .filter(({ quality }) => quality > 0)
    .sort((a, b) => b.quality - a.quality);

  return (candidates.find(({ language }) => isLanguage(language))?.language ??
    DEFAULT_LANGUAGE) as Language;
}

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const [, firstSegment] = pathname.split("/");
  if (isLanguage(firstSegment)) return NextResponse.next();

  const url = request.nextUrl.clone();
  url.pathname = `/${detectLanguage(request.headers.get("accept-language"))}${pathname}`;
  return NextResponse.redirect(url);
}

export const config = {
  matcher: ["/((?!_next|api|.*\\..*).*)"],
};
