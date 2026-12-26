// @vitest-environment node
import { Calendar } from "@/components/ui/calendar";
import { Dropdown } from "@/components/ui/dropdown";
import { Swell } from "@/components/ui/swell";
import { ThinkingOrbs } from "@/components/ui/thinking-orbs";
import { serverSuite } from "./suites/server";

serverSuite([
  ...(["card", "plain", "field"] as const).flatMap((variant) => [<Calendar key={variant} variant={variant} />, <Calendar key={`${variant} range`} variant={variant} mode="range" />]),
  <Dropdown key="dropdown" items={["One"]} />,
  <Dropdown key="list" variant="plain" items={["One"]} />,
  <Swell key="swell" />,
  <ThinkingOrbs key="orbs" />,
]);
