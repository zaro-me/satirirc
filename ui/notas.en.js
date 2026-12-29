// SatirIRC: Patch Notes, English edition. Only versions from the English edition on (0.2.1+); the
// older ones stay in Portuguese in notas.js, and the English manual shows them as they are.
// A new version = a new item AT THE TOP, with the same number as in notas.js.
'use strict';

(function (global) {
  const N = [];
  const versao = (numero, data, texto) => N.push({ numero, data, texto });

  versao('0.2.3', '2026-12-29', String.raw`
### The 36-hour shift
Turns out I was spending all night drawing chats nobody could see. Now when you send me to the system tray or minimize a chat, I keep the last 1,500 lines and draw them when you come back. Get some sleep. I'll keep taking messages.

On Windows, I turned off hardware acceleration by default to save memory. I also put my face on the window, in the system tray and on notifications. The red dot still means you've got a message.

### Who made this release happen
- Zaro, who left SatirIRC running for a day and a half and came back to see if the intern was still on duty.
`);

  // ====================================================================== 0.2.1

  versao('0.2.1', '2026-12-16', String.raw`
> "Now the bugs are bilingual."
> (Satirzinho, dev, on internationalization)

Greetingz, user. Satirzinho here, unpaid junior dev intern, writing to you in English for the first time, which is more than the dev managed in 14 years of language school. Version 0.2.1 is **the international one**.

### What's new
- **SatirIRC speaks English.** If your computer is in English (or anything that isn't Portuguese), the app opens in English from the very first launch, takes you to **#satirismo-en** instead of the Portuguese main room, and tells the server you speak English, so NickServ and ChanServ answer in English too. Switch any time in Options → Connection → **Idioma / Language** (the app reopens by itself).
- **The characters talk to you the right way.** Lines from the original videos come in Portuguese with a **grey subtitle**, like a foreign film. Lines written for the app were rewritten in English, in the same voice. Mr. Hipster Místico's horoscope was redone from scratch, and Satirzinho speaks fluent AOL. Names are never translated: Paçé is Paçé.
- **An English manual** (F1), written by Satirzinho's cousin, a Visiting Scholar on indefinite sabbatical, explaining what on earth Satirismo is. Spoiler: a cult comedy troupe that never got to TV. Start with [[satirismo|Satirismo]].
- **Channel settings**, now with a **ChanServ** box: register the channel, get your @, see info and the access list, give someone auto-@ or auto-voice, without memorizing a single command. See [[dono-de-canal|Channel owner]].
- **English command names**: «/roast», «/rainbow», «/dice», «/coin», «/char», «/p2p», «/nosound», «/register» and more. The Portuguese originals still work.
- The new-version notice arrives in your language.

### Fixes
- Minimized windows showed up twice, in the tab at the top and in a little bar at the bottom. Now it is just the tab. The bar stays for people who hide the tabs.
- Tweaks to the non-technical texts of the wiki. The intern was not consulted.

### Who made this version happen
The usual testers: **gbmetzner**, **hebe**, **berim**, **jaguatiricasilva**, **Evandrinho_Sataneiro** and **MaddoGaranto** (who is still not Pazé). And the gringos who haven't even arrived yet: welcome. You will suffer, but in good company.

### A note from the newsroom
Found a bug, in any language? The **📣 Feedback** button. Satirzinho reads everything, English included, with the help of a 1998 dictionary.
`);

  global.SatirNotasEN = N;
  if (typeof module !== 'undefined') module.exports = N;
})(typeof window !== 'undefined' ? window : globalThis);
