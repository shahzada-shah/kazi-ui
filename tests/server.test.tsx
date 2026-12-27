/// <reference types="vite/client" />
// @vitest-environment node
import type { ComponentType } from "react";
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
import { Alert } from "@/components/ui/alert";
import { Banner } from "@/components/ui/banner";
import { Breadcrumb } from "@/components/ui/breadcrumb";
import { Card } from "@/components/ui/card";
import { Clipboard } from "@/components/ui/clipboard";
import { Kbd } from "@/components/ui/kbd";
import { ListGroup } from "@/components/ui/list-group";
import { Pagination } from "@/components/ui/pagination";
import { Skeleton } from "@/components/ui/skeleton";
import { Spinner } from "@/components/ui/spinner";
import { Heading } from "@/components/ui/typography";
import { BottomNavigation } from "@/components/ui/bottom-navigation";
import { Carousel } from "@/components/ui/carousel";
import { Chart } from "@/components/ui/chart";
import { ChatBubble } from "@/components/ui/chat-bubble";
import { DeviceMockup } from "@/components/ui/device-mockup";
import { Editor } from "@/components/ui/editor";
import { FileInput } from "@/components/ui/file-input";
import { Footer } from "@/components/ui/footer";
import { Gallery } from "@/components/ui/gallery";
import { Jumbotron } from "@/components/ui/jumbotron";
import { MegaMenu } from "@/components/ui/mega-menu";
import { Navbar } from "@/components/ui/navbar";
import { Popover } from "@/components/ui/popover";
import { QrCode } from "@/components/ui/qr-code";
import { RangeSlider } from "@/components/ui/range-slider";
import { Rating } from "@/components/ui/rating";
import { Sidebar } from "@/components/ui/sidebar";
import { SpeedDial } from "@/components/ui/speed-dial";
import { Stepper } from "@/components/ui/stepper";
import { Table } from "@/components/ui/table";
import { Timeline } from "@/components/ui/timeline";
import { Timepicker } from "@/components/ui/timepicker";
import { Video } from "@/components/ui/video";
import { BackToTop } from "@/components/ui/back-to-top";
import { CommandPalette } from "@/components/ui/command-palette";
import { InlineEdit } from "@/components/ui/inline-edit";
import { Menubar } from "@/components/ui/menubar";
import { SlideToConfirm } from "@/components/ui/slide-to-confirm";
import { Toolbar } from "@/components/ui/toolbar";
import { OneTimeCode } from "@/components/ui/one-time-code";
import { TagInput } from "@/components/ui/tag-input";
import { Form } from "@/components/ui/form";
import { ColorPicker } from "@/components/ui/color-picker";
import { SignaturePad } from "@/components/ui/signature-pad";
import { WheelPicker } from "@/components/ui/wheel-picker";
import { PasswordStrength } from "@/components/ui/password-strength";
import { SecretField } from "@/components/ui/secret-field";
import { FilterChips } from "@/components/ui/filter-chips";
import { ChoiceTiles } from "@/components/ui/choice-tiles";
import { TransferList } from "@/components/ui/transfer-list";
import { Scheduler } from "@/components/ui/scheduler";
import { AvailabilityEditor } from "@/components/ui/availability-editor";
import { Countdown } from "@/components/ui/countdown";
import { AnchorNavigation } from "@/components/ui/anchor-navigation";
import { Dock } from "@/components/ui/dock";
import { SkipLink } from "@/components/ui/skip-link";
import { TreeView } from "@/components/ui/tree-view";
import { LiveStatusPill } from "@/components/ui/live-status-pill";
import { NotificationCenter } from "@/components/ui/notification-center";
import { Tour } from "@/components/ui/tour";
import { serverSuite } from "./suites/server";

/** Every one on its own, without a prop, so a new one is never left out. */
const every = Object.entries(
  import.meta.glob<Record<string, ComponentType>>("../src/components/ui/*.tsx", { eager: true }),
).flatMap(([file, all]) =>
  Object.entries(all as Record<string, ComponentType>).flatMap(([name, One]) =>
    !file.endsWith("toast.tsx") && file.endsWith(`/${name.replace(/(?<=.)[A-Z]/g, "-$&").toLowerCase()}.tsx`)
      ? [<One key={`${file} ${name}`} />]
      : [],
  ),
);

