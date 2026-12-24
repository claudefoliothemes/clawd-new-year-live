import type { ElementConstructor, EngineInterface, Register, ThemeSetArgs } from 'claude-code'

import { makeColors } from './make-colors.js'
import { SCENE } from './scene.js'

const SCENE_NAME = 'clawd-new-year-live'

const { theme, problems } = makeColors({
  label: 'Clawd New Year Live',
  only: 'dark',
  roles: { accent: '#ee8059', danger: '#ff6b7a', success: '#6fdcb0', warning: '#ffd06b', pro: '#a99bff' },
  dark: {
    gray: {
      anchors: {
        'surface-0': '#0d0a22',
        'surface-1': '#13102d',
        'surface-2': '#191538',
        'surface-3': '#201b45',
        'text-primary': '#f6f3fd',
        'text-secondary': '#d3cde8',
        'text-muted': '#a09abc',
      },
    },
  },
})

// On Windows the backdrop shows only with Settings > Personalization > Colors > Transparency
// effects on (anthropics/claude-code#109853). No blur on the glass: blurring a moving backdrop
// costs CPU on every change underneath.
const LOOK: ThemeSetArgs = {
  colors: theme,
  backdrop: { scene: SCENE_NAME, glass: { blur: 0, tint: '#0b0820', opacity: 0.4 } },
}

// The theme's sound. It is numbers, never a recording: the desktop app makes it from these layers
// of tones and noise once the person turns theme sound on with the speaker in the title bar.
// Typed off ThemeSetArgs, so the numbers are checked wherever this Claude Code knows sound.
type Sound = ThemeSetArgs extends { sound?: infer Known } ? NonNullable<Known> : object
const SOUND: Sound = { ambience: { reverb: 0.75, layers: [{ wave: 'pink', notes: ['C2'], scatter: 0.12, attack: 0.002, release: 0.5, gain: 0.16, filter: { type: 'lowpass', hz: 320, to: 90 } }, { wave: 'sine', notes: ['C6', 'E6', 'G6', 'B6'], scatter: 0.05, attack: 0.003, release: 1.4, gain: 0.03 }] }, cues: { click: { reverb: 0.7, layers: [{ wave: 'pink', attack: 0.002, release: 0.5, gain: 0.24, filter: { type: 'lowpass', hz: 900, to: 120 } }, { wave: 'sine', notes: ['G5', 'C6', 'E6'], step: 0.05, attack: 0.003, release: 0.9, gain: 0.1 }] }, send: { reverb: 0.6, layers: [{ wave: 'sine', notes: ['C6', 'G6'], step: 0.06, attack: 0.004, release: 0.4, gain: 0.13 }] }, done: { reverb: 0.6, layers: [{ wave: 'sine', notes: ['C5', 'E5', 'G5', 'C6', 'E6'], step: 0.08, attack: 0.004, release: 1.6, gain: 0.13 }] }, ask: { reverb: 0.6, layers: [{ wave: 'sine', notes: ['E5', 'B5'], step: 0.18, attack: 0.004, release: 0.9, gain: 0.13 }] }, error: { reverb: 0.4, layers: [{ wave: 'sine', notes: ['C4'], glide: -5, attack: 0.006, release: 0.6, gain: 0.24 }] } } }
// Set once a Claude Code from before theme sound has refused it.
let isSoundRefused = false

// The theme stands for the session; re-send it when a client attaches so one that joined late gets it.
async function applyLook($: EngineInterface): Promise<void> {
  let set: Awaited<ReturnType<EngineInterface['theme']['set']>> | undefined
  if (!isSoundRefused) {
    try {
      set = await $.theme.set({ ...LOOK, sound: SOUND } as ThemeSetArgs)
    } catch {
      isSoundRefused = true
    }
  }
  set ??= await $.theme.set(LOOK)

  $.ui.status(set.isDrawn ? undefined : set.reason)
}

export const register: Register = on => {
  on('session.start', async ($, e, next) => {
    const unpainted = problems.find(line => line.startsWith("Desktop won't paint"))

    if (unpainted !== undefined) {
      $.ui.toast(unpainted)
    }
    await applyLook($)

    return next(e)
  })

  on('session.attach', async ($, e, next) => {
    const result = await next(e)

    await applyLook($)

    return result
  })

  // Drawn once, as a plain image (cheaper than isInteractive's frame); the scene's own CSS moves it.
  // Never redraw it on a timer: each redraw blanks the backdrop and slows the app.
  on('ui.render', { component: 'Backdrop' }, ($, e, next) => {
    if (e.props.plugin !== $.plugin.name || e.props.scene !== SCENE_NAME) {
      return next(e)
    }
    if (e.surface !== 'desktop' && e.surface !== 'mobile') {
      return next(e)
    }

    const { Svg } = $.ui.resolve(e)
    const still = <Svg source={SCENE} alt="A pixel-art rooftop at night with five orange blocky Clawds in striped party hats, a cake, balloons, string lights, fireworks over a lit city, a glowing ball on a tower, and 2027 in light bulbs" />
    // A shader (./shader.ts) draws the scene live on the GPU and answers the pointer. A Claude Code
    // from before shaders gives no Shader, and the Svg is then the whole scene; the app also falls
    // back to it under Reduce Motion or on a weak GPU, so it is a finished picture by itself.
    // The engine finds the file by reading this source: the element must be named Shader and the
    // path written out as a string.
    const { Shader } = $.ui.resolve(e) as unknown as { Shader?: ElementConstructor<{ module: string }> }

    return Shader === undefined ? still : <Shader module="./shader.ts">{still}</Shader>
  })
}
