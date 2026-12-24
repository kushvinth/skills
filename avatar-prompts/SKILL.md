---
name: avatar-prompts
description: Use whenever a Remotion video needs character avatars. Plans the cast from the problem statement, writes avatars.json, and hands the user copy-paste prompts for Google Gemini (Nano Banana) instead of generating images itself. Then waits for the PNGs and wires them into the Avatar component.
---

# Avatar prompts for Remotion videos

You do NOT generate images. No image tool, no paid API, no placeholder art passed off as final.
The user makes every avatar in the Gemini app (Nano Banana) from prompts you write, and drops
the PNGs into the project. Your job is the plan, the prompts, the checks, and the wiring.

## 1. Plan the cast from the problem statement

Read the problem statement / script. For each person who appears on screen, decide:

- `id` (kebab-case), `name`, `label` (what shows under the avatar, e.g. "SHOP OWNER")
- who they are: age, role, region, skin tone, hair, small details, clothes
- background colour of their circle (pastel, different per character so they're easy to tell apart)
- which **states** the script actually needs (see the state library below)

Rules:
- Every character gets `idle` and `talk`. Nothing else unless a scene uses it.
- Characters are fictional. Never base one on a real, named person.
- Match the people to the problem: if the story is about a Tamil student and a village shop,
  the cast should look like they live there (clothes, hair, jewellery), described respectfully
  and specifically, not as a stereotype.

Write the plan to `src/avatars/avatars.json` (format below, or start from [assets/avatars.json](assets/avatars.json)), with `"ready": false` on every character, and copy [assets/Avatar.tsx](assets/Avatar.tsx) into `src/avatars/Avatar.tsx` (install `@remotion/media-utils` if not already in `package.json`).

## 2. State library

Each state is one PNG. `idle` is generated first from the full prompt; every other state is an
**edit** of `idle` so the face, framing and colours stay identical.

| state        | what changes from `idle`                                                         | used for |
|--------------|-----------------------------------------------------------------------------------|----------|
| `idle`       | (base) mouth closed in a gentle smile, eyes open                                  | default, silence |
| `talk`       | mouth open mid-word, dark red inside, small lighter tongue                        | swaps with idle on loud audio frames |
| `talk-half`  | mouth slightly open                                                               | optional 3rd mouth, smoother speech |
| `blink`      | eyes closed as two short downward-curved lines                                    | 3-frame blink every few seconds |
| `thinking`   | eyes looking up and to one side, mouth a small flat line, one eyebrow raised      | thinking beats (bubble drawn in Remotion) |
| `sleeping`   | eyes closed, head tilted slightly, relaxed mouth                                  | sleeping / waiting (Zzz drawn in Remotion) |
| `happy`      | big open smile, eyes curved into happy arcs                                       | good news |
| `worried`    | eyebrows angled up in the middle, small downturned mouth                          | problems, deadlines |
| `surprised`  | eyebrows high, eyes wide, small round open mouth                                  | reveals |
| `sad`        | eyebrows down at the outer ends, downturned mouth, eyes looking down              | bad outcomes |

Any expression state can also have a talking version: name it `<state>-talk` (e.g. `worried-talk`)
and list it in `talkVariants`. Then the character can talk while worried.

You may add a new state if the script needs one. Describe it only as a change to face/head,
never as a new object.

**Never put props, text, speech or thought bubbles, Zzz, sweat drops or sparkles into the images.**
Those are drawn in Remotion as SVG on top, so they can animate and stay consistent.

## 3. Hand the user the prompt pack

Print one block per character, in this order, and tell the user exactly where to save each file:
`public/avatars/<id>/<state>.png`

### 3a. Base prompt (fill the [BRACKETS] from avatars.json; keep everything else word for word)

```
Flat vector character avatar, bust portrait from mid-chest up, centered inside a circle.
Style: clean modern editorial illustration, thick uniform dark navy outlines (#1E2650) of the
same weight on every shape, flat solid fills only, no gradients, no shading, no texture, no
highlights. Simple friendly face: small dot eyes with a tiny white catchlight, short curved
eyebrows, a simple L-shaped nose line, soft round pink blush circles on both cheeks, closed
gentle smile. Slightly hand-drawn feel to the outlines, but tidy and geometric.

Character: [DESCRIPTION]. Facing forward, shoulders straight, [DEFAULT EXPRESSION].

Background: solid pastel [BACKGROUND] circle with a few small evenly spaced dots in a slightly
darker shade, thick navy circle border. The shoulders are cut off by the bottom edge of the
circle. Plain white outside the circle.

Limited palette of 6–8 colours. Clean shapes that are easy to trace into SVG.
Square 1:1 image. No text, no watermark, not photorealistic, no 3D, no anime.
```

### 3b. One edit prompt per extra state (same Gemini chat, right after the base image)

```
Edit the last image. Keep the character, pose, framing, size, position, outline weight,
colours and background exactly the same, pixel for pixel. Change ONLY the [PARTS]:
[STATE CHANGE FROM THE TABLE]. Square 1:1 image, same canvas.
```

`[PARTS]` is "mouth" for talk states, "eyes" for blink, "face (eyes, eyebrows, mouth)" for
expressions, "face and head tilt" for sleeping.

### 3c. Tips to print with the pack

- Do all states for one character in ONE Gemini chat, starting from the base. If a chat goes
  wrong, start a new one, upload `idle.png`, and paste the edit prompt.
- Make the base 2–4 times and keep the best before doing edits; edits inherit its flaws.
- Download at full size. A small mark in an image corner is fine: the circle crop hides it.
- Then tell me "avatars done" (or which ones), and I'll check and wire them.

**Stop here and wait.** While waiting, keep building the rest of the video; `<Avatar>` shows a
placeholder (initials on the pastel circle) for any character with `"ready": false`.

## 4. When the files arrive

For each character:
1. Every state listed in avatars.json exists at `public/avatars/<id>/<state>.png`.
2. All of a character's PNGs are square and the same size. If not, list them and ask for a redo.
3. Variants line up: open `idle` and each state together; if the circle or face has shifted by
   more than ~2 % of the width, the mouth swap will look like a jump. Ask the user to redo that
   state (or offer to align it with a script).
4. Set `"ready": true`. Report what's done and what's missing, in one short list.

## 5. Use them in scenes

```tsx
<Sequence from={s.from} durationInFrames={s.duration}>
  <Audio src={staticFile('vo/akka-03.wav')} />
  <Avatar id="akka" state="worried" voice="vo/akka-03.wav" size={380} />
</Sequence>
```

- `voice` makes the mouth follow the loudness of that clip (idle ↔ talk, or
  `<state>` ↔ `<state>-talk`). Put `<Avatar>` in the same `<Sequence>` as the `<Audio>`.
- Export voiceovers as WAV so the windowed audio reader can load them.
- Blinks happen on their own if the character has a `blink` state.
- Thought bubbles, Zzz, labels and captions are separate components layered over the avatar.

## avatars.json format

```json
{
  "characters": [
    {
      "id": "meena",
      "name": "Meena S.",
      "label": "STUDENT",
      "description": "a 17-year-old South Indian schoolgirl with warm medium-brown skin, two long black braids tied with yellow ribbons, a small red bindi, tiny gold stud earrings, wearing a white school shirt with a green pinafore",
      "expression": "calm confident expression",
      "background": "peach #F6DCD3",
      "states": ["idle", "talk", "blink", "thinking", "worried"],
      "talkVariants": ["worried-talk"],
      "ready": false
    }
  ]
}
```
