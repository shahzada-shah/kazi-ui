"use client";

import type { ReactNode } from "react";
import { store, type ToastOptions, type ToastTone } from "./parts/toast-store";
import { ToasterBase, type ToasterBaseProps } from "./parts/toaster-base";

export type { ToastOptions, ToastTone };

export type ToasterProps = ToasterBaseProps;

/** Where the messages show. Put one in your app, near the end of the page. */
export function Toaster(props: ToasterProps) {
  return <ToasterBase {...props} />;
}

/** Shows a message, from anywhere in your app. It gives back a name, to change or close it with. */
export function toast(title: ReactNode, options: ToastOptions = {}) {
  return store.add(title, options);
}

/** Closes a message, or all of them. */
export function closeToast(id?: string) {
  store.close(id);
}
