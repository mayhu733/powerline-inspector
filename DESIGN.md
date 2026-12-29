---
name: Line inspection prototype
colors:
  page: "#f0f3f5"
  card: "#ffffff"
  ink: "#0f1b3d"
  secondary-text: "#48536e"
  line: "#d3d9e2"
  field-border: "#76819a"
  quiet-fill: "#e6eaf0"
  blue: "#1f5fd6"
  blue-tint: "#e4edfd"
  red: "#c21d18"
  red-tint: "#fcebe9"
typography:
  family: "Atkinson Hyperlegible Next"
  body: 16px
  card-title: 20px
  screen-title: 22px
rounded:
  card: 20px
  control: 14px
spacing:
  screen-edge: 16px
  between-cards: 12px
---

# Design

Built for one hand, gloves and sunlight. Light theme only, because the work is outdoors.

## Color

- Blue is for buttons, links and the selected choice.
- Red is only for emergencies: the emergency contacts button, Urgent badges, and alerts that ask for a call or radio message.
- Everything else is navy, grey or white. There is no green: "sent" and "saved" are written in words.

## Type

One font at every level. It has a slashed zero, so pole numbers are easy to read. Nothing is smaller than 16px.

## Layout

- Header: emergency contacts, screen title set left, report a new problem. The back button uses the space between the first button and the title, so the title never moves.
- A strip under the header shows signal and saving state. It is hidden when there is nothing to say.
- White cards on the grey page, then the action bar (inside a job), then the three tabs.

## Parts

- Main button: blue fill. Second button: blue text on blue tint. Third: plain navy text.
- Badges: Urgent is a red fill, Fix by date has a navy outline, Low risk is a grey fill. The words carry the meaning.
- Choices: grey when off, blue when on. "Urgent" turns red when on.
- Touch targets are at least 48px, except the 44px back button.
- Sheets slide up for contacts, pictures and questions. This is the only motion apart from switches, and it is off when the phone asks for less motion.
