import type { I18nResources } from "./i18n";

declare module "i18next" {
  interface CustomTypeOptions {
    enableSelector: true;
    resources: I18nResources;
  }
}
