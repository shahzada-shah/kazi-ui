# Changelog

Versions follow [semantic versioning](https://semver.org). Before 1.0, a new middle number can change how something is used.

## 0.6.0

New:

- Control room, a new group: `AnalogValue`, `TrendLine`, `AlarmList`, `EquipmentStatus`, `SetpointField`, `LadderDiagram`, `SequenceChart`, `NetworkMap`, `Procedure`, `SignalRecorder`
- Electrical, a new group: `SchematicEditor`, `DrawingViewer`, `CircuitDiagram`, `OneLineDiagram`, `Oscilloscope`, `BodePlot`, `PhasorDiagram`, `BreakerPanel`, `Pinout`, `TruthTable`, `ResistorCode`, `EngineeringInput`
- Blog, a new group: `ArticleHeader`, `PostCard`, `AuthorCard`, `ArticleFigure`, `PullQuote`, `Footnotes`, `GlossaryTerm`, `SeriesNav`, `PostArchive`, `ReadAlong`
- 27 icons for writing and blogs, such as `FeatherIcon`, `FootnoteIcon` and `ReadingTimeIcon`
- Games, a new group: `ScoreCard`, `Standings`, `InventoryGrid`, `Hotbar`, `Compass`, `TierTrack`
- `EffortSlider`: a few named stops, with a line that says what each one means
- `PriorityPicker`: bars that fill up from low to urgent
- `FigureBreakdown`: a number that opens to show how it was worked out
- `StageChart`: which stage something was in, and when it changed
- `ScoreBreakdown`: a score, and how much each part of it counts
- `YearScrubber`: a row of lines to slide through years, taller where there is more
- `CommitGraph`: commits with the lines of their branches beside them
- `StageLine`: work that goes through stages, and what was sent back
- `Coverflow`: covers that turn to the front one at a time
- `Turntable`: a record that turns while something plays, with an arm to move
- `TicketStub`: a ticket with a stub that comes off once it is used
- `SearchPreview`: how a page looks in a search, and whether its texts fit

Changed:

- Color says something now. What is live is blue, what is done is green, and six colors tell lines, slices, people and tags apart. Buttons, switches and text stay black and white. An `accent` still takes the place of the main color. For the look from before, set `--live` and `--hue-1` to `--hue-6` to your grays
- More of it moves: charts and signals draw themselves in, bars and dials rise to their value, power runs along live wires, and lists come in row by row. It waits until people can see it, stops off screen, and holds still for people who prefer less motion or with `motion="none"`
- Fields ask browsers and password managers not to fill them in, or offer anything under them, until you say what it is for. Give an `Input` an `autoComplete`, such as `email` or `current-password`, and it is filled in as before. `PaymentMethods` and `SignaturePad` have `autofill` for this. If you have a sign-in or checkout form, add these
- `Badge` has four more tones: `live`, `violet`, `teal` and `pink`
- `CircuitDiagram` has `live`, for the parts with current in them
- The groups have a clearer order: what every app needs, then bigger features, then what is made for one field. Some components moved to the group people look for them in. Nothing in your code changes.

Fixed:

- What slides along behind a row, a pop-up or a drawing stays in place when the page around it is drawn larger or smaller with `zoom`
- A `Button` that is busy keeps its name for screen readers
- `Bracket` and `TraceWaterfall` scroll sideways with the arrow keys where there is little room
- Small counts on `Tabs`, the keys of `Kbd` and a `ChatBubble` that was not sent are easier to read

## 0.5.0

New:

- Three named looks: Sheer, like clear glass. Girder, with hard edges. Hearth, soft and warm. Import `kazi-ui/looks.css` and put `data-look` on the page, or `look({ name: "hearth" })` on a part of it. Each has light and dark, and without a name nothing changes

Changed:

- `variant="duotone"` and `tone` stay in this version after all. They leave in a later one, and that changelog will say so first

## 0.4.4

Fixed:

- The README lists the groups of components as a plain list instead of a table. Nothing in the code changed

## 0.4.3

Fixed:

- The Homepage link on npm opens kaziui.com, where every component runs. Nothing in the code changed

## 0.4.2

Going away:

- Icons: `variant="duotone"`, and `tone` in `createIcon`, leave this package in 0.5.0. Both still work in 0.4. Use `outline` or `solid`, and the icons keep their size, color and place

## 0.4.1

Fixed:

- Popovers, dropdowns, tooltips and dialogs fade out in Safari and Firefox too, where they were gone at once
- Menubar, Account Menu, Share Button, Model Picker and Radial Menu fade out when they close, in every browser
- Popover, Account Menu, Share Button and Model Picker close in Safari when you press their button again
- Calendar: an iPhone no longer zooms in when you tap the field to type a date
- Artifact Viewer: `height` holds in every browser

## 0.4.0

New components:

- Actions: Speed Dial, Clipboard, Command Palette, Toolbar, Menubar, Slide to Confirm, Back to Top, Inline Edit, Theme Switch, Shortcut Recorder, Radial Menu, Selection Toolbar, Confirm Popover, Expandable Action Bar, Follow Button and Share Button
- Forms: Editor, File Input, Range Slider, Rating, One-Time Code, Tag Input, Form, Color Picker, Signature Pad, Wheel Picker, Password Strength, Secret Field, Filter Chips, Choice Tiles, Transfer List, Input Group, Fieldset, Currency Input, Scrub Input, Mention Input, Power Search, List Input, Ruler Slider, Avatar Upload, Promo Code Input, Checkbox Group, Swatch Picker, Size Picker, Rotary Dial, Slash Menu, OAuth Buttons, Aspect Ratio Picker, Survey and Field
- Date and time: Timepicker, Scheduler, Availability Editor, Countdown, Date Time Picker, Duration Picker, Subscription Calendar and Booking Picker
- Navigation: Navbar, Sidebar, Bottom Navigation, Mega Menu, Breadcrumb, Pagination, Footer, Stepper, Tree View, Dock, Anchor Navigation, Skip Link, Subnav, Account Menu and Workspace Switcher
- Overlays: Popover, Live Status Pill, Notification Center, Tour, Cookie Consent, Info Tip and Dialog Stack
- Feedback: Alert, Banner, Spinner, Skeleton, Empty State, Loader and Pull to Refresh
- Data: List Group, Table, Timeline, Typography, QR Code, Kbd, Chart, Stat, Code Block, Kanban Board, Roadmap, Sortable List, Tree Table, Heatmap Calendar, Gauge, Sparkline, Uptime Bars, Meter Group, Timestamp, Timer, Bar List, Activity Rings, Plan Matrix, Onboarding Checklist, Autosave Status, Expandable Text, Link Preview, Data Toolbar, Gantt Chart and Pinned List
- Layout: Card, Jumbotron, Scroll Area, Resizable Panels, Aspect Ratio, Direction, App Shell, Surface, Scroll Shadow, Overflow List, Visually Hidden, Frame and Bento Grid
- Media: Carousel, Gallery, Video, Device Mockup, Before and After, Audio Player, Audio Trimmer, Image Cropper, Stories, Voice Recorder, Image Zoom, Image Hotspots, Step Player, Inpaint Brush, Style Presets, Image References and Media Details
- Motion: Animated Number, Text Reveal, Page Transition, Marquee, Scroll Reveal, Reading Highlight, Presence and Text Swap
- Touch: Swipeable Row and Swipe Deck
- Chat: Chat Bubble, Prompt Composer, Streaming Text, Reasoning Trace, Tool Call, Citations, Approval Card, Agent Task List, Context Meter, Message Scroller, Conversation, Search Trail, Generation Placeholder, Message Actions and Suggestion Chips
- Pickers: Emoji Picker, Seat Picker and Icon Picker
- Files and polls: Attachment, Chat History, Trace Waterfall, Bracket, Poll, Feedback, Scroll Progress, Preview Rail, Folder Preview and File Preview
- Collaboration: Comment Thread, Share Access and Presence Stack
- Code: Markdown, Code Diff, JSON Viewer, Terminal, Logs Explorer and Property Inspector
- Agents: Model Picker, Prompt Library, Run Controls, Decision Matrix, Workflow Graph, Memory Panel, PII Redaction, Token Budget, Branch Switcher, Agent Picker, Agent Plan, Artifact Viewer, Multi-Agent Timeline, Browser Agent View, Variations Grid, Job Queue, Usage Quota, Error Retry, Motion Grid, Suggestion Banner, Approvals Inbox, Agent Fleet, Research Report and Meeting Notes
- Settings: Active Sessions, Page Header, Activity Feed, API Key Manager, Environment Variables, Webhooks, Notification Preferences, Permissions Matrix, Import Wizard, Two-Factor Setup, Help Panel, Feedback Board, Pivot Table, Code Review, Goal Tracker, People Directory, Knowledge Sources, Evaluation Results, Answer Comparison, Scheduled Runs, Tool Connections, Document Fields, Draft Review, Handoff Card, Checkpoints, Autonomy Control, Connection Picker, Feature Flags, Audit Log and Agent Settings
- Commerce: Price Display, Cart Summary, Payment Methods, Invoice Card, Changelog Feed, Leaderboard, Logo Wall, Clock, Infinite Scroll, Map View, Order History, Wishlist and Shipping Calculator

Changed:

- Input: `stepper` adds a minus and a plus to a number
- Icons: 48 new ones, for code, writing, charts, AI, work steps and layout, so there are 333
- Icons: `duotone` puts a quiet fill behind the lines, `strokeWidth` takes a number, and `rotate` and `flip` turn and mirror
- Icons: four that move, from `kazi-ui/icons/animated`: a check, a refresh, a menu and a bell
- Icons: `DynamicIcon` and `iconRegistry`, from `kazi-ui/icons/dynamic`, for names that come from data
- Card, Popover, Dialog and Accordion: `smooth` follows the height of what is inside, in one calm move
- Menus, popovers and lists grow from the button that opened them
- Skeleton: fades into the real thing, and its height glides along
- Tag Input and Filter Chips: the others close the gap when one goes
- Input: what is cleared fades away
- Animated Number: `change="fade"` for numbers that change often
- Buttons with two icons, such as play and pause, turn one into the other
- Description List: `variant="grid"` lines up keys and values, and a row can be copied or lead somewhere
- Chart: `dots` puts a dot at every number, read with the pointer or the arrow keys, and `backdrop` puts a fine grid or a field of dots behind it
- Icons: a `thin` weight, `corners="sharp"`, `absoluteStrokeWidth`, and `mirrored`
- Icons: `IconProvider` sets the size, the weight and the corners for all icons inside it
- Icons: `createIcon` makes one of your own that takes the same props
- Icons: `kazi-ui/icons/meta` holds the name, the group and other words of every icon, to search in
- Icons: arrows and others that point along a line now turn around by themselves where text runs from right to left. If you turned them yourself, take that out, or set `mirrored={false}`
- List Group and Sidebar: one quiet surface glides from row to row under the pointer
- Dialog: `enterMotion="expand"` grows it out of the button that opened it
- Tabs: fade where there is more of them, and `arrows` adds a button at each side
- Navbar: `variant="floating"`, `sticky` with a line that only comes once something is under it, an `announcement` over it, and a place or a button for your search
- Calendar: `variant="strip"` shows one week, and opens into its month
- Notification Center: `NotificationBell` opens it, and says how many are new
- Avatar: a person without a picture gets one flat shade, by the name
- Agent Fleet and Agent Picker: an agent without an icon shows its initials

Fixed:

- Without Tailwind, a Badge on a button, a Popover, a Tour, a Selection Toolbar, a Sortable List and a few others lost a part of their look. The number now sits on its button again, and words for screen readers are out of sight
- Navbar: with little room the search gives way, and never lies over a link

## 0.3.0

- A sharper look for the everyday components: thin borders that catch the light, panels set in a frame, and exact numbers in a mono face
- Input and Textarea: a line runs along the field you step into, and fixed text such as `https://` has a part of its own
- Radio Group: the line around the old card travels to the new one
- Dialog: the buttons sit on the frame, with `note` for a few words across from them
- Toast: a hairline shows how long a message stays
- Tooltip: keys are drawn as they are on a keyboard
- Avatar: without a picture, each name has a shade of its own

## 0.2.0

- Buttons: Button, Button Group, Close Button, Toggle Button, Toggle Button Group and Reaction Button
- Forms: Input, Textarea, Checkbox, Radio Group and Switch
- Structure: Tabs, Accordion, Dialog and Tooltip
- Feedback: Avatar, Badge, Progress and Toast
- Flock: thousands of points that gather into a shape, and can show how far something is. Always on dark
- The red of an error is easier to read on a dark page that brings no colors of its own
- Icons: 285 of our own, from `kazi-ui/icons`, as outline or solid, in any size and three weights. An app only loads the ones it uses

## 0.1.1

- Calendar: days of the months next to it are easier to read
- Calendar: the button in the field says the day its icon shows, for voice control

## 0.1.0

- Thinking Orbs
- Swell
- Calendar
- Dropdown
- Calendar and Dropdown run on React Aria, for keyboards and screen readers
- The foundation they share, as `theme.css` for Tailwind CSS 4 and `variables.css` for everything else
