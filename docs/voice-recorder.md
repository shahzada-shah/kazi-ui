# Voice Recorder

Records a voice message with a live waveform.

<picture><source media="(prefers-color-scheme: dark)" srcset="../.github/media/voice-recorder-dark.png"><img src="../.github/media/voice-recorder-light.png" alt="Voice Recorder" width="560"></picture>

- Start, pause, go on, stop and throw away
- Bars that follow the voice, and words in their place for less motion
- Says what to do when the microphone is blocked or missing
- Lets go of the microphone at once when it is done
- Nothing leaves the page: your app gets the sound

## When to use it

- **Use it when:** Speaking is quicker than typing.
- **Use something else when:** People have a recording already. Use File Input.

## Usage

```tsx
"use client";

import { VoiceRecorder } from "kazi-ui";

export function Example() {
  return (
    <VoiceRecorder
      maxSeconds={120}
      onRecorded={({ blob, seconds }) => console.log(blob.type, seconds)}
    />
  );
}
```

## Examples

### Without a frame

Inside of something that has one.

```tsx
<VoiceRecorder variant="plain" label="Note for the crew" />
```

## Props

| Name | Type | Default | What it does |
| --- | --- | --- | --- |
| `onRecorded` | `(recording: VoiceRecording) => void` |  | Runs with the sound once someone stops. Your app decides where it goes. |
| `onDiscard` | `() => void` |  | Runs when someone throws it away. |
| `onStateChange` | `(state: VoiceState) => void` |  | Runs each time it changes, such as from ready to recording. |
| `maxSeconds` | `number` |  | Stops by itself after this many seconds. |
| `label` | `string` | `"Voice recorder"` | What is recorded, for screen readers. |
| `variant` | `"card" \| "plain"` | `"card"` | A panel with a line around it, or only the row. |
| `disabled` | `boolean` | `false` | Off: it can be seen, and not used. |
| `labels` | `Partial<typeof words>` |  | The words it uses. |
| `accent` | `"blue" \| "violet" \| "pink" \| "orange" \| "green" \| "teal" \| HexColor` |  | The main color: a named one, or any six-digit hex color. A mid tone is deepened until white text reads on it. |
| `theme` | `"light" \| "dark"` |  | Light or dark, whatever the page around it is. |
| `motion` | `"none" \| "press" \| "lift" \| "bounce" \| "shine"` |  | How it moves. All of it stops for people who ask their device for less movement. |
| `corners` | `"pill" \| "rounded" \| "square"` |  | The shape of the corners. |

Also takes everything a `<div>` does.

[Back to the docs](README.md)
