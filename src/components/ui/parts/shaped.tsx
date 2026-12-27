/** A box with a shape of its own. What is in it fills it. */
export const shaped =
  "relative overflow-clip rounded-[min(0.75rem,var(--btn-corner))] bg-(--btn-soft) [&>*]:block [&>*]:h-full [&>*]:w-full [&>*]:object-cover";
/** A thin line over its edge, for a picture as light or dark as the page. */
export const Outline = () => (
  <span aria-hidden className="pointer-events-none absolute inset-0 rounded-[inherit] border border-(--btn-line)" />
);
