/** How large a file is, in the largest unit that keeps it short. */
export function fileSize(bytes: number) {
  const units = ["B", "KB", "MB", "GB"];
  const step = bytes < 1 ? 0 : Math.min(units.length - 1, Math.floor(Math.log10(bytes) / 3));
  const amount = bytes / 1000 ** step;
  return `${amount < 10 && step ? amount.toFixed(1) : Math.round(amount)} ${units[step]}`;
}

/** Whether a file is one that `accept` names. */
export const accepts = (file: File, accept?: string) =>
  !accept ||
  accept.split(",").some((each) => {
    const kind = each.trim().toLowerCase();
    return kind.startsWith(".")
      ? file.name.toLowerCase().endsWith(kind)
      : kind.endsWith("/*")
        ? file.type.startsWith(kind.slice(0, -1))
        : file.type === kind;
  });
