/** The pages to show: always as many, so nothing moves under the pointer. A gap is 0. */
export function pageList(pages: number, at: number, around: number) {
  const room = around * 2 + 5;
  if (pages <= room) return Array.from({ length: pages }, (_, index) => index + 1);
  const from = Math.max(3, Math.min(at - around, pages - around * 2 - 2));
  const middle = Array.from({ length: around * 2 + 1 }, (_, index) => from + index);
  return [1, from > 3 ? 0 : 2, ...middle, from + around * 2 < pages - 2 ? 0 : pages - 1, pages];
}
