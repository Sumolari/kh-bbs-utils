import type { DEFAULT_LANGUAGE, resources } from "./i18n";

declare module "i18next" {
  interface CustomTypeOptions {
    enableSelector: true;
    resources: (typeof resources)[typeof DEFAULT_LANGUAGE];
  }
}
