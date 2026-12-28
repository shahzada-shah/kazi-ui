import type { LookName } from "./look";

/** The look every component starts with, and the three with a name. Their colors and corners are in src/theme/looks.css. */
export const looks: { id: "" | LookName; name: string; summary: string }[] = [
  {
    id: "",
    name: "Kazi",
    summary: "Black and white with fine lines, and color where it says something. What you get without choosing.",
  },
  { id: "sheer", name: "Sheer", summary: "Clear glass. Panels let the page through, and catch the light at the top." },
  { id: "girder", name: "Girder", summary: "Hard edges. Square corners, full lines, and buttons set like code." },
  { id: "hearth", name: "Hearth", summary: "Soft and warm. Paper by day and embers by night, with rounder corners." },
];

export type LookId = (typeof looks)[number]["id"];
