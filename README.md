# Mr. Tomorrow

One prop, taken to the frame.

A process site for the animatronic host of the Fallout Ride pre-show: a 45.94 second
performance, 52 keyframes, 16 synthesised voice cues and 14 servo channels, written and
performed by a working robot.

Built for **Intro to Themed Entertainment**, Purdue, Fall 2026.

## What is in here

| Path | What it is |
| --- | --- |
| `index.html` | The whole site, one page, twelve sections |
| `assets/css/site.css` | Styling, no framework |
| `assets/js/site.js` | Cue sheet and dope sheet generated from the real animation file |
| `assets/data/survival-link-performance.json` | The animation the robot actually plays |
| `assets/data/performance-stats.json` | Derived timeline: per frame start times, per channel keyframes, cue list |
| `assets/img/` | Renders, layout, environment art, face screen |
| `assets/video/` | The captured performance (proxy) |

## Preview locally

```bash
python3 -m http.server 8099
# open http://127.0.0.1:8099
```

The site is plain static files. No build step, no dependencies, no framework. Drop the
folder on any static host and it works.

## The performance file

The animation is a data file, not a recorded clip. Each frame is:

```json
{
  "duration": 0.8,
  "servos": { "10": 142, "11": 108, "5": 24 },
  "type": "pose",
  "start": 17.94
}
```

`duration` is the travel time into that frame, `servos` is a subset (unnamed channels hold),
`start` is optional absolute time, and the cue track carries its own start times and audio
files. Playback interpolates every move with a trapezoidal sweep: accelerate over the first
quarter, cruise, decelerate over the last quarter.

## Still to add

- The 45.94 s capture from the robot, compressed to H.264 for the web (`assets/video/mr-tomorrow-performance.mp4`)
- Fusion 360 renders: front, three quarter, exploded arm assembly (`assets/img/cad/`)
- Priced parts list and totals (the budget table is structured, prices pending)
- Process journal screenshots and timelapse frames (`assets/img/journal/`)

## Credits

Concept, script, animation and build: Samuel Seide.
Ride concept: Fallout Ride team, Intro to Themed Entertainment, Fall 2026.
Source IP: Fallout, Bethesda Softworks. Student concept work, not for commercial use.