serverSuite([
  ...every,
  ...(["card", "plain", "field"] as const).flatMap((variant) => [
    <Calendar key={variant} variant={variant} />,
    <Calendar key={`${variant} range`} variant={variant} mode="range" />,
  ]),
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
  <AvatarGroup key="avatars" total={9}>
    <Avatar name="A B" />
  </AvatarGroup>,
  <Badge key="badge" count={3} />,
  <Checkbox key="checkbox" label="Yes" />,
  <RadioGroup key="radio" items={["One"]} />,
  <Switch key="switch" label="On" />,
  <Textarea key="textarea" label="Note" />,
  <Tooltip key="tooltip" text="Bold">
    <button>B</button>
  </Tooltip>,
  <Dialog key="dialog" title="Hello" defaultOpen />,
  <Input key="input" label="Name" />,
  <Progress key="progress" value={0.4} label="Upload" />,
  <Progress key="ring" variant="ring" />,
  <Tabs key="tabs" items={["One"]} />,
  <Toaster key="toaster" />,
  <Alert key="alert" title="Hello" />,
  <Banner key="banner">Hello</Banner>,
  <Breadcrumb key="breadcrumb" items={["A", "B", "C", "D", "E"].map((label) => ({ label, href: "#" }))} />,
  <Card key="card" title="One" href="#" footer="Two" />,
  <Clipboard key="clipboard" value="One" />,
  <Kbd key="kbd" keys="⌘K" />,
  <ListGroup key="list-group" items={[{ label: "One" }]} />,
  <Pagination key="pagination" pages={9} />,
  <Skeleton key="skeleton" />,
  <Spinner key="spinner" />,
  <Heading key="heading">One</Heading>,
  <BottomNavigation key="bottom-navigation" items={[{ label: "Home", icon: "h" }]} />,
  <Carousel key="carousel" label="One" />,
  <Chart key="chart" labels={["a", "b"]} series={[{ name: "One", values: [1, 2] }]} />,
  <ChatBubble key="chat-bubble" time="09:00" />,
  <DeviceMockup key="device-mockup" />,
  <Editor key="editor" label="One" defaultValue="<p>One</p>" />,
  <FileInput key="file-input" label="One" />,
  <Footer key="footer" copyright="One" />,
  <Gallery key="gallery" items={[{ src: "/a.png", alt: "One" }]} />,
  <Jumbotron key="jumbotron" title="One" />,
  <MegaMenu key="mega-menu" />,
  <Navbar key="navbar" items={[{ label: "One", href: "#" }]} />,
  <Popover key="popover" title="One" />,
  <QrCode key="qr-code" value="One" />,
  <RangeSlider key="range-slider" label="One" />,
  <Rating key="rating" />,
  <Sidebar key="sidebar" groups={[{ items: [{ label: "One", href: "#" }] }]} />,
  <SpeedDial key="speed-dial" />,
  <Stepper key="stepper" steps={["One"]} />,
  <Table key="table" columns={[{ key: "a", name: "A" }]} />,
  <Timeline key="timeline" items={[{ title: "One" }]} />,
  <Timepicker key="timepicker" defaultValue="09:30" />,
  <Video key="video" label="One" />,
  <BackToTop key="back-to-top" />,
  <CommandPalette key="command-palette" items={[{ label: "One" }]} />,
  <InlineEdit key="inline-edit" defaultValue="One" />,
  <Menubar key="menubar" menus={[{ label: "File", items: [{ label: "New" }] }]} />,
  <SlideToConfirm key="slide" />,
  <Toolbar key="toolbar" />,
  <OneTimeCode key="code" />,
  <TagInput key="tags" defaultValue={["One"]} />,
  <Form key="form" />,
  <ColorPicker key="color" />,
  <SignaturePad key="signature" />,
  <WheelPicker key="wheel" items={["One", "Two"]} />,
  <PasswordStrength key="strength" value="harbor" />,
  <SecretField key="secret" value="harbor-key" />,
  <FilterChips key="chips" items={["One"]} />,
  <ChoiceTiles key="tiles" items={[{ title: "One" }]} />,
  <TransferList key="transfer" items={["One"]} />,
  <Scheduler
    key="scheduler"
    events={[{ id: "1", title: "One", start: "2026-06-24T09:00", end: "2026-06-24T10:00" }]}
  />,
  <Scheduler key="scheduler-day" view="day" defaultDate="2026-06-24" />,
  <AvailabilityEditor key="availability" defaultValue={{ 1: [{ from: "09:00", to: "17:00" }] }} />,
  <Countdown key="countdown" to="2026-06-24T09:20:00Z" />,
  <AnchorNavigation key="anchors" items={[{ label: "One", href: "#one" }]} />,
  <Dock key="dock" items={[{ label: "One", count: 2 }]} />,
  <SkipLink key="skip" />,
  <TreeView key="tree" items={[{ label: "One", items: [{ label: "Two" }] }]} defaultExpanded={["One"]} />,
  <LiveStatusPill key="pill" defaultOpen>
    One
  </LiveStatusPill>,
  <NotificationCenter key="notices" items={[{ id: "1", title: "One", time: "2026-06-24T09:20", unread: true }]} />,
  <Tour key="tour" defaultOpen steps={[{ title: "One" }]} />,
]);
