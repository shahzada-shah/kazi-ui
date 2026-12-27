import { render } from "@testing-library/react";
import type { ReactElement } from "react";
import { expect, test } from "vitest";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ConfirmPopover } from "@/components/ui/confirm-popover";
import { DateTimePicker } from "@/components/ui/date-time-picker";
import { FollowButton } from "@/components/ui/follow-button";
import { MegaMenu } from "@/components/ui/mega-menu";
import { Navbar } from "@/components/ui/navbar";
import { NotificationBell } from "@/components/ui/notification-center";
import { Popover } from "@/components/ui/popover";
import { SelectionToolbar } from "@/components/ui/selection-toolbar";
import { ShareButton } from "@/components/ui/share-button";
import { SuggestionBanner } from "@/components/ui/suggestion-banner";
import { TagInput } from "@/components/ui/tag-input";
import { Timepicker } from "@/components/ui/timepicker";
import { Tooltip } from "@/components/ui/tooltip";

// The ready-made styles only reach what stands in a part marked data-kazi. Anything around it would be bare.
test.each<[string, ReactElement]>([
  ["a badge on a button", <Badge key="" count={3} on={<Button>Inbox</Button>} />],
  ["a bell", <NotificationBell key="" count={3} />],
  [
    "a bell that opens",
    <NotificationBell key="" count={3}>
      News
    </NotificationBell>,
  ],
  [
    "a popover",
    <Popover key="" content="Hello">
      <Button>Open</Button>
    </Popover>,
  ],
  [
    "a tooltip",
    <Tooltip key="" text="Hello">
      <Button>Open</Button>
    </Tooltip>,
  ],
  [
    "a question",
    <ConfirmPopover key="" title="Sure?" onConfirm={() => {}}>
      <Button>Remove</Button>
    </ConfirmPopover>,
  ],
  ["a share button", <ShareButton key="" title="Harbor" url="https://ferries.example" />],
  ["a follow button", <FollowButton key="" />],
  [
    "a mega menu",
    <MegaMenu key="" label="Trips" groups={[{ label: "Boats", items: [{ label: "Heron", href: "#" }] }]} />,
  ],
  ["tags", <TagInput key="" label="Piers" defaultValue={["West"]} />],
  ["a time", <Timepicker key="" label="Leaves" />],
  ["a day and a time", <DateTimePicker key="" label="Leaves" />],
  ["a suggestion", <SuggestionBanner key="" title="Shorter" />],
  ["what is selected", <SelectionToolbar key="" count={2} actions={[{ label: "Move", onPress: () => {} }]} />],
  [
    "a bar that stays, with news",
    <Navbar key="" sticky announcement="News" items={[{ label: "Trips", href: "#" }]} search={<span>Search</span>} />,
  ],
])("%s keeps its look without Tailwind", (_, element) => {
  const { container } = render(element);
  const bare = [...container.querySelectorAll("[class]")].filter(
    (part) => part.getAttribute("class") && !part.closest("[data-kazi]"),
  );
  expect(bare.map((part) => part.getAttribute("class"))).toEqual([]);
});
