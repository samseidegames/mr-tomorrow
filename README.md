# Mr. Tomorrow

One prop, taken to the frame.

A process site for the animatronic host of **Sector 33: Welcome to Haven**: a 45.94 second
performance, 52 keyframes, 16 synthesised voice cues and 14 servo channels, running on a
working robot built for the project.

Intro to Themed Entertainment, Purdue, Fall 2026. IP adjacent: Fallout is the inspiration,
not the licence.

## What is in here

| Path | What it is |
| --- | --- |
| `index.html` | The whole site, one page, twelve sections |
| `assets/css/site.css` | Styling, no framework |
| `assets/js/site.js` | Cue sheet and dope sheet generated from the real animation file |
| `assets/data/survival-link-performance.json` | The animation the robot actually plays |
| `assets/data/performance-stats.json` | Derived timeline: absolute frame starts, per channel keyframes, cue list |
| `assets/video/mr-tomorrow-performance.mp4` | 30 s on-phone capture, performance time 3.4 s to 33.3 s |
| `assets/video/cue-track.m4a` | All 16 cues assembled on the 46.40 s timeline |
| `assets/img/` | Unreal Engine renders, HUD artwork, face screen, layout |
| `assets/img/cad/` | Six Fusion 360 orthographic renders, cropped to the model |

## Preview locally

```bash
python3 -m http.server 8099
# open http://127.0.0.1:8099
```

Plain static files. No build step, no dependencies, no framework.

## The performance file

The animation is data, not a recorded clip. Each frame is:

```json
{
  "duration": 0.8,
  "servos": { "10": 142, "11": 108, "5": 24 },
  "type": "pose",
  "start": 17.94
}
```

`duration` is the travel time into that frame, `servos` is a subset (unnamed channels hold),
`start` is absolute time on the timeline, and the cue track carries its own start times and
audio files. Playback interpolates each move with a trapezoidal sweep: accelerate over the
first quarter, cruise, decelerate over the last.

## Asset provenance

- In engine stills captured from the Haven project (UE 5.9) with a scripted scene capture at
  named and placed cameras, 1800 px wide.
- Voice cue audio is the robot's own playback cache, re-assembled at the cue start times.
- The phone capture is trimmed to the web at 720 x 960, H.264, loudness normalised.

## Credits

Concept, script, animation and build: Samuel Seide.
Ride concept: Sector 33 team, Intro to Themed Entertainment, Fall 2026.
IP: Fallout (Bethesda Softworks) as inspiration only. Student concept work, not for commercial use.
