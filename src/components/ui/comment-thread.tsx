"use client";

import { ThreadBase, type ThreadBaseProps, type ThreadComment } from "./parts/thread-base";

export type { ThreadComment };
export type CommentThreadProps = ThreadBaseProps;

/** What people say about one thing, until it is settled. */
export function CommentThread(props: CommentThreadProps) {
  return <ThreadBase {...props} />;
}
