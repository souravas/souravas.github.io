# /pomodoro

## Timing and state

- [main.js](main.js) schedules one timeout against `endsAt`. Display ticks may be throttled. [timer.js](timer.js) advances expired sessions even days later. Credit focus to the deadline's local date. Preserve a running or paused session's duration when settings change.
- Keep timer state in `pomodoro`, preferences in `pomodoro-settings` and cumulative daily sessions and minutes in `pomodoro-history`. Synchronize tabs via storage events. Never increment history independently per tab. Keep the timer usable without storage.
- Only a tab able to play sound may request the `pomodoro-alarm` lock. Only the holder rings. Keep the completed deadline in the storage event so a sound-ready tab can ring even if another tab advanced the timer first. [sound.js](sound.js) uses Web Audio after user interaction. There is one start sound and one chime by choice, each on or off, and three for the background. At volume 100 the chime is near full scale without clipping and the start under half that.
- A frozen phone tab cannot ring. Default Keep the screen on for devices without hover, respecting saved choices. Gate permission requests and delivery on Notifications. Android uses the service worker when `new Notification` is unavailable.

## Settings and layout

Embed the [shared picker](../../../shared/appearance/CLAUDE.md). Focus takes the theme's accent and breaks its `--break`. Keep all panels mounted across switches for event handlers and sound previews. Notifications belong under Timer.

Fit without scrolling even with the daily tally. [style.css](style.css) subtracts all other heights from `100dvh` for the dial. Check 320×640, landscape phones, the 680px and 820px height breakpoints, laptop and ultrawide. Landscape phones hide the title and put controls beside the dial. Fullscreen falls back to in-page focus.

Keep the [standalone manifest](../../../public/pomodoro.webmanifest), offline scope `/pomodoro` and countdown in the window title. Use the 192px dial icon for notifications and keep the maskable mark inside the central 80%.

- [Settings](settings.js) owns history and panels. Shortcuts can use Space and +, S and E, or be disabled, and `showKeys` in main.js names the chosen ones. The [floating timer](mini-timer.js) only reflects the main clock and routes commands to it. Keep the popup fallback for browsers without document picture-in-picture.
