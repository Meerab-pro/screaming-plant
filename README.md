# The Screaming Plant

One of these plants is screaming. Can you hear which one?

In 2023, scientists reported that thirsty tomato and tobacco plants make very high clicks: about 35 an hour, against about 1 for a healthy plant. People cannot hear them, and they start before the plant looks dry.

- `index.html`: the game. Listen to 3 plants, then let the computer listen to 100.
- `check.html`: a tool. Drop in a recording from an ultrasonic microphone (WAV) and it looks for plant-like clicks.
- `about.html`: the science, the sources and what is made up.

## How it works

- `js/listen.js`: clicks at random moments (a Poisson process), and the rule that decides "thirsty" or "fine" (a likelihood ratio). With 10 minutes of listening it finds 98% of thirsty plants and is wrong about 1.2% of healthy ones, in our model.
- `js/wav.js`: reads WAV files and finds very short sounds above 20 kHz. Low knocks and long tones are ignored.
- `js/gl.js`, `js/house.js`: a small WebGL 2 engine and the greenhouse. No libraries.

    node --test tests/

Only tested on made-up sounds, not real plants yet.

## Sources

[Scientific American](https://www.scientificamerican.com/article/stressed-plants-cry-and-some-animals-can-probably-hear-them/), [Cell Press release](https://phys.org/news/2023-03-stressed-emit-airborne-meter.html), study: Khait et al., Cell, 2023, doi 10.1016/j.cell.2023.03.009. We could not open the study itself, so the numbers come from the two reports.

## Who made what

Made for CrackleHacks, December 2026, by Meerab with Claude Code, an AI coding assistant. Meerab chose the idea from a short list. Claude Code suggested the ideas and wrote the code, 3D shapes, sounds, tests and text.
