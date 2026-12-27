"use client";

import { PeopleBase, type PeopleBaseProps } from "./parts/people-base";

export type PeopleDirectoryProps = PeopleBaseProps;

/** Who works here, to find by name, by what they do, or by team. */
export function PeopleDirectory(props: PeopleDirectoryProps) {
  return <PeopleBase {...props} />;
}
