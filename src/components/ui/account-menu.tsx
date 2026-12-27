"use client";

import { AccountBase, type AccountBaseProps, type AccountMenuGroup } from "./parts/account-base";

export type { AccountMenuGroup };
export type AccountMenuProps = AccountBaseProps;

export function AccountMenu(props: AccountMenuProps) {
  return <AccountBase {...props} />;
}
