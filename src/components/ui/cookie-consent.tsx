"use client";

import { ConsentBase, type ConsentBaseProps, type ConsentCategory, type ConsentChoice } from "./parts/consent-base";

export type { ConsentCategory, ConsentChoice };
export type CookieConsentProps = ConsentBaseProps;

/** Asks what people agree to, with yes and no side by side. */
export function CookieConsent(props: CookieConsentProps) {
  return <ConsentBase {...props} />;
}
