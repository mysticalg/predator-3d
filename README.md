# Predator 3D

[**Play the campaign in your browser**](https://mysticalg.github.io/predator-3d/) · [Level select](https://mysticalg.github.io/predator-3d/#levels) · [Start at the briefing](https://mysticalg.github.io/predator-3d/#campaign)

Lead a rescue team into a jungle valley, follow a missing patrol and survive the journey back. This unofficial fan game is a condensed, interactive interpretation of the 1987 film. The prologue and all 25 levels run in real time in Three.js. The characters, scenery and dialogue shots are rendered in 3D. The game contains stylized combat and horror.

## Playing

Use a desktop browser with WebGL 2, a keyboard and a mouse. Choose **Start campaign** to begin in orbit, or pick any chapter in **Level select**. Hold **W** to fly forward. Hold **Q** to line up the next objective and **E** when the prompt appears. Your browser saves checkpoints on this device when local storage is available.

| Action | Controls |
| --- | --- |
| Move, drive or fly | W A S D |
| Look | Drag the mouse, or use the arrow keys and Page Up / Page Down |
| Face objective and zoom | Q and Z |
| Interact or rappel | E |
| Run, crouch and jump | Shift, C and Space |
| Fire, reload and hold a bow shot | Click or X, R and hold X |
| Handshake | Tap Space in the timing window |
| Change perspective or toggle the dialogue camera | T or B |
| Heat vision on foot | Hold H |
| Subtitles and advance dialogue | V and Enter |
| Pause, mute and fullscreen | P or Esc, M and F |

The cursor stays free. Dragging or moving during a conversation lets you leave the directed camera. Use **Controls & sound** to change render scale, aim help, voice labels and other settings.

## Sound and dialogue

The public game includes original game captions, ambient sound and effects. No film clips, recorded dialogue, soundtrack recordings or subtitle files are distributed. Animated dialogue uses timed speaker changes and a separate mouth movement track, so different lengths of text do not shift the voices.

If you already have a compatible private game audio folder, choose **Controls & sound → Choose cues folder** and select the folder named `cues`. Its 51 campaign tracks and optional `briefing.p87` supplement work across chapter changes. The browser reads only recognised files from that folder. A page reload or **Disconnect** ends the selection. No recordings are needed to finish the game.

## Developing

Use Node.js 22 or later. Install the locked dependencies, build the static site and run the tests.

```sh
npm ci
npm run build
npm test
npm start
```

Open [the local game](http://127.0.0.1:4173/). The server only serves the static files in `docs/`. GitHub Pages publishes that directory on `main`. Rebuild before committing source changes.

- `src/app.js` handles the transition between the briefing and field levels.
- `src/campaign-data.js`, `src/script.js` and `src/route.json` define the playable route.
- `src/conversation.js` selects the current voice, caption and facial animation.
- `src/local-audio.js` manages optional recordings for the current tab.
- `src/field-camera.js`, `src/director.js` and `src/valley.js` frame dialogue in different environments.
- `tests/` checks the route, timing, speaker changes, mesh data and public file boundaries.

## Credits

This is an independent fan project with no affiliation or endorsement from the film's creators or rights holders. The film title and characters belong to their respective owners. The 3D staging, speech timing and speaker assignments are approximate. See [third-party credits](THIRD_PARTY.md) for libraries and environment textures.
