// @vitest-environment node
import { Button } from "@/components/ui/button";
import { ButtonGroup } from "@/components/ui/button-group";
import { CloseButton } from "@/components/ui/close-button";
import { ReactionButton } from "@/components/ui/reaction-button";
import { ToggleButton } from "@/components/ui/toggle-button";
import { ToggleButtonGroup } from "@/components/ui/toggle-button-group";
import { Calendar } from "@/components/ui/calendar";
import { Dropdown } from "@/components/ui/dropdown";
import { Flock } from "@/components/ui/flock";
import { Swell } from "@/components/ui/swell";
import { ThinkingOrbs } from "@/components/ui/thinking-orbs";
import { Accordion } from "@/components/ui/accordion";
import { Avatar, AvatarGroup } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { Dialog } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";
import { RadioGroup } from "@/components/ui/radio-group";
import { Switch } from "@/components/ui/switch";
import { Tabs } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { Toaster } from "@/components/ui/toast";
import { Tooltip } from "@/components/ui/tooltip";
import { serverSuite } from "./suites/server";

serverSuite([
  ...(["card", "plain", "field"] as const).flatMap((variant) => [<Calendar key={variant} variant={variant} />, <Calendar key={`${variant} range`} variant={variant} mode="range" />]),
  <Dropdown key="dropdown" items={["One"]} />,
  <Dropdown key="list" variant="plain" items={["One"]} />,
  <Swell key="swell" />,
  <Flock key="flock" />,
  <Flock key="ribbon" shape="ribbon" />,
  <ThinkingOrbs key="orbs" />,
  <Button key="button">Save</Button>,
  <ButtonGroup key="group" />,
  <CloseButton key="close" />,
  <ToggleButton key="toggle" label="Like" />,
  <ToggleButtonGroup key="toggles" items={["One"]} />,
  <ReactionButton key="reaction" count={2} />,
  <Accordion key="accordion" items={[{ title: "One", content: "Two" }]} />,
  <Avatar key="avatar" name="Noor Haddad" status="away" />,
  <AvatarGroup key="avatars" total={9}><Avatar name="A B" /></AvatarGroup>,
  <Badge key="badge" count={3} />,
  <Checkbox key="checkbox" label="Yes" />,
  <RadioGroup key="radio" items={["One"]} />,
  <Switch key="switch" label="On" />,
  <Textarea key="textarea" label="Note" />,
  <Tooltip key="tooltip" text="Bold"><button>B</button></Tooltip>,
  <Dialog key="dialog" title="Hello" defaultOpen />,
  <Input key="input" label="Name" />,
  <Progress key="progress" value={0.4} label="Upload" />,
  <Progress key="ring" variant="ring" />,
  <Tabs key="tabs" items={["One"]} />,
  <Toaster key="toaster" />,
]);
