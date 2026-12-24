# Clawd New Year Live

A live pixel-art theme for the Claude Code desktop app: five Clawds in party hats, seeing the new year in on a rooftop.

![Five pixel Clawds in striped party hats on a rooftop at night, with balloons, a cake, string lights, fireworks over a lit city, and 2027 in light bulbs](assets/preview.gif)

> **Unofficial fan theme.** Clawd is Anthropic's mascot. This theme is not made by, endorsed by, or affiliated with Anthropic.

## What it does

- **Five Clawds in party hats.** One twirls a sparkler, one blows a party horn that rolls out and back, one holds three balloons, one dances, and one throws its arms up.
- **A countdown.** A ball of light slides down the pole on the tallest tower. When it lands, the sky fills with fireworks, 2027 flashes in its bulbs, confetti comes down, and everyone jumps. Then it starts over.
- **A city behind them.** Lit windows, string lights that take turns, and a table with a cake.
- **Press anywhere** to set off a firework there and make all five jump.
- **Your pointer** trails confetti.
- **Sound** is off until you turn it on: distant pops and bright little bells.
- **Where things sit.** The Clawds stay low and to the sides, clear of the chat, and the art is dimmer behind your words.

Use dark mode.

## Install

At the prompt of a Claude Code terminal session:

```
/plugin install clawd-new-year-live --marketplace claudefoliothemes/clawd-new-year-live
```

From a shell:

```
claude plugin install clawd-new-year-live --marketplace claudefoliothemes/clawd-new-year-live
```

In the desktop app, click **+** next to the prompt box, then **Plugins**, **Add marketplace** with `claudefoliothemes/clawd-new-year-live`, then **Add plugin**. Restart the app if the theme does not show straight away.

To remove it:

```
claude plugin uninstall clawd-new-year-live
```

## What is in it

| File | What it does |
| --- | --- |
| `hooks/shader.ts` | The whole moving scene, drawn by your graphics card |
| `hooks/scene.js` | A simpler picture of it, for machines where shaders do not play |
| `hooks/register.tsx` | Sets the colors, the backdrop, and the sound |
| `hooks/make-colors.js` | Builds the full color set from a few base colors |

The theme runs no commands and makes no network calls.

## More themes

This one stands on its own. The ClaudeFolio collection of original themes is at [claudefolio.com/themes](https://claudefolio.com/themes).

## License

The code is MIT licensed. The license covers the code and this drawing; it grants nothing in the Clawd character, which belongs to Anthropic.
