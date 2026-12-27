# Two-Factor Setup

Sets up two-step sign-in with a QR code and backup codes.

<picture><source media="(prefers-color-scheme: dark)" srcset="../.github/media/two-factor-setup-dark.png"><img src="../.github/media/two-factor-setup-light.png" alt="Two-Factor Setup" width="560"></picture>

- A code to scan, or a key to type
- Goes on by itself once six digits are in
- Backup codes to copy or to download
- Waits until people say that they kept them

## When to use it

- **Use it when:** People add a phone or an app that makes codes to their account.
- **Use something else when:** They only write a code to sign in. Use One-Time Code.

## Usage

```tsx
"use client";

import { TwoFactorSetup } from "kazi-ui";

export function Example() {
  return (
    <TwoFactorSetup
      address="otpauth://totp/Harbor:ines@example.com?secret=JBSWY3DPEHPK3PXP&issuer=Harbor"
      manualKey="JBSWY3DPEHPK3PXP"
      backupCodes={[
        "4821-9037",
        "1175-6620",
        "9034-2218",
        "5561-7093",
        "2840-1956",
        "7719-3304",
      ]}
      onVerify={async (code) => code === "123456"}
      onDone={() => console.log("On")}
    />
  );
}
```

## Examples

### Without backup codes

It ends after the code.

```tsx
<TwoFactorSetup
  title="Add your phone"
  description=""
  address="otpauth://totp/Harbor:sam@example.com?secret=JBSWY3DPEHPK3PXP"
  onVerify={(code) => code !== "000000"}
/>
```

## Props

| Name | Type | Default | What it does |
| --- | --- | --- | --- |
| `title` | `ReactNode` |  | What stands over it. |
| `description` | `ReactNode` |  | A line under the title. |
| `variant` | `"card" \| "plain"` |  | A panel with a line around it, or without one for inside a Dialog. |
| `address` | `string` |  | What the code to scan holds: the `otpauth://` address your server made. |
| `manualKey` | `string` |  | The same as letters, for people who cannot scan. |
| `onVerify` | `(code: string) => boolean \| void \| Promise<boolean \| void>` |  | Runs with the six digits. Give back false, or fail, when they are wrong. |
| `backupCodes` | `readonly string[]` |  | The codes that work when the phone is lost. Each works once. |
| `fileName` | `string` |  | The name of the file with those codes. |
| `onDone` | `() => void` |  | Runs once people have kept the codes. |
| `accent` | `"blue" \| "violet" \| "pink" \| "orange" \| "green" \| "teal" \| HexColor` |  | The main color: a named one, or any six-digit hex color. A mid tone is deepened until white text reads on it. |
| `theme` | `"light" \| "dark"` |  | Light or dark, whatever the page around it is. |
| `motion` | `"none" \| "press" \| "lift" \| "bounce" \| "shine"` |  | How it moves. All of it stops for people who ask their device for less movement. |
| `corners` | `"pill" \| "rounded" \| "square"` |  | The shape of the corners. |

Also takes everything a `<section>` does.

[Back to the docs](README.md)
