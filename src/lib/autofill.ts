/**
 * Keeps browsers and password managers out of a field: no saved values, no offers under it. That is how every field
 * starts. Give one an `autoComplete`, such as `email` or `current-password`, and it is filled in as usual.
 */
export const autofill = (autoComplete?: string) =>
  autoComplete && autoComplete !== "off"
    ? { autoComplete }
    : {
        autoComplete: "off",
        "data-1p-ignore": "",
        "data-bwignore": "",
        "data-lpignore": "true",
        "data-protonpass-ignore": "",
        "data-form-type": "other",
      };
