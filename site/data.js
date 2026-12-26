export const projects = [
  {
    "slug": "void-typist",
    "title": "Void Typist",
    "category": "generative",
    "stack": "html",
    "aesthetic": "biomorphic",
    "description": "Type to erase a collapsing text void.",
    "features": [
      "kinetic typography",
      "particle erasure",
      "WPM meter"
    ],
    "tags": [
      "typing",
      "canvas",
      "generative"
    ],
    "status": "done",
    "deployed": true,
    "createdAt": "2026-08-28T18:49:45.460Z",
    "updatedAt": "2026-08-28T18:51:12.294Z",
    "buildPassed": true,
    "lastRepair": {
      "at": "2026-12-15T11:35:13.073Z",
      "action": "repair passed smoke gate",
      "reason": "375px: no visible interactive element"
    },
    "quarantined": false,
    "quarantineReason": null,
    "lastError": null,
    "quality": {
      "status": "ok",
      "checks": [
        {
          "width": 375,
          "height": 812,
          "errors": [],
          "nonBlank": true,
          "interactive": 2,
          "action": {
            "clicked": "button",
            "key": "ArrowRight",
            "dragged": true,
            "tried": []
          },
          "changed": true,
          "textLen": 82,
          "canvas": 1,
          "canvasCheck": {
            "blankBefore": null,
            "blankAfter": null,
            "colorsAfter": 4096,
            "changed": true,
            "domChanged": true
          }
        },
        {
          "width": 1280,
          "height": 800,
          "errors": [],
          "nonBlank": true,
          "interactive": 2,
          "action": {
            "clicked": "button",
            "key": "ArrowRight",
            "dragged": true,
            "tried": []
          },
          "changed": true,
          "textLen": 82,
          "canvas": 1,
          "canvasCheck": {
            "blankBefore": null,
            "blankAfter": null,
            "colorsAfter": 4096,
            "changed": true,
            "domChanged": true
          }
        }
      ],
      "at": "2026-12-15T11:35:13.073Z",
      "source": "repair",
      "model": "opencode-go/deepseek-v4.1-flash#high"
    }
  },
  {
    "slug": "habit-constellation",
    "title": "Habit Constellation",
    "category": "viz",
    "stack": "vite",
    "aesthetic": "cyberpunk",
    "description": "Your habits as a star map.",
    "features": [
      "habit input",
      "constellation viz",
      "streak glow"
    ],
    "tags": [
      "habit",
      "viz",
      "canvas"
    ],
    "status": "done",
    "deployed": true,
    "createdAt": "2026-08-28T18:52:23.591Z",
    "updatedAt": "2026-09-03T20:46:08.000Z",
    "buildPassed": true,
    "lastError": null,
    "lastModel": "opencode-go/deepseek-v4-flash (misdirected bgoc-tick build, verified)",
    "retries": 2,
    "lastRepair": {
      "at": "2026-12-15T10:27:19.686Z",
      "action": "reconstructed receipt/manifest"
    }
  },
  {
    "slug": "shelf-shelf",
    "title": "Shelf Shelf",
    "category": "tool",
    "stack": "vite",
    "aesthetic": "japanese-cyberpunk",
    "description": "Arrange your bookshelf, judge your taste.",
    "features": [
      "drag-drop shelf",
      "taste score",
      "share card"
    ],
    "tags": [
      "books",
      "tool",
      "drag-drop"
    ],
    "status": "done",
    "deployed": true,
    "createdAt": "2026-08-29T06:47:30.174Z",
    "updatedAt": "2026-08-30T01:02:00Z",
    "buildPassed": true,
    "lastError": null,
    "retries": 2,
    "lastRepair": {
      "at": "2026-12-15T10:27:19.686Z",
      "action": "reconstructed receipt/manifest"
    }
  },
  {
    "slug": "chromatic-calendar-mood-as-color",
    "title": "Chromatic Calendar — mood as color",
    "category": "tool",
    "stack": "vite",
    "stackReason": "seed stack",
    "aesthetic": "glassmorphism",
    "theme": "time",
    "constraints": [
      "single HTML file if html stack, single component if vite"
    ],
    "description": "Chromatic Calendar — mood as color",
    "features": [
      "core interaction",
      "polished UI",
      "share/export"
    ],
    "tags": [
      "calendar",
      "mood",
      "color"
    ],
    "status": "done",
    "deployed": true,
    "createdAt": "2026-08-31T01:00:15.506Z",
    "updatedAt": "2026-08-31T01:09:21.954Z",
    "buildPassed": true,
    "lastError": null,
    "lastModel": "placeholder-manual-glassmorphism",
    "retries": 0
  },
  {
    "slug": "chromatic-calendar-mood-as-color-nk6c",
    "title": "Chromatic Calendar — mood as color",
    "category": "tool",
    "stack": "vite",
    "stackReason": "seed stack",
    "aesthetic": "neo-brutalism",
    "theme": "time",
    "constraints": [
      "sound on interaction (WebAudio, no assets)"
    ],
    "description": "Chromatic Calendar — mood as color",
    "features": [
      "core interaction",
      "polished UI",
      "share/export"
    ],
    "tags": [
      "calendar",
      "mood",
      "color"
    ],
    "status": "done",
    "deployed": true,
    "createdAt": "2026-09-01T01:00:30.707Z",
    "updatedAt": "2026-09-01T01:20:00.000Z",
    "buildPassed": true,
    "lastError": null,
    "lastModel": "manual-neo-brutalism",
    "retries": 0
  },
  {
    "slug": "habit-constellation-3233",
    "title": "Habit Constellation",
    "category": "viz",
    "stack": "vite",
    "stackReason": "no strong keyword — random",
    "aesthetic": "vaporwave",
    "theme": "time",
    "constraints": [
      "3 colors max (plus black/white)",
      "must work with keyboard only"
    ],
    "description": "Your habits as a star map.",
    "features": [
      "habit input",
      "constellation viz",
      "streak glow"
    ],
    "tags": [
      "habit",
      "viz",
      "canvas"
    ],
    "status": "done",
    "deployed": true,
    "createdAt": "2026-09-02T01:00:13.515Z",
    "updatedAt": "2026-09-02T01:10:58.524Z",
    "buildPassed": true,
    "lastError": null,
    "lastModel": "opencode/deepseek-v4-flash-free (recovered build)",
    "quarantined": false,
    "quarantineReason": null,
    "quality": {
      "status": "ok",
      "checks": [
        {
          "width": 375,
          "height": 812,
          "errors": [],
          "nonBlank": true,
          "interactive": 3,
          "action": {
            "clicked": "input",
            "key": "ArrowRight",
            "dragged": true,
            "tried": []
          },
          "changed": true,
          "textLen": 143,
          "canvas": 1,
          "canvasCheck": {
            "blankBefore": null,
            "blankAfter": null,
            "colorsAfter": 758,
            "changed": true,
            "domChanged": true
          }
        },
        {
          "width": 1280,
          "height": 800,
          "errors": [],
          "nonBlank": true,
          "interactive": 3,
          "action": {
            "clicked": "input",
            "key": "ArrowRight",
            "dragged": true,
            "tried": []
          },
          "changed": true,
          "textLen": 143,
          "canvas": 1,
          "canvasCheck": {
            "blankBefore": null,
            "blankAfter": null,
            "colorsAfter": 1088,
            "changed": true,
            "domChanged": true
          }
        }
      ],
      "at": "2026-12-15T11:37:41.701Z",
      "source": "repair",
      "model": "opencode-go/deepseek-v4.1-flash#high"
    },
    "lastRepair": {
      "at": "2026-12-15T11:37:41.701Z",
      "action": "repair passed smoke gate",
      "reason": "375px: console/page errors: pageerror: Failed to execute 'arc' on 'CanvasRenderingContext2D': The radius provided (-0.2) is negative."
    }
  },
  {
    "slug": "puddle-atlas",
    "title": "Puddle Atlas",
    "category": "viz",
    "stack": "vite",
    "stackReason": "no strong keyword — random",
    "aesthetic": "extreme-minimal",
    "theme": "color",
    "constraints": [
      "must be playable in 30 seconds",
      "must work with keyboard only"
    ],
    "description": "Map every puddle on your street.",
    "features": [
      "puddle log",
      "rain viz",
      "evaporation timer"
    ],
    "tags": [
      "maps",
      "weather",
      "canvas"
    ],
    "status": "done",
    "deployed": true,
    "createdAt": "2026-09-04T02:48:07.360Z",
    "updatedAt": "2026-09-04T03:07:19Z",
    "buildPassed": true,
    "lastError": null,
    "retries": 1,
    "lastModel": "opencode-go/deepseek-v4-flash (worker timeout-killed at 18m, human ran final build — exit 0)"
  },
  {
    "slug": "ghost-antenna",
    "title": "Ghost Antenna",
    "category": "social",
    "stack": "vite",
    "stackReason": "no strong keyword — random",
    "aesthetic": "grunge",
    "theme": "color",
    "constraints": [
      "3 colors max (plus black/white)",
      "must be playable in 30 seconds"
    ],
    "description": "Leave messages for strangers' radios.",
    "features": [
      "message tuner",
      "static viz",
      "signal board"
    ],
    "tags": [
      "radio",
      "social",
      "audio"
    ],
    "status": "done",
    "deployed": true,
    "createdAt": "2026-09-04T09:08:07.875Z",
    "updatedAt": "2026-09-05T04:25:01.203Z",
    "buildPassed": true,
    "lastError": null,
    "retries": 1,
    "lastModel": "opencode-go/deepseek-v4-flash"
  },
  {
    "slug": "moss-clock",
    "title": "Moss Clock",
    "category": "art",
    "stack": "vite",
    "stackReason": "no strong keyword — random",
    "aesthetic": "organic-brutalist",
    "theme": "color",
    "constraints": [
      "must work with keyboard only"
    ],
    "description": "A clock that grows moss when you're calm.",
    "features": [
      "breath timer",
      "moss growth",
      "stillness score"
    ],
    "tags": [
      "time",
      "art",
      "canvas"
    ],
    "status": "done",
    "deployed": true,
    "createdAt": "2026-09-04T09:15:13.964Z",
    "updatedAt": "2026-09-04T16:04:46.418Z",
    "buildPassed": true,
    "lastError": null,
    "retries": 1,
    "lastModel": "opencode-go/deepseek-v4-flash"
  },
  {
    "slug": "ice-melt",
    "title": "Ice Melt",
    "category": "viz",
    "stack": "html",
    "stackReason": "no strong keyword — random",
    "aesthetic": "sci-fi-terminal",
    "theme": "color",
    "constraints": [
      "must react to scroll"
    ],
    "description": "Watch a glacier melt in real time.",
    "features": [
      "melt sim",
      "year scrubber",
      "sea-level meter"
    ],
    "tags": [
      "climate",
      "viz",
      "physics"
    ],
    "status": "done",
    "deployed": true,
    "createdAt": "2026-09-05T10:26:53.923Z",
    "updatedAt": "2026-09-05T10:41:35.348Z",
    "buildPassed": true,
    "lastError": null,
    "lastModel": "opencode-go/deepseek-v4-flash"
  },
  {
    "slug": "staircase-ballads",
    "title": "Staircase Ballads",
    "category": "generative",
    "stack": "html",
    "stackReason": "keyword html (generative)",
    "aesthetic": "japanese-minimal",
    "theme": "color",
    "constraints": [
      "sound on interaction (WebAudio, no assets)"
    ],
    "description": "Each step you climb writes a lyric.",
    "features": [
      "step counter",
      "lyric engine",
      "ballad archive"
    ],
    "tags": [
      "music",
      "pedometer",
      "generator"
    ],
    "status": "done",
    "deployed": true,
    "createdAt": "2026-09-05T16:43:51.657Z",
    "updatedAt": "2026-09-05T17:08:05.882Z",
    "lastError": null,
    "retries": 0,
    "buildPassed": true,
    "lastModel": "opencode-go/deepseek-v4-flash"
  },
  {
    "slug": "foghorn-funeral",
    "title": "Foghorn Funeral",
    "category": "generative",
    "stack": "html",
    "stackReason": "keyword html (generative)",
    "aesthetic": "cyberpunk",
    "theme": "color",
    "constraints": [
      "must work with keyboard only"
    ],
    "description": "Mourn ships with layered foghorn drones.",
    "features": [
      "drone mixer",
      "fog canvas",
      "eulogy typer"
    ],
    "tags": [
      "audio",
      "canvas",
      "webaudio"
    ],
    "status": "done",
    "deployed": true,
    "createdAt": "2026-09-05T23:14:54.422Z",
    "updatedAt": "2026-09-05T23:26:53.717Z",
    "buildPassed": true,
    "lastError": null,
    "lastModel": "opencode-go/deepseek-v4-flash"
  },
  {
    "slug": "excuse-roulette",
    "title": "Excuse Roulette",
    "category": "game",
    "stack": "html",
    "stackReason": "keyword html (game)",
    "aesthetic": "japanese-cyberpunk",
    "theme": "color",
    "constraints": [
      "no external fonts — system fonts only",
      "must react to scroll"
    ],
    "description": "Spin for a plausibly deniable excuse.",
    "features": [
      "spin wheel",
      "believability meter",
      "copy excuse"
    ],
    "tags": [
      "game",
      "fun",
      "generator"
    ],
    "status": "done",
    "deployed": true,
    "createdAt": "2026-09-06T05:27:50.848Z",
    "updatedAt": "2026-09-06T05:39:58Z",
    "buildPassed": true,
    "lastError": null,
    "lastModel": "opencode-go/deepseek-v4-flash (built at repo root, human relocated into project + verified)"
  },
  {
    "slug": "drawer-oracle",
    "title": "Drawer Oracle",
    "category": "tool",
    "stack": "vite",
    "stackReason": "keyword vite (tool)",
    "aesthetic": "cottagecore",
    "theme": "color",
    "constraints": [
      "3 colors max (plus black/white)"
    ],
    "description": "Photograph-free junk-drawer inventory.",
    "features": [
      "drawer log",
      "find my thing",
      "declutter score"
    ],
    "tags": [
      "inventory",
      "tool",
      "localStorage"
    ],
    "status": "done",
    "deployed": true,
    "createdAt": "2026-09-06T11:41:53.625Z",
    "updatedAt": "2026-09-06T12:20:00Z",
    "buildPassed": true,
    "lastError": null,
    "retries": 1,
    "lastModel": "opencode-go/deepseek-v4-flash (timeout-killed mid-verify, human ran final build — exit 0)"
  },
  {
    "slug": "crumb-budget",
    "title": "Crumb Budget",
    "category": "tool",
    "stack": "vite",
    "stackReason": "keyword vite (tool)",
    "aesthetic": "glassmorphism",
    "theme": "color",
    "constraints": [
      "3 colors max (plus black/white)"
    ],
    "description": "Track spending in snack units.",
    "features": [
      "expense log",
      "snack converter",
      "weekly chart"
    ],
    "tags": [
      "finance",
      "fun",
      "tool"
    ],
    "status": "done",
    "deployed": true,
    "createdAt": "2026-09-06T18:11:05.800Z",
    "updatedAt": "2026-09-07T03:20:00Z",
    "buildPassed": true,
    "lastError": null,
    "retries": 1,
    "lastModel": "opencode-go/deepseek-v4-flash (result.json pass, timeout before VERIFY; human ran final build — exit 0)"
  },
  {
    "slug": "neon-tide-audio-reactive-particle-shore",
    "title": "Neon Tide — audio-reactive particle shore",
    "category": "generative",
    "stack": "html",
    "stackReason": "seed stack (dedup guard)",
    "aesthetic": "pop-art",
    "theme": "color",
    "constraints": [
      "3 colors max (plus black/white)",
      "no external fonts — system fonts only"
    ],
    "description": "Neon Tide — audio-reactive particle shore",
    "features": [
      "core interaction",
      "polished UI",
      "share/export"
    ],
    "tags": [
      "canvas",
      "audio",
      "particles"
    ],
    "status": "done",
    "deployed": true,
    "createdAt": "2026-09-06T18:18:18.059Z",
    "updatedAt": "2026-09-07T08:00:00Z",
    "buildPassed": true,
    "lastError": null,
    "retries": 0,
    "lastModel": "opencode-go/deepseek-v4-flash (result.json pass; tick died before status update; human verified)",
    "lastRepair": {
      "at": "2026-12-15T10:27:19.686Z",
      "action": "reconstructed receipt/manifest"
    }
  },
  {
    "slug": "ghost-grid-collaborative-pixel-haunt",
    "title": "Ghost Grid — collaborative pixel haunt",
    "category": "social",
    "stack": "html",
    "stackReason": "seed stack",
    "aesthetic": "swiss",
    "theme": "color",
    "constraints": [
      "must have an easter egg",
      "must react to scroll"
    ],
    "description": "Ghost Grid — collaborative pixel haunt",
    "features": [
      "core interaction",
      "polished UI",
      "share/export"
    ],
    "tags": [
      "pixel",
      "multiplayer-ish",
      "localStorage"
    ],
    "status": "done",
    "deployed": true,
    "createdAt": "2026-09-07T07:36:31.398Z",
    "updatedAt": "2026-09-07T07:46:57.974Z",
    "buildPassed": true,
    "lastError": null,
    "lastModel": "opencode-go/deepseek-v4-flash"
  },
  {
    "slug": "folded-city-origami-map-explorer",
    "title": "Folded City — origami map explorer",
    "category": "viz",
    "stack": "html",
    "stackReason": "seed stack (dedup guard)",
    "aesthetic": "grunge",
    "theme": "color",
    "constraints": [
      "must work with keyboard only"
    ],
    "description": "Folded City — origami map explorer",
    "features": [
      "core interaction",
      "polished UI",
      "share/export"
    ],
    "tags": [
      "map",
      "origami",
      "canvas"
    ],
    "status": "done",
    "deployed": true,
    "createdAt": "2026-09-07T13:52:15.771Z",
    "updatedAt": "2026-09-07T14:15:36.142Z",
    "buildPassed": true,
    "lastError": null,
    "lastModel": "opencode-go/deepseek-v4-flash"
  },
  {
    "slug": "pocket-inventory-drag-drop-rpg-backpack",
    "title": "Pocket Inventory — drag-drop RPG backpack",
    "category": "game",
    "stack": "vite",
    "stackReason": "seed stack (dedup guard)",
    "aesthetic": "biomorphic",
    "theme": "color",
    "constraints": [
      "sound on interaction (WebAudio, no assets)"
    ],
    "description": "Pocket Inventory — drag-drop RPG backpack",
    "features": [
      "core interaction",
      "polished UI",
      "share/export"
    ],
    "tags": [
      "game",
      "inventory",
      "drag-drop"
    ],
    "status": "done",
    "deployed": true,
    "createdAt": "2026-09-07T20:18:09.437Z",
    "updatedAt": "2026-09-08T05:00:00Z",
    "buildPassed": true,
    "lastError": null,
    "retries": 1,
    "lastModel": "opencode-go/deepseek-v4-flash (timeout kill, no result.json; human ran final build — exit 0)"
  },
  {
    "slug": "receipt-oracle-expense-fortune-teller",
    "title": "Receipt Oracle — expense fortune teller",
    "category": "tool",
    "stack": "vite",
    "stackReason": "seed stack (dedup guard)",
    "aesthetic": "steampunk",
    "theme": "color",
    "constraints": [
      "must react to scroll",
      "no external fonts — system fonts only"
    ],
    "description": "Receipt Oracle — expense fortune teller",
    "features": [
      "core interaction",
      "polished UI",
      "share/export"
    ],
    "tags": [
      "finance",
      "fun",
      "tool"
    ],
    "status": "done",
    "deployed": true,
    "createdAt": "2026-09-08T02:46:18.669Z",
    "updatedAt": "2026-09-08T03:02:27.542Z",
    "buildPassed": true,
    "lastError": null,
    "lastModel": "opencode-go/deepseek-v4-flash"
  },
  {
    "slug": "receipt-oracle-expense-fortune-teller-1eap",
    "title": "Receipt Oracle — expense fortune teller",
    "category": "tool",
    "stack": "vite",
    "stackReason": "seed stack",
    "aesthetic": "japanese-cyberpunk",
    "theme": "color",
    "constraints": [
      "3 colors max (plus black/white)",
      "no external fonts — system fonts only"
    ],
    "description": "Receipt Oracle — expense fortune teller",
    "features": [
      "core interaction",
      "polished UI",
      "share/export"
    ],
    "tags": [
      "finance",
      "fun",
      "tool"
    ],
    "status": "needs-human",
    "deployed": false,
    "createdAt": "2026-09-08T09:04:51.259Z",
    "updatedAt": "2026-09-08T09:40:28.391Z",
    "lastError": "superseded by -akhg (both shipped); parked, do not retry",
    "buildPassed": false,
    "retries": 99
  },
  {
    "slug": "receipt-oracle-expense-fortune-teller-akhg",
    "title": "Receipt Oracle — expense fortune teller",
    "category": "tool",
    "stack": "vite",
    "stackReason": "seed stack",
    "aesthetic": "dark-fantasy",
    "theme": "color",
    "constraints": [
      "must react to scroll",
      "must have an easter egg"
    ],
    "description": "Receipt Oracle — expense fortune teller",
    "features": [
      "core interaction",
      "polished UI",
      "share/export"
    ],
    "tags": [
      "finance",
      "fun",
      "tool"
    ],
    "status": "done",
    "deployed": true,
    "createdAt": "2026-09-08T09:11:58.983Z",
    "updatedAt": "2026-09-08T09:39:00.958Z",
    "buildPassed": true,
    "lastError": null,
    "retries": 1,
    "lastModel": "opencode-go/deepseek-v4-flash"
  },
  {
    "slug": "crumb-budget-8iqm",
    "title": "Crumb Budget",
    "category": "tool",
    "stack": "vite",
    "stackReason": "keyword vite (tool)",
    "aesthetic": "vaporwave",
    "theme": "color",
    "constraints": [
      "must have an easter egg",
      "sound on interaction (WebAudio, no assets)"
    ],
    "description": "Track spending in snack units.",
    "features": [
      "expense log",
      "snack converter",
      "weekly chart"
    ],
    "tags": [
      "finance",
      "fun",
      "tool"
    ],
    "status": "done",
    "deployed": true,
    "createdAt": "2026-09-08T15:42:17.761Z",
    "updatedAt": "2026-09-08T16:04:52.103Z",
    "buildPassed": true,
    "lastError": null,
    "lastModel": "opencode-go/deepseek-v4-flash"
  },
  {
    "slug": "comet-queue",
    "title": "Comet Queue",
    "category": "tool",
    "stack": "vite",
    "stackReason": "keyword vite (tool)",
    "aesthetic": "organic-brutalist",
    "theme": "color",
    "constraints": [
      "sound on interaction (WebAudio, no assets)"
    ],
    "description": "Your tasks as comets orbiting the urgent.",
    "features": [
      "task orbits",
      "gravity sort",
      "impact alerts"
    ],
    "tags": [
      "tasks",
      "orbits",
      "canvas"
    ],
    "status": "done",
    "deployed": true,
    "createdAt": "2026-09-09T04:08:13.570Z",
    "updatedAt": "2026-09-09T05:00:00Z",
    "buildPassed": true,
    "lastError": null,
    "retries": 1,
    "lastModel": "opencode-go/deepseek-v4-flash (timeout kill, no result.json; human ran final build — exit 0)"
  },
  {
    "slug": "glass-orchard",
    "title": "Glass Orchard",
    "category": "game",
    "stack": "html",
    "stackReason": "keyword html (game)",
    "aesthetic": "sci-fi-terminal",
    "theme": "color",
    "constraints": [
      "3 colors max (plus black/white)"
    ],
    "description": "Merge glowing fruit in a glass greenhouse.",
    "features": [
      "merge board",
      "greenhouse glow",
      "harvest score"
    ],
    "tags": [
      "merge",
      "fruit",
      "game"
    ],
    "status": "done",
    "deployed": true,
    "createdAt": "2026-09-09T10:36:20.683Z",
    "updatedAt": "2026-09-09T17:19:49.733Z",
    "buildPassed": true,
    "lastError": null,
    "retries": 1,
    "lastModel": "opencode-go/deepseek-v4-flash"
  },
  {
    "slug": "ember-atlas",
    "title": "Ember Atlas",
    "category": "viz",
    "stack": "html",
    "stackReason": "no strong keyword — random",
    "aesthetic": "cyberpunk",
    "theme": "color",
    "constraints": [
      "sound on interaction (WebAudio, no assets)",
      "3 colors max (plus black/white)"
    ],
    "description": "Chart your week as a cooling heat map.",
    "features": [
      "heat diary",
      "cool-down trails",
      "ember export"
    ],
    "tags": [
      "heatmap",
      "diary",
      "canvas"
    ],
    "status": "done",
    "deployed": true,
    "createdAt": "2026-09-09T23:21:15.148Z",
    "updatedAt": "2026-09-10T05:58:36.338Z",
    "buildPassed": true,
    "lastError": null,
    "retries": 1,
    "lastModel": "opencode-go/deepseek-v4-flash"
  },
  {
    "slug": "paper-garden",
    "title": "Paper Garden",
    "category": "generative",
    "stack": "html",
    "stackReason": "keyword html (generative)",
    "aesthetic": "japanese-minimal",
    "theme": "typography",
    "constraints": [
      "single HTML file if html stack, single component if vite"
    ],
    "description": "Fold origami flora that blooms on click.",
    "features": [
      "fold engine",
      "bloom garden",
      "seed sharing"
    ],
    "tags": [
      "origami",
      "garden",
      "generative"
    ],
    "status": "done",
    "deployed": true,
    "createdAt": "2026-09-10T11:59:44.954Z",
    "updatedAt": "2026-09-10T12:20:00Z",
    "buildPassed": true,
    "lastError": null,
    "retries": 1,
    "lastModel": "opencode-go/deepseek-v4-flash (result.json pass, exit 1 before VERIFY; human verified)"
  },
  {
    "slug": "lantern-ledger",
    "title": "Lantern Ledger",
    "category": "tool",
    "stack": "vite",
    "stackReason": "keyword vite (tool)",
    "aesthetic": "bauhaus",
    "theme": "typography",
    "constraints": [
      "uses only one interaction type (click OR drag OR type)",
      "3 colors max (plus black/white)"
    ],
    "description": "A night journal lit one lantern at a time.",
    "features": [
      "night entries",
      "lantern glow",
      "streak flame"
    ],
    "tags": [
      "journal",
      "lantern",
      "localStorage"
    ],
    "status": "done",
    "deployed": true,
    "createdAt": "2026-09-10T18:09:58.112Z",
    "updatedAt": "2026-09-11T03:00:00Z",
    "buildPassed": true,
    "lastError": null,
    "retries": 1,
    "lastModel": "opencode-go/deepseek-v4-flash (timeout kill, no result.json; human ran final build — exit 0)"
  },
  {
    "slug": "static-picnic",
    "title": "Static Picnic",
    "category": "social",
    "stack": "vite",
    "stackReason": "no strong keyword — random",
    "aesthetic": "pop-art",
    "theme": "typography",
    "constraints": [
      "must have an easter egg",
      "must work with keyboard only"
    ],
    "description": "Host a radio potluck for passing strangers.",
    "features": [
      "dish tuner",
      "picnic board",
      "signal seats"
    ],
    "tags": [
      "radio",
      "social",
      "audio"
    ],
    "status": "done",
    "deployed": true,
    "createdAt": "2026-09-11T00:37:02.117Z",
    "updatedAt": "2026-09-11T05:00:00Z",
    "buildPassed": true,
    "lastError": null,
    "retries": 1,
    "lastModel": "opencode-go/deepseek-v4-flash (result.json pass, died before VERIFY; human ran final build — exit 0)"
  },
  {
    "slug": "glass-orchard-fruit-merge",
    "title": "Glass Orchard — fruit merge",
    "category": "game",
    "stack": "html",
    "stackReason": "seed stack",
    "aesthetic": "extreme-minimal",
    "theme": "typography",
    "constraints": [
      "no external fonts — system fonts only"
    ],
    "description": "Glass Orchard — fruit merge",
    "features": [
      "core interaction",
      "polished UI",
      "share/export"
    ],
    "tags": [
      "merge",
      "fruit",
      "game"
    ],
    "status": "done",
    "deployed": true,
    "createdAt": "2026-09-11T01:01:23.611Z",
    "updatedAt": "2026-09-11T01:17:40.248Z",
    "buildPassed": true,
    "lastError": null,
    "lastModel": "opencode-go/deepseek-v4-flash"
  },
  {
    "slug": "moon-pantry",
    "title": "Moon Pantry",
    "category": "tool",
    "stack": "vite",
    "stackReason": "keyword vite (tool)",
    "aesthetic": "memphis",
    "theme": "typography",
    "constraints": [
      "no images — CSS/canvas only"
    ],
    "description": "A lunar recipe box for midnight cooks.",
    "features": [
      "recipe phases",
      "pantry stock",
      "midnight mode"
    ],
    "tags": [
      "recipes",
      "pantry",
      "tool"
    ],
    "status": "done",
    "deployed": true,
    "createdAt": "2026-09-11T07:02:05.030Z",
    "updatedAt": "2026-09-11T07:21:55.274Z",
    "buildPassed": true,
    "lastError": null,
    "lastModel": "opencode-go/deepseek-v4-flash"
  },
  {
    "slug": "brine-clock",
    "title": "Brine Clock",
    "category": "art",
    "stack": "vite",
    "stackReason": "no strong keyword — random",
    "aesthetic": "biomorphic",
    "theme": "typography",
    "constraints": [
      "no images — CSS/canvas only"
    ],
    "description": "A tide timer that breathes with the sea.",
    "features": [
      "tide dial",
      "breath sync",
      "harbor bell"
    ],
    "tags": [
      "tide",
      "time",
      "canvas"
    ],
    "status": "done",
    "deployed": true,
    "createdAt": "2026-09-11T13:23:14.492Z",
    "updatedAt": "2026-09-11T14:00:00Z",
    "buildPassed": true,
    "lastError": null,
    "retries": 1,
    "lastModel": "opencode-go/deepseek-v4-flash (result.json pass; human fixed missing CSS import + built — exit 0)"
  },
  {
    "slug": "lantern-ledger-night-journal",
    "title": "Lantern Ledger — night journal",
    "category": "tool",
    "stack": "html",
    "stackReason": "seed stack (dedup guard)",
    "aesthetic": "sci-fi-terminal",
    "theme": "typography",
    "constraints": [
      "3 colors max (plus black/white)",
      "no external fonts — system fonts only"
    ],
    "description": "Lantern Ledger — night journal",
    "features": [
      "core interaction",
      "polished UI",
      "share/export"
    ],
    "tags": [
      "journal",
      "lantern",
      "localStorage"
    ],
    "status": "done",
    "deployed": true,
    "createdAt": "2026-09-12T01:00:40.592Z",
    "updatedAt": "2026-09-12T13:55:58.286Z",
    "buildPassed": true,
    "lastError": null,
    "retries": 1,
    "lastModel": "opencode/muse-spark-1.3-contributor-free"
  },
  {
    "slug": "brine-clock-tide-timer",
    "title": "Brine Clock — tide timer",
    "category": "art",
    "stack": "html",
    "stackReason": "seed stack (dedup guard)",
    "aesthetic": "japanese-cyberpunk",
    "theme": "typography",
    "constraints": [
      "must have an easter egg",
      "no images — CSS/canvas only"
    ],
    "description": "Brine Clock — tide timer",
    "features": [
      "core interaction",
      "polished UI",
      "share/export"
    ],
    "tags": [
      "tide",
      "time",
      "canvas"
    ],
    "status": "done",
    "deployed": true,
    "createdAt": "2026-09-12T07:38:16.913Z",
    "updatedAt": "2026-09-12T08:00:00Z",
    "buildPassed": true,
    "lastError": null,
    "retries": 1,
    "lastModel": "opencode-go/deepseek-v4-flash (result.json pass; human verified)"
  },
  {
    "slug": "kinetic-type-playground",
    "title": "Kinetic Type Playground",
    "category": "generative",
    "stack": "html",
    "stackReason": "keyword html (generative)",
    "aesthetic": "vaporwave",
    "theme": "typography",
    "constraints": [
      "must have an easter egg"
    ],
    "description": "Type words that explode into animated kinetic typography art you can remix.",
    "features": [
      "live kinetic text animator",
      "font, weight, motion presets",
      "randomize style button",
      "export as gif"
    ],
    "tags": [
      "typography",
      "kinetic-type",
      "fonts",
      "generative-art"
    ],
    "status": "done",
    "deployed": true,
    "createdAt": "2026-09-13T08:17:39.186Z",
    "updatedAt": "2026-09-13T08:23:12.464Z",
    "buildPassed": true,
    "lastError": null,
    "lastModel": "opencode/muse-spark-1.3-contributor-free"
  },
  {
    "slug": "kinetic-type-playground-o2ok",
    "title": "Kinetic Type Playground",
    "category": "generative",
    "stack": "html",
    "stackReason": "keyword html (generative)",
    "aesthetic": "cyberpunk",
    "theme": "typography",
    "constraints": [
      "must be playable in 30 seconds"
    ],
    "description": "Type words, watch letters dance, bounce and morph into animated typographic art.",
    "features": [
      "Live kinetic text animation",
      "Adjustable font weight and spacing",
      "Gravity and bounce physics",
      "Export as GIF or PNG"
    ],
    "tags": [
      "typography",
      "kinetic-type",
      "fonts",
      "animation"
    ],
    "status": "done",
    "deployed": true,
    "createdAt": "2026-09-13T14:24:44.952Z",
    "updatedAt": "2026-09-13T14:36:00.295Z",
    "buildPassed": true,
    "lastError": null,
    "lastModel": "opencode-go/muse-spark-1.3-contributor"
  },
  {
    "slug": "paper-garden-origami-flora",
    "title": "Paper Garden — origami flora",
    "category": "generative",
    "stack": "html",
    "stackReason": "seed stack",
    "aesthetic": "grunge",
    "theme": "typography",
    "constraints": [
      "must react to scroll"
    ],
    "description": "Paper Garden — origami flora",
    "features": [
      "core interaction",
      "polished UI",
      "share/export"
    ],
    "tags": [
      "origami",
      "garden",
      "generative"
    ],
    "status": "done",
    "deployed": true,
    "createdAt": "2026-09-13T20:42:33.018Z",
    "updatedAt": "2026-09-13T20:45:58.032Z",
    "buildPassed": true,
    "lastError": null,
    "lastModel": "opencode/muse-spark-1.3-contributor-free"
  },
  {
    "slug": "glyph-drift",
    "title": "Glyph Drift",
    "category": "generative",
    "stack": "html",
    "stackReason": "keyword html (generative)",
    "aesthetic": "bauhaus",
    "theme": "typography",
    "constraints": [
      "3 colors max (plus black/white)"
    ],
    "description": "Kinetic letterforms swirl into poems you steer with your cursor.",
    "features": [
      "cursor-reactive kinetic letters",
      "type-to-spawn word particles",
      "font-morph art exporter",
      "ambient poetry presets"
    ],
    "tags": [
      "typography",
      "kinetic",
      "generative",
      "fonts"
    ],
    "status": "done",
    "deployed": true,
    "createdAt": "2026-09-14T01:00:51.105Z",
    "updatedAt": "2026-09-14T01:03:09.381Z",
    "buildPassed": true,
    "lastError": null,
    "lastModel": "opencode/muse-spark-1.3-contributor-free"
  },
  {
    "slug": "serif-storm",
    "title": "Serif Storm",
    "category": "generative",
    "stack": "html",
    "stackReason": "keyword html (generative)",
    "aesthetic": "neo-brutalism",
    "theme": "typography",
    "constraints": [
      "3 colors max (plus black/white)"
    ],
    "description": "Falling letters form poems you steer with your cursor.",
    "features": [
      "gravity-driven letter rain",
      "type words to spawn glyphs",
      "cursor wind blows letters",
      "export poster PNG"
    ],
    "tags": [
      "typography",
      "kinetic",
      "canvas",
      "poetry"
    ],
    "status": "done",
    "deployed": true,
    "createdAt": "2026-09-14T02:49:44.751Z",
    "updatedAt": "2026-09-14T02:56:12.398Z",
    "buildPassed": true,
    "lastError": null,
    "lastModel": "opencode/muse-spark-1.3-contributor-free"
  },
  {
    "slug": "moth-radio-night-signals",
    "title": "Moth Radio — night signals",
    "category": "social",
    "stack": "html",
    "stackReason": "seed stack",
    "aesthetic": "organic-brutalist",
    "theme": "typography",
    "constraints": [
      "must react to scroll",
      "must have an easter egg"
    ],
    "description": "Moth Radio — night signals",
    "features": [
      "core interaction",
      "polished UI",
      "share/export"
    ],
    "tags": [
      "moth",
      "radio",
      "night"
    ],
    "status": "done",
    "deployed": true,
    "createdAt": "2026-09-14T08:57:34.650Z",
    "updatedAt": "2026-09-14T09:00:12.078Z",
    "buildPassed": true,
    "lastError": null,
    "lastModel": "opencode/muse-spark-1.3-contributor-free"
  },
  {
    "slug": "kern-panic",
    "title": "Kern Panic",
    "category": "generative",
    "stack": "html",
    "stackReason": "keyword html (generative)",
    "aesthetic": "swiss",
    "theme": "typography",
    "constraints": [
      "no external fonts — system fonts only",
      "must have an easter egg"
    ],
    "description": "Kinetic letterforms erupt, collide and settle into playable typographic posters.",
    "features": [
      "type words to spawn physics letters",
      "gravity, wind and bounce controls",
      "variable fonts that react to sound",
      "export frozen frames as poster PNGs"
    ],
    "tags": [
      "typography",
      "kinetic",
      "physics",
      "posters"
    ],
    "status": "done",
    "deployed": true,
    "createdAt": "2026-09-14T15:02:05.860Z",
    "updatedAt": "2026-09-14T15:04:56.470Z",
    "buildPassed": true,
    "lastError": null,
    "lastModel": "opencode/muse-spark-1.3-contributor-free"
  },
  {
    "slug": "tide-choir",
    "title": "Tide Choir",
    "category": "generative",
    "stack": "html",
    "stackReason": "keyword html (generative)",
    "aesthetic": "dark-fantasy",
    "theme": "typography",
    "constraints": [
      "must work with keyboard only",
      "uses only one interaction type (click OR drag OR type)"
    ],
    "description": "A harbor that sings the tide in voices.",
    "features": [
      "voice waves",
      "tide choir",
      "harbor mix"
    ],
    "tags": [
      "choir",
      "harbor",
      "audio"
    ],
    "status": "done",
    "deployed": true,
    "createdAt": "2026-09-14T22:02:40.514Z",
    "updatedAt": "2026-09-14T22:05:47.872Z",
    "buildPassed": true,
    "lastError": null,
    "retries": 1,
    "lastModel": "opencode-go/muse-spark-1.3-contributor"
  },
  {
    "slug": "weight-parade",
    "title": "Weight Parade",
    "category": "generative",
    "stack": "html",
    "stackReason": "keyword html (generative)",
    "aesthetic": "japanese-minimal",
    "theme": "typography",
    "constraints": [
      "must work with keyboard only"
    ],
    "description": "Letters march, swell and shrink to your typing rhythm live.",
    "features": [
      "live variable-font playground",
      "type-along rhythm mode",
      "export animated GIF",
      "curated font pairings"
    ],
    "tags": [
      "typography",
      "kinetic",
      "fonts",
      "playground"
    ],
    "status": "done",
    "deployed": true,
    "createdAt": "2026-09-15T01:00:29.232Z",
    "updatedAt": "2026-09-15T01:04:44.052Z",
    "buildPassed": true,
    "lastError": null,
    "lastModel": "opencode-go/muse-spark-1.3-contributor"
  },
  {
    "slug": "ligature-lagoon",
    "title": "Ligature Lagoon",
    "category": "generative",
    "stack": "html",
    "stackReason": "keyword html (generative)",
    "aesthetic": "steampunk",
    "theme": "typography",
    "constraints": [
      "must have an easter egg"
    ],
    "description": "Toss letters into a lagoon where currents kern, collide and bloom.",
    "features": [
      "drag letters to stir currents",
      "kinetic collisions form ligatures",
      "variable font tide controls",
      "export poster as PNG"
    ],
    "tags": [
      "typography",
      "kinetic",
      "generative",
      "fonts"
    ],
    "status": "done",
    "deployed": true,
    "createdAt": "2026-09-15T04:08:01.556Z",
    "updatedAt": "2026-09-15T04:10:31.138Z",
    "buildPassed": true,
    "lastError": null,
    "lastModel": "opencode-go/muse-spark-1.3-contributor"
  },
  {
    "slug": "type-tumble",
    "title": "Type Tumble",
    "category": "generative",
    "stack": "html",
    "stackReason": "keyword html (generative)",
    "aesthetic": "cyberpunk",
    "theme": "typography",
    "constraints": [
      "3 colors max (plus black/white)",
      "single HTML file if html stack, single component if vite"
    ],
    "description": "Drop words into gravity wells that stretch and stack them into kinetic posters.",
    "features": [
      "gravity word sandbox",
      "variable font stretching",
      "collision-based layouts",
      "one-click poster export"
    ],
    "tags": [
      "typography",
      "kinetic",
      "generative",
      "fonts"
    ],
    "status": "done",
    "deployed": true,
    "createdAt": "2026-09-15T10:12:23.810Z",
    "updatedAt": "2026-09-15T10:14:44.483Z",
    "buildPassed": true,
    "lastError": null,
    "lastModel": "opencode-go/muse-spark-1.3-contributor"
  },
  {
    "slug": "counterform-carnival",
    "title": "Counterform Carnival",
    "category": "generative",
    "stack": "html",
    "stackReason": "keyword html (generative)",
    "aesthetic": "biomorphic",
    "theme": "typography",
    "constraints": [
      "3 colors max (plus black/white)"
    ],
    "description": "Grow letters into living posters where negative space blooms with motion.",
    "features": [
      "Type a word, sprout animated letterforms",
      "Slide variable weight and width live",
      "One-click chaos remix button",
      "Export poster as PNG"
    ],
    "tags": [
      "typography",
      "kinetic-type",
      "generative",
      "posters"
    ],
    "status": "done",
    "deployed": true,
    "createdAt": "2026-09-15T16:16:13.508Z",
    "updatedAt": "2026-09-15T17:00:00Z",
    "buildPassed": true,
    "lastError": null,
    "lastModel": "opencode-go/muse-spark-1.3-contributor (worker vanished pre-paperwork; human verified + shipped)",
    "lastRepair": {
      "at": "2026-12-15T10:27:19.686Z",
      "action": "reconstructed receipt/manifest"
    }
  },
  {
    "slug": "descender-dive",
    "title": "Descender Dive",
    "category": "generative",
    "stack": "html",
    "stackReason": "keyword html (generative)",
    "aesthetic": "japanese-cyberpunk",
    "theme": "typography",
    "constraints": [
      "sound on interaction (WebAudio, no assets)"
    ],
    "description": "Dive letters underwater; depth bends weight, width, and wobble in real time.",
    "features": [
      "depth slider morphs variable font",
      "click to release bubble letters",
      "tide mode animates kinetic headlines",
      "export poster as PNG"
    ],
    "tags": [
      "typography",
      "variable-fonts",
      "kinetic",
      "canvas"
    ],
    "status": "done",
    "deployed": true,
    "createdAt": "2026-09-15T22:19:59.758Z",
    "updatedAt": "2026-09-15T22:22:33.941Z",
    "buildPassed": true,
    "lastError": null,
    "lastModel": "opencode-go/muse-spark-1.3-contributor"
  },
  {
    "slug": "inkwell-observatory-star-notes",
    "title": "Inkwell Observatory — star notes",
    "category": "viz",
    "stack": "html",
    "stackReason": "seed stack",
    "aesthetic": "grunge",
    "theme": "typography",
    "constraints": [
      "sound on interaction (WebAudio, no assets)",
      "must work with keyboard only"
    ],
    "description": "Inkwell Observatory — star notes",
    "features": [
      "core interaction",
      "polished UI",
      "share/export"
    ],
    "tags": [
      "stars",
      "notes",
      "canvas"
    ],
    "status": "done",
    "deployed": true,
    "createdAt": "2026-09-16T01:00:08.784Z",
    "updatedAt": "2026-09-16T01:03:05.111Z",
    "buildPassed": true,
    "lastError": null,
    "lastModel": "opencode-go/muse-spark-1.3-contributor"
  },
  {
    "slug": "baseline-bazaar",
    "title": "Baseline Bazaar",
    "category": "generative",
    "stack": "html",
    "stackReason": "keyword html (generative)",
    "aesthetic": "sci-fi-terminal",
    "theme": "typography",
    "constraints": [
      "must be playable in 30 seconds",
      "3 colors max (plus black/white)"
    ],
    "description": "Type morphs, bounces and rearranges as you type phrases",
    "features": [
      "live kinetic type canvas",
      "variable font weight sliders",
      "word physics collisions",
      "export as GIF loop"
    ],
    "tags": [
      "typography",
      "kinetic",
      "fonts",
      "playful"
    ],
    "status": "done",
    "deployed": true,
    "createdAt": "2026-09-16T04:24:50.929Z",
    "updatedAt": "2026-09-16T04:28:57.650Z",
    "buildPassed": true,
    "lastError": null,
    "lastModel": "opencode-go/muse-spark-1.3-contributor"
  },
  {
    "slug": "slab-serif-speedway",
    "title": "Slab Serif Speedway",
    "category": "generative",
    "stack": "html",
    "stackReason": "keyword html (generative)",
    "aesthetic": "vaporwave",
    "theme": "typography",
    "constraints": [
      "must react to scroll"
    ],
    "description": "Race variable fonts around a track, speed warps weight and width live.",
    "features": [
      "font-fueled racing controls",
      "live variable weight morphing",
      "photo-finish type posters",
      "shareable race replays"
    ],
    "tags": [
      "typography",
      "variable-fonts",
      "kinetic",
      "playful"
    ],
    "status": "done",
    "deployed": true,
    "createdAt": "2026-09-16T10:30:43.688Z",
    "updatedAt": "2026-09-16T10:33:24.546Z",
    "buildPassed": true,
    "lastError": null,
    "lastModel": "opencode-go/muse-spark-1.3-contributor"
  },
  {
    "slug": "ascender-arcade",
    "title": "Ascender Arcade",
    "category": "game",
    "stack": "html",
    "stackReason": "keyword html (game)",
    "aesthetic": "pixel-art",
    "theme": "typography",
    "constraints": [
      "must have an easter egg",
      "3 colors max (plus black/white)"
    ],
    "description": "Catch rising letters to build words before they escape the screen.",
    "features": [
      "gravity-flipped letter catching",
      "variable-font power-ups",
      "60-second word runs",
      "daily kinetic seed"
    ],
    "tags": [
      "typography",
      "arcade",
      "kinetic",
      "fonts"
    ],
    "status": "done",
    "deployed": true,
    "createdAt": "2026-09-16T16:34:42.955Z",
    "updatedAt": "2026-09-16T16:38:23.228Z",
    "buildPassed": true,
    "lastError": null,
    "lastModel": "opencode-go/muse-spark-1.3-contributor"
  },
  {
    "slug": "kerning-karaoke",
    "title": "Kerning Karaoke",
    "category": "game",
    "stack": "html",
    "stackReason": "keyword html (game)",
    "aesthetic": "glassmorphism",
    "theme": "typography",
    "constraints": [
      "no images — CSS/canvas only"
    ],
    "description": "Sing to space letters, nail the pitch to kern kinetic lyrics perfectly.",
    "features": [
      "Mic pitch controls letter-spacing live",
      "Kinetic variable-font lyric display",
      "Combo scoring for perfect kerns",
      "Shareable encore performance cards"
    ],
    "tags": [
      "typography",
      "karaoke",
      "webaudio",
      "kinetic-type"
    ],
    "status": "done",
    "deployed": true,
    "createdAt": "2026-09-16T22:39:51.650Z",
    "updatedAt": "2026-09-16T22:43:36.645Z",
    "buildPassed": true,
    "lastError": null,
    "lastModel": "opencode-go/muse-spark-1.3-contributor"
  },
  {
    "slug": "reverb-reef",
    "title": "Reverb Reef",
    "category": "generative",
    "stack": "html",
    "stackReason": "keyword html (generative)",
    "aesthetic": "steampunk",
    "theme": "audio",
    "constraints": [
      "must have an easter egg",
      "3 colors max (plus black/white)"
    ],
    "description": "Tap glowing polyps to layer loops into a tide-pool groove.",
    "features": [
      "tap reef creatures to trigger samples",
      "layer loops with tide-cycle sequencer",
      "twist reverb and delay tentacles",
      "export your reef jam as wav"
    ],
    "tags": [
      "webaudio",
      "loops",
      "sampler",
      "playful"
    ],
    "status": "done",
    "deployed": true,
    "createdAt": "2026-09-17T01:01:47.544Z",
    "updatedAt": "2026-09-17T01:04:37.543Z",
    "buildPassed": true,
    "lastError": null,
    "lastModel": "opencode-go/muse-spark-1.3-contributor"
  },
  {
    "slug": "echo-garden-oscillator",
    "title": "Echo Garden Oscillator",
    "category": "generative",
    "stack": "html",
    "stackReason": "keyword html (generative)",
    "aesthetic": "neo-brutalism",
    "theme": "audio",
    "constraints": [
      "3 colors max (plus black/white)",
      "must have an easter egg"
    ],
    "description": "Plant glowing synths in a garden and strum loops into ambient songs.",
    "features": [
      "tap to plant oscillator blooms",
      "drag to bend pitch and panning",
      "auto-looping polyrhythm sequencer",
      "one-click ambient mix export"
    ],
    "tags": [
      "webaudio",
      "ambient",
      "sequencer",
      "toy"
    ],
    "status": "done",
    "deployed": true,
    "createdAt": "2026-09-17T04:49:43.991Z",
    "updatedAt": "2026-09-17T04:52:38.931Z",
    "buildPassed": true,
    "lastError": null,
    "lastModel": "opencode-go/muse-spark-1.3-contributor"
  },
  {
    "slug": "kick-drum-dojo",
    "title": "Kick Drum Dojo",
    "category": "game",
    "stack": "html",
    "stackReason": "keyword html (game)",
    "aesthetic": "extreme-minimal",
    "theme": "audio",
    "constraints": [
      "must have an easter egg"
    ],
    "description": "Tap, layer, and battle beats in a tiny rhythm trainer toy.",
    "features": [
      "16-step kick sequencer",
      "tap timing score mode",
      "WebAudio synthesized drums",
      "shareable beat codes"
    ],
    "tags": [
      "webaudio",
      "rhythm",
      "drums",
      "sequencer"
    ],
    "status": "done",
    "deployed": true,
    "createdAt": "2026-09-17T11:07:59.519Z",
    "updatedAt": "2026-09-17T11:09:57.708Z",
    "buildPassed": true,
    "lastError": null,
    "lastModel": "opencode-go/muse-spark-1.3-contributor"
  },
  {
    "slug": "cinder-ledger-ash-accounts",
    "title": "Cinder Ledger — ash accounts",
    "category": "tool",
    "stack": "vite",
    "stackReason": "seed stack",
    "aesthetic": "bauhaus",
    "theme": "audio",
    "constraints": [
      "sound on interaction (WebAudio, no assets)"
    ],
    "description": "Cinder Ledger — ash accounts",
    "features": [
      "core interaction",
      "polished UI",
      "share/export"
    ],
    "tags": [
      "ash",
      "ledger",
      "tool"
    ],
    "status": "done",
    "deployed": true,
    "createdAt": "2026-09-17T18:08:44.275Z",
    "updatedAt": "2026-09-17T18:12:37.848Z",
    "buildPassed": true,
    "lastError": null,
    "lastModel": "opencode-go/muse-spark-1.3-contributor"
  },
  {
    "slug": "dune-switch-desert-relays",
    "title": "Dune Switch — desert relays",
    "category": "game",
    "stack": "vite",
    "stackReason": "seed stack",
    "aesthetic": "retro-wave",
    "theme": "audio",
    "constraints": [
      "3 colors max (plus black/white)"
    ],
    "description": "Dune Switch — desert relays",
    "features": [
      "core interaction",
      "polished UI",
      "share/export"
    ],
    "tags": [
      "dune",
      "relays",
      "game"
    ],
    "status": "done",
    "deployed": true,
    "createdAt": "2026-09-17T18:25:22.307Z",
    "updatedAt": "2026-09-17T18:32:04.552Z",
    "buildPassed": true,
    "lastError": null,
    "lastModel": "opencode-go/muse-spark-1.3-contributor"
  },
  {
    "slug": "wobble-choir-lab",
    "title": "Wobble Choir Lab",
    "category": "generative",
    "stack": "html",
    "stackReason": "keyword html (generative)",
    "aesthetic": "japanese-minimal",
    "theme": "audio",
    "constraints": [
      "no images — CSS/canvas only",
      "must react to scroll"
    ],
    "description": "Stack wobbly oscillators into a playable choir with morphing vowels.",
    "features": [
      "Drag blobs to pitch-shift voices",
      "Morph vowel filter with one slider",
      "Loop 4-bar choir jam",
      "One-click WebAudio recording"
    ],
    "tags": [
      "webaudio",
      "choir",
      "oscillator",
      "toy",
      "vowels"
    ],
    "status": "done",
    "deployed": true,
    "createdAt": "2026-09-18T00:40:36.399Z",
    "updatedAt": "2026-09-18T00:43:05.795Z",
    "buildPassed": true,
    "lastError": null,
    "lastModel": "opencode/muse-spark-1.3-contributor-free"
  },
  {
    "slug": "tape-loop-lagoon",
    "title": "Tape Loop Lagoon",
    "category": "generative",
    "stack": "html",
    "stackReason": "keyword html (generative)",
    "aesthetic": "grunge",
    "theme": "audio",
    "constraints": [
      "must work with keyboard only"
    ],
    "description": "Loop tape snippets into dreamy lagoon layers with playful pitch and ripple effects",
    "features": [
      "Tap ripples to trigger tape loops",
      "Drag to pitch-bend samples live",
      "Layer 4 loops with fades",
      "Export lagoon mix as wav"
    ],
    "tags": [
      "webaudio",
      "sampling",
      "loops",
      "playground"
    ],
    "status": "done",
    "deployed": true,
    "createdAt": "2026-09-18T01:03:21.821Z",
    "updatedAt": "2026-09-18T01:06:19.524Z",
    "buildPassed": true,
    "lastError": null,
    "lastModel": "opencode/muse-spark-1.3-contributor-free"
  },
  {
    "slug": "sub-bass-sandbox",
    "title": "Sub Bass Sandbox",
    "category": "generative",
    "stack": "html",
    "stackReason": "keyword html (generative)",
    "aesthetic": "memphis",
    "theme": "audio",
    "constraints": [
      "3 colors max (plus black/white)",
      "no images — CSS/canvas only"
    ],
    "description": "Playful 808 synth toy with sequencer, glide and room echo.",
    "features": [
      "16-step bass sequencer",
      "glide and distortion knobs",
      "one-tap pattern randomizer",
      "WebAudio echo room"
    ],
    "tags": [
      "bass",
      "webaudio",
      "sequencer",
      "synth"
    ],
    "status": "done",
    "deployed": true,
    "createdAt": "2026-09-18T06:47:55.442Z",
    "updatedAt": "2026-09-18T06:49:57.285Z",
    "buildPassed": true,
    "lastError": null,
    "lastModel": "opencode/muse-spark-1.3-contributor-free"
  },
  {
    "slug": "granular-grove-synth",
    "title": "Granular Grove Synth",
    "category": "generative",
    "stack": "html",
    "stackReason": "keyword html (generative)",
    "aesthetic": "glassmorphism",
    "theme": "audio",
    "constraints": [
      "must work with keyboard only"
    ],
    "description": "Scatter field recordings into evolving granular clouds you conduct with gestures.",
    "features": [
      "drag-drop sampling with auto-slice",
      "xy-pad grain cloud control",
      "tap-tempo echo trails",
      "one-click loop export"
    ],
    "tags": [
      "webaudio",
      "granular",
      "sampling",
      "toy",
      "loops"
    ],
    "status": "done",
    "deployed": true,
    "createdAt": "2026-09-18T12:58:56.046Z",
    "updatedAt": "2026-09-18T13:01:31.447Z",
    "buildPassed": true,
    "lastError": null,
    "lastModel": "opencode/muse-spark-1.3-contributor-free"
  },
  {
    "slug": "vinyl-crackle-cove",
    "title": "Vinyl Crackle Cove",
    "category": "generative",
    "stack": "html",
    "stackReason": "keyword html (generative)",
    "aesthetic": "pop-art",
    "theme": "audio",
    "constraints": [
      "no images — CSS/canvas only"
    ],
    "description": "Loop dusty vinyl textures into evolving lo-fi beats with crackle and wow.",
    "features": [
      "crate-digging sample picker",
      "crackle and wow sliders",
      "tap-tempo loop chopper",
      "one-click beat export"
    ],
    "tags": [
      "webaudio",
      "lofi",
      "sampler",
      "loops"
    ],
    "status": "done",
    "deployed": true,
    "createdAt": "2026-09-18T13:47:53.712Z",
    "updatedAt": "2026-09-18T13:52:25.583Z",
    "buildPassed": true,
    "lastError": null,
    "lastModel": "opencode/muse-spark-1.3-contributor-free"
  },
  {
    "slug": "hi-hat-habitat",
    "title": "Hi-Hat Habitat",
    "category": "generative",
    "stack": "html",
    "stackReason": "keyword html (generative)",
    "aesthetic": "biomorphic",
    "theme": "audio",
    "constraints": [
      "must be playable in 30 seconds"
    ],
    "description": "Breed tiny hi-hat patterns that evolve into glitchy rhythms",
    "features": [
      "evolving hat sequencer",
      "tap to mutate patterns",
      "WebAudio synthesis",
      "shareable rhythm seeds"
    ],
    "tags": [
      "webaudio",
      "rhythm",
      "sequencer",
      "generative"
    ],
    "status": "done",
    "deployed": true,
    "createdAt": "2026-09-18T20:39:26.121Z",
    "updatedAt": "2026-09-18T20:43:11.745Z",
    "buildPassed": true,
    "lastError": null,
    "lastModel": "opencode/muse-spark-1.3-contributor-free"
  },
  {
    "slug": "fader-fern-playground",
    "title": "Fader Fern Playground",
    "category": "generative",
    "stack": "html",
    "stackReason": "keyword html (generative)",
    "aesthetic": "vaporwave",
    "theme": "audio",
    "constraints": [
      "sound on interaction (WebAudio, no assets)"
    ],
    "description": "Pluck glowing ferns to stack loops into misty jungle rhythms.",
    "features": [
      "tap ferns to trigger samples",
      "layer 4-bar loop recorder",
      "dial delay and filter live",
      "randomize groove seeds"
    ],
    "tags": [
      "webaudio",
      "loops",
      "sampler",
      "playful"
    ],
    "status": "done",
    "deployed": true,
    "createdAt": "2026-09-18T20:59:20.688Z",
    "updatedAt": "2026-09-18T21:03:09.414Z",
    "buildPassed": true,
    "lastError": null,
    "lastModel": "opencode/muse-spark-1.3-contributor-free"
  },
  {
    "slug": "chorus-bloom-box",
    "title": "Chorus Bloom Box",
    "category": "generative",
    "stack": "html",
    "stackReason": "keyword html (generative)",
    "aesthetic": "bauhaus",
    "theme": "audio",
    "constraints": [
      "single HTML file if html stack, single component if vite"
    ],
    "description": "Paint arpeggios that ripple into glowing blooms with every chord.",
    "features": [
      "Click-drag petal sequencer grid",
      "Live filter and delay blooms",
      "Generative arpeggio mutations",
      "One-tap loop record and share"
    ],
    "tags": [
      "webaudio",
      "arpeggio",
      "generative",
      "visualizer"
    ],
    "status": "done",
    "deployed": true,
    "createdAt": "2026-09-19T01:01:58.987Z",
    "updatedAt": "2026-09-19T01:04:18.752Z",
    "buildPassed": true,
    "lastError": null,
    "lastModel": "opencode/muse-spark-1.3-contributor-free",
    "quarantined": false,
    "quarantineReason": null,
    "quality": {
      "status": "ok",
      "checks": [
        {
          "width": 375,
          "height": 812,
          "errors": [],
          "nonBlank": true,
          "interactive": 147,
          "action": {
            "clicked": "button",
            "key": "ArrowRight",
            "dragged": true,
            "tried": []
          },
          "changed": true,
          "textLen": 849,
          "canvas": 1,
          "canvasCheck": {
            "blankBefore": null,
            "blankAfter": null,
            "colorsAfter": 4096,
            "changed": true,
            "domChanged": true
          }
        },
        {
          "width": 1280,
          "height": 800,
          "errors": [],
          "nonBlank": true,
          "interactive": 147,
          "action": {
            "clicked": "button",
            "key": "ArrowRight",
            "dragged": true,
            "tried": []
          },
          "changed": true,
          "textLen": 849,
          "canvas": 1
        }
      ],
      "at": "2026-12-15T11:39:37.251Z",
      "source": "repair",
      "model": "opencode-go/deepseek-v4.1-flash#high"
    },
    "lastRepair": {
      "at": "2026-12-15T11:39:37.251Z",
      "action": "repair passed smoke gate",
      "reason": "375px: console/page errors: pageerror: Unexpected token '.'"
    }
  },
  {
    "slug": "pocket-polyrhythm-park",
    "title": "Pocket Polyrhythm Park",
    "category": "game",
    "stack": "html",
    "stackReason": "keyword html (game)",
    "aesthetic": "swiss",
    "theme": "audio",
    "constraints": [
      "uses only one interaction type (click OR drag OR type)",
      "3 colors max (plus black/white)"
    ],
    "description": "Tap layered loops to build shifting polyrhythms in a playful pocket park.",
    "features": [
      "Tap-grid polyrhythm sequencer",
      "Layerable WebAudio drum voices",
      "Tempo morph slider",
      "Shareable groove link"
    ],
    "tags": [
      "webaudio",
      "rhythm",
      "sequencer",
      "toy"
    ],
    "status": "done",
    "deployed": true,
    "createdAt": "2026-09-19T04:15:35.117Z",
    "updatedAt": "2026-09-19T04:19:59.143Z",
    "buildPassed": true,
    "lastError": null,
    "lastModel": "opencode/muse-spark-1.3-contributor-free"
  },
  {
    "slug": "copper-kite",
    "title": "Copper Kite",
    "category": "generative",
    "stack": "html",
    "stackReason": "keyword html (generative)",
    "aesthetic": "steampunk",
    "theme": "audio",
    "constraints": [
      "sound on interaction (WebAudio, no assets)",
      "must react to scroll"
    ],
    "description": "Fly a kite that telegraphs the wind.",
    "features": [
      "wind sim",
      "kite canvas",
      "gust code"
    ],
    "tags": [
      "kite",
      "wind",
      "telegraph"
    ],
    "status": "needs-human",
    "deployed": false,
    "createdAt": "2026-09-19T10:26:48.516Z",
    "updatedAt": "2026-09-23T00:00:00Z",
    "buildPassed": false,
    "lastError": "superseded — shipped under a suffixed variant; parked, do not retry (scaffold untouched — worker wrote no app code)",
    "retries": 99,
    "lastModel": "opencode/muse-spark-1.3-contributor-free"
  },
  {
    "slug": "fog-market",
    "title": "Fog Market",
    "category": "game",
    "stack": "html",
    "stackReason": "keyword html (game)",
    "aesthetic": "cyberpunk",
    "theme": "audio",
    "constraints": [
      "single HTML file if html stack, single component if vite"
    ],
    "description": "Trade goods you can barely see.",
    "features": [
      "mist stalls",
      "blind trade",
      "fog horn"
    ],
    "tags": [
      "fog",
      "market",
      "game"
    ],
    "status": "needs-human",
    "deployed": false,
    "createdAt": "2026-09-19T10:32:03.742Z",
    "updatedAt": "2026-09-23T00:00:00Z",
    "buildPassed": false,
    "lastError": "superseded — shipped under a suffixed variant; parked, do not retry (scaffold untouched — worker wrote no app code)",
    "retries": 99,
    "lastModel": "opencode/muse-spark-1.3-contributor-free"
  },
  {
    "slug": "rust-atlas",
    "title": "Rust Atlas",
    "category": "viz",
    "stack": "html",
    "stackReason": "no strong keyword — random",
    "aesthetic": "retro-wave",
    "theme": "audio",
    "constraints": [
      "must work with keyboard only"
    ],
    "description": "Log slow decay as a beautiful oxidation map.",
    "features": [
      "rust log",
      "patina viz",
      "decay export"
    ],
    "tags": [
      "rust",
      "diary",
      "canvas"
    ],
    "status": "done",
    "deployed": true,
    "createdAt": "2026-09-19T16:39:10.626Z",
    "updatedAt": "2026-11-21T11:52:20.837Z",
    "buildPassed": true,
    "lastError": null,
    "retries": 1,
    "lastModel": "opencode-go/deepseek-v4.1-flash#high"
  },
  {
    "slug": "ice-melt-emkn",
    "title": "Ice Melt",
    "category": "viz",
    "stack": "vite",
    "stackReason": "no strong keyword — random",
    "aesthetic": "extreme-minimal",
    "theme": "audio",
    "constraints": [
      "single HTML file if html stack, single component if vite"
    ],
    "description": "Watch a glacier melt in real time.",
    "features": [
      "melt sim",
      "year scrubber",
      "sea-level meter"
    ],
    "tags": [
      "climate",
      "viz",
      "physics"
    ],
    "status": "needs-human",
    "deployed": false,
    "createdAt": "2026-09-19T22:51:22.915Z",
    "updatedAt": "2026-09-19T22:51:48.253Z",
    "buildPassed": false,
    "lastError": "build failed",
    "retries": 1,
    "lastModel": "opencode/muse-spark-1.3-contributor-free"
  },
  {
    "slug": "ghost-antenna-12o7",
    "title": "Ghost Antenna",
    "category": "social",
    "stack": "vite",
    "stackReason": "no strong keyword — random",
    "aesthetic": "dark-fantasy",
    "theme": "audio",
    "constraints": [
      "no images — CSS/canvas only",
      "3 colors max (plus black/white)"
    ],
    "description": "Leave messages for strangers' radios.",
    "features": [
      "message tuner",
      "static viz",
      "signal board"
    ],
    "tags": [
      "radio",
      "social",
      "audio"
    ],
    "status": "done",
    "deployed": true,
    "createdAt": "2026-09-20T01:00:48.890Z",
    "updatedAt": "2026-09-20T01:06:05.311Z",
    "buildPassed": true,
    "lastError": null,
    "retries": 1,
    "lastModel": "manual-placeholder-dark-fantasy"
  },
  {
    "slug": "fog-market-q4yd",
    "title": "Fog Market",
    "category": "game",
    "stack": "html",
    "stackReason": "keyword html (game)",
    "aesthetic": "pop-art",
    "theme": "audio",
    "constraints": [
      "must work with keyboard only"
    ],
    "description": "Trade goods you can barely see.",
    "features": [
      "mist stalls",
      "blind trade",
      "fog horn"
    ],
    "tags": [
      "fog",
      "market",
      "game"
    ],
    "status": "done",
    "deployed": true,
    "createdAt": "2026-09-20T05:32:15.834Z",
    "updatedAt": "2026-09-22T05:00:00Z",
    "buildPassed": true,
    "lastError": null,
    "retries": 1,
    "lastModel": "unknown repair pass in worktree (Sep 20); human verified + shipped"
  },
  {
    "slug": "inkwell-observatory",
    "title": "Inkwell Observatory",
    "category": "viz",
    "stack": "vite",
    "stackReason": "no strong keyword — random",
    "aesthetic": "bauhaus",
    "theme": "audio",
    "constraints": [
      "must have an easter egg"
    ],
    "description": "Chart star notes from an ink-dark hill.",
    "features": [
      "star chart",
      "night notes",
      "constellation link"
    ],
    "tags": [
      "stars",
      "notes",
      "canvas"
    ],
    "status": "needs-human",
    "deployed": false,
    "createdAt": "2026-09-20T13:07:37.390Z",
    "updatedAt": "2026-09-20T13:07:58.888Z",
    "buildPassed": false,
    "lastError": "build failed",
    "retries": 1,
    "lastModel": "opencode/muse-spark-1.3-contributor-free"
  },
  {
    "slug": "puddle-atlas-8sxw",
    "title": "Puddle Atlas",
    "category": "viz",
    "stack": "vite",
    "stackReason": "no strong keyword — random",
    "aesthetic": "japanese-cyberpunk",
    "theme": "audio",
    "constraints": [
      "must react to scroll"
    ],
    "description": "Map every puddle on your street.",
    "features": [
      "puddle log",
      "rain viz",
      "evaporation timer"
    ],
    "tags": [
      "maps",
      "weather",
      "canvas"
    ],
    "status": "needs-human",
    "deployed": false,
    "createdAt": "2026-09-20T19:18:33.773Z",
    "updatedAt": "2026-09-20T19:18:54.265Z",
    "buildPassed": false,
    "lastError": "build failed",
    "retries": 1,
    "lastModel": "opencode/muse-spark-1.3-contributor-free"
  },
  {
    "slug": "moth-radio",
    "title": "Moth Radio",
    "category": "social",
    "stack": "html",
    "stackReason": "no strong keyword — random",
    "aesthetic": "japanese-minimal",
    "theme": "audio",
    "constraints": [
      "must have an easter egg",
      "3 colors max (plus black/white)"
    ],
    "description": "Trade night signals with fellow moths.",
    "features": [
      "night dial",
      "signal trade",
      "swarm board"
    ],
    "tags": [
      "moth",
      "radio",
      "night"
    ],
    "status": "done",
    "deployed": true,
    "createdAt": "2026-09-21T01:03:39.631Z",
    "updatedAt": "2026-09-21T01:40:04.000Z",
    "buildPassed": true,
    "lastError": null,
    "retries": 1,
    "lastModel": "opencode/muse-spark-1.3-contributor-free"
  },
  {
    "slug": "dune-switch",
    "title": "Dune Switch",
    "category": "game",
    "stack": "html",
    "stackReason": "keyword html (game)",
    "aesthetic": "sci-fi-terminal",
    "theme": "audio",
    "constraints": [
      "sound on interaction (WebAudio, no assets)"
    ],
    "description": "Flip desert relays before the storm hits.",
    "features": [
      "relay grid",
      "storm timer",
      "caravan score"
    ],
    "tags": [
      "dune",
      "relays",
      "game"
    ],
    "status": "needs-human",
    "deployed": false,
    "createdAt": "2026-09-21T01:29:09.643Z",
    "updatedAt": "2026-09-23T00:00:00Z",
    "buildPassed": false,
    "lastError": "superseded — shipped under a suffixed variant; parked, do not retry (scaffold untouched — worker wrote no app code)",
    "retries": 99,
    "lastModel": "opencode/muse-spark-1.3-contributor-free"
  },
  {
    "slug": "fog-market-mist-trading",
    "title": "Fog Market — mist trading",
    "category": "game",
    "stack": "html",
    "stackReason": "seed stack",
    "aesthetic": "organic-brutalist",
    "theme": "audio",
    "constraints": [
      "uses only one interaction type (click OR drag OR type)",
      "must react to scroll"
    ],
    "description": "Fog Market — mist trading",
    "features": [
      "core interaction",
      "polished UI",
      "share/export"
    ],
    "tags": [
      "fog",
      "market",
      "game"
    ],
    "status": "needs-human",
    "deployed": false,
    "createdAt": "2026-09-21T08:31:21.582Z",
    "updatedAt": "2026-09-21T08:31:47.572Z",
    "buildPassed": false,
    "lastError": "scaffold untouched — worker wrote no app code",
    "retries": 1,
    "lastModel": "opencode/muse-spark-1.3-contributor-free"
  },
  {
    "slug": "tape-loop-garden",
    "title": "Tape Loop Garden",
    "category": "generative",
    "stack": "html",
    "stackReason": "keyword html (generative)",
    "aesthetic": "steampunk",
    "theme": "audio",
    "constraints": [
      "single HTML file if html stack, single component if vite",
      "must react to scroll"
    ],
    "description": "Overgrown tape loops you plant, prune, and crossfade into ambient rhythms.",
    "features": [
      "plant draggable loop seeds",
      "drag stems to pitch and pan",
      "rain mode mutates rhythms",
      "one-tap mix record and share"
    ],
    "tags": [
      "webaudio",
      "loops",
      "ambient",
      "toy"
    ],
    "status": "done",
    "deployed": true,
    "createdAt": "2026-09-21T14:42:04.751Z",
    "updatedAt": "2026-09-21T14:48:00.858Z",
    "buildPassed": true,
    "lastError": null,
    "lastModel": "opencode/muse-spark-1.3-contributor-free"
  },
  {
    "slug": "bubble-reverb-arcade",
    "title": "Bubble Reverb Arcade",
    "category": "generative",
    "stack": "html",
    "stackReason": "keyword html (generative)",
    "aesthetic": "dark-fantasy",
    "theme": "audio",
    "constraints": [
      "must react to scroll",
      "must work with keyboard only"
    ],
    "description": "Poke bouncing blobs to layer loops, delays, and wobbly pitch-shifted harmonies.",
    "features": [
      "tap blobs to trigger samples",
      "stack loops with live delay",
      "pitch-bend by dragging blobs",
      "export your jam as wav"
    ],
    "tags": [
      "webaudio",
      "loops",
      "samples",
      "toy"
    ],
    "status": "done",
    "deployed": true,
    "createdAt": "2026-09-21T21:06:03.695Z",
    "updatedAt": "2026-09-21T21:14:29.692Z",
    "buildPassed": true,
    "lastError": null,
    "lastModel": "opencode/muse-spark-1.3-contributor-free"
  },
  {
    "slug": "velvet-metronome-club",
    "title": "Velvet Metronome Club",
    "category": "generative",
    "stack": "html",
    "stackReason": "keyword html (generative)",
    "aesthetic": "pop-art",
    "theme": "audio",
    "constraints": [
      "no images — CSS/canvas only"
    ],
    "description": "Layer humming loops into evolving choir chords with tap tempo.",
    "features": [
      "4-track hum looper with WebAudio filters",
      "Tap tempo and swing slider",
      "One-click choir chord presets",
      "Export loop as WAV"
    ],
    "tags": [
      "webaudio",
      "looper",
      "voice",
      "rhythm"
    ],
    "status": "done",
    "deployed": true,
    "createdAt": "2026-09-21T21:32:33.635Z",
    "updatedAt": "2026-09-21T21:42:28.640Z",
    "buildPassed": true,
    "lastError": null,
    "lastModel": "opencode/muse-spark-1.3-contributor-free"
  },
  {
    "slug": "static-bloom-choir",
    "title": "Static Bloom Choir",
    "category": "generative",
    "stack": "html",
    "stackReason": "keyword html (generative)",
    "aesthetic": "cyberpunk",
    "theme": "audio",
    "constraints": [
      "no external fonts — system fonts only",
      "sound on interaction (WebAudio, no assets)"
    ],
    "description": "Loopable petal synths bloom into ambient choirs you conduct by dragging.",
    "features": [
      "drag petals to pitch-shift voices",
      "tap rhythm to seed bloom patterns",
      "layer WebAudio choir pads",
      "export 8-second lullaby loops"
    ],
    "tags": [
      "webaudio",
      "ambient",
      "toy",
      "loops"
    ],
    "status": "done",
    "deployed": true,
    "createdAt": "2026-09-22T01:04:27.144Z",
    "updatedAt": "2026-09-22T01:11:44.730Z",
    "buildPassed": true,
    "lastError": null,
    "lastModel": "opencode/muse-spark-1.3-contributor-free"
  },
  {
    "slug": "wobble-drum-picnic",
    "title": "Wobble Drum Picnic",
    "category": "generative",
    "stack": "html",
    "stackReason": "keyword html (generative)",
    "aesthetic": "biomorphic",
    "theme": "audio",
    "constraints": [
      "must have an easter egg"
    ],
    "description": "Tap tiles to layer wobbly drum loops into goofy polyrhythms.",
    "features": [
      "tap pad to trigger drums",
      "stack loops into polyrhythms",
      "wobble pitch-bend slider",
      "shareable beat link"
    ],
    "tags": [
      "webaudio",
      "rhythm",
      "drums",
      "playful"
    ],
    "status": "done",
    "deployed": true,
    "createdAt": "2026-09-22T03:55:18.892Z",
    "updatedAt": "2026-09-22T03:57:48.545Z",
    "buildPassed": true,
    "lastError": null,
    "lastModel": "opencode/muse-spark-1.3-contributor-free"
  },
  {
    "slug": "hiss-harbor-choir",
    "title": "Hiss Harbor Choir",
    "category": "generative",
    "stack": "html",
    "stackReason": "keyword html (generative)",
    "aesthetic": "extreme-minimal",
    "theme": "audio",
    "constraints": [
      "must work with keyboard only",
      "single HTML file if html stack, single component if vite"
    ],
    "description": "Tap tide pools to layer hisses, kicks and chimes into lo-fi loops.",
    "features": [
      "tap grid to trigger samples",
      "stack loops with live fx",
      "random tide remix button",
      "one-tap record and share"
    ],
    "tags": [
      "webaudio",
      "loops",
      "sampler",
      "lofi"
    ],
    "status": "done",
    "deployed": true,
    "createdAt": "2026-09-22T10:02:48.706Z",
    "updatedAt": "2026-09-22T10:08:09.898Z",
    "buildPassed": true,
    "lastError": null,
    "retries": 1,
    "lastModel": "opencode-go/muse-spark-1.3-contributor"
  },
  {
    "slug": "glass-arp-playground",
    "title": "Glass Arp Playground",
    "category": "generative",
    "stack": "html",
    "stackReason": "keyword html (generative)",
    "aesthetic": "japanese-minimal",
    "theme": "audio",
    "constraints": [
      "sound on interaction (WebAudio, no assets)",
      "single HTML file if html stack, single component if vite"
    ],
    "description": "Tap glass tiles to weave pentatonic arps with shimmering delay trails.",
    "features": [
      "16-tile tap arpeggiator",
      "drag tempo and feedback sliders",
      "one-tap scale randomizer",
      "record 8s loop export"
    ],
    "tags": [
      "webaudio",
      "arpeggio",
      "toy",
      "delay"
    ],
    "status": "done",
    "deployed": true,
    "createdAt": "2026-09-22T10:14:29.495Z",
    "updatedAt": "2026-09-22T10:16:57.641Z",
    "buildPassed": true,
    "lastError": null,
    "lastModel": "opencode-go/muse-spark-1.3-contributor"
  },
  {
    "slug": "copper-kite-v2g4",
    "title": "Copper Kite",
    "category": "generative",
    "stack": "html",
    "stackReason": "keyword html (generative)",
    "aesthetic": "japanese-cyberpunk",
    "theme": "audio",
    "constraints": [
      "3 colors max (plus black/white)"
    ],
    "description": "Fly a kite that telegraphs the wind.",
    "features": [
      "wind sim",
      "kite canvas",
      "gust code"
    ],
    "tags": [
      "kite",
      "wind",
      "telegraph"
    ],
    "status": "done",
    "deployed": true,
    "createdAt": "2026-09-22T16:23:12.457Z",
    "updatedAt": "2026-09-22T16:25:44.525Z",
    "buildPassed": true,
    "lastError": null,
    "lastModel": "opencode-go/muse-spark-1.3-contributor"
  },
  {
    "slug": "juniper-signal-garden",
    "title": "Juniper Signal Garden",
    "category": "game",
    "stack": "html",
    "stackReason": "keyword html (game)",
    "aesthetic": "glassmorphism",
    "theme": "audio",
    "constraints": [
      "sound on interaction (WebAudio, no assets)",
      "must be playable in 30 seconds"
    ],
    "description": "Grow shrubs that flash signals.",
    "features": [
      "signal seeds",
      "garden grid",
      "harvest code"
    ],
    "tags": [
      "garden",
      "signals",
      "game"
    ],
    "status": "done",
    "deployed": true,
    "createdAt": "2026-09-22T22:42:09.478Z",
    "updatedAt": "2026-09-22T22:43:57.667Z",
    "buildPassed": true,
    "lastError": null,
    "lastModel": "opencode-go/muse-spark-1.3-contributor"
  },
  {
    "slug": "echo-fern-sequencer",
    "title": "Echo Fern Sequencer",
    "category": "generative",
    "stack": "html",
    "stackReason": "keyword html (generative)",
    "aesthetic": "steampunk",
    "theme": "audio",
    "constraints": [
      "sound on interaction (WebAudio, no assets)",
      "must react to scroll"
    ],
    "description": "Paint looped beats on a mossy step grid with dripping reverb blooms.",
    "features": [
      "16-step paintable beat grid",
      "built-in WebAudio drum samples",
      "drag-to-bend delay and reverb",
      "instant rhythm seed sharing"
    ],
    "tags": [
      "webaudio",
      "sequencer",
      "loops",
      "reverb"
    ],
    "status": "done",
    "deployed": true,
    "createdAt": "2026-09-23T01:02:28.297Z",
    "updatedAt": "2026-09-23T01:04:47.866Z",
    "buildPassed": true,
    "lastError": null,
    "lastModel": "opencode-go/muse-spark-1.3-contributor"
  },
  {
    "slug": "neon-apiary",
    "title": "Neon Apiary",
    "category": "game",
    "stack": "html",
    "stackReason": "seed stack",
    "aesthetic": "neo-brutalism",
    "theme": "audio",
    "constraints": [
      "3 colors max (plus black/white)"
    ],
    "description": "Neon Apiary",
    "features": [
      "core interaction",
      "polished UI",
      "share/export"
    ],
    "tags": [
      "bees",
      "neon",
      "game"
    ],
    "status": "done",
    "deployed": true,
    "createdAt": "2026-09-23T04:55:05.035Z",
    "updatedAt": "2026-09-23T04:58:21.491Z",
    "buildPassed": true,
    "lastError": null,
    "lastModel": "opencode-go/muse-spark-1.3-contributor"
  },
  {
    "slug": "pebble-semaphore",
    "title": "Pebble Semaphore",
    "category": "tool",
    "stack": "html",
    "stackReason": "seed stack",
    "aesthetic": "vaporwave",
    "theme": "physics",
    "constraints": [
      "must work with keyboard only"
    ],
    "description": "Pebble Semaphore",
    "features": [
      "core interaction",
      "polished UI",
      "share/export"
    ],
    "tags": [
      "semaphore",
      "signals",
      "tool"
    ],
    "status": "done",
    "deployed": true,
    "createdAt": "2026-09-24T17:08:24.862Z",
    "updatedAt": "2026-09-24T17:10:55.627Z",
    "buildPassed": true,
    "lastError": null,
    "lastModel": "opencode-go/muse-spark-1.3-contributor"
  },
  {
    "slug": "orbit-spring-atelier",
    "title": "Orbit Spring Atelier",
    "category": "generative",
    "stack": "html",
    "stackReason": "keyword html (generative)",
    "aesthetic": "dark-fantasy",
    "theme": "physics",
    "constraints": [
      "single HTML file if html stack, single component if vite"
    ],
    "description": "Pluck springs to spawn orbiting particles that sing as gravity bends them.",
    "features": [
      "drag-and-fling particle slingshot",
      "tunable gravity wells",
      "spring-mesh collisions",
      "one-click loop export"
    ],
    "tags": [
      "gravity",
      "springs",
      "particles",
      "generative"
    ],
    "status": "done",
    "deployed": true,
    "createdAt": "2026-09-25T17:15:50.301Z",
    "updatedAt": "2026-09-25T17:18:36.143Z",
    "buildPassed": true,
    "lastError": null,
    "lastModel": "opencode/muse-spark-1.3-contributor-free"
  },
  {
    "slug": "ivory-lowtide",
    "title": "Ivory Lowtide",
    "category": "viz",
    "stack": "vite",
    "stackReason": "no strong keyword — random",
    "aesthetic": "bauhaus",
    "theme": "physics",
    "constraints": [
      "must react to scroll",
      "uses only one interaction type (click OR drag OR type)"
    ],
    "description": "Read the tide in shades of ivory.",
    "features": [
      "tide reader",
      "ivory chart",
      "lowtide alarm"
    ],
    "tags": [
      "tide",
      "ivory",
      "canvas"
    ],
    "status": "done",
    "deployed": true,
    "createdAt": "2026-09-26T05:21:36.504Z",
    "updatedAt": "2026-09-26T05:32:26.597Z",
    "buildPassed": true,
    "lastError": null,
    "lastModel": "opencode/muse-spark-1.3-contributor-free"
  },
  {
    "slug": "umber-lighthouse-choir",
    "title": "Umber Lighthouse Choir",
    "category": "generative",
    "stack": "html",
    "stackReason": "keyword html (generative)",
    "aesthetic": "organic-brutalist",
    "theme": "physics",
    "constraints": [
      "sound on interaction (WebAudio, no assets)",
      "single HTML file if html stack, single component if vite"
    ],
    "description": "A lighthouse that sings ships home.",
    "features": [
      "beam choir",
      "fog voices",
      "harbor log"
    ],
    "tags": [
      "choir",
      "lighthouse",
      "audio"
    ],
    "status": "done",
    "deployed": true,
    "createdAt": "2026-09-26T17:39:22.507Z",
    "updatedAt": "2026-09-26T17:41:16.275Z",
    "buildPassed": true,
    "lastError": null,
    "lastModel": "opencode/muse-spark-1.3-contributor-free"
  },
  {
    "slug": "glasswing-market",
    "title": "Glasswing Market",
    "category": "game",
    "stack": "html",
    "stackReason": "keyword html (game)",
    "aesthetic": "cottagecore",
    "theme": "physics",
    "constraints": [
      "single HTML file if html stack, single component if vite"
    ],
    "description": "Trade transparent butterfly goods.",
    "features": [
      "glass stalls",
      "wing trade",
      "market score"
    ],
    "tags": [
      "market",
      "glass",
      "game"
    ],
    "status": "done",
    "deployed": true,
    "createdAt": "2026-09-26T23:45:14.613Z",
    "updatedAt": "2026-09-26T23:47:42.404Z",
    "buildPassed": true,
    "lastError": null,
    "lastModel": "opencode/muse-spark-1.3-contributor-free"
  },
  {
    "slug": "gravity-harp-garden",
    "title": "Gravity Harp Garden",
    "category": "generative",
    "stack": "html",
    "stackReason": "keyword html (generative)",
    "aesthetic": "cyberpunk",
    "theme": "physics",
    "constraints": [
      "must have an easter egg",
      "must work with keyboard only"
    ],
    "description": "Pluck gravity strings that drop particles into generative melodies.",
    "features": [
      "Drag to bend gravity strings",
      "Particles trigger sampled plucks",
      "Spring physics on release",
      "Save tiny seed loops"
    ],
    "tags": [
      "gravity",
      "springs",
      "particles",
      "generative"
    ],
    "status": "done",
    "deployed": true,
    "createdAt": "2026-09-27T01:02:29.341Z",
    "updatedAt": "2026-09-27T01:06:45.186Z",
    "buildPassed": true,
    "lastError": null,
    "lastModel": "opencode/muse-spark-1.3-contributor-free"
  },
  {
    "slug": "midnight-trolley-ledger",
    "title": "Midnight Trolley Ledger",
    "category": "tool",
    "stack": "vite",
    "stackReason": "keyword vite (tool)",
    "aesthetic": "extreme-minimal",
    "theme": "physics",
    "constraints": [
      "3 colors max (plus black/white)",
      "uses only one interaction type (click OR drag OR type)"
    ],
    "description": "Balance the books of a night trolley.",
    "features": [
      "fare log",
      "night routes",
      "ledger totals"
    ],
    "tags": [
      "ledger",
      "trolley",
      "tool"
    ],
    "status": "done",
    "deployed": true,
    "createdAt": "2026-09-27T05:56:21.767Z",
    "updatedAt": "2026-09-27T06:07:59.374Z",
    "buildPassed": true,
    "lastError": null,
    "retries": 1,
    "lastModel": "opencode/muse-spark-1.3-contributor-free (worker pass; tick verify failed on deleted node_modules symlink, human restored symlink + rebuilt green)"
  },
  {
    "slug": "eelgrass-ensemble",
    "title": "Eelgrass Ensemble",
    "category": "generative",
    "stack": "html",
    "stackReason": "keyword html (generative)",
    "aesthetic": "glassmorphism",
    "theme": "physics",
    "constraints": [
      "3 colors max (plus black/white)"
    ],
    "description": "Conduct an underwater grass band.",
    "features": [
      "tide baton",
      "grass voices",
      "reef mix"
    ],
    "tags": [
      "eelgrass",
      "band",
      "audio"
    ],
    "status": "done",
    "deployed": true,
    "createdAt": "2026-09-27T12:14:39.623Z",
    "updatedAt": "2026-09-27T12:17:50.891Z",
    "buildPassed": true,
    "lastError": null,
    "lastModel": "opencode/muse-spark-1.3-contributor-free"
  },
  {
    "slug": "piston-poetry-club",
    "title": "Piston Poetry Club",
    "category": "generative",
    "stack": "html",
    "stackReason": "keyword html (generative)",
    "aesthetic": "japanese-cyberpunk",
    "theme": "physics",
    "constraints": [
      "no images — CSS/canvas only"
    ],
    "description": "Steam pistons hammer out verses.",
    "features": [
      "piston meter",
      "verse engine",
      "poetry bellows"
    ],
    "tags": [
      "poetry",
      "steam",
      "generator"
    ],
    "status": "done",
    "deployed": true,
    "createdAt": "2026-09-27T18:20:33.366Z",
    "updatedAt": "2026-09-27T18:23:02.409Z",
    "buildPassed": true,
    "lastError": null,
    "lastModel": "opencode/muse-spark-1.3-contributor-free"
  },
  {
    "slug": "waxwing-weather-station",
    "title": "Waxwing Weather Station",
    "category": "viz",
    "stack": "html",
    "stackReason": "no strong keyword — random",
    "aesthetic": "japanese-minimal",
    "theme": "physics",
    "constraints": [
      "no external fonts — system fonts only",
      "must work with keyboard only"
    ],
    "description": "Birds forecast the weather in flocks.",
    "features": [
      "flock radar",
      "waxwing log",
      "sky export"
    ],
    "tags": [
      "weather",
      "birds",
      "canvas"
    ],
    "status": "done",
    "deployed": true,
    "createdAt": "2026-09-28T00:30:01.326Z",
    "updatedAt": "2026-09-28T00:33:58.349Z",
    "buildPassed": true,
    "lastError": null,
    "lastModel": "opencode/muse-spark-1.3-contributor-free"
  },
  {
    "slug": "salt-meridian",
    "title": "Salt Meridian",
    "category": "viz",
    "stack": "html",
    "stackReason": "seed stack",
    "aesthetic": "biomorphic",
    "theme": "physics",
    "constraints": [
      "uses only one interaction type (click OR drag OR type)"
    ],
    "description": "Salt Meridian",
    "features": [
      "core interaction",
      "polished UI",
      "share/export"
    ],
    "tags": [
      "salt",
      "meridian",
      "canvas"
    ],
    "status": "done",
    "deployed": true,
    "createdAt": "2026-09-28T01:03:39.818Z",
    "updatedAt": "2026-09-28T01:06:57.548Z",
    "buildPassed": true,
    "lastError": null,
    "lastModel": "opencode/muse-spark-1.3-contributor-free"
  },
  {
    "slug": "fable-foundry",
    "title": "Fable Foundry",
    "category": "generative",
    "stack": "html",
    "stackReason": "keyword html (generative)",
    "aesthetic": "steampunk",
    "theme": "physics",
    "constraints": [
      "must work with keyboard only"
    ],
    "description": "Smelt morals into tiny fables.",
    "features": [
      "moral input",
      "fable press",
      "story ingots"
    ],
    "tags": [
      "fables",
      "generator",
      "stories"
    ],
    "status": "done",
    "deployed": true,
    "createdAt": "2026-09-28T06:37:59.779Z",
    "updatedAt": "2026-09-28T06:42:40.319Z",
    "buildPassed": true,
    "lastError": null,
    "lastModel": "opencode/muse-spark-1.3-contributor-free"
  },
  {
    "slug": "opal-ferry-terminal",
    "title": "Opal Ferry Terminal",
    "category": "viz",
    "stack": "html",
    "stackReason": "no strong keyword — random",
    "aesthetic": "organic-brutalist",
    "theme": "physics",
    "constraints": [
      "must work with keyboard only"
    ],
    "description": "Watch opal ferries cross the bay.",
    "features": [
      "ferry board",
      "bay viz",
      "crossing bell"
    ],
    "tags": [
      "ferry",
      "bay",
      "canvas"
    ],
    "status": "done",
    "deployed": true,
    "createdAt": "2026-09-28T12:45:48.957Z",
    "updatedAt": "2026-09-28T12:49:10.075Z",
    "buildPassed": true,
    "lastError": null,
    "lastModel": "opencode/muse-spark-1.3-contributor-free"
  },
  {
    "slug": "velvet-avalanche",
    "title": "Velvet Avalanche",
    "category": "generative",
    "stack": "html",
    "stackReason": "seed stack",
    "aesthetic": "memphis",
    "theme": "physics",
    "constraints": [
      "3 colors max (plus black/white)"
    ],
    "description": "Velvet Avalanche",
    "features": [
      "core interaction",
      "polished UI",
      "share/export"
    ],
    "tags": [
      "avalanche",
      "canvas",
      "generative"
    ],
    "status": "done",
    "deployed": true,
    "createdAt": "2026-09-28T18:51:13.356Z",
    "updatedAt": "2026-09-28T18:53:18.164Z",
    "buildPassed": true,
    "lastError": null,
    "lastModel": "opencode/muse-spark-1.3-contributor-free"
  },
  {
    "slug": "lichen-archive",
    "title": "Lichen Archive",
    "category": "tool",
    "stack": "vite",
    "stackReason": "keyword vite (tool)",
    "aesthetic": "bauhaus",
    "theme": "physics",
    "constraints": [
      "single HTML file if html stack, single component if vite",
      "3 colors max (plus black/white)"
    ],
    "description": "Catalog slow-growing lichen colonies.",
    "features": [
      "colony log",
      "growth rings",
      "archive search"
    ],
    "tags": [
      "lichen",
      "archive",
      "tool"
    ],
    "status": "done",
    "deployed": true,
    "createdAt": "2026-09-29T01:00:15.814Z",
    "updatedAt": "2026-09-29T01:18:01.158Z",
    "buildPassed": true,
    "lastError": null,
    "lastModel": "opencode-go/muse-spark-1.3-contributor"
  },
  {
    "slug": "springtide-particle-loft",
    "title": "Springtide Particle Loft",
    "category": "generative",
    "stack": "html",
    "stackReason": "keyword html (particle)",
    "aesthetic": "swiss",
    "theme": "physics",
    "constraints": [
      "no images — CSS/canvas only"
    ],
    "description": "Toss particles into gravity wells and freeze springy constellations as shareable art.",
    "features": [
      "drag to spawn gravity wells",
      "spring-linked particle trails",
      "remixable seed codes",
      "one-click poster export"
    ],
    "tags": [
      "gravity",
      "particles",
      "springs",
      "canvas"
    ],
    "status": "done",
    "deployed": true,
    "createdAt": "2026-09-29T01:02:35.145Z",
    "updatedAt": "2026-09-29T01:07:11.914Z",
    "buildPassed": true,
    "lastError": null,
    "lastModel": "opencode/muse-spark-1.3-contributor-free"
  },
  {
    "slug": "brass-lantern-relay",
    "title": "Brass Lantern Relay",
    "category": "game",
    "stack": "html",
    "stackReason": "seed stack",
    "aesthetic": "grunge",
    "theme": "physics",
    "constraints": [
      "must work with keyboard only",
      "3 colors max (plus black/white)"
    ],
    "description": "Brass Lantern Relay",
    "features": [
      "core interaction",
      "polished UI",
      "share/export"
    ],
    "tags": [
      "lantern",
      "relay",
      "game"
    ],
    "status": "done",
    "deployed": true,
    "createdAt": "2026-09-29T07:26:19.030Z",
    "updatedAt": "2026-09-29T07:29:34.763Z",
    "buildPassed": true,
    "lastError": null,
    "lastModel": "opencode/muse-spark-1.3-contributor-free"
  },
  {
    "slug": "tin-kettle-cartography",
    "title": "Tin Kettle Cartography",
    "category": "viz",
    "stack": "html",
    "stackReason": "no strong keyword — random",
    "aesthetic": "pop-art",
    "theme": "physics",
    "constraints": [
      "single HTML file if html stack, single component if vite"
    ],
    "description": "Map your kitchen in kettle steam.",
    "features": [
      "steam map",
      "kettle log",
      "kitchen export"
    ],
    "tags": [
      "maps",
      "kitchen",
      "canvas"
    ],
    "status": "done",
    "deployed": true,
    "createdAt": "2026-09-29T13:35:37.987Z",
    "updatedAt": "2026-09-29T13:38:28.742Z",
    "buildPassed": true,
    "lastError": null,
    "lastModel": "opencode/muse-spark-1.3-contributor-free"
  },
  {
    "slug": "flint-sparrow-depot",
    "title": "Flint Sparrow Depot",
    "category": "tool",
    "stack": "vite",
    "stackReason": "keyword vite (tool)",
    "aesthetic": "neo-brutalism",
    "theme": "physics",
    "constraints": [
      "no images — CSS/canvas only"
    ],
    "description": "Dispatch sparrows with flint notes.",
    "features": [
      "dispatch board",
      "sparrow log",
      "note archive"
    ],
    "tags": [
      "sparrow",
      "dispatch",
      "tool"
    ],
    "status": "done",
    "deployed": true,
    "createdAt": "2026-09-29T19:44:00.123Z",
    "updatedAt": "2026-09-29T19:55:19.398Z",
    "buildPassed": true,
    "lastError": null,
    "lastModel": "opencode/muse-spark-1.3-contributor-free"
  },
  {
    "slug": "orbit-marble-playground",
    "title": "Orbit Marble Playground",
    "category": "game",
    "stack": "html",
    "stackReason": "keyword html (game)",
    "aesthetic": "dark-fantasy",
    "theme": "physics",
    "constraints": [
      "must react to scroll",
      "single HTML file if html stack, single component if vite"
    ],
    "description": "Fling marbles through gravity wells to score orbits and chain cosmic combos.",
    "features": [
      "drag to launch marbles",
      "gravity wells bend paths",
      "combo scoring system",
      "daily orbit challenge"
    ],
    "tags": [
      "gravity",
      "physics",
      "orbits",
      "arcade"
    ],
    "status": "done",
    "deployed": true,
    "createdAt": "2026-09-30T01:02:09.193Z",
    "updatedAt": "2026-09-30T01:04:44.544Z",
    "buildPassed": true,
    "lastError": null,
    "lastModel": "opencode/muse-spark-1.3-contributor-free"
  },
  {
    "slug": "paper-crane-exchange",
    "title": "Paper Crane Exchange",
    "category": "social",
    "stack": "html",
    "stackReason": "seed stack",
    "aesthetic": "cyberpunk",
    "theme": "physics",
    "constraints": [
      "must react to scroll",
      "sound on interaction (WebAudio, no assets)"
    ],
    "description": "Paper Crane Exchange",
    "features": [
      "core interaction",
      "polished UI",
      "share/export"
    ],
    "tags": [
      "crane",
      "trade",
      "social"
    ],
    "status": "done",
    "deployed": true,
    "createdAt": "2026-09-30T02:00:19.542Z",
    "updatedAt": "2026-09-30T02:04:57.333Z",
    "buildPassed": true,
    "lastError": null,
    "lastModel": "opencode/muse-spark-1.3-contributor-free"
  },
  {
    "slug": "compost-cathedral",
    "title": "Compost Cathedral",
    "category": "game",
    "stack": "html",
    "stackReason": "keyword html (game)",
    "aesthetic": "vaporwave",
    "theme": "physics",
    "constraints": [
      "single HTML file if html stack, single component if vite"
    ],
    "description": "Raise a cathedral from compost.",
    "features": [
      "rot piles",
      "spire builder",
      "humus choir"
    ],
    "tags": [
      "compost",
      "builder",
      "game"
    ],
    "status": "done",
    "deployed": true,
    "createdAt": "2026-09-30T08:08:14.326Z",
    "updatedAt": "2026-09-30T08:10:47.089Z",
    "buildPassed": true,
    "lastError": null,
    "lastModel": "opencode/muse-spark-1.3-contributor-free"
  },
  {
    "slug": "grackle-boneyard-bingo",
    "title": "Grackle Boneyard Bingo",
    "category": "game",
    "stack": "html",
    "stackReason": "keyword html (game)",
    "aesthetic": "biomorphic",
    "theme": "physics",
    "constraints": [
      "no external fonts — system fonts only",
      "uses only one interaction type (click OR drag OR type)"
    ],
    "description": "Call bingo among the grackles.",
    "features": [
      "bingo caller",
      "boneyard card",
      "grackle heckles"
    ],
    "tags": [
      "bingo",
      "grackle",
      "game"
    ],
    "status": "done",
    "deployed": true,
    "createdAt": "2026-09-30T14:14:03.443Z",
    "updatedAt": "2026-09-30T14:17:24.000Z",
    "buildPassed": true,
    "lastModel": "opencode/muse-spark-1.3-contributor-free",
    "lastError": null
  },
  {
    "slug": "yarrow-yodel-yard",
    "title": "Yarrow Yodel Yard",
    "category": "game",
    "stack": "html",
    "stackReason": "keyword html (game)",
    "aesthetic": "organic-brutalist",
    "theme": "physics",
    "constraints": [
      "3 colors max (plus black/white)"
    ],
    "description": "Yodel herbs into harmony.",
    "features": [
      "yodel mic",
      "herb choir",
      "yard score"
    ],
    "tags": [
      "yodel",
      "herbs",
      "audio"
    ],
    "status": "done",
    "deployed": true,
    "createdAt": "2026-09-30T14:59:09.757Z",
    "updatedAt": "2026-09-30T15:04:50.088Z",
    "buildPassed": true,
    "lastError": null,
    "lastModel": "opencode/muse-spark-1.3-contributor-free"
  },
  {
    "slug": "ember-post-office",
    "title": "Ember Post Office",
    "category": "game",
    "stack": "vite",
    "stackReason": "seed stack",
    "aesthetic": "retro-wave",
    "theme": "physics",
    "constraints": [
      "no images — CSS/canvas only"
    ],
    "description": "Ember Post Office",
    "features": [
      "core interaction",
      "polished UI",
      "share/export"
    ],
    "tags": [
      "post",
      "ember",
      "game"
    ],
    "status": "done",
    "deployed": true,
    "createdAt": "2026-09-30T21:12:25.189Z",
    "updatedAt": "2026-09-30T21:16:45.077Z",
    "buildPassed": true,
    "lastError": null,
    "lastModel": "opencode/muse-spark-1.3-contributor-free"
  },
  {
    "slug": "fog-cartographer-club",
    "title": "Fog Cartographer Club",
    "category": "game",
    "stack": "html",
    "stackReason": "keyword html (game)",
    "aesthetic": "grunge",
    "theme": "maps",
    "constraints": [
      "must react to scroll",
      "must have an easter egg"
    ],
    "description": "Chart shifting fog islands, claim tiles, and trade routes with friends.",
    "features": [
      "procedural fog-grid islands",
      "click-drag territory claiming",
      "route pathfinder scoring",
      "seeded daily map share"
    ],
    "tags": [
      "maps",
      "grids",
      "territory",
      "navigation"
    ],
    "status": "done",
    "deployed": true,
    "createdAt": "2026-10-01T01:04:44.176Z",
    "updatedAt": "2026-10-01T01:08:47.133Z",
    "buildPassed": true,
    "lastError": null,
    "lastModel": "opencode/muse-spark-1.3-contributor-free"
  },
  {
    "slug": "dewpoint-diner",
    "title": "Dewpoint Diner",
    "category": "social",
    "stack": "html",
    "stackReason": "no strong keyword — random",
    "aesthetic": "glassmorphism",
    "theme": "maps",
    "constraints": [
      "single HTML file if html stack, single component if vite",
      "sound on interaction (WebAudio, no assets)"
    ],
    "description": "Run a diner that opens at dewpoint.",
    "features": [
      "dew menu",
      "diner sim",
      "regulars board"
    ],
    "tags": [
      "diner",
      "dew",
      "social"
    ],
    "status": "done",
    "deployed": true,
    "createdAt": "2026-10-01T03:20:11.448Z",
    "updatedAt": "2026-10-01T04:00:00Z",
    "buildPassed": true,
    "lastError": null,
    "retries": 1,
    "lastModel": "worker built complete dependency-free app under wrong vite label; human relabeled html + shipped"
  },
  {
    "slug": "copper-finch-radio",
    "title": "Copper Finch Radio",
    "category": "social",
    "stack": "html",
    "stackReason": "no strong keyword — random",
    "aesthetic": "dark-fantasy",
    "theme": "maps",
    "constraints": [
      "single HTML file if html stack, single component if vite"
    ],
    "description": "Trade dawn choruses with fellow finches.",
    "features": [
      "dawn dial",
      "chorus trade",
      "flock board"
    ],
    "tags": [
      "finch",
      "radio",
      "dawn"
    ],
    "status": "done",
    "deployed": true,
    "createdAt": "2026-10-01T09:43:09.291Z",
    "updatedAt": "2026-10-01T09:47:26.498Z",
    "buildPassed": true,
    "lastError": null,
    "lastModel": "opencode/muse-spark-1.3-contributor-free"
  },
  {
    "slug": "thistle-drum-corps",
    "title": "Thistle Drum Corps",
    "category": "game",
    "stack": "html",
    "stackReason": "keyword html (game)",
    "aesthetic": "pixel-art",
    "theme": "maps",
    "constraints": [
      "3 colors max (plus black/white)",
      "no images — CSS/canvas only"
    ],
    "description": "March a thistledown drum line.",
    "features": [
      "drum march",
      "parade field",
      "corps score"
    ],
    "tags": [
      "drums",
      "parade",
      "game"
    ],
    "status": "done",
    "deployed": true,
    "createdAt": "2026-10-01T15:52:00.200Z",
    "updatedAt": "2026-10-01T15:55:30.238Z",
    "buildPassed": true,
    "lastError": null,
    "lastModel": "opencode/muse-spark-1.3-contributor-free"
  },
  {
    "slug": "zephyr-zine-machine",
    "title": "Zephyr Zine Machine",
    "category": "generative",
    "stack": "html",
    "stackReason": "keyword html (generative)",
    "aesthetic": "cyberpunk",
    "theme": "maps",
    "constraints": [
      "uses only one interaction type (click OR drag OR type)"
    ],
    "description": "Print zines on the west wind.",
    "features": [
      "wind press",
      "zine templates",
      "gust print"
    ],
    "tags": [
      "zine",
      "wind",
      "generator"
    ],
    "status": "done",
    "deployed": true,
    "createdAt": "2026-10-01T22:00:36.496Z",
    "updatedAt": "2026-10-01T22:04:06.479Z",
    "buildPassed": true,
    "lastError": null,
    "lastModel": "opencode/muse-spark-1.3-contributor-free"
  },
  {
    "slug": "moss-compass-atlas",
    "title": "Moss Compass Atlas",
    "category": "viz",
    "stack": "html",
    "stackReason": "no strong keyword — random",
    "aesthetic": "swiss",
    "theme": "maps",
    "constraints": [
      "must be playable in 30 seconds"
    ],
    "description": "Paint moss territories that spread as you navigate a foggy hex grid.",
    "features": [
      "paint moss on hex grid",
      "fog lifts as you explore",
      "territory size leaderboard",
      "export map as PNG"
    ],
    "tags": [
      "maps",
      "grids",
      "exploration",
      "canvas"
    ],
    "status": "done",
    "deployed": true,
    "createdAt": "2026-10-02T01:02:29.109Z",
    "updatedAt": "2026-10-02T01:05:42.829Z",
    "buildPassed": true,
    "lastError": null,
    "lastModel": "opencode/muse-spark-1.3-contributor-free"
  },
  {
    "slug": "honeycomb-switchboard",
    "title": "Honeycomb Switchboard",
    "category": "game",
    "stack": "html",
    "stackReason": "seed stack (dedup guard)",
    "aesthetic": "japanese-minimal",
    "theme": "maps",
    "constraints": [
      "no images — CSS/canvas only"
    ],
    "description": "Honeycomb Switchboard",
    "features": [
      "core interaction",
      "polished UI",
      "share/export"
    ],
    "tags": [
      "honeycomb",
      "switchboard",
      "game"
    ],
    "status": "done",
    "deployed": true,
    "createdAt": "2026-10-02T04:07:41.209Z",
    "updatedAt": "2026-10-02T04:11:44.646Z",
    "buildPassed": true,
    "lastError": null,
    "lastModel": "opencode/muse-spark-1.3-contributor-free",
    "quarantined": false,
    "quarantineReason": null,
    "quality": {
      "status": "ok",
      "checks": [
        {
          "width": 375,
          "height": 812,
          "errors": [],
          "nonBlank": true,
          "interactive": 33,
          "action": {
            "clicked": "button",
            "key": "ArrowRight",
            "dragged": false,
            "tried": []
          },
          "changed": true,
          "textLen": 865,
          "canvas": 0
        },
        {
          "width": 1280,
          "height": 800,
          "errors": [],
          "nonBlank": true,
          "interactive": 33,
          "action": {
            "clicked": "button",
            "key": "ArrowRight",
            "dragged": false,
            "tried": []
          },
          "changed": true,
          "textLen": 865,
          "canvas": 0
        }
      ],
      "at": "2026-12-15T11:40:18.456Z",
      "source": "repair",
      "model": "opencode-go/deepseek-v4.1-flash#high"
    },
    "lastRepair": {
      "at": "2026-12-15T11:40:18.456Z",
      "action": "repair passed smoke gate",
      "reason": "375px: console/page errors: pageerror: Cannot set properties of null (setting 'timerId')"
    }
  },
  {
    "slug": "marble-murmuration",
    "title": "Marble Murmuration",
    "category": "generative",
    "stack": "html",
    "stackReason": "seed stack",
    "aesthetic": "retro-wave",
    "theme": "maps",
    "constraints": [
      "single HTML file if html stack, single component if vite",
      "must react to scroll"
    ],
    "description": "Marble Murmuration",
    "features": [
      "core interaction",
      "polished UI",
      "share/export"
    ],
    "tags": [
      "murmuration",
      "canvas",
      "generative"
    ],
    "status": "done",
    "deployed": true,
    "createdAt": "2026-10-02T10:13:40.917Z",
    "updatedAt": "2026-10-02T10:15:46.145Z",
    "buildPassed": true,
    "lastError": null,
    "lastModel": "opencode/muse-spark-1.3-contributor-free"
  },
  {
    "slug": "quartz-cantina",
    "title": "Quartz Cantina",
    "category": "social",
    "stack": "html",
    "stackReason": "seed stack (dedup guard)",
    "aesthetic": "sci-fi-terminal",
    "theme": "maps",
    "constraints": [
      "single HTML file if html stack, single component if vite",
      "3 colors max (plus black/white)"
    ],
    "description": "Quartz Cantina",
    "features": [
      "core interaction",
      "polished UI",
      "share/export"
    ],
    "tags": [
      "cantina",
      "social",
      "audio"
    ],
    "status": "done",
    "deployed": true,
    "createdAt": "2026-10-02T16:20:01.772Z",
    "updatedAt": "2026-10-02T16:24:04.581Z",
    "buildPassed": true,
    "lastError": null,
    "lastModel": "opencode/muse-spark-1.3-contributor-free"
  },
  {
    "slug": "moss-telegraph",
    "title": "Moss Telegraph",
    "category": "social",
    "stack": "html",
    "stackReason": "seed stack (dedup guard)",
    "aesthetic": "grunge",
    "theme": "maps",
    "constraints": [
      "sound on interaction (WebAudio, no assets)"
    ],
    "description": "Moss Telegraph",
    "features": [
      "core interaction",
      "polished UI",
      "share/export"
    ],
    "tags": [
      "moss",
      "telegraph",
      "social"
    ],
    "status": "done",
    "deployed": true,
    "createdAt": "2026-10-02T22:27:18.731Z",
    "updatedAt": "2026-10-02T22:29:02.214Z",
    "buildPassed": true,
    "lastError": null,
    "lastModel": "opencode/muse-spark-1.3-contributor-free"
  },
  {
    "slug": "lantern-fog-atlas",
    "title": "Lantern Fog Atlas",
    "category": "game",
    "stack": "html",
    "stackReason": "keyword html (game)",
    "aesthetic": "bauhaus",
    "theme": "maps",
    "constraints": [
      "must react to scroll",
      "sound on interaction (WebAudio, no assets)"
    ],
    "description": "Chart foggy islands, claim tiles, and trade lantern light with wandering neighbors.",
    "features": [
      "Paint territory on hex grid",
      "Navigate with lantern light radius",
      "Trade glow with wandering neighbors",
      "Daily fog seed map"
    ],
    "tags": [
      "maps",
      "territory",
      "fog",
      "hexgrid"
    ],
    "status": "done",
    "deployed": true,
    "createdAt": "2026-10-03T01:02:14.872Z",
    "updatedAt": "2026-10-03T01:04:47.419Z",
    "buildPassed": true,
    "lastError": null,
    "lastModel": "opencode/muse-spark-1.3-contributor-free"
  },
  {
    "slug": "juniper-waypoint-arcade",
    "title": "Juniper Waypoint Arcade",
    "category": "game",
    "stack": "html",
    "stackReason": "keyword html (game)",
    "aesthetic": "neo-brutalism",
    "theme": "maps",
    "constraints": [
      "3 colors max (plus black/white)"
    ],
    "description": "Claim tiles, plot routes, and outmaneuver rivals on shifting neon maps.",
    "features": [
      "hex-grid territory capture",
      "daily shifting obstacle maps",
      "route-plotting score combos",
      "local leaderboard races"
    ],
    "tags": [
      "maps",
      "grids",
      "strategy",
      "arcade"
    ],
    "status": "done",
    "deployed": true,
    "createdAt": "2026-10-03T04:34:45.118Z",
    "updatedAt": "2026-10-03T04:36:47.130Z",
    "buildPassed": true,
    "lastError": null,
    "lastModel": "opencode/muse-spark-1.3-contributor-free"
  },
  {
    "slug": "pebble-grid-pilgrims",
    "title": "Pebble Grid Pilgrims",
    "category": "game",
    "stack": "html",
    "stackReason": "keyword html (game)",
    "aesthetic": "glassmorphism",
    "theme": "maps",
    "constraints": [
      "must have an easter egg",
      "sound on interaction (WebAudio, no assets)"
    ],
    "description": "Claim grid squares with pebbles and chart winding pilgrim routes.",
    "features": [
      "click-to-claim territory grid",
      "auto-routed pilgrim paths",
      "weekly seed reshuffles map",
      "shareable route postcards"
    ],
    "tags": [
      "maps",
      "grids",
      "territory",
      "strategy"
    ],
    "status": "done",
    "deployed": true,
    "createdAt": "2026-10-03T10:40:44.738Z",
    "updatedAt": "2026-10-03T10:42:17.230Z",
    "buildPassed": true,
    "lastError": null,
    "lastModel": "opencode/muse-spark-1.3-contributor-free"
  },
  {
    "slug": "hexlight-harbor-charts",
    "title": "Hexlight Harbor Charts",
    "category": "game",
    "stack": "html",
    "stackReason": "keyword html (game)",
    "aesthetic": "cyberpunk",
    "theme": "maps",
    "constraints": [
      "3 colors max (plus black/white)",
      "must have an easter egg"
    ],
    "description": "Chart shifting islands, claim hexes, and trade routes before tide resets.",
    "features": [
      "procedural island hex grid",
      "click-to-claim territories",
      "route drawing with scoring",
      "daily tide reset seed"
    ],
    "tags": [
      "maps",
      "hexgrid",
      "strategy",
      "procedural"
    ],
    "status": "done",
    "deployed": true,
    "createdAt": "2026-10-03T16:47:17.239Z",
    "updatedAt": "2026-10-03T16:51:37.065Z",
    "buildPassed": true,
    "lastError": null,
    "lastModel": "opencode/muse-spark-1.3-contributor-free"
  },
  {
    "slug": "wandergrid-parcel-routes",
    "title": "Wandergrid Parcel Routes",
    "category": "game",
    "stack": "html",
    "stackReason": "keyword html (game)",
    "aesthetic": "memphis",
    "theme": "maps",
    "constraints": [
      "must be playable in 30 seconds"
    ],
    "description": "Draw delivery routes across shifting tiles to claim neighborhoods before fog closes in",
    "features": [
      "drag routes on hex grid",
      "shifting fog blocks paths",
      "claim territory for points",
      "daily seed leaderboards"
    ],
    "tags": [
      "maps",
      "grids",
      "strategy",
      "routing"
    ],
    "status": "done",
    "deployed": true,
    "createdAt": "2026-10-03T22:53:56.894Z",
    "updatedAt": "2026-10-03T22:55:33.794Z",
    "buildPassed": true,
    "lastError": null,
    "lastModel": "opencode/muse-spark-1.3-contributor-free"
  },
  {
    "slug": "fogline-courier-atlas",
    "title": "Fogline Courier Atlas",
    "category": "game",
    "stack": "html",
    "stackReason": "keyword html (game)",
    "aesthetic": "japanese-minimal",
    "theme": "maps",
    "constraints": [
      "must work with keyboard only",
      "single HTML file if html stack, single component if vite"
    ],
    "description": "Plot courier routes across shifting fog grids to claim territories.",
    "features": [
      "draw routes on hex grid",
      "fog reveals as you explore",
      "claim territory checkpoints",
      "daily shifting map seed"
    ],
    "tags": [
      "maps",
      "grids",
      "navigation",
      "strategy"
    ],
    "status": "done",
    "deployed": true,
    "createdAt": "2026-10-04T01:01:46.796Z",
    "updatedAt": "2026-10-04T01:03:25.862Z",
    "buildPassed": true,
    "lastError": null,
    "lastModel": "opencode/muse-spark-1.3-contributor-free"
  },
  {
    "slug": "cinder-atlas-arcade",
    "title": "Cinder Atlas Arcade",
    "category": "game",
    "stack": "html",
    "stackReason": "keyword html (game)",
    "aesthetic": "organic-brutalist",
    "theme": "maps",
    "constraints": [
      "single HTML file if html stack, single component if vite"
    ],
    "description": "Claim tiles, dodge fog, and race rivals to map the glowing ember grid.",
    "features": [
      "Procedurally shifting fog-of-war grid",
      "Click-drag territory claiming",
      "3 rival AI navigators",
      "60-second map-run timer"
    ],
    "tags": [
      "maps",
      "territory",
      "arcade",
      "grids"
    ],
    "status": "done",
    "deployed": true,
    "createdAt": "2026-10-04T05:01:04.073Z",
    "updatedAt": "2026-10-04T05:03:08.221Z",
    "buildPassed": true,
    "lastError": null,
    "lastModel": "opencode/muse-spark-1.3-contributor-free"
  },
  {
    "slug": "bramble-border-cartographers",
    "title": "Bramble Border Cartographers",
    "category": "game",
    "stack": "html",
    "stackReason": "keyword html (game)",
    "aesthetic": "retro-wave",
    "theme": "maps",
    "constraints": [
      "no images — CSS/canvas only",
      "single HTML file if html stack, single component if vite"
    ],
    "description": "Claim hex territories by drawing routes before rivals encircle you.",
    "features": [
      "Paint territory on hex grid",
      "Plot winding trade routes",
      "Block rivals with brambles",
      "Weekly seed maps"
    ],
    "tags": [
      "maps",
      "hexgrid",
      "territory",
      "strategy"
    ],
    "status": "done",
    "deployed": true,
    "createdAt": "2026-10-04T11:05:53.684Z",
    "updatedAt": "2026-10-04T11:09:13.748Z",
    "buildPassed": true,
    "lastError": null,
    "lastModel": "opencode/muse-spark-1.3-contributor-free"
  },
  {
    "slug": "emberline-islet-cartography",
    "title": "Emberline Islet Cartography",
    "category": "game",
    "stack": "html",
    "stackReason": "keyword html (game)",
    "aesthetic": "japanese-cyberpunk",
    "theme": "maps",
    "constraints": [
      "3 colors max (plus black/white)",
      "must be playable in 30 seconds"
    ],
    "description": "Sketch drifting islands, claim tiles, and trade routes in a cozy hex-map sandbox.",
    "features": [
      "paintable hex island grid",
      "territory claiming with beacons",
      "auto-routed trade paths",
      "export map as postcard"
    ],
    "tags": [
      "maps",
      "hexgrid",
      "territories",
      "cozy",
      "sandbox"
    ],
    "status": "done",
    "deployed": true,
    "createdAt": "2026-10-04T17:13:07.752Z",
    "updatedAt": "2026-10-04T17:16:05.231Z",
    "buildPassed": true,
    "lastError": null,
    "lastModel": "opencode/muse-spark-1.3-contributor-free"
  },
  {
    "slug": "tidepool-street-oracle",
    "title": "Tidepool Street Oracle",
    "category": "viz",
    "stack": "html",
    "stackReason": "no strong keyword — random",
    "aesthetic": "dark-fantasy",
    "theme": "maps",
    "constraints": [
      "must react to scroll"
    ],
    "description": "Sketch a street, flood it with tides, watch walkers reroute live.",
    "features": [
      "sketch streets to grow maps",
      "tide slider floods blocks",
      "ghost walkers reroute live",
      "export map postcards"
    ],
    "tags": [
      "maps",
      "tides",
      "grids",
      "navigation"
    ],
    "status": "done",
    "deployed": true,
    "createdAt": "2026-10-04T23:18:15.568Z",
    "updatedAt": "2026-10-04T23:20:23.507Z",
    "buildPassed": true,
    "lastError": null,
    "lastModel": "opencode/muse-spark-1.3-contributor-free"
  },
  {
    "slug": "driftline-territory-looper",
    "title": "Driftline Territory Looper",
    "category": "game",
    "stack": "html",
    "stackReason": "keyword html (game)",
    "aesthetic": "vaporwave",
    "theme": "maps",
    "constraints": [
      "sound on interaction (WebAudio, no assets)",
      "no images — CSS/canvas only"
    ],
    "description": "Draw looping routes to claim tiles and outmaneuver drifting rivals.",
    "features": [
      "Draw closed loops to claim grid territory",
      "Drifting rival couriers steal edges",
      "Weekly seed map with fog zones",
      "60-second blitz rounds"
    ],
    "tags": [
      "maps",
      "territory",
      "grids",
      "arcade"
    ],
    "status": "done",
    "deployed": true,
    "createdAt": "2026-10-05T01:02:44.832Z",
    "updatedAt": "2026-10-05T01:04:20.733Z",
    "buildPassed": true,
    "lastError": null,
    "lastModel": "opencode/muse-spark-1.3-contributor-free"
  },
  {
    "slug": "velvet-meridian-drifters",
    "title": "Velvet Meridian Drifters",
    "category": "game",
    "stack": "html",
    "stackReason": "keyword html (game)",
    "aesthetic": "neo-brutalism",
    "theme": "maps",
    "constraints": [
      "single HTML file if html stack, single component if vite",
      "sound on interaction (WebAudio, no assets)"
    ],
    "description": "Claim drifting map tiles in cozy meridian navigation duels.",
    "features": [
      "Drag to claim map tiles",
      "Shifting meridian power-ups",
      "Daily seed navigation boards",
      "Local 2-player pass-and-play"
    ],
    "tags": [
      "maps",
      "strategy",
      "grids",
      "cozy",
      "board"
    ],
    "status": "done",
    "deployed": true,
    "createdAt": "2026-10-05T05:26:51.246Z",
    "updatedAt": "2026-10-05T05:32:22.188Z",
    "buildPassed": true,
    "lastError": null,
    "lastModel": "opencode/muse-spark-1.3-contributor-free"
  },
  {
    "slug": "sable-meridian-outpost",
    "title": "Sable Meridian Outpost",
    "category": "game",
    "stack": "html",
    "stackReason": "keyword html (game)",
    "aesthetic": "extreme-minimal",
    "theme": "maps",
    "constraints": [
      "3 colors max (plus black/white)",
      "no external fonts — system fonts only"
    ],
    "description": "Claim hex territories, chart foggy routes, outmaneuver rivals in async grid conquest.",
    "features": [
      "Claim hex tiles daily",
      "Fog-of-war exploration",
      "Async friend rivalries",
      "Trade route scoring"
    ],
    "tags": [
      "maps",
      "territory",
      "strategy",
      "grids"
    ],
    "status": "done",
    "deployed": true,
    "createdAt": "2026-10-05T11:41:41.223Z",
    "updatedAt": "2026-10-05T11:44:08.390Z",
    "buildPassed": true,
    "lastError": null,
    "lastModel": "opencode/muse-spark-1.3-contributor-free"
  },
  {
    "slug": "ghostlight-tile-wanderers",
    "title": "Ghostlight Tile Wanderers",
    "category": "game",
    "stack": "html",
    "stackReason": "keyword html (game)",
    "aesthetic": "glassmorphism",
    "theme": "maps",
    "constraints": [
      "no external fonts — system fonts only",
      "must work with keyboard only"
    ],
    "description": "Wander foggy tiles, claim territory, and chart shortcuts in shifting mazes.",
    "features": [
      "fog-of-war tile exploring",
      "territory painting and stealing",
      "daily shifting maze seed",
      "shortcut beacon carving"
    ],
    "tags": [
      "maps",
      "grids",
      "territory",
      "navigation"
    ],
    "status": "done",
    "deployed": true,
    "createdAt": "2026-10-05T15:49:53.945Z",
    "updatedAt": "2026-10-05T15:52:05.583Z",
    "buildPassed": true,
    "lastError": null,
    "lastModel": "opencode/muse-spark-1.3-contributor-free"
  },
  {
    "slug": "neon-cartogram-drift",
    "title": "Neon Cartogram Drift",
    "category": "game",
    "stack": "html",
    "stackReason": "keyword html (game)",
    "aesthetic": "organic-brutalist",
    "theme": "maps",
    "constraints": [
      "3 colors max (plus black/white)",
      "no external fonts — system fonts only"
    ],
    "description": "Plot drifting districts on a neon grid and trade routes to win.",
    "features": [
      "drag districts on grid",
      "draw trade routes",
      "fog reveals tiles",
      "daily seed challenge"
    ],
    "tags": [
      "maps",
      "grids",
      "strategy",
      "neon"
    ],
    "status": "done",
    "deployed": true,
    "createdAt": "2026-10-05T17:48:21.521Z",
    "updatedAt": "2026-10-05T17:51:05.903Z",
    "buildPassed": true,
    "lastError": null,
    "lastModel": "opencode/muse-spark-1.3-contributor-free",
    "quarantined": false,
    "quarantineReason": null,
    "quality": {
      "status": "ok",
      "checks": [
        {
          "width": 375,
          "height": 812,
          "errors": [],
          "nonBlank": true,
          "interactive": 6,
          "action": {
            "clicked": "button",
            "key": "ArrowRight",
            "dragged": false,
            "tried": []
          },
          "changed": true,
          "textLen": 901,
          "canvas": 0
        },
        {
          "width": 1280,
          "height": 800,
          "errors": [],
          "nonBlank": true,
          "interactive": 6,
          "action": {
            "clicked": "button",
            "key": "ArrowRight",
            "dragged": false,
            "tried": []
          },
          "changed": true,
          "textLen": 901,
          "canvas": 0
        }
      ],
      "at": "2026-12-15T11:41:35.090Z",
      "source": "repair",
      "model": "opencode-go/deepseek-v4.1-flash#high"
    },
    "lastRepair": {
      "at": "2026-12-15T11:41:35.090Z",
      "action": "repair passed smoke gate",
      "reason": "375px: console/page errors: pageerror: Cannot read properties of undefined (reading 'classList')"
    }
  },
  {
    "slug": "moss-beacon-trailheads",
    "title": "Moss Beacon Trailheads",
    "category": "game",
    "stack": "html",
    "stackReason": "keyword html (game)",
    "aesthetic": "japanese-minimal",
    "theme": "maps",
    "constraints": [
      "must react to scroll",
      "no external fonts — system fonts only"
    ],
    "description": "Claim glowing trail tiles to link beacons before fog reclaims the map.",
    "features": [
      "walk grids to paint territory",
      "link beacons for combo routes",
      "fog regrows idle tiles",
      "daily seed map challenge"
    ],
    "tags": [
      "maps",
      "grids",
      "territories",
      "navigation"
    ],
    "status": "done",
    "deployed": false,
    "createdAt": "2026-10-05T23:57:15.673Z",
    "updatedAt": "2026-10-05T23:58:55.118Z",
    "buildPassed": true,
    "lastError": null,
    "lastModel": "opencode/muse-spark-1.3-contributor-free"
  },
  {
    "slug": "lantern-grid-wayfinders",
    "title": "Lantern Grid Wayfinders",
    "category": "game",
    "stack": "html",
    "stackReason": "keyword html (game)",
    "aesthetic": "retro-wave",
    "theme": "maps",
    "constraints": [
      "must have an easter egg",
      "3 colors max (plus black/white)"
    ],
    "description": "Chart glowing trails across shifting districts to reconnect scattered lantern outposts.",
    "features": [
      "Drag routes across hex districts",
      "Dodge fog that rewrites tiles",
      "Relight 12 outposts to win"
    ],
    "tags": [
      "maps",
      "grids",
      "navigation",
      "puzzle"
    ],
    "status": "done",
    "deployed": true,
    "createdAt": "2026-10-06T00:06:42.080Z",
    "updatedAt": "2026-10-06T00:09:06.758Z",
    "buildPassed": true,
    "lastError": null,
    "lastModel": "opencode/muse-spark-1.3-contributor-free"
  },
  {
    "slug": "hollow-compass-cartel",
    "title": "Hollow Compass Cartel",
    "category": "game",
    "stack": "html",
    "stackReason": "keyword html (game)",
    "aesthetic": "sci-fi-terminal",
    "theme": "maps",
    "constraints": [
      "must react to scroll",
      "no images — CSS/canvas only"
    ],
    "description": "Chart trade routes across a shifting foggy archipelago with a living compass.",
    "features": [
      "draw trade routes on hex grid",
      "fog lifts as you explore",
      "tide-shifted compass navigation",
      "share seed maps with rivals"
    ],
    "tags": [
      "maps",
      "navigation",
      "hexgrid",
      "strategy"
    ],
    "status": "done",
    "deployed": true,
    "createdAt": "2026-10-06T01:02:30.974Z",
    "updatedAt": "2026-10-06T01:05:01.939Z",
    "buildPassed": true,
    "lastError": null,
    "lastModel": "opencode/muse-spark-1.3-contributor-free",
    "quarantined": false,
    "quarantineReason": null,
    "quality": {
      "status": "ok",
      "checks": [
        {
          "width": 375,
          "height": 812,
          "errors": [],
          "nonBlank": true,
          "interactive": 14,
          "action": {
            "clicked": "button",
            "key": "ArrowRight",
            "dragged": true,
            "tried": []
          },
          "changed": true,
          "textLen": 1708,
          "canvas": 2
        },
        {
          "width": 1280,
          "height": 800,
          "errors": [],
          "nonBlank": true,
          "interactive": 14,
          "action": {
            "clicked": "button",
            "key": "ArrowRight",
            "dragged": true,
            "tried": []
          },
          "changed": true,
          "textLen": 1708,
          "canvas": 2
        }
      ],
      "at": "2026-12-15T11:42:22.112Z",
      "source": "repair",
      "model": "opencode-go/deepseek-v4.1-flash#high"
    },
    "lastRepair": {
      "at": "2026-12-15T11:42:22.112Z",
      "action": "repair passed smoke gate",
      "reason": "375px: console/page errors: pageerror: S.shipHex is not a function"
    }
  },
  {
    "slug": "mistral-hexway-nomads",
    "title": "Mistral Hexway Nomads",
    "category": "game",
    "stack": "html",
    "stackReason": "keyword html (game)",
    "aesthetic": "vaporwave",
    "theme": "maps",
    "constraints": [
      "must work with keyboard only"
    ],
    "description": "Claim glowing hex tiles while routing caravans through shifting fog.",
    "features": [
      "Paint territories on hex grid",
      "Plot caravan routes",
      "Dodge roaming fog walls",
      "Daily seed leaderboard"
    ],
    "tags": [
      "maps",
      "hexgrid",
      "territory",
      "strategy"
    ],
    "status": "done",
    "deployed": true,
    "createdAt": "2026-10-06T06:16:50.724Z",
    "updatedAt": "2026-10-06T06:19:45.336Z",
    "buildPassed": true,
    "lastError": null,
    "lastModel": "opencode/muse-spark-1.3-contributor-free"
  },
  {
    "slug": "paper-lantern-archipelago",
    "title": "Paper Lantern Archipelago",
    "category": "game",
    "stack": "html",
    "stackReason": "keyword html (game)",
    "aesthetic": "pop-art",
    "theme": "maps",
    "constraints": [
      "must be playable in 30 seconds"
    ],
    "description": "Chart drifting islands, trade lantern-light, and map shifting shoals before tide erases routes.",
    "features": [
      "procedural island grid",
      "lantern trade routes",
      "tide-shifted navigation",
      "hand-drawn fog reveal"
    ],
    "tags": [
      "maps",
      "islands",
      "navigation",
      "cozy"
    ],
    "status": "done",
    "deployed": true,
    "createdAt": "2026-10-06T12:22:57.869Z",
    "updatedAt": "2026-10-06T12:25:07.496Z",
    "buildPassed": true,
    "lastError": null,
    "lastModel": "opencode/muse-spark-1.3-contributor-free"
  },
  {
    "slug": "fogline-parcel-scouts",
    "title": "Fogline Parcel Scouts",
    "category": "game",
    "stack": "html",
    "stackReason": "keyword html (game)",
    "aesthetic": "grunge",
    "theme": "maps",
    "constraints": [
      "no external fonts — system fonts only",
      "no images — CSS/canvas only"
    ],
    "description": "Chart foggy parcels, claim territory, and outmaneuver rival scouts.",
    "features": [
      "Fog-of-war grid exploration",
      "Claim and paint territories",
      "Procedural map seeds",
      "Rival scout AI"
    ],
    "tags": [
      "maps",
      "grids",
      "territory",
      "strategy"
    ],
    "status": "done",
    "deployed": true,
    "createdAt": "2026-10-06T18:33:39.963Z",
    "updatedAt": "2026-10-06T18:36:06.652Z",
    "buildPassed": true,
    "lastError": null,
    "lastModel": "opencode/muse-spark-1.3-contributor-free"
  },
  {
    "slug": "saffron-circuit",
    "title": "Saffron Circuit",
    "category": "viz",
    "stack": "vite",
    "stackReason": "seed stack (dedup guard)",
    "aesthetic": "glassmorphism",
    "theme": "maps",
    "constraints": [
      "no external fonts — system fonts only",
      "3 colors max (plus black/white)"
    ],
    "description": "Saffron Circuit",
    "features": [
      "core interaction",
      "polished UI",
      "share/export"
    ],
    "tags": [
      "circuit",
      "saffron",
      "canvas"
    ],
    "status": "done",
    "deployed": true,
    "createdAt": "2026-10-07T00:40:25.777Z",
    "updatedAt": "2026-10-07T00:45:18.466Z",
    "buildPassed": true,
    "lastError": null,
    "lastModel": "opencode/muse-spark-1.3-contributor-free"
  },
  {
    "slug": "foghorn-library",
    "title": "Foghorn Library",
    "category": "tool",
    "stack": "html",
    "stackReason": "seed stack (dedup guard)",
    "aesthetic": "biomorphic",
    "theme": "maps",
    "constraints": [
      "single HTML file if html stack, single component if vite"
    ],
    "description": "Foghorn Library",
    "features": [
      "core interaction",
      "polished UI",
      "share/export"
    ],
    "tags": [
      "library",
      "foghorn",
      "audio"
    ],
    "status": "done",
    "deployed": true,
    "createdAt": "2026-10-07T01:02:47.065Z",
    "updatedAt": "2026-10-07T01:05:12.475Z",
    "buildPassed": true,
    "lastError": null,
    "lastModel": "opencode/muse-spark-1.3-contributor-free"
  },
  {
    "slug": "driftwood-dial",
    "title": "Driftwood Dial",
    "category": "tool",
    "stack": "html",
    "stackReason": "seed stack (dedup guard)",
    "aesthetic": "steampunk",
    "theme": "maps",
    "constraints": [
      "must react to scroll",
      "no images — CSS/canvas only"
    ],
    "description": "Driftwood Dial",
    "features": [
      "core interaction",
      "polished UI",
      "share/export"
    ],
    "tags": [
      "driftwood",
      "dial",
      "tool"
    ],
    "status": "done",
    "deployed": true,
    "createdAt": "2026-10-07T06:49:12.909Z",
    "updatedAt": "2026-10-07T06:51:54.867Z",
    "buildPassed": true,
    "lastError": null,
    "lastModel": "opencode/muse-spark-1.3-contributor-free"
  },
  {
    "slug": "ember-atlas-waypoints",
    "title": "Ember Atlas Waypoints",
    "category": "viz",
    "stack": "vite",
    "stackReason": "no strong keyword — random",
    "aesthetic": "japanese-cyberpunk",
    "theme": "maps",
    "constraints": [
      "no external fonts — system fonts only",
      "sound on interaction (WebAudio, no assets)"
    ],
    "description": "Pin drifting waypoints to paint a living atlas from your wanderings.",
    "features": [
      "drop custom waypoints",
      "connect routes live",
      "animate territory growth",
      "export shareable mini-map"
    ],
    "tags": [
      "maps",
      "atlas",
      "navigation",
      "canvas",
      "territories"
    ],
    "status": "done",
    "deployed": true,
    "createdAt": "2026-10-07T12:55:56.685Z",
    "updatedAt": "2026-10-07T13:07:55.131Z",
    "buildPassed": true,
    "lastError": null,
    "lastModel": "opencode/muse-spark-1.3-contributor-free"
  },
  {
    "slug": "fogbound-hex-cartographers",
    "title": "Fogbound Hex Cartographers",
    "category": "game",
    "stack": "html",
    "stackReason": "keyword html (game)",
    "aesthetic": "cottagecore",
    "theme": "maps",
    "constraints": [
      "uses only one interaction type (click OR drag OR type)"
    ],
    "description": "Chart drifting fog islands, claim hexes, and trade routes with fellow wanderers.",
    "features": [
      "Procedural fog-grid map",
      "Claim and name hexes",
      "Draw trade routes",
      "Nightly map reshuffle"
    ],
    "tags": [
      "maps",
      "hexgrid",
      "exploration",
      "cozy"
    ],
    "status": "done",
    "deployed": true,
    "createdAt": "2026-10-07T19:13:20.854Z",
    "updatedAt": "2026-10-07T19:15:20.148Z",
    "buildPassed": true,
    "lastError": null,
    "lastModel": "opencode/muse-spark-1.3-contributor-free"
  },
  {
    "slug": "clockwork-tide-loops",
    "title": "Clockwork Tide Loops",
    "category": "generative",
    "stack": "html",
    "stackReason": "keyword html (generative)",
    "aesthetic": "vaporwave",
    "theme": "time",
    "constraints": [
      "must be playable in 30 seconds"
    ],
    "description": "Plant looping chimes that bloom on each hour in a tidal clock garden.",
    "features": [
      "plant time-looped chimes",
      "tide-synced hourly blooms",
      "shareable garden snapshots",
      "ambient loop mixer"
    ],
    "tags": [
      "time",
      "loops",
      "garden",
      "ambient"
    ],
    "status": "done",
    "deployed": true,
    "createdAt": "2026-10-08T01:03:08.401Z",
    "updatedAt": "2026-10-08T01:05:04.026Z",
    "buildPassed": true,
    "lastError": null,
    "lastModel": "opencode/muse-spark-1.3-contributor-free"
  },
  {
    "slug": "chrono-loop-garden",
    "title": "Chrono Loop Garden",
    "category": "generative",
    "stack": "html",
    "stackReason": "keyword html (generative)",
    "aesthetic": "extreme-minimal",
    "theme": "time",
    "constraints": [
      "uses only one interaction type (click OR drag OR type)"
    ],
    "description": "Grow looping melodies where each planted clock blooms into generative sound.",
    "features": [
      "plant time-seeds on grid",
      "loops evolve every minute",
      "drag to rewind blooms",
      "export garden as chime"
    ],
    "tags": [
      "time",
      "loops",
      "generative",
      "clocks",
      "sound"
    ],
    "status": "done",
    "deployed": true,
    "createdAt": "2026-10-08T01:20:54.275Z",
    "updatedAt": "2026-10-08T01:22:40.866Z",
    "buildPassed": true,
    "lastError": null,
    "lastModel": "opencode/muse-spark-1.3-contributor-free",
    "quarantined": false,
    "quarantineReason": null,
    "quality": {
      "status": "ok",
      "checks": [
        {
          "width": 375,
          "height": 812,
          "errors": [],
          "nonBlank": true,
          "interactive": 1,
          "action": {
            "clicked": "button",
            "key": "ArrowRight",
            "dragged": false,
            "tried": []
          },
          "changed": true,
          "textLen": 259,
          "canvas": 0
        },
        {
          "width": 1280,
          "height": 800,
          "errors": [],
          "nonBlank": true,
          "interactive": 1,
          "action": {
            "clicked": "button",
            "key": "ArrowRight",
            "dragged": false,
            "tried": []
          },
          "changed": true,
          "textLen": 259,
          "canvas": 0
        }
      ],
      "at": "2026-12-15T11:36:36.701Z",
      "source": "repair",
      "model": "opencode-go/deepseek-v4.1-flash#high"
    },
    "lastRepair": {
      "at": "2026-12-15T11:36:36.701Z",
      "action": "repair passed smoke gate",
      "reason": "375px: no visible interactive element"
    }
  },
  {
    "slug": "pocket-sundial-loops",
    "title": "Pocket Sundial Loops",
    "category": "generative",
    "stack": "html",
    "stackReason": "keyword html (generative)",
    "aesthetic": "cyberpunk",
    "theme": "time",
    "constraints": [
      "no images — CSS/canvas only",
      "must work with keyboard only"
    ],
    "description": "Loop tiny sundials across history to remix daylight into ambient patterns.",
    "features": [
      "drag sun to scrub time",
      "12 historic dial styles",
      "loopable shadow trails",
      "export gif snapshots"
    ],
    "tags": [
      "time",
      "sundial",
      "loops",
      "history"
    ],
    "status": "done",
    "deployed": true,
    "createdAt": "2026-10-08T07:26:04.473Z",
    "updatedAt": "2026-10-08T07:31:57.063Z",
    "buildPassed": true,
    "lastError": null,
    "lastModel": "opencode/muse-spark-1.3-contributor-free"
  },
  {
    "slug": "hourglass-loop-atelier",
    "title": "Hourglass Loop Atelier",
    "category": "generative",
    "stack": "html",
    "stackReason": "keyword html (generative)",
    "aesthetic": "swiss",
    "theme": "time",
    "constraints": [
      "must work with keyboard only",
      "no external fonts — system fonts only"
    ],
    "description": "Remix history snippets into looping clockwork visuals that tick with your cursor.",
    "features": [
      "drag time sliders to warp loops",
      "sample history ticks into beats",
      "export looping gif cards",
      "daily clock seed remix"
    ],
    "tags": [
      "time",
      "loops",
      "clocks",
      "generative"
    ],
    "status": "done",
    "deployed": true,
    "createdAt": "2026-10-08T13:40:18.950Z",
    "updatedAt": "2026-10-08T13:42:49.270Z",
    "buildPassed": true,
    "lastError": null,
    "lastModel": "opencode/muse-spark-1.3-contributor-free"
  },
  {
    "slug": "chime-spiral-conservatory",
    "title": "Chime Spiral Conservatory",
    "category": "generative",
    "stack": "html",
    "stackReason": "keyword html (generative)",
    "aesthetic": "japanese-minimal",
    "theme": "time",
    "constraints": [
      "must have an easter egg"
    ],
    "description": "Grow musical spirals where each sampled tick blooms into evolving melodies.",
    "features": [
      "sampled tick sequencer",
      "spiral clock visualizer",
      "history scrub timeline",
      "one-click loop export"
    ],
    "tags": [
      "time",
      "clocks",
      "sampling",
      "generative"
    ],
    "status": "done",
    "deployed": true,
    "createdAt": "2026-10-08T19:45:43.908Z",
    "updatedAt": "2026-10-08T19:47:41.796Z",
    "buildPassed": true,
    "lastError": null,
    "lastModel": "opencode/muse-spark-1.3-contributor-free"
  },
  {
    "slug": "tidal-minute-archive",
    "title": "Tidal Minute Archive",
    "category": "generative",
    "stack": "html",
    "stackReason": "keyword html (generative)",
    "aesthetic": "organic-brutalist",
    "theme": "time",
    "constraints": [
      "no external fonts — system fonts only"
    ],
    "description": "Generative tide-clock that loops sampled chimes into evolving history tapestries.",
    "features": [
      "Looping tide-clock sequencer",
      "One-tap chime sampling",
      "Evolving history ribbon",
      "Exportable loop cards"
    ],
    "tags": [
      "time",
      "loops",
      "sampling",
      "clocks"
    ],
    "status": "done",
    "deployed": true,
    "createdAt": "2026-10-09T01:01:06.942Z",
    "updatedAt": "2026-10-09T01:02:49.659Z",
    "buildPassed": true,
    "lastError": null,
    "lastModel": "opencode/muse-spark-1.3-contributor-free"
  },
  {
    "slug": "meridian-ghost-loops",
    "title": "Meridian Ghost Loops",
    "category": "generative",
    "stack": "html",
    "stackReason": "keyword html (generative)",
    "aesthetic": "steampunk",
    "theme": "time",
    "constraints": [
      "3 colors max (plus black/white)",
      "no images — CSS/canvas only"
    ],
    "description": "Loop tiny histories into layered clockwork melodies that decay with each passing hour.",
    "features": [
      "record 8-second time loops",
      "stack echoes on spiral timeline",
      "share tick-synced mixes",
      "midnight reset ritual"
    ],
    "tags": [
      "time",
      "loops",
      "audio",
      "history"
    ],
    "status": "done",
    "deployed": true,
    "createdAt": "2026-10-09T01:51:37.001Z",
    "updatedAt": "2026-10-09T02:00:18.610Z",
    "buildPassed": true,
    "lastError": null,
    "lastModel": "opencode/muse-spark-1.3-contributor-free"
  },
  {
    "slug": "second-hand-orchestra",
    "title": "Second Hand Orchestra",
    "category": "generative",
    "stack": "html",
    "stackReason": "keyword html (generative)",
    "aesthetic": "glassmorphism",
    "theme": "time",
    "constraints": [
      "3 colors max (plus black/white)"
    ],
    "description": "Conduct drifting loops where every second ticks a new layer of sound.",
    "features": [
      "tap tempo clock ensemble",
      "layered loop mixer",
      "history timeline scrubber",
      "shareable minute symphonies"
    ],
    "tags": [
      "time",
      "loops",
      "music",
      "generative"
    ],
    "status": "done",
    "deployed": true,
    "createdAt": "2026-10-09T08:04:55.548Z",
    "updatedAt": "2026-10-09T08:12:47.192Z",
    "buildPassed": true,
    "lastError": null,
    "lastModel": "opencode/muse-spark-1.3-contributor-free"
  },
  {
    "slug": "lantern-minute-menagerie",
    "title": "Lantern Minute Menagerie",
    "category": "generative",
    "stack": "html",
    "stackReason": "keyword html (generative)",
    "aesthetic": "neo-brutalism",
    "theme": "time",
    "constraints": [
      "must have an easter egg",
      "3 colors max (plus black/white)"
    ],
    "description": "Wind up glass minutes that hatch into glowing clock-creatures every hour.",
    "features": [
      "wind clock eggs alive",
      "loop 60-second habitats",
      "crossbreed history echoes",
      "mint midnight evolutions"
    ],
    "tags": [
      "time",
      "loops",
      "creatures",
      "clocks"
    ],
    "status": "done",
    "deployed": true,
    "createdAt": "2026-10-09T14:17:02.899Z",
    "updatedAt": "2026-10-09T14:21:05.254Z",
    "buildPassed": true,
    "lastError": null,
    "lastModel": "opencode/muse-spark-1.3-contributor-free"
  },
  {
    "slug": "pendulum-moss-reliquary",
    "title": "Pendulum Moss Reliquary",
    "category": "generative",
    "stack": "html",
    "stackReason": "keyword html (generative)",
    "aesthetic": "grunge",
    "theme": "time",
    "constraints": [
      "3 colors max (plus black/white)",
      "must react to scroll"
    ],
    "description": "Grow mossy clock-trees where each branch loops yesterday's chimes into ambient melodies.",
    "features": [
      "plant seed-clocks that chime hourly",
      "loop history into generative melodies",
      "prune branches to remix time",
      "share garden as ambient soundscape"
    ],
    "tags": [
      "clocks",
      "loops",
      "generative",
      "ambient",
      "garden"
    ],
    "status": "done",
    "deployed": true,
    "createdAt": "2026-10-09T20:27:11.811Z",
    "updatedAt": "2026-10-09T20:28:57.884Z",
    "buildPassed": true,
    "lastError": null,
    "lastModel": "opencode/muse-spark-1.3-contributor-free"
  },
  {
    "slug": "velvet-hour-reverie",
    "title": "Velvet Hour Reverie",
    "category": "generative",
    "stack": "html",
    "stackReason": "keyword html (generative)",
    "aesthetic": "retro-wave",
    "theme": "time",
    "constraints": [
      "must be playable in 30 seconds"
    ],
    "description": "Paint looping clock chimes into ambient generative soundscapes that warp with time.",
    "features": [
      "drag hours to bend tempo",
      "layer chime loops live",
      "evolving clockwork visuals",
      "export midnight mix"
    ],
    "tags": [
      "time",
      "loops",
      "ambient",
      "generative"
    ],
    "status": "done",
    "deployed": true,
    "createdAt": "2026-10-10T01:04:52.290Z",
    "updatedAt": "2026-10-10T01:07:25.260Z",
    "buildPassed": true,
    "lastError": null,
    "lastModel": "opencode/muse-spark-1.3-contributor-free"
  },
  {
    "slug": "echo-hour-carousel",
    "title": "Echo Hour Carousel",
    "category": "generative",
    "stack": "html",
    "stackReason": "keyword html (generative)",
    "aesthetic": "japanese-cyberpunk",
    "theme": "time",
    "constraints": [
      "no images — CSS/canvas only",
      "must be playable in 30 seconds"
    ],
    "description": "Spinning clock rings brew ambient loops from hours, minutes, history echoes.",
    "features": [
      "drag time rings to remix",
      "auto-generating tick melodies",
      "history mode replays past hours",
      "one-click loop export"
    ],
    "tags": [
      "time",
      "loops",
      "ambient",
      "clocks"
    ],
    "status": "done",
    "deployed": true,
    "createdAt": "2026-10-10T02:36:43.602Z",
    "updatedAt": "2026-10-10T02:38:57.591Z",
    "buildPassed": true,
    "lastError": null,
    "lastModel": "opencode/muse-spark-1.3-contributor-free"
  },
  {
    "slug": "temporal-drift-arcade",
    "title": "Temporal Drift Arcade",
    "category": "game",
    "stack": "html",
    "stackReason": "keyword html (game)",
    "aesthetic": "swiss",
    "theme": "time",
    "constraints": [
      "3 colors max (plus black/white)"
    ],
    "description": "Rewind ten seconds to dodge clocks in a neon time-loop maze.",
    "features": [
      "10-second rewind mechanic",
      "procedural clock mazes",
      "combo time shards",
      "daily seed challenge"
    ],
    "tags": [
      "time",
      "loops",
      "arcade",
      "retro"
    ],
    "status": "done",
    "deployed": true,
    "createdAt": "2026-10-10T08:41:19.583Z",
    "updatedAt": "2026-10-10T08:43:03.996Z",
    "buildPassed": true,
    "lastError": null,
    "lastModel": "opencode/muse-spark-1.3-contributor-free"
  },
  {
    "slug": "century-echo-dial",
    "title": "Century Echo Dial",
    "category": "generative",
    "stack": "html",
    "stackReason": "keyword html (generative)",
    "aesthetic": "extreme-minimal",
    "theme": "time",
    "constraints": [
      "must have an easter egg"
    ],
    "description": "Spin a clock dial to remix centuries of history into looping ambient soundscapes.",
    "features": [
      "Drag time dial to scrub eras",
      "Auto-loop historic samples",
      "Layer chimes and ticks",
      "Export 30s loop"
    ],
    "tags": [
      "time",
      "loops",
      "history",
      "ambient"
    ],
    "status": "done",
    "deployed": true,
    "createdAt": "2026-10-10T14:48:08.236Z",
    "updatedAt": "2026-10-10T15:04:00.872Z",
    "buildPassed": true,
    "lastError": null,
    "lastModel": "opencode/muse-spark-1.3-contributor-free"
  },
  {
    "slug": "fossil-clockwork-menagerie",
    "title": "Fossil Clockwork Menagerie",
    "category": "generative",
    "stack": "html",
    "stackReason": "keyword html (generative)",
    "aesthetic": "memphis",
    "theme": "time",
    "constraints": [
      "must have an easter egg",
      "must work with keyboard only"
    ],
    "description": "Breed clockwork creatures that age, loop, and fossilize into generative history dioramas.",
    "features": [
      "Hatch ticking creatures",
      "Time-loop breeding",
      "Fossil timeline gallery",
      "Sampled chime soundscapes"
    ],
    "tags": [
      "time",
      "creatures",
      "loops",
      "generative",
      "history"
    ],
    "status": "done",
    "deployed": true,
    "createdAt": "2026-10-10T21:05:57.345Z",
    "updatedAt": "2026-10-10T21:26:25.988Z",
    "buildPassed": true,
    "lastError": null,
    "retries": 2,
    "lastModel": "opencode/muse-spark-1.3-contributor-free (original worker pass; 2 re-runs failed on broken opencode service, recovered via manual post-process)"
  },
  {
    "slug": "copper-finch-radio-fqbj",
    "title": "Copper Finch Radio",
    "category": "social",
    "stack": "vite",
    "stackReason": "no strong keyword — random",
    "aesthetic": "glassmorphism",
    "theme": "time",
    "constraints": [
      "must react to scroll",
      "must be playable in 30 seconds"
    ],
    "description": "Trade dawn choruses with fellow finches.",
    "features": [
      "dawn dial",
      "chorus trade",
      "flock board"
    ],
    "tags": [
      "finch",
      "radio",
      "dawn"
    ],
    "status": "done",
    "deployed": true,
    "createdAt": "2026-10-11T01:13:14.817Z",
    "updatedAt": "2026-10-11T04:15:02.836Z",
    "buildPassed": true,
    "lastError": null,
    "retries": 1,
    "lastModel": "opencode-go/muse-spark-1.3-contributor"
  },
  {
    "slug": "looping-bell-foundry",
    "title": "Looping Bell Foundry",
    "category": "generative",
    "stack": "html",
    "stackReason": "keyword html (generative)",
    "aesthetic": "sci-fi-terminal",
    "theme": "time",
    "constraints": [
      "sound on interaction (WebAudio, no assets)"
    ],
    "description": "Cast tiny bells that ring loops synced to real-world clocks and seasons.",
    "features": [
      "cast bells on timeline",
      "loops shift with hour",
      "layer chimes visually",
      "export daily melody"
    ],
    "tags": [
      "time",
      "bells",
      "loops",
      "generative"
    ],
    "status": "done",
    "deployed": true,
    "createdAt": "2026-10-11T10:26:36.943Z",
    "updatedAt": "2026-10-11T10:29:28.705Z",
    "buildPassed": true,
    "lastError": null,
    "lastModel": "opencode/muse-spark-1.3-contributor-free"
  },
  {
    "slug": "sundial-loop-workshop",
    "title": "Sundial Loop Workshop",
    "category": "generative",
    "stack": "html",
    "stackReason": "keyword html (generative)",
    "aesthetic": "grunge",
    "theme": "time",
    "constraints": [
      "must work with keyboard only"
    ],
    "description": "Remix daylight hours into looping ambient soundscapes and visuals.",
    "features": [
      "drag sun to scrub time",
      "generates loops from hour",
      "shareable daily cycles",
      "visual sundial playback"
    ],
    "tags": [
      "time",
      "loops",
      "ambient",
      "sundial",
      "generative"
    ],
    "status": "done",
    "deployed": true,
    "createdAt": "2026-10-11T16:33:15.494Z",
    "updatedAt": "2026-10-11T16:35:24.187Z",
    "buildPassed": true,
    "lastError": null,
    "lastModel": "opencode/muse-spark-1.3-contributor-free"
  },
  {
    "slug": "copper-finch-radio-l59t",
    "title": "Copper Finch Radio",
    "category": "social",
    "stack": "html",
    "stackReason": "no strong keyword — random",
    "aesthetic": "biomorphic",
    "theme": "time",
    "constraints": [
      "3 colors max (plus black/white)",
      "no external fonts — system fonts only"
    ],
    "description": "Trade dawn choruses with fellow finches.",
    "features": [
      "dawn dial",
      "chorus trade",
      "flock board"
    ],
    "tags": [
      "finch",
      "radio",
      "dawn"
    ],
    "status": "done",
    "deployed": true,
    "createdAt": "2026-10-11T22:37:10.724Z",
    "updatedAt": "2026-10-11T22:40:09.186Z",
    "buildPassed": true,
    "lastError": null,
    "lastModel": "opencode-go/muse-spark-1.3-contributor"
  },
  {
    "slug": "clockwork-pollen-archive",
    "title": "Clockwork Pollen Archive",
    "category": "generative",
    "stack": "html",
    "stackReason": "keyword html (generative)",
    "aesthetic": "pop-art",
    "theme": "time",
    "constraints": [
      "3 colors max (plus black/white)"
    ],
    "description": "Breed clockwork bees that pollinate looping hours into blooming timelines.",
    "features": [
      "Hatch clockwork bees",
      "Pollinate hour blooms",
      "Loop evolving garden",
      "Export time honeycomb"
    ],
    "tags": [
      "time",
      "loops",
      "generative",
      "garden"
    ],
    "status": "done",
    "deployed": true,
    "createdAt": "2026-10-12T01:01:20.419Z",
    "updatedAt": "2026-10-12T01:03:42.306Z",
    "buildPassed": true,
    "lastError": null,
    "lastModel": "opencode/muse-spark-1.3-contributor-free"
  },
  {
    "slug": "tallow-moth-terminal",
    "title": "Tallow Moth Terminal",
    "category": "social",
    "stack": "vite",
    "stackReason": "no strong keyword — random",
    "aesthetic": "pixel-art",
    "theme": "time",
    "constraints": [
      "uses only one interaction type (click OR drag OR type)",
      "must have an easter egg"
    ],
    "description": "Moths gather at the candlewax terminal.",
    "features": [
      "wax board",
      "moth arrivals",
      "terminal chat"
    ],
    "tags": [
      "moths",
      "terminal",
      "social"
    ],
    "status": "done",
    "deployed": true,
    "createdAt": "2026-10-12T04:43:07.126Z",
    "updatedAt": "2026-10-12T04:48:21.248Z",
    "buildPassed": true,
    "lastError": null,
    "lastModel": "opencode/muse-spark-1.3-contributor-free"
  },
  {
    "slug": "gale-petrel-post",
    "title": "Gale Petrel Post",
    "category": "tool",
    "stack": "vite",
    "stackReason": "keyword vite (tool)",
    "aesthetic": "japanese-cyberpunk",
    "theme": "time",
    "constraints": [
      "3 colors max (plus black/white)"
    ],
    "description": "Storm petrels deliver mail on the gale.",
    "features": [
      "gale routes",
      "petrel log",
      "post tracker"
    ],
    "tags": [
      "petrels",
      "post",
      "tool"
    ],
    "status": "done",
    "deployed": true,
    "createdAt": "2026-10-12T10:49:09.047Z",
    "updatedAt": "2026-10-12T10:53:41.939Z",
    "buildPassed": true,
    "lastError": null,
    "lastModel": "opencode/muse-spark-1.3-contributor-free"
  },
  {
    "slug": "ulva-gull-union",
    "title": "Ulva Gull Union",
    "category": "social",
    "stack": "html",
    "stackReason": "no strong keyword — random",
    "aesthetic": "extreme-minimal",
    "theme": "time",
    "constraints": [
      "must work with keyboard only",
      "must have an easter egg"
    ],
    "description": "Unionize the gulls of the sea-lettuce beds.",
    "features": [
      "gull roster",
      "tide demands",
      "union votes"
    ],
    "tags": [
      "gulls",
      "union",
      "social"
    ],
    "status": "done",
    "deployed": true,
    "createdAt": "2026-10-12T16:55:06.917Z",
    "updatedAt": "2026-10-12T16:57:09.731Z",
    "buildPassed": true,
    "lastError": null,
    "lastModel": "opencode/muse-spark-1.3-contributor-free"
  },
  {
    "slug": "marrow-lark-depot",
    "title": "Marrow Lark Depot",
    "category": "tool",
    "stack": "vite",
    "stackReason": "keyword vite (tool)",
    "aesthetic": "dark-fantasy",
    "theme": "time",
    "constraints": [
      "uses only one interaction type (click OR drag OR type)",
      "must react to scroll"
    ],
    "description": "Larks stock a marrow-bone supply depot.",
    "features": [
      "stock ledger",
      "lark shifts",
      "depot map"
    ],
    "tags": [
      "larks",
      "depot",
      "tool"
    ],
    "status": "done",
    "deployed": true,
    "createdAt": "2026-10-12T22:58:04.404Z",
    "updatedAt": "2026-10-12T23:11:42.319Z",
    "buildPassed": true,
    "lastError": null,
    "lastModel": "opencode/muse-spark-1.3-contributor-free"
  },
  {
    "slug": "sidereal-moth-observatory",
    "title": "Sidereal Moth Observatory",
    "category": "generative",
    "stack": "html",
    "stackReason": "keyword html (generative)",
    "aesthetic": "glassmorphism",
    "theme": "time",
    "constraints": [
      "3 colors max (plus black/white)",
      "must be playable in 30 seconds"
    ],
    "description": "Breed glowing moths that hatch, flutter, and fade on orbital clocks.",
    "features": [
      "Hatch moths from time seeds",
      "Orbit dials warp wing patterns",
      "Loopable dusk chorus audio",
      "Export moth as wallpaper"
    ],
    "tags": [
      "time",
      "moths",
      "generative",
      "clocks"
    ],
    "status": "done",
    "deployed": true,
    "createdAt": "2026-10-13T01:01:13.430Z",
    "updatedAt": "2026-10-13T01:03:19.347Z",
    "buildPassed": true,
    "lastError": null,
    "lastModel": "opencode/muse-spark-1.3-contributor-free"
  },
  {
    "slug": "yew-sparrow-seminary",
    "title": "Yew Sparrow Seminary",
    "category": "game",
    "stack": "html",
    "stackReason": "keyword html (game)",
    "aesthetic": "japanese-minimal",
    "theme": "time",
    "constraints": [
      "must react to scroll"
    ],
    "description": "Train sparrows in an ancient yew seminary.",
    "features": [
      "perch classes",
      "sermon trials",
      "seminary score"
    ],
    "tags": [
      "sparrows",
      "seminary",
      "game"
    ],
    "status": "done",
    "deployed": true,
    "createdAt": "2026-10-13T05:13:05.630Z",
    "updatedAt": "2026-10-13T05:16:58.308Z",
    "buildPassed": true,
    "lastError": null,
    "lastModel": "opencode/muse-spark-1.3-contributor-free"
  },
  {
    "slug": "inkcap-night-market",
    "title": "Inkcap Night Market",
    "category": "game",
    "stack": "html",
    "stackReason": "keyword html (game)",
    "aesthetic": "grunge",
    "theme": "time",
    "constraints": [
      "no images — CSS/canvas only"
    ],
    "description": "Trade glowing mushrooms after midnight.",
    "features": [
      "fungus stalls",
      "midnight deals",
      "market score"
    ],
    "tags": [
      "mushrooms",
      "market",
      "game"
    ],
    "status": "done",
    "deployed": true,
    "createdAt": "2026-10-13T11:18:06.156Z",
    "updatedAt": "2026-10-13T11:20:54.965Z",
    "buildPassed": true,
    "lastError": null,
    "lastModel": "opencode/muse-spark-1.3-contributor-free"
  },
  {
    "slug": "rowan-tern-roundhouse",
    "title": "Rowan Tern Roundhouse",
    "category": "game",
    "stack": "html",
    "stackReason": "keyword html (game)",
    "aesthetic": "vaporwave",
    "theme": "time",
    "constraints": [
      "uses only one interaction type (click OR drag OR type)",
      "must have an easter egg"
    ],
    "description": "Stable seabirds in a spinning roundhouse.",
    "features": [
      "tern stalls",
      "spin schedule",
      "harbor score"
    ],
    "tags": [
      "terns",
      "roundhouse",
      "game"
    ],
    "status": "done",
    "deployed": true,
    "createdAt": "2026-10-13T17:22:05.832Z",
    "updatedAt": "2026-10-13T17:25:07.001Z",
    "buildPassed": true,
    "lastError": null,
    "lastModel": "opencode/muse-spark-1.3-contributor-free"
  },
  {
    "slug": "kelp-lantern-marina",
    "title": "Kelp Lantern Marina",
    "category": "viz",
    "stack": "vite",
    "stackReason": "no strong keyword — random",
    "aesthetic": "cottagecore",
    "theme": "time",
    "constraints": [
      "must react to scroll",
      "must have an easter egg"
    ],
    "description": "Light the marina with kelp lanterns.",
    "features": [
      "lantern map",
      "tide lights",
      "marina export"
    ],
    "tags": [
      "kelp",
      "lanterns",
      "canvas"
    ],
    "status": "done",
    "deployed": true,
    "createdAt": "2026-10-13T23:26:04.219Z",
    "updatedAt": "2026-10-13T23:33:50.121Z",
    "buildPassed": true,
    "lastError": null,
    "lastModel": "opencode-go/muse-spark-1.3-contributor"
  },
  {
    "slug": "chrono-tide-conservatory",
    "title": "Chrono Tide Conservatory",
    "category": "generative",
    "stack": "html",
    "stackReason": "keyword html (generative)",
    "aesthetic": "organic-brutalist",
    "theme": "time",
    "constraints": [
      "must work with keyboard only"
    ],
    "description": "Tidal clocks breed looping soundscapes from lunar history and daily rhythms.",
    "features": [
      "live tidal clock dials",
      "loopable ambient tide audio",
      "history scrub timeline",
      "export loop stems"
    ],
    "tags": [
      "tides",
      "loops",
      "clocks",
      "ambient"
    ],
    "status": "done",
    "deployed": true,
    "createdAt": "2026-10-14T01:01:34.520Z",
    "updatedAt": "2026-10-14T01:05:40.918Z",
    "buildPassed": true,
    "lastError": null,
    "lastModel": "opencode/muse-spark-1.3-contributor-free"
  },
  {
    "slug": "urchin-brass-library",
    "title": "Urchin Brass Library",
    "category": "tool",
    "stack": "vite",
    "stackReason": "keyword vite (tool)",
    "aesthetic": "pixel-art",
    "theme": "time",
    "constraints": [
      "must be playable in 30 seconds"
    ],
    "description": "Sea urchins shelve a brass library.",
    "features": [
      "spine catalog",
      "urchin clerks",
      "shelf search"
    ],
    "tags": [
      "urchins",
      "library",
      "tool"
    ],
    "status": "done",
    "deployed": true,
    "createdAt": "2026-10-14T05:35:03.617Z",
    "updatedAt": "2026-10-14T05:38:52.649Z",
    "buildPassed": true,
    "lastError": null,
    "lastModel": "opencode/muse-spark-1.3-contributor-free"
  },
  {
    "slug": "cinder-sparrow-parlor",
    "title": "Cinder Sparrow Parlor",
    "category": "social",
    "stack": "vite",
    "stackReason": "no strong keyword — random",
    "aesthetic": "neo-brutalism",
    "theme": "time",
    "constraints": [
      "must be playable in 30 seconds",
      "sound on interaction (WebAudio, no assets)"
    ],
    "description": "Sparrows trade gossip over warm cinders.",
    "features": [
      "gossip trade",
      "ember seats",
      "flock board"
    ],
    "tags": [
      "sparrows",
      "parlor",
      "social"
    ],
    "status": "done",
    "deployed": true,
    "createdAt": "2026-10-14T11:40:18.900Z",
    "updatedAt": "2026-10-14T11:44:39.547Z",
    "buildPassed": true,
    "lastError": null,
    "lastModel": "opencode/muse-spark-1.3-contributor-free"
  },
  {
    "slug": "magpie-voltage-chapel",
    "title": "Magpie Voltage Chapel",
    "category": "generative",
    "stack": "html",
    "stackReason": "seed stack",
    "aesthetic": "sci-fi-terminal",
    "theme": "time",
    "constraints": [
      "must work with keyboard only"
    ],
    "description": "Magpie Voltage Chapel",
    "features": [
      "core interaction",
      "polished UI",
      "share/export"
    ],
    "tags": [
      "chapel",
      "voltage",
      "audio"
    ],
    "status": "done",
    "deployed": true,
    "createdAt": "2026-10-14T17:46:17.105Z",
    "updatedAt": "2026-10-14T17:49:10.106Z",
    "buildPassed": true,
    "lastError": null,
    "lastModel": "opencode/muse-spark-1.3-contributor-free"
  },
  {
    "slug": "flint-moth-switchboard",
    "title": "Flint Moth Switchboard",
    "category": "tool",
    "stack": "html",
    "stackReason": "keyword vite (tool)",
    "aesthetic": "retro-wave",
    "theme": "time",
    "constraints": [
      "must have an easter egg",
      "3 colors max (plus black/white)"
    ],
    "description": "Patch night calls through moth operators.",
    "features": [
      "moth plugs",
      "night lines",
      "call log"
    ],
    "tags": [
      "moths",
      "switchboard",
      "tool"
    ],
    "status": "done",
    "deployed": true,
    "createdAt": "2026-10-14T23:50:17.512Z",
    "updatedAt": "2026-10-14T23:59:02.709Z",
    "buildPassed": true,
    "lastError": null,
    "lastModel": "opencode/muse-spark-1.3-contributor-free"
  },
  {
    "slug": "hazel-dormouse-disco",
    "title": "Hazel Dormouse Disco",
    "category": "game",
    "stack": "html",
    "stackReason": "seed stack",
    "aesthetic": "japanese-cyberpunk",
    "theme": "color",
    "constraints": [
      "sound on interaction (WebAudio, no assets)",
      "uses only one interaction type (click OR drag OR type)"
    ],
    "description": "Hazel Dormouse Disco",
    "features": [
      "core interaction",
      "polished UI",
      "share/export"
    ],
    "tags": [
      "disco",
      "dormouse",
      "audio"
    ],
    "status": "done",
    "deployed": true,
    "createdAt": "2026-10-15T01:00:16.585Z",
    "updatedAt": "2026-10-15T01:03:59.742Z",
    "buildPassed": true,
    "lastError": null,
    "lastModel": "opencode/muse-spark-1.3-contributor-free"
  },
  {
    "slug": "nettle-coin-laundry",
    "title": "Nettle Coin Laundry",
    "category": "game",
    "stack": "html",
    "stackReason": "seed stack",
    "aesthetic": "japanese-minimal",
    "theme": "color",
    "constraints": [
      "3 colors max (plus black/white)",
      "sound on interaction (WebAudio, no assets)"
    ],
    "description": "Nettle Coin Laundry",
    "features": [
      "core interaction",
      "polished UI",
      "share/export"
    ],
    "tags": [
      "laundry",
      "coins",
      "game"
    ],
    "status": "done",
    "deployed": true,
    "createdAt": "2026-10-15T06:00:31.087Z",
    "updatedAt": "2026-10-15T06:04:22.944Z",
    "buildPassed": true,
    "lastError": null,
    "lastModel": "opencode/muse-spark-1.3-contributor-free"
  },
  {
    "slug": "vervain-rat-relay",
    "title": "Vervain Rat Relay",
    "category": "game",
    "stack": "html",
    "stackReason": "keyword html (game)",
    "aesthetic": "vaporwave",
    "theme": "color",
    "constraints": [
      "3 colors max (plus black/white)",
      "no external fonts — system fonts only"
    ],
    "description": "Relay herbs through rat-run tunnels.",
    "features": [
      "tunnel legs",
      "herb batons",
      "relay score"
    ],
    "tags": [
      "rats",
      "relay",
      "game"
    ],
    "status": "done",
    "deployed": true,
    "createdAt": "2026-10-15T12:21:07.830Z",
    "updatedAt": "2026-10-15T12:23:10.627Z",
    "buildPassed": true,
    "lastError": null,
    "lastModel": "opencode/muse-spark-1.3-contributor-free"
  },
  {
    "slug": "fennel-shrew-pharmacy",
    "title": "Fennel Shrew Pharmacy",
    "category": "viz",
    "stack": "html",
    "stackReason": "seed stack",
    "aesthetic": "glassmorphism",
    "theme": "color",
    "constraints": [
      "no external fonts — system fonts only"
    ],
    "description": "Fennel Shrew Pharmacy",
    "features": [
      "core interaction",
      "polished UI",
      "share/export"
    ],
    "tags": [
      "pharmacy",
      "shrew",
      "canvas"
    ],
    "status": "done",
    "deployed": true,
    "createdAt": "2026-10-15T18:31:03.739Z",
    "updatedAt": "2026-10-15T18:35:22.569Z",
    "buildPassed": true,
    "lastError": null,
    "lastModel": "opencode-go/muse-spark-1.3-contributor"
  },
  {
    "slug": "ochre-badger-bureau",
    "title": "Ochre Badger Bureau",
    "category": "tool",
    "stack": "html",
    "stackReason": "seed stack",
    "aesthetic": "memphis",
    "theme": "color",
    "constraints": [
      "no external fonts — system fonts only",
      "must work with keyboard only"
    ],
    "description": "Ochre Badger Bureau",
    "features": [
      "core interaction",
      "polished UI",
      "share/export"
    ],
    "tags": [
      "bureau",
      "badger",
      "tool"
    ],
    "status": "done",
    "deployed": true,
    "createdAt": "2026-10-16T00:52:32.326Z",
    "updatedAt": "2026-10-16T00:57:45.090Z",
    "buildPassed": true,
    "lastError": null,
    "lastModel": "opencode/muse-spark-1.3-contributor-free"
  },
  {
    "slug": "violet-marmot-prism",
    "title": "Violet Marmot Prism",
    "category": "tool",
    "stack": "vite",
    "stackReason": "keyword vite (tool)",
    "aesthetic": "dark-fantasy",
    "theme": "color",
    "constraints": [
      "3 colors max (plus black/white)"
    ],
    "description": "Mix gradients, test contrast, and export shareable palettes in seconds.",
    "features": [
      "live gradient mixer",
      "color-blind perception preview",
      "one-click palette export",
      "random harmony dice"
    ],
    "tags": [
      "color",
      "palette",
      "gradient",
      "accessibility"
    ],
    "status": "done",
    "deployed": true,
    "createdAt": "2026-10-16T01:01:06.516Z",
    "updatedAt": "2026-10-16T01:10:35.154Z",
    "buildPassed": true,
    "lastError": null,
    "lastModel": "opencode/muse-spark-1.3-contributor-free"
  },
  {
    "slug": "dune-wren-observatory",
    "title": "Dune Wren Observatory",
    "category": "viz",
    "stack": "vite",
    "stackReason": "no strong keyword — random",
    "aesthetic": "pop-art",
    "theme": "color",
    "constraints": [
      "3 colors max (plus black/white)",
      "no external fonts — system fonts only"
    ],
    "description": "Wrens chart the stars from dune scopes.",
    "features": [
      "star chart",
      "dune scopes",
      "night export"
    ],
    "tags": [
      "wrens",
      "stars",
      "canvas"
    ],
    "status": "done",
    "deployed": true,
    "createdAt": "2026-10-16T07:11:54.559Z",
    "updatedAt": "2026-10-16T07:42:13.602Z",
    "buildPassed": true,
    "lastError": null,
    "retries": 1,
    "lastModel": "opencode-go/muse-spark-1.3-contributor"
  },
  {
    "slug": "plover-ash-press",
    "title": "Plover Ash Press",
    "category": "generative",
    "stack": "html",
    "stackReason": "keyword html (generative)",
    "aesthetic": "retro-wave",
    "theme": "color",
    "constraints": [
      "must have an easter egg"
    ],
    "description": "Shorebirds print poems in volcanic ash.",
    "features": [
      "ash press",
      "plover poems",
      "print export"
    ],
    "tags": [
      "plovers",
      "poetry",
      "generator"
    ],
    "status": "done",
    "deployed": true,
    "createdAt": "2026-10-16T13:52:04.939Z",
    "updatedAt": "2026-10-16T14:00:58.177Z",
    "buildPassed": true,
    "lastError": null,
    "retries": 1,
    "lastModel": "opencode/muse-spark-1.3-contributor-free"
  },
  {
    "slug": "woad-ibis-works",
    "title": "Woad Ibis Works",
    "category": "viz",
    "stack": "html",
    "stackReason": "no strong keyword — random",
    "aesthetic": "neo-brutalism",
    "theme": "color",
    "constraints": [
      "3 colors max (plus black/white)"
    ],
    "description": "Dye the river blue with ibis flight paths.",
    "features": [
      "flight dye",
      "river canvas",
      "pigment export"
    ],
    "tags": [
      "ibis",
      "dye",
      "canvas"
    ],
    "status": "done",
    "deployed": true,
    "createdAt": "2026-10-16T20:09:28.544Z",
    "updatedAt": "2026-10-16T20:13:42.402Z",
    "buildPassed": true,
    "lastError": null,
    "lastModel": "opencode/muse-spark-1.3-contributor-free"
  },
  {
    "slug": "harbor-vole-verse",
    "title": "Harbor Vole Verse",
    "category": "generative",
    "stack": "html",
    "stackReason": "keyword html (generative)",
    "aesthetic": "steampunk",
    "theme": "color",
    "constraints": [
      "3 colors max (plus black/white)"
    ],
    "description": "Dock voles squeak out shipping forecasts.",
    "features": [
      "tide verses",
      "vole choir",
      "forecast export"
    ],
    "tags": [
      "voles",
      "harbor",
      "audio"
    ],
    "status": "done",
    "deployed": true,
    "createdAt": "2026-10-17T01:00:52.294Z",
    "updatedAt": "2026-10-17T01:02:16.524Z",
    "buildPassed": true,
    "lastError": null,
    "lastModel": "opencode-go/muse-spark-1.3-contributor"
  },
  {
    "slug": "tansy-newt-nook",
    "title": "Tansy Newt Nook",
    "category": "tool",
    "stack": "vite",
    "stackReason": "keyword vite (tool)",
    "aesthetic": "japanese-minimal",
    "theme": "color",
    "constraints": [
      "single HTML file if html stack, single component if vite"
    ],
    "description": "A pocket field guide to pond newts.",
    "features": [
      "newt log",
      "pond finder",
      "field export"
    ],
    "tags": [
      "newts",
      "guide",
      "tool"
    ],
    "status": "done",
    "deployed": true,
    "createdAt": "2026-10-17T02:16:20.955Z",
    "updatedAt": "2026-10-17T02:22:04.763Z",
    "buildPassed": true,
    "lastError": null,
    "lastModel": "opencode-go/muse-spark-1.3-contributor"
  },
  {
    "slug": "dulse-otter-outpost",
    "title": "Dulse Otter Outpost",
    "category": "game",
    "stack": "html",
    "stackReason": "keyword html (game)",
    "aesthetic": "biomorphic",
    "theme": "color",
    "constraints": [
      "must have an easter egg"
    ],
    "description": "Otters run a seaweed trading outpost.",
    "features": [
      "kelp trade",
      "otter crew",
      "outpost score"
    ],
    "tags": [
      "otters",
      "trade",
      "game"
    ],
    "status": "done",
    "deployed": true,
    "createdAt": "2026-10-17T08:24:27.183Z",
    "updatedAt": "2026-10-17T08:25:40.720Z",
    "buildPassed": true,
    "lastError": null,
    "lastModel": "opencode-go/muse-spark-1.3-contributor"
  },
  {
    "slug": "sorrel-wasp-spire",
    "title": "Sorrel Wasp Spire",
    "category": "generative",
    "stack": "html",
    "stackReason": "keyword html (generative)",
    "aesthetic": "glassmorphism",
    "theme": "color",
    "constraints": [
      "3 colors max (plus black/white)",
      "must react to scroll"
    ],
    "description": "Wasps build a humming paper spire.",
    "features": [
      "spire cells",
      "hum synth",
      "swarm export"
    ],
    "tags": [
      "wasps",
      "spire",
      "audio"
    ],
    "status": "done",
    "deployed": true,
    "createdAt": "2026-10-17T14:29:29.101Z",
    "updatedAt": "2026-10-17T14:34:45.246Z",
    "buildPassed": true,
    "lastError": null,
    "lastModel": "opencode-go/muse-spark-1.3-contributor"
  },
  {
    "slug": "brine-kettle-cantata",
    "title": "Brine Kettle Cantata",
    "category": "generative",
    "stack": "html",
    "stackReason": "keyword html (generative)",
    "aesthetic": "cyberpunk",
    "theme": "color",
    "constraints": [
      "uses only one interaction type (click OR drag OR type)"
    ],
    "description": "A boiling kettle sings in salt water.",
    "features": [
      "boil voices",
      "salt chorus",
      "cantata export"
    ],
    "tags": [
      "kettle",
      "brine",
      "audio"
    ],
    "status": "done",
    "deployed": true,
    "createdAt": "2026-10-17T20:36:45.032Z",
    "updatedAt": "2026-10-23T09:44:43.216Z",
    "buildPassed": true,
    "lastError": null,
    "retries": 24,
    "lastModel": "opencode-go/muse-spark-1.3-contributor"
  },
  {
    "slug": "oat-mantis-minster",
    "title": "Oat Mantis Minster",
    "category": "game",
    "stack": "vite",
    "stackReason": "seed stack (dedup guard)",
    "aesthetic": "japanese-cyberpunk",
    "theme": "typography",
    "constraints": [
      "sound on interaction (WebAudio, no assets)",
      "must be playable in 30 seconds"
    ],
    "description": "Oat Mantis Minster",
    "features": [
      "core interaction",
      "polished UI",
      "share/export"
    ],
    "tags": [
      "minster",
      "mantis",
      "game"
    ],
    "status": "done",
    "deployed": false,
    "createdAt": "2026-10-23T15:49:01.849Z",
    "updatedAt": "2026-11-21T12:13:34.675Z",
    "buildPassed": true,
    "lastError": null,
    "retries": 0,
    "lastModel": "opencode/beam-free"
  },
  {
    "slug": "silt-heron-hotel",
    "title": "Silt Heron Hotel",
    "category": "game",
    "stack": "html",
    "stackReason": "seed stack",
    "aesthetic": "retro-wave",
    "theme": "typography",
    "constraints": [
      "no images — CSS/canvas only"
    ],
    "description": "Silt Heron Hotel",
    "features": [
      "core interaction",
      "polished UI",
      "share/export"
    ],
    "tags": [
      "hotel",
      "heron",
      "game"
    ],
    "status": "done",
    "deployed": true,
    "createdAt": "2026-10-27T16:43:45.494Z",
    "updatedAt": "2026-10-28T04:51:22.980Z",
    "buildPassed": true,
    "lastError": null,
    "retries": 0,
    "lastModel": "opencode-go/muse-spark-1.3-contributor#xhigh"
  },
  {
    "slug": "cinder-quail-kinetic",
    "title": "Cinder Quail Kinetic",
    "category": "art",
    "stack": "html",
    "stackReason": "no strong keyword — random",
    "aesthetic": "extreme-minimal",
    "theme": "typography",
    "constraints": [
      "3 colors max (plus black/white)",
      "no external fonts — system fonts only"
    ],
    "description": "Type words that explode into kinetic particle letterforms you can fling and remix.",
    "features": [
      "type-to-burst kinetic letters",
      "drag letters with fling physics",
      "font-morph style slider",
      "export poster as PNG"
    ],
    "tags": [
      "typography",
      "kinetic",
      "particles",
      "fonts"
    ],
    "status": "done",
    "deployed": true,
    "createdAt": "2026-10-28T10:52:17.292Z",
    "updatedAt": "2026-10-28T10:55:23.859Z",
    "buildPassed": true,
    "lastError": null,
    "lastModel": "opencode-go/muse-spark-1.3-contributor#xhigh"
  },
  {
    "slug": "moss-frog-chorus",
    "title": "Moss Frog Chorus",
    "category": "generative",
    "stack": "html",
    "stackReason": "keyword html (generative)",
    "aesthetic": "bauhaus",
    "theme": "audio",
    "constraints": [
      "no external fonts — system fonts only"
    ],
    "description": "Tap lily pads to layer croaks into an evolving polyrhythmic pond chorus.",
    "features": [
      "tap pad grid to trigger frog samples",
      "auto-evolving polyrhythm sequencer",
      "pitch and pond reverb sliders",
      "one-click loop record and share"
    ],
    "tags": [
      "webaudio",
      "rhythm",
      "samples",
      "frogs"
    ],
    "status": "done",
    "deployed": true,
    "createdAt": "2026-10-29T01:00:58.260Z",
    "updatedAt": "2026-10-29T01:04:47.169Z",
    "buildPassed": true,
    "lastError": null,
    "lastModel": "opencode-go/muse-spark-1.3-contributor#xhigh"
  },
  {
    "slug": "copper-lark-loopbox",
    "title": "Copper Lark Loopbox",
    "category": "tool",
    "stack": "vite",
    "stackReason": "keyword vite (tool)",
    "aesthetic": "grunge",
    "theme": "audio",
    "constraints": [
      "3 colors max (plus black/white)"
    ],
    "description": "Pocket loop station layering mic samples into hypnotic rhythms",
    "features": [
      "Live mic sampling",
      "4-track loop layering",
      "Tap tempo control",
      "One-click export"
    ],
    "tags": [
      "webaudio",
      "loops",
      "sampling",
      "rhythm"
    ],
    "status": "done",
    "deployed": true,
    "createdAt": "2026-10-30T01:01:07.040Z",
    "updatedAt": "2026-10-30T01:03:56.700Z",
    "buildPassed": true,
    "lastError": null,
    "lastModel": "opencode-go/muse-spark-1.3-contributor#xhigh"
  },
  {
    "slug": "reed-fox-registry",
    "title": "Reed Fox Registry",
    "category": "tool",
    "stack": "html",
    "stackReason": "seed stack",
    "aesthetic": "cottagecore",
    "theme": "audio",
    "constraints": [
      "3 colors max (plus black/white)",
      "no external fonts — system fonts only"
    ],
    "description": "Reed Fox Registry",
    "features": [
      "core interaction",
      "polished UI",
      "share/export"
    ],
    "tags": [
      "registry",
      "fox",
      "tool"
    ],
    "status": "done",
    "deployed": true,
    "createdAt": "2026-10-31T01:00:44.047Z",
    "updatedAt": "2026-10-31T01:02:55.210Z",
    "buildPassed": true,
    "lastError": null,
    "lastModel": "opencode-go/muse-spark-1.3-contributor#xhigh"
  },
  {
    "slug": "juniper-bat-echoloft",
    "title": "Juniper Bat Echoloft",
    "category": "tool",
    "stack": "vite",
    "stackReason": "keyword vite (tool)",
    "aesthetic": "organic-brutalist",
    "theme": "audio",
    "constraints": [
      "3 colors max (plus black/white)"
    ],
    "description": "Loop bat chirps into echoing rhythms with a tiny step sequencer.",
    "features": [
      "16-step pitch sequencer",
      "live echo and reverb knobs",
      "built-in bat chirp samples",
      "tap tempo and randomize"
    ],
    "tags": [
      "webaudio",
      "sequencer",
      "echo",
      "samples"
    ],
    "status": "done",
    "deployed": true,
    "createdAt": "2026-11-01T01:02:05.661Z",
    "updatedAt": "2026-11-01T01:07:56.072Z",
    "buildPassed": true,
    "lastError": null,
    "lastModel": "opencode-go/muse-spark-1.3-contributor#xhigh"
  },
  {
    "slug": "fable-cricket-loop-lab",
    "title": "Fable Cricket Loop Lab",
    "category": "tool",
    "stack": "vite",
    "stackReason": "keyword vite (tool)",
    "aesthetic": "biomorphic",
    "theme": "audio",
    "constraints": [
      "3 colors max (plus black/white)",
      "sound on interaction (WebAudio, no assets)"
    ],
    "description": "Tap pads to layer lo-fi loops with live WebAudio effects.",
    "features": [
      "16 velocity-sensitive drum pads",
      "4-track loop recorder",
      "delay plus filter effects",
      "tap tempo metronome"
    ],
    "tags": [
      "webaudio",
      "loops",
      "sampler",
      "rhythm"
    ],
    "status": "done",
    "deployed": true,
    "createdAt": "2026-11-02T01:01:07.324Z",
    "updatedAt": "2026-11-02T01:11:35.318Z",
    "buildPassed": true,
    "lastError": null,
    "lastModel": "opencode-go/muse-spark-1.3-contributor#xhigh"
  },
  {
    "slug": "velvet-kick-drumbox",
    "title": "Velvet Kick Drumbox",
    "category": "tool",
    "stack": "vite",
    "stackReason": "keyword vite (tool)",
    "aesthetic": "sci-fi-terminal",
    "theme": "audio",
    "constraints": [
      "must work with keyboard only",
      "no external fonts — system fonts only"
    ],
    "description": "Tap pads to layer kicks, hats, and bass into tiny loops.",
    "features": [
      "16-step sequencer with tap input",
      "4 synth drum voices",
      "live filter + delay knobs",
      "one-tap random groove"
    ],
    "tags": [
      "webaudio",
      "drums",
      "sequencer",
      "loops"
    ],
    "status": "done",
    "deployed": true,
    "createdAt": "2026-11-03T01:01:15.437Z",
    "updatedAt": "2026-11-03T01:11:27.175Z",
    "buildPassed": true,
    "lastError": null,
    "lastModel": "opencode-go/muse-spark-1.3-contributor#xhigh"
  },
  {
    "slug": "birch-finch-fizzbox",
    "title": "Birch Finch Fizzbox",
    "category": "generative",
    "stack": "html",
    "stackReason": "keyword html (generative)",
    "aesthetic": "memphis",
    "theme": "audio",
    "constraints": [
      "must react to scroll"
    ],
    "description": "Tap bubbles to layer chirps, kicks, and fizz into tiny looping songs.",
    "features": [
      "tap-to-trigger bubble synths",
      "auto-looping 4-bar recorder",
      "pitch bend by drag",
      "one-click random groove"
    ],
    "tags": [
      "webaudio",
      "loops",
      "synth",
      "playful"
    ],
    "status": "done",
    "deployed": true,
    "createdAt": "2026-11-04T01:01:10.702Z",
    "updatedAt": "2026-11-04T01:05:01.668Z",
    "buildPassed": true,
    "lastError": null,
    "lastModel": "opencode-go/muse-spark-1.3-contributor#xhigh"
  },
  {
    "slug": "pebble-moth-orbitbox",
    "title": "Pebble Moth Orbitbox",
    "category": "game",
    "stack": "html",
    "stackReason": "keyword html (game)",
    "aesthetic": "pop-art",
    "theme": "physics",
    "constraints": [
      "must react to scroll"
    ],
    "description": "Slingshot moths around gravity wells to collect stardust in 60 seconds.",
    "features": [
      "drag-to-launch slingshot controls",
      "movable gravity wells",
      "60-second stardust run",
      "springy particle trails"
    ],
    "tags": [
      "gravity",
      "particles",
      "slingshot",
      "arcade"
    ],
    "status": "done",
    "deployed": true,
    "createdAt": "2026-11-05T01:01:21.046Z",
    "updatedAt": "2026-11-05T01:04:01.399Z",
    "buildPassed": true,
    "lastError": null,
    "lastModel": "opencode-go/muse-spark-1.3-contributor#xhigh"
  },
  {
    "slug": "myrtle-vole-vault",
    "title": "Myrtle Vole Vault",
    "category": "tool",
    "stack": "html",
    "stackReason": "seed stack",
    "aesthetic": "retro-wave",
    "theme": "physics",
    "constraints": [
      "uses only one interaction type (click OR drag OR type)",
      "no images — CSS/canvas only"
    ],
    "description": "Myrtle Vole Vault",
    "features": [
      "core interaction",
      "polished UI",
      "share/export"
    ],
    "tags": [
      "vault",
      "vole",
      "tool"
    ],
    "status": "done",
    "deployed": false,
    "createdAt": "2026-11-06T01:00:59.044Z",
    "updatedAt": "2026-11-07T01:48:55.810Z",
    "buildPassed": true,
    "lastError": null,
    "retries": 0,
    "lastModel": "opencode/beam-free"
  },
  {
    "slug": "gravity-spring-playground",
    "title": "Gravity Spring Playground",
    "category": "generative",
    "stack": "html",
    "stackReason": "keyword html (generative)",
    "aesthetic": "glassmorphism",
    "theme": "physics",
    "constraints": [
      "no images — CSS/canvas only"
    ],
    "description": "A tiny sandbox where particles orbit, spring, and fall under tunable gravity.",
    "features": [
      "Drag to spawn particles",
      "Adjust gravity and spring stiffness",
      "Live force-vector overlay",
      "Export as animated GIF"
    ],
    "tags": [
      "physics",
      "particles",
      "gravity",
      "springs",
      "canvas"
    ],
    "status": "done",
    "deployed": true,
    "createdAt": "2026-11-06T05:32:39.072Z",
    "updatedAt": "2026-11-06T05:39:44.941Z",
    "buildPassed": true,
    "lastError": null,
    "lastModel": "opencode/beam-free"
  },
  {
    "slug": "springy-particle-field",
    "title": "Springy Particle Field",
    "category": "viz",
    "stack": "html",
    "stackReason": "keyword html (particle)",
    "aesthetic": "bauhaus",
    "theme": "physics",
    "constraints": [
      "must have an easter egg"
    ],
    "description": "Interactive canvas of spring-connected particles reacting to gravity and mouse pulls.",
    "features": [
      "drag to pull particles",
      "adjust spring stiffness",
      "toggle gravity direction",
      "reset to calm state"
    ],
    "tags": [
      "physics",
      "particles",
      "springs",
      "canvas",
      "interactive"
    ],
    "status": "done",
    "deployed": true,
    "createdAt": "2026-11-08T01:01:17.288Z",
    "updatedAt": "2026-11-08T01:05:15.592Z",
    "buildPassed": true,
    "lastError": null,
    "lastModel": "opencode/beam-free"
  },
  {
    "slug": "wobble-sphere-sandbox",
    "title": "Wobble Sphere Sandbox",
    "category": "generative",
    "stack": "html",
    "stackReason": "keyword html (generative)",
    "aesthetic": "swiss",
    "theme": "physics",
    "constraints": [
      "3 colors max (plus black/white)",
      "no external fonts — system fonts only"
    ],
    "description": "A tiny physics toy where spheres bounce, spring, and settle under gravity.",
    "features": [
      "drag to launch spheres",
      "adjust gravity and spring stiffness",
      "trail visualization",
      "reset with one tap"
    ],
    "tags": [
      "physics",
      "gravity",
      "springs",
      "particles",
      "canvas"
    ],
    "status": "done",
    "deployed": true,
    "createdAt": "2026-11-09T01:01:20.462Z",
    "updatedAt": "2026-11-09T01:03:45.144Z",
    "buildPassed": true,
    "lastError": null,
    "lastModel": "opencode/beam-free"
  },
  {
    "slug": "spring-mesh-bloom",
    "title": "Spring Mesh Bloom",
    "category": "generative",
    "stack": "html",
    "stackReason": "keyword html (generative)",
    "aesthetic": "cyberpunk",
    "theme": "physics",
    "constraints": [
      "no external fonts — system fonts only"
    ],
    "description": "Springy mesh blooms into floral patterns as particles settle under gravity.",
    "features": [
      "drag nodes to stretch springs",
      "gravity slider",
      "bloom export PNG",
      "damping toggle"
    ],
    "tags": [
      "spring",
      "particle",
      "generative",
      "physics",
      "canvas"
    ],
    "status": "done",
    "deployed": true,
    "createdAt": "2026-11-10T01:01:11.501Z",
    "updatedAt": "2026-11-10T01:07:03.592Z",
    "buildPassed": true,
    "lastError": null,
    "lastModel": "opencode/beam-free"
  },
  {
    "slug": "orbiting-spring-atoms",
    "title": "Orbiting Spring Atoms",
    "category": "viz",
    "stack": "vite",
    "stackReason": "no strong keyword — random",
    "aesthetic": "sci-fi-terminal",
    "theme": "physics",
    "constraints": [
      "single HTML file if html stack, single component if vite",
      "sound on interaction (WebAudio, no assets)"
    ],
    "description": "Interactive particles connected by springs orbiting a gravity well.",
    "features": [
      "adjust gravity",
      "drag to add springs",
      "particle trails",
      "pause and reset"
    ],
    "tags": [
      "physics",
      "springs",
      "particles",
      "canvas",
      "interactive"
    ],
    "status": "done",
    "deployed": true,
    "createdAt": "2026-11-11T01:03:24.943Z",
    "updatedAt": "2026-11-15T01:04:42.203Z",
    "buildPassed": true,
    "lastError": null,
    "retries": 1,
    "lastModel": "opencode/beam-free"
  },
  {
    "slug": "elastic-marble-garden",
    "title": "Elastic Marble Garden",
    "category": "generative",
    "stack": "html",
    "stackReason": "keyword html (generative)",
    "aesthetic": "biomorphic",
    "theme": "physics",
    "constraints": [
      "sound on interaction (WebAudio, no assets)",
      "no external fonts — system fonts only"
    ],
    "description": "Launch elastic particles into a gravity well and watch springy collisions bloom across the canvas.",
    "features": [
      "Drag to launch particles",
      "Adjustable gravity slider",
      "Toggle spring connections",
      "Color by velocity",
      "Export as GIF"
    ],
    "tags": [
      "physics",
      "particles",
      "gravity",
      "springs",
      "canvas"
    ],
    "status": "done",
    "deployed": true,
    "createdAt": "2026-11-11T01:11:08.056Z",
    "updatedAt": "2026-11-14T01:03:48.759Z",
    "buildPassed": true,
    "lastError": null,
    "lastModel": "opencode/beam-free"
  },
  {
    "slug": "drift-grid-cartographer",
    "title": "Drift Grid Cartographer",
    "category": "tool",
    "stack": "vite",
    "stackReason": "keyword vite (tool)",
    "aesthetic": "japanese-cyberpunk",
    "theme": "maps",
    "constraints": [
      "must have an easter egg"
    ],
    "description": "Draw, label, and share tiny hand-drawn grid maps in seconds.",
    "features": [
      "drag to paint terrain",
      "drop labeled pins",
      "export PNG map",
      "undo/redo strokes"
    ],
    "tags": [
      "maps",
      "canvas",
      "grid",
      "drawing"
    ],
    "status": "done",
    "deployed": true,
    "createdAt": "2026-11-12T01:01:25.672Z",
    "updatedAt": "2026-11-12T01:12:23.492Z",
    "buildPassed": true,
    "lastError": null,
    "lastModel": "opencode/beam-free"
  },
  {
    "slug": "atlas-moth-wayfinder",
    "title": "Atlas Moth Wayfinder",
    "category": "game",
    "stack": "html",
    "stackReason": "keyword html (game)",
    "aesthetic": "japanese-minimal",
    "theme": "maps",
    "constraints": [
      "must be playable in 30 seconds",
      "must have an easter egg"
    ],
    "description": "Wander a foggy grid, uncover territories, reach the beacon.",
    "features": [
      "Fog-of-war grid reveal",
      "Tap-to-move navigation",
      "Territory claim markers",
      "Mini-map compass"
    ],
    "tags": [
      "map",
      "grid",
      "exploration",
      "fog",
      "wayfinding"
    ],
    "status": "done",
    "deployed": true,
    "createdAt": "2026-11-16T01:01:24.904Z",
    "updatedAt": "2026-11-16T01:03:45.574Z",
    "buildPassed": true,
    "lastError": null,
    "lastModel": "opencode/beam-free"
  },
  {
    "slug": "territory-tile-canvas",
    "title": "Territory Tile Canvas",
    "category": "viz",
    "stack": "html",
    "stackReason": "keyword html (canvas)",
    "aesthetic": "dark-fantasy",
    "theme": "maps",
    "constraints": [
      "must react to scroll"
    ],
    "description": "Paint grid territories and watch borders bloom across a tiny living map.",
    "features": [
      "draw territory tiles by hand",
      "auto-fill neighboring regions",
      "export map as png",
      "toggle grid overlay"
    ],
    "tags": [
      "maps",
      "territories",
      "grid",
      "canvas"
    ],
    "status": "done",
    "deployed": true,
    "createdAt": "2026-11-17T01:01:12.330Z",
    "updatedAt": "2026-11-17T01:06:41.231Z",
    "buildPassed": true,
    "lastError": null,
    "lastModel": "opencode/beam-free"
  },
  {
    "slug": "hex-trail-wanderer",
    "title": "Hex Trail Wanderer",
    "category": "game",
    "stack": "html",
    "stackReason": "keyword html (game)",
    "aesthetic": "retro-wave",
    "theme": "maps",
    "constraints": [
      "single HTML file if html stack, single component if vite",
      "sound on interaction (WebAudio, no assets)"
    ],
    "description": "Explore and draw hex paths across a living grid territory, leaving glowing trails behind.",
    "features": [
      "Draw hex trails across the grid",
      "Watch territories fill with color",
      "Save and share your map"
    ],
    "tags": [
      "hex",
      "grid",
      "trail",
      "territory",
      "map"
    ],
    "status": "done",
    "deployed": true,
    "createdAt": "2026-11-18T01:01:08.189Z",
    "updatedAt": "2026-11-18T01:10:34.545Z",
    "buildPassed": true,
    "lastError": null,
    "lastModel": "opencode/beam-free"
  },
  {
    "slug": "chrono-loom",
    "title": "Chrono Loom",
    "category": "generative",
    "stack": "html",
    "stackReason": "keyword html (generative)",
    "aesthetic": "vaporwave",
    "theme": "time",
    "constraints": [
      "must react to scroll",
      "must be playable in 30 seconds"
    ],
    "description": "A weaving clock where each hour threads a new color into a living tapestry.",
    "features": [
      "hourly color threads",
      "looping weave animation",
      "history ribbon",
      "shareable tapestry"
    ],
    "tags": [
      "time",
      "generative",
      "clock",
      "weave",
      "color"
    ],
    "status": "done",
    "deployed": true,
    "createdAt": "2026-11-19T01:01:10.632Z",
    "updatedAt": "2026-11-19T01:05:12.411Z",
    "buildPassed": true,
    "lastError": null,
    "lastModel": "opencode/beam-free"
  },
  {
    "slug": "hourglass-drift-canvas",
    "title": "Hourglass Drift Canvas",
    "category": "generative",
    "stack": "html",
    "stackReason": "keyword html (canvas)",
    "aesthetic": "glassmorphism",
    "theme": "time",
    "constraints": [
      "3 colors max (plus black/white)"
    ],
    "description": "Watch sand flow and rebuild shapes as time runs out.",
    "features": [
      "flowing sand simulation",
      "auto-reset loop",
      "shape morphing",
      "color themes"
    ],
    "tags": [
      "time",
      "hourglass",
      "generative",
      "canvas",
      "animation"
    ],
    "status": "done",
    "deployed": true,
    "createdAt": "2026-11-20T01:00:52.932Z",
    "updatedAt": "2026-11-20T01:05:36.123Z",
    "buildPassed": true,
    "lastError": null,
    "lastModel": "opencode/beam-free"
  },
  {
    "slug": "tick-tapestry",
    "title": "Tick Tapestry",
    "category": "generative",
    "stack": "html",
    "stackReason": "keyword html (generative)",
    "aesthetic": "grunge",
    "theme": "time",
    "constraints": [
      "3 colors max (plus black/white)",
      "no external fonts — system fonts only"
    ],
    "description": "A canvas where each second paints a new thread, weaving time into a living tapestry.",
    "features": [
      "each second adds a colored thread",
      "rewind to replay the weave",
      "export as looping gif",
      "adjust speed and palette"
    ],
    "tags": [
      "time",
      "generative",
      "canvas",
      "loop",
      "weave"
    ],
    "status": "done",
    "deployed": true,
    "createdAt": "2026-11-21T01:00:50.529Z",
    "updatedAt": "2026-11-21T01:04:40.969Z",
    "buildPassed": true,
    "lastError": null,
    "lastModel": "opencode/beam-free"
  },
  {
    "slug": "epoch-drift-map",
    "title": "Epoch Drift Map",
    "category": "viz",
    "stack": "vite",
    "stackReason": "no strong keyword — random",
    "aesthetic": "extreme-minimal",
    "theme": "time",
    "constraints": [
      "must be playable in 30 seconds",
      "3 colors max (plus black/white)"
    ],
    "description": "Visualize how time zones drift across a world map in real time.",
    "features": [
      "Live timezone offset overlay",
      "Daylight saving transition markers",
      "Historical zone boundary playback",
      "Shareable snapshot link"
    ],
    "tags": [
      "time",
      "timezone",
      "map",
      "viz"
    ],
    "status": "done",
    "deployed": true,
    "createdAt": "2026-11-22T01:00:52.654Z",
    "updatedAt": "2026-11-22T01:14:14.793Z",
    "buildPassed": true,
    "lastError": null,
    "lastModel": "opencode-go/beam-free"
  },
  {
    "slug": "pendulum-echo-trail",
    "title": "Pendulum Echo Trail",
    "category": "generative",
    "stack": "html",
    "stackReason": "keyword html (generative)",
    "aesthetic": "japanese-cyberpunk",
    "theme": "time",
    "constraints": [
      "must have an easter egg"
    ],
    "description": "A pendulum whose fading echoes paint time's passage across the canvas.",
    "features": [
      "Swinging pendulum with fading trail",
      "Color shifts by hour",
      "Pause and rewind time",
      "Export still as PNG"
    ],
    "tags": [
      "pendulum",
      "time",
      "generative",
      "canvas",
      "trail"
    ],
    "status": "done",
    "deployed": true,
    "createdAt": "2026-11-23T01:00:54.102Z",
    "updatedAt": "2026-11-23T01:03:07.732Z",
    "buildPassed": true,
    "lastError": null,
    "lastModel": "opencode-go/beam-free",
    "quarantined": false,
    "quarantineReason": null,
    "quality": {
      "status": "ok",
      "checks": [
        {
          "width": 375,
          "height": 812,
          "errors": [],
          "nonBlank": true,
          "interactive": 6,
          "action": {
            "clicked": "button",
            "key": "ArrowRight",
            "dragged": true,
            "tried": []
          },
          "changed": true,
          "textLen": 218,
          "canvas": 1,
          "canvasCheck": {
            "blankBefore": null,
            "blankAfter": null,
            "colorsAfter": 720,
            "changed": true,
            "domChanged": true
          }
        },
        {
          "width": 1280,
          "height": 800,
          "errors": [],
          "nonBlank": true,
          "interactive": 6,
          "action": {
            "clicked": "button",
            "key": "ArrowRight",
            "dragged": true,
            "tried": []
          },
          "changed": true,
          "textLen": 218,
          "canvas": 1,
          "canvasCheck": {
            "blankBefore": null,
            "blankAfter": null,
            "colorsAfter": 825,
            "changed": true,
            "domChanged": true
          }
        }
      ],
      "at": "2026-12-15T11:46:14.915Z",
      "source": "repair",
      "model": "opencode-go/deepseek-v4.1-flash#high"
    },
    "lastRepair": {
      "at": "2026-12-15T11:46:14.915Z",
      "action": "repair passed smoke gate",
      "reason": "375px: canvas blank after interaction (all transparent)"
    }
  },
  {
    "slug": "looping-clock-garden",
    "title": "Looping Clock Garden",
    "category": "generative",
    "stack": "html",
    "stackReason": "keyword html (generative)",
    "aesthetic": "bauhaus",
    "theme": "time",
    "constraints": [
      "must react to scroll",
      "must work with keyboard only"
    ],
    "description": "Grow a garden where every flower blooms on a looping clock schedule.",
    "features": [
      "Tap to plant flowers",
      "Watch blooms follow clock loops",
      "Speed up time",
      "Share a garden seed"
    ],
    "tags": [
      "time",
      "garden",
      "clock",
      "loop",
      "interactive"
    ],
    "status": "done",
    "deployed": true,
    "createdAt": "2026-11-24T01:00:47.823Z",
    "updatedAt": "2026-11-24T01:03:14.043Z",
    "buildPassed": true,
    "lastError": null,
    "lastModel": "opencode-go/beam-free"
  },
  {
    "slug": "iris-molecule-inn",
    "title": "Iris Molecule Inn",
    "category": "social",
    "stack": "html",
    "stackReason": "seed stack (dedup guard)",
    "aesthetic": "pixel-art",
    "theme": "time",
    "constraints": [
      "3 colors max (plus black/white)",
      "no external fonts — system fonts only"
    ],
    "description": "Iris Molecule Inn",
    "features": [
      "core interaction",
      "polished UI",
      "share/export"
    ],
    "tags": [
      "inn",
      "molecule",
      "social"
    ],
    "status": "done",
    "deployed": true,
    "createdAt": "2026-11-25T01:00:38.919Z",
    "updatedAt": "2026-11-25T01:04:03.191Z",
    "buildPassed": true,
    "lastError": null,
    "lastModel": "opencode-go/beam-free"
  },
  {
    "slug": "hue-harmonics",
    "title": "Hue Harmonics",
    "category": "tool",
    "stack": "vite",
    "stackReason": "keyword vite (tool)",
    "aesthetic": "steampunk",
    "theme": "color",
    "constraints": [
      "no images — CSS/canvas only"
    ],
    "description": "Generate harmonious color palettes from a single seed hue.",
    "features": [
      "seed hue picker",
      "harmony mode selector",
      "live palette preview",
      "one-click CSS export"
    ],
    "tags": [
      "color",
      "palette",
      "harmony",
      "css",
      "design"
    ],
    "status": "needs-human",
    "deployed": false,
    "createdAt": "2026-11-26T01:00:35.728Z",
    "updatedAt": "2026-11-26T01:45:47.270Z",
    "buildPassed": false,
    "lastError": "6c1f066dea2ebe0153ee6190a1f81e\"}}\n{\"type\":\"text\",\"timestamp\":1795655748993,\"sessionID\":\"ses_deaa17a07ffe4Hr69fWWtUvHtP\",\"part\":{\"id\":\"prt_2156c4c30001dgwjmjs80JqMCf\",\"sessionID\":\"ses_deaa17a07ffe4Hr69fWWtUvHtP\",\"messageID\":\"msg_2156c437c001aLOAGdo4h7Glxo\",\"type\":\"text\",\"text\":\"VERIFY: {\\\"build\\\":\\\"pass\\\",\\\"features\\\":[\\\"seed hue picker\\\",\\\"harmony mode selector\\\",\\\"live palette preview\\\",\\\"one-click CSS export\\\"],\\\"constraints\\\":[\\\"no images — CSS/canvas only\\\"]}\",\"time\":{\"start\":1795655748656,\"end\":1795655748993}}}\n{\"type\":\"step_finish\",\"timestamp\":1795655749056,\"sessionID\":\"ses_deaa17a07ffe4Hr69fWWtUvHtP\",\"part\":{\"id\":\"prt_2156c4dc0001gckOm3Iu9VLrgt\",\"sessionID\":\"ses_deaa17a07ffe4Hr69fWWtUvHtP\",\"messageID\":\"msg_2156c437c001aLOAGdo4h7Glxo\",\"type\":\"step-finish\",\"reason\":\"stop\",\"snapshot\":\"cef54d12bb6c1f066dea2ebe0153ee6190a1f81e\",\"cost\":0,\"tokens\":{\"input\":459,\"output\":43,\"reasoning\":30,\"cache\":{\"read\":84032,\"write\":0}}}}\n{\"type\":\"background_wait\",\"timestamp\":1795655749078,\"sessionID\":\"ses_deaa17a07ffe4Hr69fWWtUvHtP\",\"jobs\":[{\"id\":\"sh_2155f13f7001SXRclmO7bfN61V\",\"kind\":\"shell\",\"title\":\"cd /Volumes/DevSSD/fore/lab/auto-forge && find . -maxdepth 3 -name \\\"react\\\" -type d 2>/dev/null | grep -v projects | head; echo \\\"=== check projects with react node_modules ===\\\"; ls projects/lantern-ledger/node_modules/react 2>/dev/null && echo \\\"lantern has react\\\"; echo \\\"=== maybe hue should copy scaffold from a template ===\\\"; find / -name \\\"hue-harmonics\\\" -type d 2>/dev/null | head\"}]}\n",
    "retries": 1,
    "lastModel": "opencode-go/beam-free"
  },
  {
    "slug": "palette-drift-explorer",
    "title": "Palette Drift Explorer",
    "category": "viz",
    "stack": "html",
    "stackReason": "no strong keyword — random",
    "aesthetic": "dark-fantasy",
    "theme": "color",
    "constraints": [
      "must be playable in 30 seconds",
      "sound on interaction (WebAudio, no assets)"
    ],
    "description": "Explore drifting color palettes and gradients with live controls and exportable swatches.",
    "features": [
      "live palette slider",
      "gradient drift animation",
      "copyable hex codes",
      "contrast checker",
      "export png"
    ],
    "tags": [
      "color",
      "gradient",
      "palette",
      "viz",
      "accessibility"
    ],
    "status": "done",
    "deployed": true,
    "createdAt": "2026-11-27T01:00:31.793Z",
    "updatedAt": "2026-11-27T01:20:47.488Z",
    "buildPassed": true,
    "lastError": null,
    "lastModel": "opencode/beam-free"
  },
  {
    "slug": "afterimage-prism",
    "title": "Afterimage Prism",
    "category": "viz",
    "stack": "vite",
    "stackReason": "no strong keyword — random",
    "aesthetic": "glassmorphism",
    "theme": "color",
    "constraints": [
      "must work with keyboard only"
    ],
    "description": "Explore color afterimages and complementary hues in an interactive canvas.",
    "features": [
      "drag to mix hues",
      "afterimage preview",
      "perceptual contrast meter",
      "export palette PNG"
    ],
    "tags": [
      "color",
      "perception",
      "generative",
      "canvas",
      "palette"
    ],
    "status": "done",
    "deployed": true,
    "createdAt": "2026-11-28T01:00:34.033Z",
    "updatedAt": "2026-11-28T01:14:11.311Z",
    "buildPassed": true,
    "lastError": null,
    "lastModel": "opencode-go/beam-free"
  },
  {
    "slug": "spectral-hue-weaver",
    "title": "Spectral Hue Weaver",
    "category": "generative",
    "stack": "html",
    "stackReason": "keyword html (generative)",
    "aesthetic": "memphis",
    "theme": "color",
    "constraints": [
      "must react to scroll"
    ],
    "description": "Paint with shifting color fields that evolve from cursor movement and time.",
    "features": [
      "Live hue-shifting canvas",
      "Cursor-driven color trails",
      "Export PNG palette",
      "Ambient gradient backdrop"
    ],
    "tags": [
      "color",
      "generative",
      "canvas",
      "palette",
      "gradient"
    ],
    "status": "done",
    "deployed": true,
    "createdAt": "2026-11-29T01:00:31.533Z",
    "updatedAt": "2026-11-29T01:02:34.778Z",
    "buildPassed": true,
    "lastError": null,
    "lastModel": "opencode-go/beam-free"
  },
  {
    "slug": "chroma-bloom-garden",
    "title": "Chroma Bloom Garden",
    "category": "generative",
    "stack": "html",
    "stackReason": "keyword html (generative)",
    "aesthetic": "vaporwave",
    "theme": "color",
    "constraints": [
      "must be playable in 30 seconds",
      "sound on interaction (WebAudio, no assets)"
    ],
    "description": "Cultivate living color blooms that evolve and fade across an infinite canvas.",
    "features": [
      "interactive color blooms",
      "evolving palettes",
      "save and share gardens",
      "ambient drift mode"
    ],
    "tags": [
      "color",
      "generative",
      "canvas",
      "palette"
    ],
    "status": "done",
    "deployed": true,
    "createdAt": "2026-11-30T01:01:13.875Z",
    "updatedAt": "2026-11-30T01:07:10.146Z",
    "buildPassed": true,
    "lastError": null,
    "lastModel": "opencode-go/beam-free",
    "quarantined": false,
    "quarantineReason": null,
    "quality": {
      "status": "ok",
      "checks": [
        {
          "width": 375,
          "height": 812,
          "errors": [],
          "nonBlank": true,
          "interactive": 8,
          "action": {
            "clicked": "button",
            "key": "ArrowRight",
            "dragged": true,
            "tried": []
          },
          "changed": true,
          "textLen": 158,
          "canvas": 1,
          "canvasCheck": {
            "blankBefore": null,
            "blankAfter": null,
            "colorsAfter": 4096,
            "changed": true,
            "domChanged": true
          }
        },
        {
          "width": 1280,
          "height": 800,
          "errors": [],
          "nonBlank": true,
          "interactive": 8,
          "action": {
            "clicked": "button",
            "key": "ArrowRight",
            "dragged": true,
            "tried": []
          },
          "changed": true,
          "textLen": 158,
          "canvas": 1,
          "canvasCheck": {
            "blankBefore": null,
            "blankAfter": null,
            "colorsAfter": 4096,
            "changed": true,
            "domChanged": true
          }
        }
      ],
      "at": "2026-12-15T11:38:32.092Z",
      "source": "repair",
      "model": "opencode-go/deepseek-v4.1-flash#high"
    },
    "lastRepair": {
      "at": "2026-12-15T11:38:32.092Z",
      "action": "repair passed smoke gate",
      "reason": "375px: errors after interaction: pageerror: Failed to execute 'ellipse' on 'CanvasRenderingContext2D': The major-axis radius provided (-1.20641) is negative."
    }
  },
  {
    "slug": "prism-palette-snapper",
    "title": "Prism Palette Snapper",
    "category": "viz",
    "stack": "vite",
    "stackReason": "keyword vite (app)",
    "aesthetic": "japanese-cyberpunk",
    "theme": "color",
    "constraints": [
      "must have an easter egg",
      "no images — CSS/canvas only"
    ],
    "description": "Capture any image and remix its colors into living gradients and palette swatches.",
    "features": [
      "sample colors from any image",
      "generate gradient ramps",
      "export palette swatches",
      "live color perception preview"
    ],
    "tags": [
      "color",
      "palette",
      "gradient",
      "image",
      "viz"
    ],
    "status": "done",
    "deployed": true,
    "createdAt": "2026-12-01T01:01:11.571Z",
    "updatedAt": "2026-12-01T01:12:56.881Z",
    "buildPassed": true,
    "lastError": null,
    "lastModel": "opencode-go/beam-free"
  },
  {
    "slug": "nixie-pond-pavilion",
    "title": "Nixie Pond Pavilion",
    "category": "generative",
    "stack": "html",
    "stackReason": "seed stack (dedup guard)",
    "aesthetic": "grunge",
    "theme": "color",
    "constraints": [
      "must work with keyboard only"
    ],
    "description": "Nixie Pond Pavilion",
    "features": [
      "core interaction",
      "polished UI",
      "share/export"
    ],
    "tags": [
      "pavilion",
      "pond",
      "canvas"
    ],
    "status": "done",
    "deployed": true,
    "createdAt": "2026-12-02T01:01:02.142Z",
    "updatedAt": "2026-12-02T01:22:12.687Z",
    "buildPassed": true,
    "lastError": null,
    "lastModel": "opencode-go/deepseek-v4.1-flash#high"
  },
  {
    "slug": "vetch-starling-studio",
    "title": "Vetch Starling Studio",
    "category": "generative",
    "stack": "html",
    "stackReason": "seed stack (dedup guard)",
    "aesthetic": "swiss",
    "theme": "typography",
    "constraints": [
      "no images — CSS/canvas only",
      "single HTML file if html stack, single component if vite"
    ],
    "description": "Vetch Starling Studio",
    "features": [
      "core interaction",
      "polished UI",
      "share/export"
    ],
    "tags": [
      "studio",
      "starling",
      "audio"
    ],
    "status": "done",
    "deployed": true,
    "createdAt": "2026-12-03T01:00:59.453Z",
    "updatedAt": "2026-12-03T01:27:57.710Z",
    "buildPassed": true,
    "lastError": null,
    "lastModel": "opencode-go/deepseek-v4.1-flash#high"
  },
  {
    "slug": "quarry-wren-gala",
    "title": "Quarry Wren Gala",
    "category": "social",
    "stack": "html",
    "stackReason": "seed stack (dedup guard)",
    "aesthetic": "biomorphic",
    "theme": "typography",
    "constraints": [
      "single HTML file if html stack, single component if vite"
    ],
    "description": "Quarry Wren Gala",
    "features": [
      "core interaction",
      "polished UI",
      "share/export"
    ],
    "tags": [
      "gala",
      "wren",
      "social"
    ],
    "status": "done",
    "deployed": true,
    "createdAt": "2026-12-04T01:01:02.007Z",
    "updatedAt": "2026-12-04T01:14:36.721Z",
    "buildPassed": true,
    "lastError": null,
    "lastModel": "opencode-go/deepseek-v4.1-flash#high"
  },
  {
    "slug": "larkspur-seal-salon",
    "title": "Larkspur Seal Salon",
    "category": "viz",
    "stack": "vite",
    "stackReason": "seed stack (dedup guard)",
    "aesthetic": "cyberpunk",
    "theme": "typography",
    "constraints": [
      "must react to scroll",
      "must be playable in 30 seconds"
    ],
    "description": "Larkspur Seal Salon",
    "features": [
      "core interaction",
      "polished UI",
      "share/export"
    ],
    "tags": [
      "salon",
      "seal",
      "canvas"
    ],
    "status": "done",
    "deployed": true,
    "createdAt": "2026-12-05T01:01:08.538Z",
    "updatedAt": "2026-12-06T01:03:50.291Z",
    "buildPassed": true,
    "lastError": null,
    "retries": 1,
    "lastModel": "opencode-go/deepseek-v4.1-flash#high"
  },
  {
    "slug": "tansy-newt-nook-dqbh",
    "title": "Tansy Newt Nook",
    "category": "tool",
    "stack": "vite",
    "stackReason": "keyword vite (tool)",
    "aesthetic": "sci-fi-terminal",
    "theme": "typography",
    "constraints": [
      "3 colors max (plus black/white)"
    ],
    "description": "A pocket field guide to pond newts.",
    "features": [
      "newt log",
      "pond finder",
      "field export"
    ],
    "tags": [
      "newts",
      "guide",
      "tool"
    ],
    "status": "done",
    "deployed": true,
    "createdAt": "2026-12-07T01:00:54.732Z",
    "updatedAt": "2026-12-09T01:09:17.959Z",
    "buildPassed": true,
    "lastError": null,
    "retries": 2,
    "lastModel": "opencode-go/deepseek-v4.1-flash#high"
  },
  {
    "slug": "rowan-tern-roundhouse-55wk",
    "title": "Rowan Tern Roundhouse",
    "category": "game",
    "stack": "html",
    "stackReason": "keyword html (game)",
    "aesthetic": "pixel-art",
    "theme": "typography",
    "constraints": [
      "single HTML file if html stack, single component if vite",
      "no external fonts — system fonts only"
    ],
    "description": "Stable seabirds in a spinning roundhouse.",
    "features": [
      "tern stalls",
      "spin schedule",
      "harbor score"
    ],
    "tags": [
      "terns",
      "roundhouse",
      "game"
    ],
    "status": "done",
    "deployed": true,
    "createdAt": "2026-12-08T13:45:45.071Z",
    "updatedAt": "2026-12-11T01:10:20.982Z",
    "buildPassed": true,
    "lastError": null,
    "lastModel": "opencode-go/deepseek-v4.1-flash#high"
  },
  {
    "slug": "optical-kerning-duel",
    "title": "Optical Kerning Duel",
    "category": "game",
    "stack": "html",
    "stackReason": "keyword html (game)",
    "aesthetic": "japanese-minimal",
    "theme": "typography",
    "constraints": [
      "single HTML file if html stack, single component if vite",
      "3 colors max (plus black/white)"
    ],
    "description": "Nudge letter pairs into perfect optical spacing before the timer expires; scored by pixel diff.",
    "features": [
      "Drag letters to set optical spacing",
      "Pixel-diff scoring against a master kerning",
      "Daily pair challenges with a leaderboard",
      "Shareable spacing scorecard"
    ],
    "tags": [
      "typography",
      "kerning",
      "canvas",
      "game",
      "type"
    ],
    "status": "done",
    "deployed": true,
    "createdAt": "2026-12-08T13:52:08.455Z",
    "updatedAt": "2026-12-08T14:24:22.333Z",
    "buildPassed": true,
    "lastError": null,
    "lastModel": "opencode-go/deepseek-v4.1-flash#high"
  },
  {
    "slug": "foley-flip",
    "title": "Foley Flip",
    "category": "tool",
    "stack": "vite",
    "stackReason": "keyword vite (tool)",
    "aesthetic": "glassmorphism",
    "theme": "audio",
    "constraints": [
      "3 colors max (plus black/white)",
      "no external fonts — system fonts only"
    ],
    "description": "Record any sound, auto-chop it into playable pads, and turn it into an instrument.",
    "features": [
      "Capture a sample from mic or file upload",
      "Auto-chop into up to 16 trigger pads",
      "Play pads with keyboard or touch",
      "Per-pad pitch, reverse and volume",
      "Record loops and export a WAV"
    ],
    "tags": [
      "sampling",
      "webaudio",
      "music",
      "rhythm",
      "browser"
    ],
    "status": "done",
    "deployed": true,
    "createdAt": "2026-12-10T01:11:46.684Z",
    "updatedAt": "2026-12-10T01:27:14.962Z",
    "buildPassed": true,
    "lastError": null,
    "lastModel": "opencode-go/deepseek-v4.1-flash#high"
  },
  {
    "slug": "room-tone-loop",
    "title": "Room Tone Loop",
    "category": "tool",
    "stack": "vite",
    "stackReason": "keyword vite (tool)",
    "aesthetic": "grunge",
    "theme": "audio",
    "constraints": [
      "must work with keyboard only"
    ],
    "description": "Record two seconds of your room and loop it into a drifting ambient pad.",
    "features": [
      "One-tap 2-second room capture with auto loop-point smoothing",
      "Live pitch, filter and drift knobs over the loop",
      "Crossfade length slider to kill the seam",
      "Export the looped pad as a WAV"
    ],
    "tags": [
      "webaudio",
      "sampler",
      "ambient",
      "loops",
      "microphone"
    ],
    "status": "done",
    "deployed": true,
    "createdAt": "2026-12-12T01:01:03.697Z",
    "updatedAt": "2026-12-12T01:16:10.135Z",
    "buildPassed": true,
    "lastError": null,
    "lastModel": "opencode-go/deepseek-v4.1-flash#high"
  },
  {
    "slug": "syllable-samba",
    "title": "Syllable Samba",
    "category": "generative",
    "stack": "html",
    "stackReason": "keyword html (generative)",
    "aesthetic": "japanese-cyberpunk",
    "theme": "audio",
    "constraints": [
      "3 colors max (plus black/white)",
      "no external fonts — system fonts only"
    ],
    "description": "Type a sentence and hear each syllable drummed into a looping rhythm with built-in samples.",
    "features": [
      "Type text and every syllable lands as a drum hit",
      "Built-in kick, snare and hi-hat sample pack",
      "Tempo, swing and kit-swap controls",
      "Loop the pattern and export it as WAV"
    ],
    "tags": [
      "webaudio",
      "rhythm",
      "samples",
      "text-to-audio"
    ],
    "status": "done",
    "deployed": true,
    "createdAt": "2026-12-13T01:01:07.104Z",
    "updatedAt": "2026-12-13T01:13:06.187Z",
    "buildPassed": true,
    "lastError": null,
    "lastModel": "opencode-go/deepseek-v4.1-flash#high"
  },
  {
    "slug": "bottlecap-breakbeat",
    "title": "Bottlecap Breakbeat",
    "category": "generative",
    "stack": "html",
    "stackReason": "keyword html (generative)",
    "aesthetic": "steampunk",
    "theme": "audio",
    "constraints": [
      "must have an easter egg"
    ],
    "description": "Tap any tabletop sound, slice it into pads, and build a looping breakbeat in seconds.",
    "features": [
      "Mic one-shot recorder with auto-trim",
      "16-pad slice grid with waveform zoom",
      "Quantized loop sequencer with swing",
      "One-tap randomize and export WAV"
    ],
    "tags": [
      "sampler",
      "webaudio",
      "rhythm",
      "sound-toy",
      "breakbeat"
    ],
    "status": "done",
    "deployed": true,
    "createdAt": "2026-12-15T01:04:22.861Z",
    "updatedAt": "2026-12-15T01:14:17.046Z",
    "buildPassed": true,
    "lastError": null,
    "lastModel": "opencode-go/deepseek-v4.1-flash#high"
  },
  {
    "slug": "tape-ghost-choir",
    "title": "Tape Ghost Choir",
    "category": "generative",
    "stack": "html",
    "stackReason": "keyword html (generative)",
    "aesthetic": "dark-fantasy",
    "theme": "audio",
    "constraints": [
      "no external fonts — system fonts only"
    ],
    "description": "Stack short recorded loops into a wobbling, harmonizing tape choir.",
    "features": [
      "Record a one-bar vocal loop",
      "Stack up to six pitch-shifted ghosts",
      "Tape wobble and dropout sliders",
      "One-tap WAV export"
    ],
    "tags": [
      "audio",
      "webaudio",
      "looper",
      "sampler",
      "generative"
    ],
    "status": "done",
    "deployed": true,
    "createdAt": "2026-12-16T01:01:18.070Z",
    "updatedAt": "2026-12-16T01:16:23.657Z",
    "buildPassed": true,
    "lastError": null,
    "lastModel": "opencode-go/deepseek-v4.1-flash#high",
    "quality": {
      "status": "ok",
      "checks": [
        {
          "width": 375,
          "height": 812,
          "errors": [],
          "nonBlank": true,
          "interactive": 6,
          "action": {
            "clicked": "button",
            "key": "ArrowRight",
            "dragged": true,
            "tried": []
          },
          "changed": true,
          "textLen": 422,
          "canvas": 1
        },
        {
          "width": 1280,
          "height": 800,
          "errors": [],
          "nonBlank": true,
          "interactive": 6,
          "action": {
            "clicked": "button",
            "key": "ArrowRight",
            "dragged": true,
            "tried": []
          },
          "changed": true,
          "textLen": 422,
          "canvas": 1
        }
      ],
      "at": "2026-12-16T01:16:11.181Z",
      "screenshot": "/Volumes/DevSSD/fore/lab/auto-forge/projects/tape-ghost-choir/.factory/smoke.png"
    }
  },
  {
    "slug": "slingshot-orbit-lab",
    "title": "Slingshot Orbit Lab",
    "category": "generative",
    "stack": "html",
    "stackReason": "keyword html (generative)",
    "aesthetic": "sci-fi-terminal",
    "theme": "physics",
    "constraints": [
      "must have an easter egg"
    ],
    "description": "Drag gravity wells and slingshot particles into looping orbits on a living sandbox canvas.",
    "features": [
      "Drag gravity wells and watch particles bend into orbit",
      "Pluck spring-tethered particles and fling them across the canvas",
      "Sample scenes: binary stars, comet passes, elastic clusters",
      "Export a looping GIF or PNG snapshot"
    ],
    "tags": [
      "gravity",
      "particles",
      "orbits",
      "canvas",
      "sandbox"
    ],
    "status": "done",
    "deployed": true,
    "createdAt": "2026-12-17T01:01:10.436Z",
    "updatedAt": "2026-12-17T01:12:17.431Z",
    "buildPassed": true,
    "lastError": null,
    "lastModel": "opencode/deepseek-v4.1-flash-free",
    "quality": {
      "status": "ok",
      "checks": [
        {
          "width": 375,
          "height": 812,
          "errors": [],
          "nonBlank": true,
          "interactive": 15,
          "action": {
            "clicked": "button",
            "key": "ArrowRight",
            "dragged": true,
            "tried": []
          },
          "changed": true,
          "textLen": 1018,
          "canvas": 1,
          "canvasCheck": {
            "blankBefore": null,
            "blankAfter": null,
            "colorsAfter": 4096,
            "changed": true,
            "domChanged": true
          }
        },
        {
          "width": 1280,
          "height": 800,
          "errors": [],
          "nonBlank": true,
          "interactive": 15,
          "action": {
            "clicked": "button",
            "key": "ArrowRight",
            "dragged": true,
            "tried": []
          },
          "changed": true,
          "textLen": 1142,
          "canvas": 1,
          "canvasCheck": {
            "blankBefore": null,
            "blankAfter": null,
            "colorsAfter": 4096,
            "changed": true,
            "domChanged": true
          }
        }
      ],
      "at": "2026-12-17T01:11:49.632Z",
      "screenshot": "/Volumes/DevSSD/fore/lab/auto-forge/projects/slingshot-orbit-lab/.factory/smoke.png"
    }
  },
  {
    "slug": "pendulum-inkwell",
    "title": "Pendulum Inkwell",
    "category": "generative",
    "stack": "html",
    "stackReason": "keyword html (generative)",
    "aesthetic": "pixel-art",
    "theme": "physics",
    "constraints": [
      "no images — CSS/canvas only",
      "sound on interaction (WebAudio, no assets)"
    ],
    "description": "Swing a physics pendulum to paint fading trails, then tweak gravity and save your pattern.",
    "features": [
      "Drag the bob to set length and release",
      "Gravity and damping sliders",
      "Fading ink trails with color palette",
      "Export trail as PNG"
    ],
    "tags": [
      "physics",
      "pendulum",
      "generative",
      "canvas",
      "art"
    ],
    "status": "done",
    "deployed": true,
    "createdAt": "2026-12-18T01:00:53.018Z",
    "updatedAt": "2026-12-18T01:13:04.480Z",
    "buildPassed": true,
    "lastError": null,
    "lastModel": "opencode/deepseek-v4.1-flash-free",
    "quality": {
      "status": "ok",
      "checks": [
        {
          "width": 375,
          "height": 812,
          "errors": [],
          "nonBlank": true,
          "interactive": 13,
          "action": {
            "clicked": "button",
            "key": "ArrowRight",
            "dragged": true,
            "tried": []
          },
          "changed": true,
          "textLen": 372,
          "canvas": 1
        },
        {
          "width": 1280,
          "height": 800,
          "errors": [],
          "nonBlank": true,
          "interactive": 13,
          "action": {
            "clicked": "button",
            "key": "ArrowRight",
            "dragged": true,
            "tried": []
          },
          "changed": true,
          "textLen": 396,
          "canvas": 1
        }
      ],
      "at": "2026-12-18T01:12:38.662Z",
      "screenshot": "/Volumes/DevSSD/fore/lab/auto-forge/projects/pendulum-inkwell/.factory/smoke.png"
    }
  },
  {
    "slug": "gravity-well-golf",
    "title": "Gravity Well Golf",
    "category": "game",
    "stack": "html",
    "stackReason": "keyword html (game)",
    "aesthetic": "memphis",
    "theme": "physics",
    "constraints": [
      "must be playable in 30 seconds",
      "3 colors max (plus black/white)"
    ],
    "description": "Mini-golf through warped spacetime where gravity wells bend your ball's path.",
    "features": [
      "Drag-to-aim slingshot shots",
      "Gravity wells curve the ball's path",
      "Procedural nine-hole courses",
      "Star ratings and shareable hole seeds"
    ],
    "tags": [
      "gravity",
      "physics",
      "puzzle",
      "canvas",
      "mini-golf"
    ],
    "status": "done",
    "deployed": true,
    "createdAt": "2026-12-19T01:01:41.079Z",
    "updatedAt": "2026-12-19T01:23:16.825Z",
    "buildPassed": true,
    "lastError": null,
    "lastModel": "opencode/deepseek-v4.1-flash-free",
    "quality": {
      "status": "ok",
      "checks": [
        {
          "width": 375,
          "height": 812,
          "errors": [],
          "nonBlank": true,
          "interactive": 5,
          "action": {
            "clicked": "button",
            "key": "ArrowRight",
            "dragged": true,
            "tried": []
          },
          "changed": true,
          "textLen": 682,
          "canvas": 1
        },
        {
          "width": 1280,
          "height": 800,
          "errors": [],
          "nonBlank": true,
          "interactive": 5,
          "action": {
            "clicked": "button",
            "key": "ArrowRight",
            "dragged": true,
            "tried": []
          },
          "changed": true,
          "textLen": 682,
          "canvas": 1
        }
      ],
      "at": "2026-12-19T01:22:57.565Z",
      "screenshot": "/Volumes/DevSSD/fore/lab/auto-forge/projects/gravity-well-golf/.factory/smoke.png"
    }
  },
  {
    "slug": "elastic-chime-drop",
    "title": "Elastic Chime Drop",
    "category": "generative",
    "stack": "html",
    "stackReason": "keyword html (generative)",
    "aesthetic": "swiss",
    "theme": "physics",
    "constraints": [
      "no external fonts — system fonts only"
    ],
    "description": "Drop sampled marbles into a resonant chamber where collisions play tuned chimes.",
    "features": [
      "Drag in sample marbles",
      "Real-time elastic collision chimes",
      "Adjustable gravity, bounce, and damping",
      "Record and export your jam"
    ],
    "tags": [
      "physics",
      "audio",
      "generative",
      "samples",
      "canvas"
    ],
    "status": "done",
    "deployed": true,
    "createdAt": "2026-12-20T01:01:57.526Z",
    "updatedAt": "2026-12-20T01:17:52.022Z",
    "buildPassed": true,
    "lastError": null,
    "lastModel": "opencode/deepseek-v4.1-flash-free",
    "quality": {
      "status": "ok",
      "checks": [
        {
          "width": 375,
          "height": 812,
          "errors": [],
          "nonBlank": true,
          "interactive": 14,
          "action": {
            "clicked": "button",
            "key": "ArrowRight",
            "dragged": true,
            "tried": []
          },
          "changed": true,
          "textLen": 871,
          "canvas": 1
        },
        {
          "width": 1280,
          "height": 800,
          "errors": [],
          "nonBlank": true,
          "interactive": 14,
          "action": {
            "clicked": "button",
            "key": "ArrowRight",
            "dragged": true,
            "tried": []
          },
          "changed": true,
          "textLen": 903,
          "canvas": 1
        }
      ],
      "at": "2026-12-20T01:17:34.812Z",
      "screenshot": "/Volumes/DevSSD/fore/lab/auto-forge/projects/elastic-chime-drop/.factory/smoke.png"
    }
  },
  {
    "slug": "ragdoll-typesetter",
    "title": "Ragdoll Typesetter",
    "category": "generative",
    "stack": "html",
    "stackReason": "keyword html (generative)",
    "aesthetic": "bauhaus",
    "theme": "physics",
    "constraints": [
      "3 colors max (plus black/white)",
      "uses only one interaction type (click OR drag OR type)"
    ],
    "description": "Type a word and watch its letters drop as jointed ragdolls that flop and pile up.",
    "features": [
      "Type any word to spawn jointed letter bodies",
      "Spring-jointed limbs wobble, crumple, and stack",
      "Drag and fling letters to rearrange the pile",
      "Export a still of your collapsed sentence"
    ],
    "tags": [
      "ragdoll",
      "springs",
      "typography",
      "simulation",
      "toy"
    ],
    "status": "done",
    "deployed": true,
    "createdAt": "2026-12-21T01:01:39.786Z",
    "updatedAt": "2026-12-21T01:10:15.728Z",
    "buildPassed": true,
    "lastError": null,
    "lastModel": "opencode/deepseek-v4.1-flash-free",
    "quality": {
      "status": "ok",
      "checks": [
        {
          "width": 375,
          "height": 812,
          "errors": [],
          "nonBlank": true,
          "interactive": 2,
          "action": {
            "clicked": "input",
            "key": "ArrowRight",
            "dragged": true,
            "tried": []
          },
          "changed": true,
          "textLen": 94,
          "canvas": 1,
          "canvasCheck": {
            "blankBefore": null,
            "blankAfter": null,
            "colorsAfter": 87,
            "changed": true,
            "domChanged": false
          }
        },
        {
          "width": 1280,
          "height": 800,
          "errors": [],
          "nonBlank": true,
          "interactive": 2,
          "action": {
            "clicked": "input",
            "key": "ArrowRight",
            "dragged": true,
            "tried": []
          },
          "changed": true,
          "textLen": 113,
          "canvas": 1,
          "canvasCheck": {
            "blankBefore": null,
            "blankAfter": null,
            "colorsAfter": 89,
            "changed": true,
            "domChanged": false
          }
        }
      ],
      "at": "2026-12-21T01:09:59.308Z",
      "screenshot": "/Volumes/DevSSD/fore/lab/auto-forge/projects/ragdoll-typesetter/.factory/smoke.png"
    }
  },
  {
    "slug": "bounce-chamber-sampler",
    "title": "Bounce Chamber Sampler",
    "category": "generative",
    "stack": "html",
    "stackReason": "keyword html (generative)",
    "aesthetic": "japanese-minimal",
    "theme": "physics",
    "constraints": [
      "no images — CSS/canvas only"
    ],
    "description": "Drop bouncy particles into a resonant chamber that turns collisions into a looping sample groove.",
    "features": [
      "Drop balls into a resonant chamber",
      "Collisions trigger pitched samples",
      "Tune gravity and bounciness",
      "Record and loop a pattern",
      "Share a seeded preset"
    ],
    "tags": [
      "physics",
      "audio",
      "sampler",
      "particles",
      "loop"
    ],
    "status": "done",
    "deployed": true,
    "createdAt": "2026-12-22T01:01:24.699Z",
    "updatedAt": "2026-12-22T01:12:25.060Z",
    "buildPassed": true,
    "lastError": null,
    "lastModel": "opencode/deepseek-v4.1-flash-free",
    "quality": {
      "status": "ok",
      "checks": [
        {
          "width": 375,
          "height": 812,
          "errors": [],
          "nonBlank": true,
          "interactive": 11,
          "action": {
            "clicked": "button",
            "key": "ArrowRight",
            "dragged": true,
            "tried": []
          },
          "changed": true,
          "textLen": 631,
          "canvas": 1,
          "canvasCheck": {
            "blankBefore": null,
            "blankAfter": null,
            "colorsAfter": 626,
            "changed": true,
            "domChanged": true
          }
        },
        {
          "width": 1280,
          "height": 800,
          "errors": [],
          "nonBlank": true,
          "interactive": 11,
          "action": {
            "clicked": "button",
            "key": "ArrowRight",
            "dragged": true,
            "tried": []
          },
          "changed": true,
          "textLen": 644,
          "canvas": 1
        }
      ],
      "at": "2026-12-22T01:11:55.256Z",
      "screenshot": "/Volumes/DevSSD/fore/lab/auto-forge/projects/bounce-chamber-sampler/.factory/smoke.png"
    }
  },
  {
    "slug": "pocket-plinko-sampler",
    "title": "Pocket Plinko Sampler",
    "category": "game",
    "stack": "html",
    "stackReason": "keyword html (game)",
    "aesthetic": "cottagecore",
    "theme": "physics",
    "constraints": [
      "must work with keyboard only"
    ],
    "description": "Drop balls through a plinko board of sampled pegs that pitch-shift on every bounce.",
    "features": [
      "Load 12 built-in percussion samples or record your own",
      "Each peg retriggers its sample, pitched by bounce height",
      "Drag gravity and bounciness sliders live",
      "Drop up to 40 balls at once with mouse trails"
    ],
    "tags": [
      "physics",
      "plinko",
      "sampler",
      "audio",
      "canvas"
    ],
    "status": "done",
    "deployed": true,
    "createdAt": "2026-12-23T01:01:26.712Z",
    "updatedAt": "2026-12-23T01:18:29.740Z",
    "buildPassed": true,
    "lastError": null,
    "lastModel": "opencode/deepseek-v4.1-flash-free",
    "quality": {
      "status": "ok",
      "checks": [
        {
          "width": 375,
          "height": 812,
          "errors": [],
          "nonBlank": true,
          "interactive": 21,
          "action": {
            "clicked": "button",
            "key": "ArrowRight",
            "dragged": true,
            "tried": []
          },
          "changed": true,
          "textLen": 1075,
          "canvas": 1,
          "canvasCheck": {
            "blankBefore": null,
            "blankAfter": null,
            "colorsAfter": 4096,
            "changed": true,
            "domChanged": true
          }
        },
        {
          "width": 1280,
          "height": 800,
          "errors": [],
          "nonBlank": true,
          "interactive": 21,
          "action": {
            "clicked": "button",
            "key": "ArrowRight",
            "dragged": true,
            "tried": []
          },
          "changed": true,
          "textLen": 1098,
          "canvas": 1,
          "canvasCheck": {
            "blankBefore": null,
            "blankAfter": null,
            "colorsAfter": 4096,
            "changed": true,
            "domChanged": true
          }
        }
      ],
      "at": "2026-12-23T01:18:17.514Z",
      "screenshot": "/Volumes/DevSSD/fore/lab/auto-forge/projects/pocket-plinko-sampler/.factory/smoke.png"
    }
  },
  {
    "slug": "contour-cartographer",
    "title": "Contour Cartographer",
    "category": "generative",
    "stack": "html",
    "stackReason": "keyword html (generative)",
    "aesthetic": "extreme-minimal",
    "theme": "maps",
    "constraints": [
      "single HTML file if html stack, single component if vite",
      "sound on interaction (WebAudio, no assets)"
    ],
    "description": "Sketch hills and valleys, then watch contour lines, coastlines and flood zones reshape live.",
    "features": [
      "Pencil-sketch elevation ridges and basins",
      "Live contour lines with adjustable interval",
      "Sea-level slider floods valleys in real time",
      "Export the finished map as SVG"
    ],
    "tags": [
      "maps",
      "contours",
      "elevation",
      "generative",
      "svg"
    ],
    "status": "done",
    "deployed": true,
    "createdAt": "2026-12-24T01:01:08.272Z",
    "updatedAt": "2026-12-24T01:12:47.577Z",
    "buildPassed": true,
    "lastError": null,
    "lastModel": "opencode/deepseek-v4.1-flash-free",
    "quality": {
      "status": "ok",
      "checks": [
        {
          "width": 375,
          "height": 812,
          "errors": [],
          "nonBlank": true,
          "interactive": 7,
          "action": {
            "clicked": "button",
            "key": "ArrowRight",
            "dragged": false,
            "tried": []
          },
          "changed": true,
          "textLen": 391,
          "canvas": 0
        },
        {
          "width": 1280,
          "height": 800,
          "errors": [],
          "nonBlank": true,
          "interactive": 7,
          "action": {
            "clicked": "button",
            "key": "ArrowRight",
            "dragged": false,
            "tried": []
          },
          "changed": true,
          "textLen": 391,
          "canvas": 0
        }
      ],
      "at": "2026-12-24T01:12:28.743Z",
      "screenshot": "/Volumes/DevSSD/fore/lab/auto-forge/projects/contour-cartographer/.factory/smoke.png"
    }
  },
  {
    "slug": "ferry-lane-planner",
    "title": "Ferry Lane Planner",
    "category": "tool",
    "stack": "vite",
    "stackReason": "keyword vite (tool)",
    "aesthetic": "japanese-cyberpunk",
    "theme": "maps",
    "constraints": [
      "must work with keyboard only"
    ],
    "description": "Sketch ferry routes across a sample archipelago and get instant travel-time cards.",
    "features": [
      "Sample island archipelago map",
      "Click-to-draw ferry routes",
      "Auto distance and travel times",
      "Shareable route permalink"
    ],
    "tags": [
      "maps",
      "ferry",
      "routing",
      "canvas"
    ],
    "status": "done",
    "deployed": true,
    "createdAt": "2026-12-25T10:18:10.186Z",
    "updatedAt": "2026-12-25T10:40:32.266Z",
    "buildPassed": true,
    "lastError": null,
    "lastModel": "opencode/deepseek-v4.1-flash-free",
    "quality": {
      "status": "ok",
      "checks": [
        {
          "width": 375,
          "height": 812,
          "errors": [],
          "nonBlank": true,
          "interactive": 19,
          "action": {
            "clicked": "button",
            "key": "ArrowRight",
            "dragged": false,
            "tried": []
          },
          "changed": true,
          "textLen": 1911,
          "canvas": 0
        },
        {
          "width": 1280,
          "height": 800,
          "errors": [],
          "nonBlank": true,
          "interactive": 19,
          "action": {
            "clicked": "button",
            "key": "ArrowRight",
            "dragged": false,
            "tried": []
          },
          "changed": true,
          "textLen": 2137,
          "canvas": 0
        }
      ],
      "at": "2026-12-25T10:40:16.719Z",
      "screenshot": "/Volumes/DevSSD/fore/lab/auto-forge/projects/ferry-lane-planner/.factory/smoke.png"
    }
  },
  {
    "slug": "border-bloom",
    "title": "Border Bloom",
    "category": "game",
    "stack": "html",
    "stackReason": "keyword html (game)",
    "aesthetic": "pop-art",
    "theme": "maps",
    "constraints": [
      "3 colors max (plus black/white)",
      "no external fonts — system fonts only"
    ],
    "description": "Plant towns on a hex grid and watch colored territories bloom and battle for space.",
    "features": [
      "Click cells to plant towns",
      "Territories spread each tick",
      "Rival colors contest shared borders",
      "Slider controls spread speed"
    ],
    "tags": [
      "maps",
      "territory",
      "hex-grid",
      "strategy",
      "browser"
    ],
    "status": "done",
    "deployed": false,
    "createdAt": "2026-12-26T01:01:31.219Z",
    "updatedAt": "2026-12-26T01:19:23.451Z",
    "buildPassed": true,
    "lastError": null,
    "lastModel": "opencode/deepseek-v4.1-flash-free",
    "quality": {
      "status": "ok",
      "checks": [
        {
          "width": 375,
          "height": 812,
          "errors": [],
          "nonBlank": true,
          "interactive": 7,
          "action": {
            "clicked": "button",
            "key": "ArrowRight",
            "dragged": true,
            "tried": []
          },
          "changed": true,
          "textLen": 968,
          "canvas": 1,
          "canvasCheck": {
            "blankBefore": null,
            "blankAfter": null,
            "colorsAfter": 3696,
            "changed": true,
            "domChanged": true
          }
        },
        {
          "width": 1280,
          "height": 800,
          "errors": [],
          "nonBlank": true,
          "interactive": 7,
          "action": {
            "clicked": "button",
            "key": "ArrowRight",
            "dragged": true,
            "tried": []
          },
          "changed": true,
          "textLen": 1073,
          "canvas": 1,
          "canvasCheck": {
            "blankBefore": null,
            "blankAfter": null,
            "colorsAfter": 3791,
            "changed": true,
            "domChanged": true
          }
        }
      ],
      "at": "2026-12-26T01:19:23.438Z",
      "screenshot": "/Volumes/DevSSD/fore/lab/auto-forge/projects/border-bloom/.factory/smoke.png"
    }
  }
];
export const stats = { total: 254, done: 245, counts: {"done":245,"needs-human":9} };
