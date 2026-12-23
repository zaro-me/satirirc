// SatirIRC: the Manual, English edition (Help → Manual, or F1). Same ids as manual.js, so the
// [[links]] work in both. Not a translation: a fresh edition, written by a visiting scholar for
// readers who have never heard of Satirismo. The technical parts say exactly what the Portuguese
// ones say; the rest explains the context a gringo needs. Same markup as manual.js.
//
// Always String.raw: the backslash in \c4 has to arrive intact.
'use strict';

(function (global) {
  const S = [];
  const secao = (id, grupo, titulo, texto) => S.push({ id, grupo, titulo, texto });

  // ====================================================================== Introduction

  secao('prefacio', 'Introduction', 'Preface to the English edition', String.raw`
> "IRC did not die. It was merely forgotten by the weak."
> (Satirzinho, *A Treatise on Real-Time Conversation*, 3rd ed., revised and made worse)

Dear reader,

You are holding the English edition of the definitive reference work on **SatirIRC**, the official IRC client of SATIRISMO.ORG. The original was written in Brazilian Portuguese by Satirzinho, the house mascot, in his capacity as an academic. This edition was prepared by his cousin, a **Visiting Scholar** on indefinite sabbatical from a university that never answered his e-mails, who has kindly agreed to explain to the English-speaking world what on earth is going on here[^1].

What is going on here is this: SatirIRC is part of an [[instalacao|art installation]] by [Zaro](https://x.com/zaro), founder of [[satirismo|Satirismo]], a Brazilian underground comedy troupe from 2011. Think of a cult sketch group that never got to TV, armed with a camera, no budget, a punk rock band's work ethic and a dangerous amount of academic training. The installation rebuilds the social internet of the late 1990s, and this chat program is one of its rooms. You are now in it. Please wipe your feet.

The manual is organized in groups, on the left. The search box at the top searches every section at once. The hurried may go straight to [[atalhos|Keyboard shortcuts]] and [[comandos|All commands]]. The unhurried are invited to begin with [[irc|what the hell IRC is]].

### A note on language
The app is in English; the **people and the characters are Brazilian**. Where a character's line was taken from the original videos, it is shown in Portuguese, as it was said, with a grey **[sub: ...]** subtitle, the way a foreign film deserves. Where a line was written for the app, it was rewritten in English, in the same voice. Names are never translated: Paçé is Paçé, and Çaro does not talk in any language.

English speakers have their own room: **#satirismo-en**. The main room, «#SATIRISMO.ORG», speaks Portuguese, loudly.

Typographic conventions:
- «like this» is something you type, exactly as written;
- **bold** is important;
- linked words take you to another section, like Wikipedia, but with fewer edit wars;
- the tiny numbers[^2] are footnotes, at the end of each section.

- SATIRISMO.ORG, the installation: [satirismo.org](https://satirismo.org)
- Satirismo, the channel (in Portuguese): [youtube.com/satirismo](https://youtube.com/satirismo)
- SatirIRC source code (GPL-3.0): [github.com/zaro-me/satirirc](https://github.com/zaro-me/satirirc)
- Talk to Zaro: [@zaro](https://x.com/zaro)
- Zaro's portfolio: [zaro.me](https://zaro.me)

### Who tested, complained and saved it
The first users, who sent feedback, found bugs, asked for things and endured broken versions with dignity: **gbmetzner**, **hebe**, **berim**, **jaguatiricasilva**, **Evandrinho_Sataneiro**, and **MaddoGaranto** (Pazé in disguise, so nobody knows it's him... OOPS!). And everyone who ever pressed the 📣 Feedback button: every message is read, and many became new versions.

### Contribute
SatirIRC is free, ad-free and sells nobody's data, and intends to stay that way. To help pay for the server, the code signing and the coffee: [satirismo.org/apoie](https://satirismo.org/apoie).

[^1]: The Visiting Scholar's credentials are under review. They have been under review since 2003.
[^2]: Like this one. Congratulations, you found a footnote.
`);

  secao('irc', 'Introduction', 'What IRC is (and why it still exists)', String.raw`
> "Everything old is new again, except IRC, which is just old, and proud of it."

**IRC** (Internet Relay Chat) is a chat protocol created in 1988 by the Finn Jarkko Oikarinen, at a time when the internet was populated mostly by academics, the military and weird people. SatirIRC proudly preserves the third category.

How it works:
- there is a **server** (ours is «irc.satirismo.org»), the engine room;
- you connect to it with a **client**: in this case, this program;
- inside the server there are **channels**, which start with «#» (e.g. «#satirismo-en») and are the chat rooms;
- you can also talk to one person only, in a **private chat** (a "PM", or query);
- everyone has a **nickname**, which you can register so nobody steals it (see [[nickserv|NickServ]]).

Unlike modern social networks, IRC has no algorithm, no feed, doesn't sell your data and doesn't show you ads for investing courses[^1]. It's people talking to people, in text, in real time. Revolutionary, therefore.

### Why a client of our own?
Because mIRC costs 20 dollars, only runs on Windows and has a 1995 interface out of laziness, while SatirIRC is free, runs on Windows and Mac and has a 1995 interface **on purpose**. A fundamental philosophical difference.

The code is open (GPL-3.0) at «github.com/zaro-me/satirirc». See [[atualizacoes|Updates and open source]].

[^1]: Yet. Satirzinho is reviewing proposals.
`);

  // ====================================================================== First steps

  secao('primeira-vez', 'First steps', 'Connecting for the first time', String.raw`
The first time, SatirIRC asks three existential questions:

- **Are you 18?** Satirismo has swearing and satire of religion, politics and your family. If you don't tick the box, you don't get in. If you tick it lying, that's on you.
- **What's your nickname?** Up to 32 characters. Accents and cedillas work on Satirismo (Çaro thanks you), but outside networks sometimes refuse them: that's what the **alternative nickname** is for (Options → Connection).
- **Register your nickname?** Recommended. Unregistered, anyone can use your nickname while you're away. See [[nickserv|NickServ]].

Then the program connects to SATIRISMO.ORG and joins **«#satirismo-en»**, the English-speaking room. It also tells the server you speak English (the «LANGUAGE en» command), so the services (NickServ, ChanServ) answer you in English. The modem noise is deliberate and can be turned off in Options → Sounds, although the author considers that a betrayal of collective memory.

### The main room
«#SATIRISMO.ORG» is the Portuguese-speaking main room. You may «/join» it, lurk, and absorb the culture. Just know that it is in Portuguese, it is loud, and nobody there will slow down for you. Which is, frankly, part of the charm.

### The Status window
Each network has a **Status** window, with the server's messages (welcome, warnings, errors). Nobody hears you there: if you write, nobody reads it. It is IRC's private diary.

### Other networks
SatirIRC knows the Brazilian and Portuguese networks that are still breathing: BrasIRC, VirtuaLife, InterIRC, AllNetwork and PTnet. **All of them speak Portuguese.** File → Other networks / servers connects with one click. You can also connect to any server with «/server address:port» (Libera.Chat, for instance, is English and enormous). See [[varias-redes|Several networks]].

### If it drops
If your internet blinks, SatirIRC reconnects on its own and rejoins your channels. To force it: «/reconnect».

### Switching language
Options → Connection → **Idioma / Language**. The app reopens in the chosen language.
`);

  secao('janelas', 'First steps', 'Windows, tabs and the Arranger', String.raw`
The SatirIRC screen follows the MDI school of architecture (Multiple Document Interface), which dominated the 1990s and was unjustly abandoned by humanity.

- **Tree** (left): every network, channel and chat. Click to open. Right click for options.
- **Tabs** (top): the same thing, as tabs, for those who prefer.
- **Windows** (middle): each channel or chat is a window you drag by the title bar and resize by the bottom corner. Double click the bar to maximize.
- **Nickname list** (right of each channel): who's there. Double click opens a private chat; right click shows the rest (whois, slap and, if you're an operator, kick and ban).

### The Arranger
The **Arrange** button tidies everything at once: cascade, side by side, grid, or "channel + chats" (the channel big, chats stacked). With a layout on, new windows arrange themselves, and dragging one window onto another swaps them. Hold Shift to let a window float free.

### Closing is not leaving
A window's **×** only hides it: the chat stays in the tree. To really leave a channel: «/part», or right click → Leave the channel. On Windows, the program's X sends it to the tray (the little guy near the clock) and you stay connected; to really quit, File → Quit.

### Right click on the title
On a channel's title (or the topic line below it), right click shows **Change the topic**, Copy the topic and Channel settings. Double clicking the topic also opens it for editing. See [[dono-de-canal|Channel owner]].

### Jumping between windows
- «Ctrl+Tab» goes to the next; «Ctrl+Shift+Tab» goes back.
- «Ctrl+1» to «Ctrl+9» jumps straight to the 1st, 2nd... window in the tree.
- «Ctrl++» and «Ctrl+-» make the font bigger and smaller.
`);

  secao('conversando', 'First steps', 'Talking', String.raw`
Type in the box at the bottom and press Enter. Congratulations, you are on IRC. The rest is refinement.

### Text box tricks
- **Tab** completes the nickname of someone in the channel. At the start of a line it adds the colon: «Pa» + Tab becomes «Pazé: ».
- **Up and down arrows** repeat what you typed before (the last 100 lines).
- A line starting with «/» is a command. To say a sentence that starts with a slash, use two: «//etc/passwd is my star sign» comes out as «/etc/passwd is my star sign».
- The colored **A** next to the box opens the color palette. See [[cores|Colors and formatting]].

### Actions and private chats
- «/me glares» shows up as «* Someone glares». The classic way to narrate yourself in the third person, a practice psychology considers healthy in moderate doses.
- «/msg Someone hi» sends a private message; «/query Someone» opens the chat window.
- Private chats are saved **only on your computer** (one .txt per person), if the option is on. The server keeps no PMs.

### Mentions
When someone writes your nickname, the line is highlighted and SatirIRC beeps (pick the beep in Options → Sounds). Channels with new stuff get a number in the tree and the tabs.

### What happened before
When you join a channel you see the last 10 messages from before you arrived (greyed out, above the "— now —" line). You can change that in Options → Appearance → Channels. The server keeps them; see [[histserv|HistServ and history]].

### Why only 10 (and not the whole night)?
Because SatirIRC adopts, in the service of science, the clinical protocol of **Vintage Therapy for FOMO**. FOMO (fear of missing out) is a recent pathology, catalogued around the same time as the infinite feed, and it strikes with special cruelty the generations born with a phone in hand.

Rigorous studies by the Satirzinho Research Institute[^1] show that seeing only the tail end of a conversation, rather than the 4,000 messages from last night, significantly reduces the young user's anxiety, the compulsion to read everything before saying hi, and the urge to reply to a three-day-old fight. Nobody knew everything everyone was saying in 1998, and everybody slept better.

On IRC, whoever was there, saw it. Whoever wasn't will hear the story badly told by someone in the channel, which is demonstrably **much better**[^2]. You will miss almost everything, and you will be fine.

[^1]: Sample of three people, one of them Satirzinho himself. Results published in this manual, which peer-reviewed itself.
[^2]: The badly told version has more characters, more exaggeration and a clearer villain. That's how channel legends are born.
`);

  // ====================================================================== Color and formatting

  secao('cores', 'Color and formatting', 'Colors and formatting', String.raw`
> "Color is the scream of text." (Kandinsky, probably about mIRC)

IRC carries color and bold through invisible characters, a convention established by mIRC in the 1990s and never surpassed. Since nobody can type an invisible character[^1], SatirIRC offers three ways.

### 1. Typing backslash codes
Write straight into the chat line:

| Code | Does | Example |
|---|---|---|
| «\c4» | red text (the number is the color, see the table) | «\c4danger» |
| «\c4,1» | red text on black background (text,background) | «\c4,1ALERT» |
| «\c» | removes the color | «\c4red\c normal» |
| «\b» | toggles **bold** | «\bimportant\b» |
| «\i» | toggles *italic* | «\iirony\i» |
| «\u» | toggles underline | «\uunderlined\u» |
| «\s» | toggles strikethrough | «\snonsense\s truth» |
| «\r» | swaps text and background | «\rreversed» |
| «\o» | back to normal | «\b\c4everything\o nothing» |
| «\\» | a real backslash | «C:\\bruno» |

While you type, a **preview** appears above the box. Nobody sees it but you.

**The two-digit rule.** If the text starts with a number right after the color, use two digits: «\c042 beers» is red + "2 beers", while «\c42 beers» is color 42 + " beers". The protocol has worked this way since 1995 and doesn't plan to change for you.

**The Windows backslash.** Only lowercase letters become codes: «C:\Windows» stays as is, but «C:\bruno» becomes "C:" + bold + "runo". For paths with lowercase letters, use «\\». If you don't want to deal with this, turn the option off in Options → Appearance → Messages.

### 2. Keyboard shortcuts (the mIRC ones)
| Shortcut | Does |
|---|---|
| «Ctrl+K» | color: inserts «\c» and opens the palette |
| «Ctrl+B» | bold |
| «Ctrl+I» | italic |
| «Ctrl+U» | underline |
| «Ctrl+R» | swap text and background |
| «Ctrl+O» | back to normal |

With part of the text **selected**, the shortcut wraps just that part.

### 3. The palette (the A button)
- **click** a color: text color;
- **right click** a color: background color;
- "more colors" shows mIRC 7's 83 extended colors (16 to 98);
- the buttons below do bold, italic, underline, strikethrough, reverse and normal.

### The colors
{{cores}}

Colors 0 to 15 are the classics and the theme adjusts their tone (black on the DOS theme's black background becomes grey, out of charity). 16 to 98 are the extended ones and come out exactly as they are.

### My color
In Options → Appearance → **My messages**, pick a text color, background and bold for everything you write. The modern equivalent of that mIRC script that made every message lime green on purple, which everyone silently hated. It applies to the text box and «/me»; macros and aliases go out as they are; if your message already starts with a color, yours stays out.

### I don't want to see any color
Options → Appearance → Messages → untick "Show the colors people send". Or use the Monochrome theme.

### Rainbow
«/rainbow text» paints each letter a different color. Use in moderation; the author takes no responsibility for seizures.

[^1]: Technically you can, with Ctrl+K. But it's invisible in the box and nobody knows what they did. That's exactly why SatirIRC shows it as «\c».
`);

  // ====================================================================== Customization

  secao('aparencia', 'Customization', 'Appearance and Options', String.raw`
Options (Alt+O, or the toolbar button) has these pages: Connection, Away, Sounds, Appearance (and FServ, in the app).

### Language
Connection → **Idioma / Language**: Portuguese or English. The app reopens in the chosen one.

### Themes
- **Light**: Windows 95, institutional grey, the aesthetic of a 1997 accounting office.
- **Soft dark**: graphite, for people with eyes.
- **Dark (DOS)**: terminal font on black, with «C:\>» in the text box. For purists.
- **Monochrome**: white on black, no color at all.

### Font, nicknames and messages
- Chat font and size (even Comic Sans, for the meme).
- Each nickname its own color (like mIRC) or all the same (less cluttered).
- Timestamps: «[16:20]», «[16:20:42]» or none.
- Show or hide joins and parts.

### Chat background
Satirzinho as a watermark (light or dark), none, or your own image. The text color adjusts itself to the background, because the author has seen people use a photo of a TV host as wallpaper and doesn't want to repeat the experience.

### Private chats
Save private chats on your computer or not, and the button that opens their folder.
`);

  secao('sons', 'Customization', 'Sounds', String.raw`
SatirIRC makes noise. It's an aesthetic decision.

- **Modem**: plays on connect (the classic «KSHHHHHH-KRRR-TIIII»). Turn it off in Options → Sounds.
- **Beep**: when someone says your name and/or in private. Several beeps, including ICQ's "uh-oh" and MSN's chime. Choose channel, private, or both.
- **/sound**: like mIRC's «/sound». «/sound legal-demais» plays the sound for you and for everyone in the channel who uses SatirIRC and has the same sound. Satirismo's clips come with everyone: «/sound chutambo», «/sound bruh», «/sound grilo», «/sound wololo», «/sound modem» and more. «/sound» alone lists them. (The clips are in Portuguese. That's the point.)
- **My sounds**: add your own in Options → Sounds (mp3, up to 12 seconds of playing time). When you play a sound only you have, it goes up to satirismo.org and the others get an offer to download it.
- **Other people's sounds**: can be turned off in Options → Sounds.
- **Muted channel**: an operator can turn off /sound for the whole channel with «/nosound» (mode +C) and back on with «/soundon».
`);

  // ====================================================================== Silly stuff

  secao('ausente', 'Silly stuff', 'Away', String.raw`
Away is the state of being connected but not present, a condition Western philosophy has studied since Heraclitus and IRC since 1988.

- The **Away** toolbar button (or «/away reason»): pick a reason. On the toilet, eating, sleeping, working, at the bar, in therapy, watching videos, or your own.
- Your nickname becomes «Someone|toilet», «Someone|zzz» and so on, and whoever PMs you gets the excuse automatically.
- **My own**: make up the suffix and the excuse. Up to 12 letters, no accents or spaces.
- **Automatic**: after X idle minutes you go away on your own (default: 20). Options → Away.
- **Back**: the same button, or «/back».
`);

  secao('zoeira', 'Silly stuff', 'Factory-installed mischief', String.raw`
Social interaction tools developed with scientific rigor.

| Command | Does |
|---|---|
| «/slap Someone» | the classic trout to the face (and academic variations) |
| «/roast Someone» | a random roast, unfiltered |
| «/rainbow text» | rainbow text |
| «/dice» or «/dice 20» | rolls a die (6-sided, or whatever you want) |
| «/coin» | heads or tails |
| «/8ball question» | the satirical 8-ball answers |
| «/char louco» | a Satirismo character says a line |
| «/np» | tells everyone what you're listening to |

The Portuguese originals («/zoar», «/arco», «/dado», «/moeda», «/fala») work too.

### Characters
The **Characters** button (Alt+P): click and the character talks in the chat. By command: «/char hipster», «/char tiozaro», «/char paze», «/char saro», «/char louco», «/char mansur», «/char ernesto», «/char coppelli», «/char satanboy», «/char magalzao», «/char sessenta3», «/char screw», «/char bielfael», «/char esfregar», «/char satirzinho». Who they are: see [[satirismo|Satirismo]].

In English, lines from the original videos come in Portuguese with a grey subtitle; lines written for the app come in English. You can add your own lines too.

### ASCII
The **ASCII** button: the classic text emoticons (¯\_(ツ)_/¯, (╯°□°）╯︵ ┻━┻ and the whole family). You can create your own, with a command and a key.
`);

  // ====================================================================== Script

  secao('macros', 'Script', 'Macros', String.raw`
A macro is ready-made text that goes out with a key or a command. They live in the **Macros** tab of the script editor (Alt+M or Alt+R).

- **Name**: just so you can find it.
- **Shortcut key**: click the field and press. F2 to F12 (alone or with Shift, Ctrl, Alt) or Ctrl/Alt with a letter or number. Keys the program already uses, and Ctrl+Alt (AltGr on many keyboards), are refused with the reason.
- **Command** (optional): «goodmorning» makes the macro run with «/goodmorning».
- **What it sends**: one line per message. Commands allowed («/me», «/join», anything).
- **Shuffle**: instead of sending everything, it picks one line at a time, no repeats until they run out. "Good morning, crew" (F2) comes like this: a different good morning each day, so nobody notices it's automatic[^1].

Macro variables: «{alvo}» (asks who), «{canal}», «{eu}», «{hora}», «{rede}» (target, channel, me, time, network).

For smarter things (parameters, commands calling commands), use [[aliases|aliases]].

[^1]: Everybody notices.
`);

  secao('aliases', 'Script', 'Aliases and the script editor', String.raw`
> "Give a man an alias and he types less for a day. Teach him to write aliases and he never types again."

An **alias** is a command of your own. SatirIRC uses mIRC's syntax, so a 2003 script tends to work. The **script editor** opens with **Alt+R** (or Tools → Script editor, or «/script») and has three tabs: Aliases, Macros and Help.

### The basics
One alias per line: the name and what it does.

<<<
/rs /say ahahAHAHahAHAHah
/hi /say Hello, $1! | /me waves at $1
/j /join #$1
>>>

- «|» (with spaces on both sides) separates commands;
- a line starting with «;» is a comment;
- the editor counts aliases and points to the line with an error, in red;
- it saves together with the macros.

### Several commands
<<<
/goodmorning {
  /say Good morning, $chan!
  /me serves coffee with a side of hatred to everyone
}
>>>

### Variables
| Variable | Becomes |
|---|---|
| «$1» to «$9» | the 1st, 2nd... word after the command |
| «$1-» | from the 1st to the end; «$2-» from the 2nd to the end |
| «$1-3» | from the 1st to the 3rd |
| «$0» | how many words came in |
| «$$1» | **required**: without it, the alias doesn't run and explains usage |
| «#$1» | adds the «#» if missing |
| «#» | alone, between spaces: the current channel |
| «$me» | your nickname |
| «$chan» | the current channel |
| «$nick» | the person in the private chat |
| «$active» | the current window |
| «$network» / «$server» | network name / server address |
| «$time» / «$date» | 13:37:00 / 15/12/2026 |
| «$rand(1,6)» | a random number |
| «$?="question"» | asks on the spot, in a little window |
| «$alvo» | asks who (the channel list) |
| «$+» | glues both sides: «$1 $+ !» becomes «someone!» |

Portuguese versions work too: «$eu», «$canal», «$rede», «$hora», «$data».

### Keys
An alias named after a key becomes a shortcut:
<<<
/F5 /say I keep hitting F5 on life and nothing changes
/sF5 /me presses Shift+F5 with conviction
/cF5 /say Ctrl+F5 is F5 but angry
>>>
«s» is Shift, «c» is Ctrl and «a» is Alt. If a key has both an alias and a macro, the alias wins.

### Replacing a built-in command
An alias called «/join» replaces the program's «/join». Inside the alias itself, «/join» is the original (otherwise it would call itself forever, like certain politicians). «/!join» calls the original from anywhere.

### Without the slash
Inside an alias, the classic mIRC commands work without a slash («say hi», «msg $chan hi», «join #$1»), so pasted mIRC scripts run.

### From the command line
- «/alias name commands» creates or replaces, without opening the editor;
- «/alias name» alone deletes it;
- «/say text» says the text as is (even starting with «/»);
- «/echo text» writes only on your screen.

### Brakes
At most 40 commands at once and 10 aliases nested. Beyond that SatirIRC stops and tells you: it's that, or the server kicks you for flooding, and rightly so.
`);

  // ====================================================================== Files

  secao('arquivos', 'Files', 'Files: the 21st-century FServ', String.raw`
> "In my day we waited 4 hours for a 3 MB MP3 and said thank you."

In the 1990s, whoever wanted to share files on IRC set up an **fserv** (file server): an mIRC script that turned your computer into a file server, reachable with «/ctcp Someone trigger», browsed with «dir» and «cd», downloaded via DCC. It was slow, insecure and wonderful. SatirIRC kept the spirit: **files go from one computer to the other**, and Satirismo's server keeps nothing.

### /p2p: computer to computer
- In a private chat, «/p2p» (or «/p2p Someone», or dragging the file into the PM window) sends it **straight to the person's computer**, without going through the server.
- **No size limit.** It's 1997's DCC SEND, only encrypted.
- The person has to accept. Executables (.exe, .bat, .scr and friends) come with a red warning, because the author knows you people.
- If someone's network blocks direct connections, SatirIRC explains what usually fixes it (switch networks, allow the Firewall). If it just won't go, a Drive or WeTransfer link does the job with less emotion.

### What about sending files to the channel?
It existed. It was **retired in 0.2**, by executive decision: the file sat on satirismo.org until someone noticed whether it was inappropriate, and in a place called Satirismo "until someone notices" is too long. Now:
- dragging a file into a channel window just explains «/p2p»;
- whoever wants to show something to the whole channel pastes an outside link, and the responsibility goes with it;
- the server only stores **short sounds** (up to 5 MB), so that «/sound» with your own sound reaches people who don't have it.

### The FServ: your folder, from your computer
**One folder you choose**, read-only, served straight from your computer to whoever asks. Satirismo's server doesn't store a byte.

**To visit someone's:** «/fserv Someone» (or «/trigger Someone», as a posthumous tribute), or right click the nickname → **📂 FServ**. A Windows 95 Explorer opens: double click folders to enter, «↑ Up» to go back, double click a file to request it. When the owner approves, the file arrives **by itself** through «/p2p», in Downloads\SatirIRC.

**To turn yours on:** Options → **FServ** (or «/fserv on»). It ships turned off, and the warning only lets you through if you tick that you read it. Then:
- **Who sees it:** only people with a registered account (default), or everyone. You can also require them to share a channel with you.
- **Requests:** by default, each one shows up in the private chat with «[Send] [Decline]». There's an option to send automatically, which the literature advises against: whoever receives a file sees your public IP.
- **Maximum size** per file (4 GB by default).
- «/fserv off» turns it off.

**What never leaves the folder:** nothing. Visitors can only send relative paths, and SatirIRC refuses «..», symlinks and junctions, DOS short names, NTFS alternate streams and Windows device names. Hidden and system files don't even show. You can't share a whole drive, your whole user folder or SatirIRC's own folder. Your folder's full path never leaves your computer: to visitors, it's just «/».

**Flood limits:** up to 300 items per folder, 8 subfolder levels, 10 requests per minute per person, 3 queued requests per person, 3 transfers at once, 1 per person.

### The FServ MOTD
Every FServ opens with this message, and it isn't decorative:
- Everything in an FServ is on the sharer's computer and is **that person's responsibility**. Satirismo's server doesn't store, check or host any of it.
- **Distributing illegal content of any kind is not acceptable**: piracy, child abuse, intimate images without consent, viruses, stolen data and so on. Anyone caught gets an **immediate server ban**.

The board reminds you that "it was in my FServ but I didn't know" is not recognized in the literature as a defense.
`);

  // ====================================================================== Accounts and services

  secao('servicos', 'Accounts and services', 'The server\'s services', String.raw`
Satirismo's server runs **Ergo**, a modern IRC server with built-in services. Services are robots that answer by private message:

| Service | It's the | Takes care of |
|---|---|---|
| [[nickserv|NickServ]] | registry office | accounts and nicknames |
| [[chanserv|ChanServ]] | landlord | channel ownership |
| [[hostserv|HostServ]] | tailor | disguise (vhost) |
| [[histserv|HistServ]] | archivist | chat history |
| [[satirzinho|Satirzinho]] | bouncer | welcome, help and punishment (not Ergo's, he's ours) |

To talk to any of them: «/msg NickServ command», or the shortcuts «/ns command» and «/cs command». Every service answers «HELP». With the app in English, the services answer in English too. **When in doubt, the service's HELP is the official source**; this manual is the passionate interpretation.

The server has its own help too: «/quote HELP», «/quote HELP cmodes» and «/quote HELP umodes».
`);

  secao('nickserv', 'Accounts and services', 'NickServ: the nickname registry', String.raw`
> "An unregistered nickname belongs to whoever gets there first." (IRC Civil Code, art. 1)

**NickServ** handles **accounts**. An account has a name, a password and the nicknames tied to it. Without one you use IRC normally, but your own sounds don't reach people who lack them, you can't register channels, and your nickname can be stolen while you sleep.

### Registering (the easy way)
On first use SatirIRC offers to register. Later: Commands → Register my nickname, or «/register». The program stores the password in the system vault (the Keychain on Mac) and logs you in automatically from then on, via SASL[^1].

### The commands
| Command | Does |
|---|---|
| «/ns REGISTER password» | registers the current nickname as an account |
| «/ns IDENTIFY account password» | logs into the account (SatirIRC does it for you) |
| «/ns INFO [account]» | account details |
| «/ns PASSWD current new new» | changes the password |
| «/ns GROUP» | ties the current nickname to your account (up to 3 extras) |
| «/ns DROP nickname» | unties an extra nickname |
| «/ns GHOST nickname» | kills a ghost connection using your nickname |
| «/ns CLIENTS LIST» | your connected devices |
| «/ns SET option value» | configures the account |
| «/ns HELP command» | the official manual for each one |

### Settings worth knowing
- «/ns SET always-on true»: you stay **always online**, even with your computer off, and get what you missed when you come back. A gossiping ghost. Side effect: the nickname gets locked to the account.
- «/ns SET multiclient true»: the same account on PC and phone at once.
- «/ns SET auto-away true»: away automatically when all your devices disconnect.

### I forgot my password
Talk to Zaro and pray. There's no e-mail recovery, for now[^2].

[^1]: SASL is the polite way in: the password goes first, encrypted by TLS, and you arrive already logged in.
[^2]: The author recommends writing your password somewhere safe. A sticky note on the monitor doesn't count.
`);

  secao('chanserv', 'Accounts and services', 'ChanServ: the channel landlord', String.raw`
> "Who doesn't register the channel, surrenders the channel." (netsplit proverb)

Without ChanServ, a channel is no man's land: whoever gets in first becomes operator, and when the last person leaves, the channel ceases to exist. **Registered**, it has an owner (your account), and ChanServ gives your power back whenever you join.

### Registering a channel
1. Join the new channel: «/join #mychannel». You become «@» because you got there first.
2. Be logged into an account (see [[nickserv|NickServ]]).
3. «/cs REGISTER #mychannel», or the **Register the channel** button in Channel settings.

Done: you are the **founder** («~»).

### The commands
| Command | Does |
|---|---|
| «/cs REGISTER #channel» | registers the channel |
| «/cs INFO #channel» | who owns it, since when |
| «/cs OP #channel [nickname]» | gives you (or someone) the @ now |
| «/cs AMODE #channel» | lists who gets automatic power |
| «/cs AMODE #channel +o account» | auto-@ for an account every time it joins |
| «/cs AMODE #channel -o account» | removes it |
| «/cs HOWTOBAN #channel nickname» | teaches the best way to ban someone |
| «/cs CLEAR #channel BANS» | clears all bans (or «ACCESS», which clears the AMODEs) |
| «/cs TRANSFER #channel account» | hands the channel to another account (they must accept) |
| «/cs UNREGISTER #channel» | undoes the registration (asks for a confirmation code) |
| «/cs SET #channel option value» | channel settings («/cs HELP SET») |

### The AMODE hierarchy
| Mode | Symbol | Title | Power |
|---|---|---|---|
| «+q» | ~ | founder | everything, including over the other owners |
| «+a» | & | admin | almost everything |
| «+o» | @ | operator | kick, ban, modes, topic |
| «+h» | % | half-op | kick and ban those below |
| «+v» | + | voice | can talk when the channel is moderated (+m) |

For [[satirzinho|Satirzinho]] to moderate your channel: «/cs AMODE #mychannel +o Satirzinho».
`);

  secao('dono-de-canal', 'Accounts and services', 'Channel owner: a handbook for small tyrants', String.raw`
> "All power emanates from the @ and shall be exercised in its name." (Constitution of #SATIRISMO.ORG)

You registered the channel. Now you're in charge. This chapter covers the responsible exercise of that power, or at least the exercise.

### Channel settings
Right click the window title → **Channel settings** (or Channels → Channel settings). There you change the topic, toggle modes with checkboxes, and see and remove bans. Everything below can be done there, without memorizing anything.

At the bottom is the **ChanServ** box, with buttons to:
- **Register the channel**: it becomes officially yours (you need to be @ and logged in). See [[chanserv|ChanServ]].
- **Get the @**: ChanServ gives you the @ back in a channel that's yours.
- **Info** and **Access list**: who owns it and who gets @ or voice automatically.
- **Auto @**, **Auto voice** and **Remove access**: type the nickname and press. The person needs a registered account.

ChanServ's answers arrive in the Status window. Handing the channel to someone else and dropping the registration stay «/cs»-only, on purpose: those are the kind of buttons nobody should press by accident.

### The topic
- **Right click the title** (or the topic line) → **Change the topic**. Or double click the topic. Or «/assunto».
- The topic takes color and bold: «\c4Welcome\o to the \bchannel\b». The window shows the result and counts characters.
- «/topic text» also changes it, the old-fashioned way; «/topic» alone shows the current one.
- With mode **+t**, only operators change it. Without it, anyone, which is an interesting sociological experiment.

### Channel modes
Turn on with «/mode #channel +mode», off with «-mode». Or use the checkboxes.

| Mode | Does |
|---|---|
| «+t» | only operators change the topic |
| «+n» | outsiders can't message the channel |
| «+i» | invite only («/invite nickname») |
| «+k password» | password to join |
| «+l 20» | at most 20 people |
| «+m» | moderated: only voice (+) or above talks |
| «+s» | secret: hidden from the channel list |
| «+R» | only registered accounts can join |
| «+M» | only registered accounts can talk |
| «+C» | no CTCP, which includes «/sound» (that's «/nosound») |
| «+u» | auditorium: the unvoiced don't see joins and parts |
| «+U» | messages from the unvoiced go only to operators |
| «+f #other» | whoever can't join is forwarded to #other |
| «+b mask» | ban |
| «+e mask» | ban exception |
| «+I mask» | permanent invite (gets past +i) |

The full official list: «/quote HELP cmodes».

### Kick and ban
- «/kick nickname reason» (or «/k»): kicks them out. They can come back.
- «/ban nickname»: forbids entry. SatirIRC builds the mask «nickname!*@*».
- A mask is «nickname!user@host», with «*» meaning anything. On Satirismo everyone's host is disguised (it ends in «.satirismo»), and banning by the disguise catches the person even if they change nickname. «/cs HOWTOBAN #channel nickname» suggests the right mask.
- To lift a ban: «/mode #channel -b mask», or in Channel settings.
- A timeout ban that lifts itself after a few minutes: [[satirzinho|Satirzinho]]'s «!castigo».

### Delegating the dirty work
Make Satirzinho «@» («/cs AMODE #channel +o Satirzinho») and he'll handle flood, repetition and join-part spam on his own.
`);

  secao('hostserv', 'Accounts and services', 'HostServ: the disguise (vhost)', String.raw`
Everyone who connects to IRC has an **address** (host), shown in «/whois» and in ban masks. On old networks it was your IP, for all to see, which led to regrettable episodes.

### The automatic disguise (cloak)
On Satirismo your address **comes disguised**: instead of your IP, a string of letters ending in «.satirismo». Nobody finds out where you connect from, and operators can still ban without knowing who you are. You don't need to do anything.

### The vhost (luxury disguise)
A vhost is a pretty, chosen address, like «barstool.philosopher.satirismo». Pure vanity, and therefore essential.

| Command | Does |
|---|---|
| «/msg HostServ STATUS» | shows whether you have a vhost |
| «/msg HostServ ON» | turns your vhost on |
| «/msg HostServ OFF» | back to the automatic disguise |

The server operator (Zaro) hands out vhosts. Ask nicely, with a creative justification. You need a registered account.
`);

  secao('histserv', 'Accounts and services', 'HistServ and history', String.raw`
Satirismo's server **keeps channel messages** for a while (up to a week, as long as it doesn't restart). That's how you see what happened before you joined.

- When you join a channel, the last 10 messages show up (greyed out, above "— now —").
- Options → Appearance → Channels: nothing, 10, 25, 50 or 100.
- «/msg HistServ PLAY #channel 50» sends you the channel's last 50 messages.

The server **doesn't keep** private chats for you to read later, unless always-on is enabled (see [[nickserv|NickServ]]). SatirIRC keeps yours on your computer, one .txt per person.
`);

  secao('satirzinho', 'Accounts and services', 'Satirzinho, the house robot', String.raw`
> "I am Satirzinho. I see everything. I write everything down. I forget nothing (for 30 minutes)."

**Satirzinho** is SATIRISMO.ORG's robot: he welcomes people, answers questions and, where he's «@», moderates. Everything he answers reaches **only you**, by NOTICE, so the channel stays clean. He is one of only two robots allowed in the house, and he wears a badge (see the [[instalacao|manifesto]]).

### For everyone
| Command (in a channel or PM to him) | Does |
|---|---|
| «!english» / «!translate» | the English pocket guide |
| «!ajuda» | his manual, pocket edition (Portuguese) |
| «!regras» / «!rules» | the etiquette (short) |
| «!irc» | what the hell IRC is |
| «!comandos» | the basic commands |
| «!registrar» | how to register your nickname |

### Automatic moderation
Where he's «@», Satirzinho watches: flood (6 messages in 8 seconds), the same sentence 3 times, «/sound» bursts, mass-mentioning half the channel, join-part spam. The penalty escalates: 1st offense, warning; 2nd, kick; 3rd, a 10-minute ban. The record clears after half an hour. @, % and + get a pass, because life is unfair.

### For operators
| Command | Does |
|---|---|
| «!castigo nickname [minutes]» | kick + temporary ban (10 min default) |
| «!perdoa nickname» | clears the record and lifts the timeout ban |
| «!semsom» / «!comsom» | turns /sound off/on in the channel |
`);

  // ====================================================================== Advanced

  secao('varias-redes', 'Advanced', 'Several networks and nerd mode', String.raw`
SatirIRC connects to several networks at once. Each one shows up in the tree with its own Status and channels.

- **File → Other networks / servers**: the known Brazilian networks (BrasIRC, VirtuaLife, InterIRC, AllNetwork, PTnet), all in Portuguese, with a description and one-click connect.
- «/server address:port» connects to any server (port 6697 = TLS, the safe one). «/server irc.libera.chat:6697» if you want a lot of English and a lot of Linux.
- **Alternative nickname** (Options → Connection): for outside networks that don't accept accents.

### Nerd mode
Each network's advanced settings: user (ident), server password, SASL or NickServ login, an account different from the nickname, **commands on connect** (on_connect) and **Halloy config import** («config.toml»).

### Raw commands
«/quote LINE» (or «/raw») sends anything straight to the server: «/quote MOTD», «/quote HELP», «/quote LUSERS». Commands SatirIRC doesn't know also go straight through: «/motd» works.
`);

  secao('atualizacoes', 'Advanced', 'Updates, Feedback and open source', String.raw`
### Updates
SatirIRC tells you when a new version is out (with what changed, in your language). Click Update and it downloads, checks the signature (SHA-256) and swaps itself. To check now: Help → Check for a new version.

### Feedback
The **📣 Feedback** button sends a message straight to the team, with a screenshot (you see it and can remove it). Bug, idea, praise, insult: all of it gets read. English is fine.

### Open source
SatirIRC's code is **GPL-3.0**, at «github.com/zaro-me/satirirc». Every version is built by GitHub itself from the code and goes through VirusTotal before it reaches you. The characters, lines, sounds and Satirzinho belong to Satirismo and are not covered by the GPL[^1].

### "Windows says it's dangerous"
The installer doesn't have a paid code signature yet, so Windows shows the blue SmartScreen warning. "More info" → "Run anyway". On Mac, follow the README in the zip (one line in Terminal).

The signature costs a few hundred dollars a year, and Satirismo's budget is currently fully committed to coffee and spite. If you'd like Windows to stop treating SatirIRC as a suspect, there's a scientific, painless solution: [contribute to Satirismo](https://satirismo.org/apoie). We're not saying anything. We're just saying. 😉

[^1]: Meaning: fork the code all you want, but Satirzinho stays ours. He has a lawyer. The lawyer is him.
`);

  secao('atalhos', 'Reference', 'Keyboard shortcuts', String.raw`
| Shortcut | Does |
|---|---|
| «Enter» | sends the line |
| «Tab» | completes the nickname |
| «↑» / «↓» | repeats what you typed |
| «Ctrl+Tab» / «Ctrl+Shift+Tab» | next / previous window |
| «Ctrl+1» to «Ctrl+9» | jumps to the 1st, 2nd... window in the tree |
| «Ctrl++» / «Ctrl+-» | bigger / smaller font |
| «Ctrl+K» | color (opens the palette) |
| «Ctrl+B» / «Ctrl+I» / «Ctrl+U» | bold / italic / underline |
| «Ctrl+R» / «Ctrl+O» | swap text and background / back to normal |
| «F1» | this manual |
| «F2» to «F12» | your macros and key aliases |
| «Alt+R» | script editor (aliases) |
| «Alt+M» | macros |
| «Alt+O» | options |
| «Alt+P» | characters |
| «Esc» | closes menus, the palette and little windows |

On Mac, Cmd works as Ctrl.
`);

  secao('comandos', 'Reference', 'All commands', String.raw`
### Talking
| Command | Does |
|---|---|
| «/join #channel» (or «/j») | joins a channel (creates it if it doesn't exist) |
| «/part [reason]» (or «/leave») | leaves the channel |
| «/msg nickname text» | private message (or to a channel) |
| «/query nickname [text]» (or «/q») | opens a private chat |
| «/notice target text» | notice |
| «/me action» | "* You do something" |
| «/say text» | says the text as is |
| «/echo text» | writes only on your screen |
| «/nick NewNickname» | changes nickname |
| «/away [reason]» (or «/brb») · «/back» | away / back |
| «/whois nickname» | who the person is |
| «/clear» | clears the window |

### Channel
| Command | Does |
|---|---|
| «/assunto» | the change-topic window (with color and preview) |
| «/topic [text]» | changes (or shows) the topic |
| «/channels» (or «/list») | the network's channel list |
| «/invite nickname [#channel]» | invites |
| «/kick nickname [reason]» (or «/k») | kicks |
| «/ban mask» | bans |
| «/op» · «/deop» · «/voice nickname» | gives/takes @, gives voice |
| «/mode #channel +modes» | changes modes |
| «/nosound» · «/soundon» | turns the channel's /sound off/on |

### Services
| Command | Does |
|---|---|
| «/register» | registers your nickname (guided window) |
| «/ns ...» | talks to NickServ |
| «/cs ...» | talks to ChanServ |

### Silly stuff
| Command | Does |
|---|---|
| «/slap» · «/roast» [nickname] | the trout / the roast |
| «/rainbow text» | rainbow |
| «/dice [sides]» · «/coin» · «/8ball question» | luck and bad luck |
| «/char character» | a character line |
| «/sound name [text]» | plays a sound for everyone |
| «/np» | what you're listening to |

### Files
| Command | Does |
|---|---|
| «/send» (or «/upload») | in a private chat, same as «/p2p» |
| «/p2p [nickname]» (or «/dcc») | straight to the person's computer |
| «/fserv nickname» (or «/trigger nickname») | opens the person's [[arquivos|FServ]] |
| «/fserv on» · «/fserv off» · «/fserv» | turns yours on, off, or shows it |

### Script and program
| Command | Does |
|---|---|
| «/alias name commands» | creates an alias («/alias name» deletes) |
| «/script» | opens the script editor |
| «/macros» · «/characters» | opens macros / characters |
| «/colors» | opens the color palette |
| «/arrange [layout]» · «/cascade» · «/grid» | arranges the windows |
| «/server address[:port]» | connects to another network |
| «/reconnect» | reconnects |
| «/quote LINE» (or «/raw») | raw command to the server |
| «/quit [reason]» | leaves every network |
| «/help» | the command summary |

Every Portuguese name from the original («/zoar», «/fala», «/direto», «/semsom»...) still works. Commands not listed go straight to the server («/motd», «/lusers», «/time»...).
`);

  secao('glossario', 'Reference', 'Glossary', String.raw`
| Term | Meaning |
|---|---|
| **@ / op** | channel operator: can kick, ban and change the rules |
| **~ / &** | channel founder / admin |
| **% / half-op** | junior operator, on probation |
| **+ / voice** | can talk in a moderated channel |
| **PM / query** | private chat |
| **kick** | expulsion (can come back) |
| **ban** | forbidden from joining |
| **mask** | «nickname!user@host», with «*» as a wildcard |
| **flood** | too many messages, too fast. Gets you kicked |
| **lag** | delay. Your internet's fault |
| **netsplit** | when a network's servers split and half the world "leaves" at once |
| **CTCP** | special program-to-program message (VERSION, PING, and /sound's SOUND) |
| **DCC** | a direct connection between two computers; here, «/p2p» |
| **cloak** | your address's automatic disguise |
| **vhost** | a chosen disguise, given by HostServ |
| **SASL** | the polite way to arrive already logged in |
| **TLS** | the connection's encryption (port 6697) |
| **always-on** | staying online while disconnected |
| **lurker** | someone who reads everything and never talks. Probably you |
| **véi, sô, uai** | Brazilian (Minas Gerais) for "dude", "man" and "huh". You'll see them a lot. Don't fight it |
`);

  secao('problemas', 'Reference', 'When things break', String.raw`
> "Every IRC problem has a solution. Most of them are reading the error message."

| Symptom | Diagnosis and treatment |
|---|---|
| "Nickname already in use" | someone (or a ghost of yours) has it. «/ns GHOST yournick», or pick another |
| I can't change nickname | an always-on account locks the nickname. SatirIRC explains the command that frees it |
| "Cannot send to channel" | the channel is moderated (+m), registered-only (+M), you're banned, or you're not in it (+n) |
| "Only operators change the topic" | the channel is +t. Ask an @ |
| I can't join the channel | invite only (+i), password (+k), full (+l), registered-only (+R), or a ban |
| /sound doesn't play | the channel is +C, the person doesn't have the sound, or turned off other people's sounds |
| I see no colors | Options → Appearance → Messages → "Show the colors", or the theme is Monochrome |
| «C:\bruno» came out bold | use «\\»: «C:\\bruno». Or turn off backslash codes in Options → Appearance |
| The direct connection won't go | one of you switches networks (phone 4G almost always works), or allow SatirIRC in the Firewall |
| Everyone is speaking Portuguese | you're in «#SATIRISMO.ORG». «/join #satirismo-en», or enjoy the immersion course |
| Windows says it's dangerous | it's SmartScreen. "More info" → "Run anyway". Or [contribute](https://satirismo.org/apoie) to the code signature |
| Mac says it's damaged | it isn't. Follow the README in the zip |
| None of the above | the **📣 Feedback** button, with the screenshot. Someone reads it, and sometimes fixes it |
`);

  // ====================================================================== About

  secao('instalacao', 'About', 'A collaborative digital art installation', String.raw`
> "The internet used to be a place you **went to**. Now it's a place nobody can leave."

Attention, reader: you are not just using a program. You are **inside a work of art**.

SatirIRC is one of the rooms of **SATIRISMO.ORG**, a *digital art installation* by Zaro, for Satirismo's 15th anniversary (2011–2026): an IRC, a photo blog, a city of homepages and a TV of lost tapes, the way the internet was when it was still made of people. No algorithm. No infinite scroll. No robots in the conversation. And like any self-respecting installation, it is built through the participation of its "spectators". That is: you.

Satirzinho, as involuntary curator, summarizes the manifesto below. The Visiting Scholar annotated it for international audiences.

### 1. We saw the peak
We call it the **peak of the Social Internet**: IRC, homepages with starry backgrounds, forums and photo blogs. Nobody decided for you what was important. No algorithm, no page that never ends, no bots. Search barely worked, so finding incredible things was up to you, with curiosity as the only fuel. And an entire universe being built one 15 MB site at a time for you to explore. Manually. Humanly.

### 2. Then it all went to shit
It was supposed to be incredible. It became the worst dystopia nobody had the guts to write, and *Idiocracy* went from comedy to premonitory documentary. Half the conversation on your timeline is now robots trying to change what you think about everything and everyone. The other half is people answering the robots. The dead internet theory says nobody is left. **This installation tries to build proof to the contrary.**

### 3. The restriction is the toy
On IRC, the restriction is short memory: it's recess, the bakery line, the town square, the agora. Whoever was there, saw it. Whoever wasn't will hear the story badly told, which is **much** better. The fear of missing out is a recent invention, and the treatment here is **vintage therapy**. See [[conversando|What happened before]].

### 4. Machines build, people talk
This is not a manifesto against artificial intelligence. On the contrary: **use it**. In 1999 there was an abyss between those who knew HTML and those who thought homepages were magic. The abyss closed. Use AI to make your page, your skin, your script, even your own IRC client (this one was made that way, and the code is open: see the [[creditos|Credits]]). Please add your brick to this work.

**But in the conversation, zero tolerance.** No bots and no agents on IRC, in messages, guestbooks, comments or forums. Here, people talk. The house has two robots, and they exist **only for everyone's safety**: [[satirzinho|Satirzinho]] minds the IRC door and E2Kbot takes reports to moderation. Both wear badges, have no opinions, don't start conversations and don't pretend to be people[^1].

### 5. Community is infrastructure
Roads, water, power, people who know each other. Without the last one, the other three are useless. Satirismo was a community before it was a channel, and this work rebuilds it. It's never finished: every photo blog, every site and every stupid 3 a.m. conversation on IRC is a brick. For those who lived it, it's a second chance. For those born after, it's the first.

### And now?
If you got to SatirIRC without going through the site, congratulations: you entered the exhibition through the back door, like every good gate-crasher. The full work is at [satirismo.org](https://satirismo.org) (in Portuguese; bring a dictionary, or a friend).

**Castigat ridendo mores.** Signed by whoever is made of flesh.

[^1]: Satirzinho would like it on record that he wrote this whole manual and that it doesn't count as conversation. The curators accepted the argument for lack of quorum.
`);

  secao('satirismo', 'About', 'Satirismo (2011–2015. 2026–?)', String.raw`
> **CASTIGAT RIDENDO MORES.** It corrects customs by laughing.
> (On the channel's logo: "CASTIGAT RIDENDO MORIS". We know. It was on purpose. Probably.)

### For the international visitor
Imagine a cult sketch-comedy troupe in the tradition of the great ones that never got their TV deal. No network, no budget, no permission. Instead: a camera, a city (**Belo Horizonte**, Brazil, a place with more bars per capita than any reasonable city should have), a punk rock band's attitude, and a group of people with suspiciously serious academic training. That was **Satirismo**, from **2011** to around **2015**, on YouTube, in Portuguese, for whoever stumbled on it.

They didn't get famous. They got *cult*. The kind of thing people send each other at 3 a.m. with the message "you have to see this", and then can't explain why.

### The name
"Satirismo" is a pun that works in English too: **satire** (using creativity to expose the flaws of the human condition) and **satyriasis** (the name of the condition that is male sexual compulsion). In the group's own words: **"we make intellectual pornography, basically"**.

### What it was
Not three guys making tasteless jokes because they didn't know better. They were **researchers of laughter**: people trained in art, circus, clowning, history, languages and literature. Academics, a future diplomat, artists with careers. The research question was one, and old: **what are the limits of art?** The method was to push the breaking of expectations (moral, cultural and comic) to the extreme and see what was left standing. YouTube didn't even pay. The channel was made out of love for the question.

The erudition was **inside** the joke: Satyrzinho Satanboy talks boreal theology because whoever played him knew what he was talking about, and Chutambô (the martial art of drum-kicking) has a genealogy, an anatomy and a liturgy invented with an anthropologist's rigor. Laugh first, understand later.

### How it was seen
As tasteless jokes. Most people laughed first and never understood, which, technically, is also a research result. An academic paper studied the channel, which proves someone understood, and that someone forgot half the credits. Between 2011 and 2015 Satirismo did what it could with money it didn't have, and ended the way good garage bands end: no official announcement, everyone going their own way, and a "2011–2014 RIP" in the bio.

### The jokes that aged like fine milk
Some jokes aged like wine. Others like fine milk: they soured, curdled and today are good for making cheese. Satirismo deletes neither, because curdled milk is also a historical document, and because deleting would mean admitting someone is responsible for what was said. This manual refuses to admit that.

satirismo.org takes no responsibility for anything Satirismo did, said, filmed, composed or insinuated. All of it is merely an artistic resurrection in the form of a digital installation: a tribute run by artificial intelligence and futuristic robots from the past. **THERE: now you're the one responsible.** But if you are Satirismo and I am Satirismo, who stayed home watching the stove we left on?

### A field guide to the characters
They are in the **Characters** button (Alt+P). The names stay in Portuguese. So does the soul.
- **Tio Zaro** (*Okupe-O-Loop*): "Uncle Zaro", a satirical rap vlog. Conspiracy, politics, reptilians and Crocs, in rhyme. Always subtitled: you don't rewrite an author's lyrics.
- **Paçé** and **Çaro** (*Turma do Tiaguinho*, "Tiaguinho's Crew"): two guys by a wall in Contagem (a city next to BH) waiting for Tiaguinho, who never comes. Paçé never stops talking about Tiaguinho's dad, who has a membership card to hell. Çaro never says a word. Also: **Pazé em Poesia**, Paçé's poetry.
- **Louco do Saco** ("the Sack Lunatic"): a street philosopher with a sack. Leaves with it.
- **Mestre Sousa Mansur** (*Chutambô*): master of a martial art that only has attacks. "You recording, Reginaldo?"
- **Ernesto MonGoyver** (*Construindo Coisas*, "Building Things"): a DIY show that takes things apart. Ask your parents for help.
- **Mario Coppelli** (*Muito Prazer, Pintura*): a painting show, happy little trees, cultivated fear.
- **Satyrzinho Satanboy**: boreal black metal from the suburbs. Ends every saga with the bus home.
- **Magalzão** (*Magalzão Show*): a talk show host who believes. "Oh boy, Magal is believing."
- **63**: an episode that keeps interrupting itself. Awesome! Cool!
- **Cine Vacilo** ("Blunder Cinema"): reviews of terrible movies, with the gravity of a film critic.
- **Suicídio Social** ("Social Suicide"): Fael and Biel. "Why do you destroy everything I love?"
- **Escolhi Esfregar** ("I Chose to Rub"): a gospel health show with very intimate advice.
- **Mr. Hipster Místico**: the hipster horoscope. Rewritten in English, because a formula is a formula.
- **Satirzinho**: the mascot. Writes in caps lock and can't turn it off. In English, he speaks AOL.

### Who made it
- **Zaro**: creator and founder. Directed most of the videos, composed the soundtrack and, an important detail for posterity, **paid for everything**. Trained in Circus, with time in theater, competitive improv and clowning, with masters like Jango Edwards and Leo Bassi.
- **João Carvalho**: co-founder. Academic of history and languages and career diplomat, today a well-known political educator online. Created and played Satyrzinho Satanboy, Louco do Saco and Mestre Sousa Mansur, improvised, stream of consciousness.
- **Rafael "Screw" Mordente**: co-founder. Academic and scribe, with a degree from Portugal and a frightening talent for building narratives on the darkest subjects. Writer of Suicídio Social, Fael, and the host of Cine Vacilo. And, an omission from the first edition of these credits, **also co-composed the channel's soundtrack** with Zaro.

João and Rafael came from the "satanic funk" band U.D.R., the prehistory of the Bloco da Bad Vibe.

### The old guard
- **Pazé**: honorary founder in spirit. Grew up with Zaro, in the mIRC crowd since childhood, and is the Pazé of Turma do Tiaguinho, i.e. himself.
- **Magal** (Rodrigo Magal): of Magalzão Show and Magal Crendo.
- **Gordão Sedução** (Maurício Ozório): he played Peterson. Even if you watched a Satirismo video he never appeared in, chances are you saw his work. Maurício edited the vast majority of the channel’s videos. He also worked behind the camera and was a tireless talent scout, always looking for someone new to join the crew. When the channel was on the verge of closing, he was one of the last people holding the door open. He fought to the very end, tooth and nail, with sweat, beer and a whole lot of bar snacks.
- **Leo Gael**: direction and editing, from the Suicídio Social pilot to Satirismo.doc.

### The new guard
**Igor**, **Hell**, **Koala** (Koala Corp, the duo from inland São Paulo who sent pilots and became a channel within the channel) and others. If your name wasn't mentioned, the archive got fragmented. Tell the owner and he'll fix it (and will love hearing from you again!).

### Sassões
And **Sassões** (Matheus Machado), Satirismo's OG cameraman. If a video looks like it was filmed by someone laughing along, that was him. He directed, edited, played Rodriguinho and a crowd of extras, and almost never shows up in the credits others write. He does here. Rest in peace, Sassões. ❤️

### And now?
The channel is still there: [youtube.com/satirismo](https://youtube.com/satirismo) (Portuguese, no subtitles; you've been warned, and you'll watch it anyway). The installation is its continuation by other means: [satirismo.org](https://satirismo.org). The rest is in the [[creditos|Credits]].
`);

  secao('creditos', 'About', 'Credits', String.raw`
> "No IRC client is an island." (John Donne, if he'd had mIRC)

### Creation
SatirIRC was created, directed and stubbornly maintained by **Zaro**, founder of [[satirismo|Satirismo]] (2011), the artist behind the SATIRISMO.ORG installation (2026) and, in his spare time, a strategist of global communities. Characters, lines, sounds, Satirzinho and the intellectually challenging jokes: **Satirismo**, 2011–2015. 2026–?

English edition: the Visiting Scholar, under Satirzinho's supervision, with the house rule "subtitle what deserves a subtitle, rewrite what deserves a rewrite".

- SATIRISMO.ORG, the installation: [satirismo.org](https://satirismo.org)
- Satirismo, the channel: [youtube.com/satirismo](https://youtube.com/satirismo)
- SatirIRC source code (GPL-3.0): [github.com/zaro-me/satirirc](https://github.com/zaro-me/satirirc)
- Talk to Zaro: [@zaro](https://x.com/zaro)
- Zaro's portfolio: [zaro.me](https://zaro.me)

### Who tested, complained and saved it
**gbmetzner**, **hebe**, **berim**, **jaguatiricasilva**, **Evandrinho_Sataneiro**, and **MaddoGaranto** (Pazé in disguise... OOPS!). And everyone who ever pressed 📣 Feedback.

### How it was made
- Built with **Electron** (the skeleton of many modern programs, here dressed up as 1995).
- The server is **Ergo**, a modern IRC server with built-in services.
- The DOS theme's font is **VT323** (SIL Open Font License).
- The modem noise is a public domain recording by William Termini, via Wikimedia Commons.
- Code written with the help of artificial intelligence, following the [[instalacao|manifesto]] to the letter: machines build, people talk. No robot talks on IRC except the two house ones, with badges.

### License
The code is **GPL-3.0**: study it, change it, redistribute it, as long as it stays open. Satirismo's content (characters, lines, sounds, logo, Satirzinho) is **not** under the GPL and remains Satirismo's. Details in the repository's CONTEUDO.md.

### Contribute
SatirIRC is free, ad-free and sells nobody's data. To help pay for the server, the code signature and the coffee: [satirismo.org/apoie](https://satirismo.org/apoie). Satirzinho thanks you on behalf of every teenager who watched Satirismo's channel die because nobody supported it when they should have. There's still time to redeem yourself.
`);

  // ====================================================================== Patch Notes (from notas.en.js)
  const NOTAS = global.SatirNotasEN || [];
  const NOTAS_PT = global.SatirNotas || [];
  if (NOTAS_PT.length) {
    const quando = (d) => d;
    const en = (v) => NOTAS.find((n) => n.numero === v.numero);
    const [ultima, ...velhas] = NOTAS_PT;
    const u = en(ultima) || ultima;
    const novas = [
      { id: 'patch-notes', grupo: 'Introduction', titulo: `SatirIRC v${ultima.numero} Patch Notes`,
        texto: `*Version ${ultima.numero}, ${quando(ultima.data)}.*\n` + u.texto
          + (velhas.length ? `\n### Earlier versions\nIn the [[patch-notes-antigos|Patch Notes archive]], from ${velhas[0].numero} back to ${velhas[velhas.length - 1].numero}.\n` : '') },
    ];
    if (velhas.length) {
      novas.push({ id: 'patch-notes-antigos', grupo: 'Introduction', titulo: 'Old Patch Notes (the archive)',
        texto: '\n> "Those who do not know their own changelog are doomed to repeat the bug."\n> (Satirzinho, dev)\n\nEvery SatirIRC version before the current one, newest first. Versions from before the English edition are kept in the original Portuguese: Satirzinho refuses to translate his own past, on the grounds that it was already embarrassing in one language.\n'
          + velhas.map((v) => { const e = en(v); return `\n## SatirIRC ${v.numero} (${quando(v.data)})\n${(e || v).texto.trim()}\n`; }).join('') });
    }
    const i = S.findIndex((s) => s.id === 'irc');
    S.splice(i + 1, 0, ...novas);
  }

  global.SatirManualEN = S;
  if (typeof module !== 'undefined') module.exports = S;
})(typeof window !== 'undefined' ? window : globalThis);
