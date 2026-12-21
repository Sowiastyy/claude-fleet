# claude-fleet

A terminal multiplexer for Claude Code sessions. The left pane is the session
list, the right one is the full, interactive terminal of the selected session.

```
┌─ SESSIONS ────┬─ api-a6 ────────────────────────────┐
│ * web-c3      │ > fix the test in auth.spec.ts      │
│   .           │                                     │
│ o api-a6  ◀   │ ⏺ Read(src/auth.spec.ts)            │
│   apps/api    │   ⎿ Read 120 lines                  │
│               │                                     │
│ --- UNREACHABLE                                     │
│ ! dashboard…  │ ✻ Thinking… (7s · ↑ 1.2k tokens)    │
├───────────────┴─────────────────────────────────────┤
│ [F10] LEAVE FOCUS   F1-F9 session   F11 new         │
└─────────────────────────────────────────────────────┘
```

> **Unofficial.** claude-fleet is a community project and is not affiliated
> with, endorsed by, or supported by Anthropic. "Claude" and "Claude Code" are
> trademarks of Anthropic.
>
> Fleet reads Claude Code's **undocumented** local state (`~/.claude/sessions`,
> `~/.claude.json`, the `cc-msg` named pipes). Any Claude Code update can
> change those and break parts of fleet without notice.

## Requirements

- **Windows 10 1809 or newer** (ConPTY), or **macOS 11 or newer** on Apple
  Silicon (see "macOS" below).
- [Claude Code](https://docs.claude.com/en/docs/claude-code) installed, with
  `claude` on `PATH` (or in `~/.local/bin`).
- To build from source: Rust 1.85 or newer (edition 2024).

## Install

Download `claude-fleet.exe` (Windows) or `claude-fleet-macos-arm64` (macOS)
from the
[latest release](https://github.com/Sowiastyy/claude-fleet/releases/latest),
or build it yourself:

```
cargo install --git https://github.com/Sowiastyy/claude-fleet claude-fleet
```

Then run `claude-fleet` in any directory. With no session or shell running
yet, the pane shows the fleet's name in block letters turning in 3D, and
Clawd, Claude Code's mascot, dancing in the corner.

## Desktop app

`claude-fleet-gui` is the fleet as a window instead of a terminal, built
with Tauri and React from the same core (`crates/gui`).

- **Chat or terminal, per session.** A session shows as a chat (messages,
  tool calls, edits as diffs, refused tool calls with an Allow button) or as
  Claude Code's own terminal. **Chat** / **Terminal** in the header switches;
  both run the same conversation, so nothing is lost either way.
- **Sessions** in the sidebar with their state (`working`, `idle`, `needs
  you`), `F1`–`F9` to jump, sessions started elsewhere listed under them.
- **Accounts** at the top of the sidebar: the same profiles and hotswap as
  the terminal app (see "Accounts"); **Move over** restarts running sessions
  as the new account.
- **Limits** at the foot of the sidebar, **git panel** (commit, push, pull,
  generate a message) and **resume** from the new-chat screen.
- **Code** in the header, beside Chat and Terminal, opens the project:
  - **Files** — the tree (changed files coloured as in the git panel;
    git-ignored ones such as `.env` dimmed, and an ignored folder such as
    `node_modules` read only when opened), `Ctrl+P` to find one, and an editor with syntax colouring, search
    (`Ctrl+F`) and `Ctrl+S`. A file a session changes while it is open is
    reloaded when nothing here is unsaved, and flagged when something is;
    saving over a newer version asks first.
  - **History** — every commit, or only the ones that touched the open file
    (followed across renames). A commit opens to its message and the files it
    changed; a file opens to exactly what that commit did to it. Uncommitted
    changes are listed above. Clicking a commit or a change in the git panel
    opens it here.
  - **Ghost mode** — the **Ghost** button on a file (or a selection) or on a
    diff shows the code faint, and you type it over, key by key: wrong keys
    flash and are counted, Enter ends a line and the indentation fills
    itself in (or type it too, **Indent**), with speed and accuracy as you
    go. On a diff only the added lines are typed; the lines around them are
    there to read.
- **Images** in a message: the image button, paste (`Ctrl+V`) or drop them on
  the message box. Large ones are scaled down to what Claude uses; the thread
  shows them, click for full size.
- **Model and permissions** pickers under the message box (arrow keys and
  Enter work), `Shift+Tab` steps through Ask first / Accept edits / Plan only
  as in Claude Code. The chat shows the model actually running.
- **Settings** (account menu) **> Appearance**: Harbor, plus SmartWood Console's Dark, Light, Blue and
  Graphite; an accent (the theme's, a preset, or your own, refused when it
  would not read on the background); an image behind everything, darkened
  65% on the new-chat screen and 85% in a conversation.
- **Slash commands.** `/` in the message box lists Claude Code's commands
  for that folder (built-ins, your own commands and skills, plugins), with
  their descriptions, as Claude Code reports them. The chat runs them
  (`/compact`, `/context`, `/review`, a skill); the ones only the
  interactive terminal has (`/login`, `/permissions`, `/model` with no
  model named) open the session's terminal and type themselves in.
  `/clear` starts the session over on a new conversation, `/model opus`
  switches the model.
- **`/resume`** (or `/continue`), in a session or on the new-chat screen,
  lists past conversations, that folder's first, searchable by what was
  said, the folder or the id; `/resume <id>` opens that one straight away. A
  conversation already open in a session selects that session. Fleet reads
  the list itself because Claude Code's own `/resume` leaves out every
  conversation `claude -p` started (`"entrypoint":"sdk-cli"` in the
  transcript), and every chat here is one. They are saved all the same.
- **Cloud sessions.** **Where: Cloud** under the message box starts the task
  as a Claude Code cloud session (`claude --cloud`, the ones claude.ai/code
  shows). It starts in its terminal and, once Claude Code names the session,
  shows its claude.ai page inside the window (**Preview**; each account
  signs in to claude.ai there once). The sidebar lists it by its task with a
  cloud mark. Paste a claude.ai/code link or a session id instead of a task
  to attach to an existing one: that opens straight on its page, and runs
  `claude --cloud <id>` only when **Terminal** is clicked. If the terminal
  is asking something while the page is shown, a bar over the page says so.
  **claude.ai** opens it in the browser, **Teleport** carries it on in a
  local session (`claude --teleport`), and the cloud sessions seen are
  listed on the new-chat screen (the x forgets one here) and in `Ctrl+K` to
  attach again.
- **Terminals.** **New terminal** in the sidebar (or in `Ctrl+K`, or
  `` Ctrl+Shift+` ``) opens your own shell (PowerShell 7 if
  installed, else Windows PowerShell; `$SHELL` on macOS) in the session's
  folder, as a session of its own beside the Claude ones, with the same
  Code view and git panel. It runs as the open session's account, so a
  `claude` typed in it does too.
- **Busy conversations fork.** Resuming a conversation that another live
  Claude Code process holds (a background job, another window) starts a copy
  with `--fork-session` instead of failing with "That session is running in
  the background".
- **Updates** like the terminal app's: every release carries
  `claude-fleet-gui.exe`; the sidebar offers it, swaps the file, and
  **Restart** reopens the open sessions on their conversations.

The chat runs `claude -p` with stream-json in both directions; the terminal
runs `claude` under a pseudoterminal. The app picks the conversation id
itself (`--session-id`), which is what lets either one carry on the other's
conversation (`--resume`).

A chat cannot ask for permission mid-turn the way the terminal does: a tool
call that needs it is refused, and the card it leaves offers to allow that
tool (`Bash(npm:*)` for a command) and retry, or to answer in the terminal.

Build (Node 20+ and Rust):

```
cd crates/gui
npm install
npx tauri build --no-bundle      # target/release/claude-fleet-gui.exe
npx tauri dev                    # or: run with hot reload
# or, after `npm run build`, plain cargo (the feature embeds the page;
# without it the binary looks for the dev server):
cargo build --release -p fleet-gui --features custom-protocol
npm run preview:ui               # the page alone, on made-up data, at
                                 # http://localhost:1421/preview/
```

## macOS

Everything works on a Mac: sessions, the shell, the editor, the git panel,
voice, updates and pasting a screenshot.

- **Keys.** In `Claude Fleet.app` (below) `⌘` stands in for the F and Alt
  keys: `⌘1`-`⌘9` = `F1`-`F9`, `⌘Esc` = `F10` (leave focus), `⌘N` = `F11`,
  `⌘/` = `F12`, `⌘G` / `⌘E` / `⌘⇧V` = `Alt+G` / `Alt+E` / `Alt+H` (voice).
  The app's terminal profile sends exactly what those
  keys send, so nothing changes on Windows. In any other terminal the F keys
  need `fn`, and Alt needs Option set to send Meta/Esc+.
- **As an app.** `claude-fleet install-app` puts `Claude Fleet.app` in
  `/Applications` (or `~/Applications`), with the fleet's own icon, for
  Launchpad, Spotlight and the Dock. It opens the fleet maximised in Ghostty,
  iTerm or Terminal, whichever is installed first in that order, or the one
  `--terminal Ghostty|iTerm|Terminal` names. For iTerm it adds a `Claude
  Fleet` profile on top of your default one with the `⌘` keys above, and the
  left Option as Alt while the right one still types `ą`, `ę`; Ghostty gets
  the same through `--keybind` and `--macos-option-as-alt=left`. Terminal.app
  cannot map `⌘`, so there the F keys and Alt are what work. The app keeps
  its own copy of the binary, which `r` updates. The first start asks to let
  Claude Fleet control the terminal.
- **Downloaded binary.** A file from the browser is quarantined:
  `chmod +x claude-fleet-macos-arm64 && xattr -d com.apple.quarantine claude-fleet-macos-arm64`.
- **Voice.** `claude-fleet voice setup` installs `whisper-cpp` with Homebrew
  (Metal) and a Piper build patched to run on macOS. The terminal asks for the
  microphone the first time.
- **Pasting.** `Ctrl+V` with a screenshot or Finder files on
  the clipboard attaches them.

## How it works

Fleet is a **supervisor**: it spawns every session itself, as a child process
under a ConPTY of its own. That is what makes the pane fully interactive — keys
go straight to the child's stdin, and its output runs through a `vt100`
emulator.

Sessions started **outside** fleet are visible in the list, but greyed out and
marked `!`. Their PTY belongs to another terminal and on Windows there is no
taking it over. Fleet only reads their metadata.

## How fleet learns about sessions

Claude Code keeps a local registry, of which fleet is strictly a reader (the
one exception is switching accounts, see "Accounts"):

| path | contents |
|---|---|
| `~/.claude/sessions/<pid>.json` | name, cwd, `status` (`busy`/`idle`/`waiting`), `waitingFor`, `sessionId`, `messagingSocketPath` |
| `~/.claude/sessions/<pid>.<sha>.key` | `peerToken` for the pipe |
| `~/.claude/projects/<slug>/<sessionId>.jsonl` | transcript, append-only |
| `~/.claude.json` | `cachedUsageUtilization` — account limits and reset times |
| `\\.\pipe\LOCAL\cc-msg-<hash>` | named pipe, the one `SendMessage` runs over |

A registry file survives a process that was killed outright, so **liveness is
decided by whether the pipe exists**, not by the file.

The "recent projects" list in the new-session dialog does not decode the
directory names under `projects/` — that slug is lossy (`-` is both a separator
and a character inside names). Fleet reads the `cwd` field from the newest
transcript instead.

## Shortcuts

**List** (left pane focused): one letter, one action

| key | action |
|---|---|
| `↑` `↓` | select a session |
| `Enter` | enter the session |
| `n` | new session |
| `s` | a command shell (see below) |
| `e` | the editor: a file tree and open files (see below) |
| `g` | the git panel; `g` on it hides it again (see below) |
| `w` | grid: every session on the pane (see below) |
| `0` | write to all: what is typed goes to every Claude session |
| `a` | switch Claude accounts (see "Accounts"); `r` there refreshes the limits |
| `c` | continue an old conversation (see below) |
| `u` | understand project (see below) |
| `l` | a follow-up: a message the session gets once its turn ends (see below) |
| `x` | kill the selected session (with a confirmation); close a finished one |
| `j` | put the selected session in a group (see BIG BROTHER) |
| `k` | start a BIG BROTHER over a group or every session |
| `i` | the reports the Big Brothers filed |
| `h` | voice on or off (see below) |
| `r` | restart into a new build, or install a newer release (see below) |
| `[` / `]` | sidebar narrower / wider |
| `{` / `}` | git panel narrower / wider |
| `?` | help |
| `q` | quit |

**Anywhere**: `Alt` and a list letter does the same thing from inside a
session, the git panel or the editor — `Alt+N` a new session, `Alt+W` the
grid, `Alt+G` git, `Alt+X` kill. `q` is left out. The letters stay clear of
the ones Claude Code takes with `Alt` itself (`b` `d` `f` `m` `o` `p` `t`
`v` `y`).

## Grid

`w` (`Alt+W` from a session) puts every session on the pane at once, a tile
each, every one of them live: each PTY is resized to its tile. `F1`..`F9` or a
click puts the keyboard in a tile; the wheel scrolls the tile under the
pointer. `w` again goes back to the selected session alone.

`0` (`Alt+0`) turns on **write to all**: every key and every paste goes to
all live Claude sessions at once (shells are left out), and their tiles say
`ALL`. `0` again goes back to one.

A BIG BROTHER — the session that runs the others — gets the big tile on the
left, at full height, inside a double border; the sessions it watches share
the rest.

The desktop app has the same view: `Alt+W` or **Grid** in the sidebar, a
message box under every conversation, **Write to all** (`Alt+0`) under the
tiles. There the big tile goes to the session that has started agents, or to
whichever one you pick with the button on its tile.

## Shell

`s` opens a command shell in the directory of the selected session —
`%COMSPEC%` (`cmd.exe`) on Windows, `$SHELL` elsewhere — as one more card on
the list, marked `$`. It lives under the same kind of PTY a session does, so
focusing it, `F1`–`F9`, scrolling, selecting with the mouse and the git panel
all work the same, and so do the arrows at the edges: `←` on an empty prompt
steps out to the list, `→` past the end of the command onto the git panel
(the prompt is recognised as `C:\dir>`, `PS C:\dir>`, or one ending in
`$ `, `# `, `% `; a full-screen program keeps its arrows). `exit` ends it and
`x` kills it. A shell is not a Claude
session: `u` does not type into it, a Big Brother sees it as a command shell,
and a restart does not bring it back.

## Editor

`e` in the list (or `Alt+E` from anywhere, a session included) puts an editor
on the pane: the files of the selected session's directory on the left, the
open files as tabs on the right. The session keeps running behind it;
`Alt+E`, `F10` or `esc` from the tree give the pane back. Open files and
their unsaved edits stay open in between.

The tree lists folders first, hides `.git`, and colours what git counts as
changed (`M` modified, `U` untracked, `A` added, `D` deleted); a folder holding
a change gets a `•`, an open file is underlined and an unsaved one marked `●`.

| in the tree | does |
|---|---|
| `↑` `↓` | move |
| `enter` | open the file, or open/close the folder |
| `→` / `←` | open a folder / close it, or climb to the one above |
| `a` | a new file where the cursor is; a name ending in `/` makes a folder |
| `r` | rename |
| `d` | delete (asks first) |
| `y` | copy the path |
| `ctrl+p` | open a file by typing letters of its name |
| `tab` | into the open file |
| `esc` | back to the list |

| in a file | does |
|---|---|
| typing, `enter`, `tab` | what they always do; enter keeps the indent and opens a block after `{` |
| `shift` + arrows / `home` / `end` | select; `ctrl+a` all; drag with the mouse |
| `ctrl+s` | save |
| `ctrl+z` / `ctrl+y` | undo / redo, a word at a time |
| `ctrl+c` / `ctrl+x` / `ctrl+v` | copy, cut, paste — the whole line when nothing is selected |
| `ctrl+f` | find; `enter` goes to the next match, `shift+enter` to the previous |
| `ctrl+h` / `ctrl+r` | replace every match, as one undo step |
| `ctrl+g` | go to a line |
| `ctrl+d` / `ctrl+k` | duplicate / delete the line |
| `alt+↑` / `alt+↓` | move the line |
| `ctrl+/` | comment the lines out or back in |
| `alt+←` / `alt+→`, `ctrl+pgup` / `ctrl+pgdn` | the tab to the left / right |
| `ctrl+w` | close the tab (asks when it holds unsaved edits) |
| `esc` | drop the selection, then back to the tree |

Sessions write the same files the editor has open, so every open file is
compared with the disk a few times a second. One with no unsaved edits is
read again at once; one with unsaved edits is left alone and marked `changed
on disk`, and `ctrl+s` then asks whether to overwrite it or take the disk's
version. Files keep their line endings (`CRLF` stays `CRLF`) and byte order
mark. Binary files, text that is not UTF-8, and files over 8 MB are not
opened.

Syntax colouring knows Rust, JavaScript/TypeScript, Python, Go, C/C++,
Java/C#/Kotlin, shell, PowerShell, SQL, TOML, YAML, JSON, CSS, HTML and
Markdown by their extensions — keywords, strings, comments, numbers — and
nothing deeper: it is there to read the code by, not to check it.

`q` (and `r`) with unsaved files in the editor stop once to say which; the
same key again within a few seconds goes ahead without them.

## Git panel

The column on the right follows the selected session: it shows the
repository that session works in — the branch and how it stands against its
upstream (`↑` ahead, `↓` behind), the uncommitted changes, and the history.
Switch sessions and it switches repositories.

In the history, `•` marks commits made while the session was running, and a
hash in the warning colour is one not pushed yet. The panel reads `git
status` and `git log` every two seconds with `GIT_OPTIONAL_LOCKS=0`, so it
never holds the index lock a session wants for its own commit. It steps
aside on its own when the terminal is too narrow to keep the pane usable.

`b` on the panel opens the branches of that repository,
local ones first, then remote ones nobody has checked out yet, newest first.
Typing filters the list; `enter` runs `git switch`. A remote branch gets a
local one tracking it, and a name that matches no branch is offered as a new
branch started at HEAD. When git refuses — uncommitted changes in the way —
its reason lands on the status line and the list stays open.

Putting the keyboard on the panel (`g`, `Alt+G`, a click) leaves the session
on the pane. The pane swaps to a preview only once a change or a commit is
entered (`enter` or `→`): the diff of that file, or the commit and what it
touched. `esc` or `←` closes the preview and gives the pane back to the
session.

At the top of the panel, above the changes, sit a message box and the
buttons **Commit**, **Push**, **Pull**, **Generate** and the model Generate uses
(`haiku ▾`), which the mouse can press too. On the panel:

| key | does |
|---|---|
| `c` | type the commit message (clicking the box, or `↑` off the top of the list, does the same) |
| `m` | have a model write the message from the diff |
| `o` | move Generate on to the next model: haiku, sonnet, opus |
| `p` | push; a branch without an upstream is pushed to `origin` with `-u` |
| `l` | pull: `git pull --rebase --autostash` — the upstream's new commits go under the local ones, uncommitted changes are stashed around it |
| `f` | `git fetch --prune`, so `↓` counts what the remote has now |

A push the remote rejects because it has new commits does not stop there: the
panel pulls them in (as `l` does) and pushes again. Only a pull that stops on
conflicting files fails the push; that rebase is aborted, so the tree is left
as it was, and the dialog below offers Claude to sort it out.

A push that fails opens a dialog with the kind of failure (merge conflict,
rejected because the remote is ahead, authentication, network, declined by a
hook or protection rule, file too large, no remote), git's output and the
branch's log against its remote. `f` or enter (or the **let Claude fix it**
button) starts a new Sonnet session in the repository and sends it all of
that at once; `r` pushes again, `esc` closes.

In the message box the arrows, `home`/`end` and `ctrl+←`/`ctrl+→` move the
cursor, and typing goes in where it stands. `enter` commits, `shift+enter`
(or `ctrl+j`) starts a new line, `ctrl+g` generates, `ctrl+o` picks the next
model, `ctrl+p` pushes, `ctrl+u` clears, and `↓` off the last line, `tab` or
`esc` goes back to the list. A commit takes what is staged, or every change,
untracked files included, when nothing is. **Commit** (or `enter`) with the box
empty has the model write the message and commits with it straight away; the
button says `writing + committing…` meanwhile.

Generate runs `claude -p` with tools off on the diff. It starts that child
lean — no MCP servers, skills, plugins, hooks or settings files — since most
of the wait used to be the child starting up. The model is `claude-haiku-4-5`
unless `[commit] model` in the config says otherwise; a model picked with `o`
is kept in `~/.claude/fleet-commit-model` and stands over the config's. It
takes a few seconds and the button says so meanwhile.

## Session state on a card

A card shows what the session reports in the registry:

| badge | means |
|---|---|
| `working` (yellow) | `status: busy` — the model is working |
| `idle` (green) | `status: idle` — nothing is happening |
| **`question` (blue)** | `status: waiting` — the session is stopped on a question and will not move until someone answers |
| `starting` (grey) | the process is up, but has not written its registry entry yet |

`waiting` is a third status, not a flavour of `idle`: it belongs to a session
that has opened a dialog, a permission prompt, or is waiting on a choice. The
registry carries a `waitingFor` field with it (`dialog open`, `input needed`,
`permission prompt`) — the pane border prints it next to `QUESTION`, and
`--list` prints it in brackets after the status.

A finished session's card disappears by itself **a minute after the process
exits** — until then the list counts down with `gone in 42s`. `x` closes it
sooner.

**Focus** (keys go to Claude)

| key | action |
|---|---|
| **`F10`** | **leave focus** |
| `Alt` + a list letter | what that letter does on the list (`Alt+G` git, `Alt+E` editor, `Alt+W` grid, …) |
| `←` at the start of the input | leave focus too — the arrow has nowhere left to go in the box |
| `→` at the end of the input | go to the git panel — the same move, the other way |
| `Ctrl+V` / `Alt+V` with an image on the clipboard | attach it (see "Pasting") |
| everything else | goes to Claude, including `Ctrl+anything` |
| mouse wheel | scroll the history (see "Scrolling") |

A left click moves the keyboard to what it lands on, in the list, in focus and
on the git panel alike: a card goes into that session (as its `F`-key does; a
finished one, or the space under the cards, puts the keyboard on the list),
the pane goes into it, the git panel starts browsing.

Dragging a column border with the mouse resizes the sidebar or the git panel.
The widths are kept in `~/.claude/fleet-layout` for the next start.

Dragging across the pane marks text, and letting go copies it to the
clipboard, the way a terminal copies on release. Fleet has to do this itself:
it captures the mouse, so the terminal it runs in can no longer select. The
marking stays until the next click or key press.

## Pasting

PTY input is queued and pushed out in 8 KB chunks by a writer thread of its
own, so pasting a megabyte does not stall the UI — the pane keeps redrawing,
`F10` still leaves focus, and the pane border shows `pasting 1.4 MB` counting
the rest of the queue down.

Terminal input is read by a dedicated thread — nothing else touches the event
queue. The console input queue is a fixed-size ring, and records that land in
it while nobody is reading are lost without a trace. Reading from the event
loop meant every redraw dropped a piece of the paste — mid-word.

crossterm only assembles `Event::Paste` from the Unix input stream, so on
Windows a paste **always** arrives as an avalanche of key presses. Fleet
therefore collects a burst of plain characters (up to 64 KB per chunk) and
sends it as one paste. More than 8 characters in a burst is a paste, fewer is
typing. Modified keys, arrows and function keys never join such a burst.

A burst does not end at the first empty queue. A paste does not arrive in one
run but in waves with gaps between them; cutting at the first gap split a
single prompt into dozens of pieces, and every piece outside the paste brackets
sends itself on its own `\n`. A silence shorter than 60 ms therefore still
belongs to the burst.

A paste too large for one chunk goes out in several, but the `ESC[200~` /
`ESC[201~` brackets belong to the whole, not to a chunk: opened on the first,
closed on the last. While a paste is open, every input is its continuation —
including a tail shorter than 8 characters that fell just outside the silence
window. The first real key press closes it.

An image on the clipboard has no text for the terminal to paste, so fleet
puts it in itself: the image is saved as a PNG under `%TEMP%\claude-fleet`
and its path is pasted, which Claude Code turns into `[Image #1]` — exactly
what dropping the file on the window does. `Alt+V` asks for that outright.
`Ctrl+V` does too, although Windows Terminal keeps that key for its own
paste and the press never arrives: the release still does, and a `v` let go
without ever having been pressed, with nothing but an image on the clipboard,
is that paste. Text wins when the clipboard holds both.

**Always** (in every mode)

| key | action |
|---|---|
| `F1`-`F9` | jump to a session — selects it and enters focus at once |
| `F<n+1>` | the first free slot starts a new session right away |
| `F11` | new session (with the dialog) |
| `F12` | help |

With two sessions, `F1` and `F2` jump, and `F3` — the first free slot — starts a
third session with no dialog at all, in the selected session's directory.
Further keys (`F4` and up) say which slot is next. The dialog with the
directory picker is on `F11` and `n`.

When the path typed into the dialog does not point at an existing directory,
fleet asks `create it?` — `y`/`enter` creates it (with any missing parents) and
starts the session, `n`/`esc` returns to the form with the path still in place.

### Remote sessions

The top line of the dialog picks where the session runs; `ctrl+r` moves
between the three:

| kind | runs |
|---|---|
| `local` | `claude` on this machine, as always |
| `remote` | `claude --cloud` — a new session on Claude Code on the web, for a repository picked from a list |
| `teleport` | `claude --teleport` — Claude Code's own list of **every** remote session on the account; the one picked is pulled into the chosen directory and carries on locally |

In `remote` the dialog lists the GitHub repositories the account can reach —
its own, the ones it collaborates on, its organisations' — last pushed first,
and typing filters them. The list comes from the GitHub API with the token git
already uses for github.com (`GH_TOKEN` / `GITHUB_TOKEN`, else `git credential
fill`, never interactively), plus the GitHub clones among the recent projects.
Without a token only those clones are listed, and the dialog says so.

`claude --cloud` takes its repository from the `origin` of the directory it
runs in, so a picked repository needs a checkout: its local clone when fleet
knows one, otherwise a clone fleet makes in `~/.claude/fleet-repos/<owner>/<name>`
(blobs on demand, pulled up to date on the next use). `claude-fleet --repos`
prints the list and where each one would run.

Fleet only passes the flag. Sign-in, fetching the remote sessions, the stash
question when the checkout has changes, and switching to the session's branch
are all Claude Code's, inside the pane.

Only the function keys are reserved — no fleet shortcut sits on a modifier.
Claude Code binds plenty of `Ctrl` combinations itself (`Ctrl+B` for background
tasks, among others), so a tmux-style prefix would swallow keys meant for the
session. The `u` in the section below is a sequence of plain keys rather than a
combination, and outside focus mode there is nothing to swallow anyway.
Since the function keys work everywhere regardless, there is always a way out
of a pane that is eating input.

`F10` is printed on the pane border in focus mode, not only in the help.

## understand project

`u` (`Alt+U` from inside a session) puts the text `understand project` into
the prompt of the selected session — **without pressing enter**. The text
lands in the box; adding details and sending it stays with the human.

A session spawned a moment ago has no prompt box yet and loses anything typed
into it, so the text waits in the session and goes in when `❯` appears on
screen (or the box border, in older versions). Should it never appear, the text
goes anyway after 8 seconds — a heuristic that misses has no business
swallowing a paste forever. To check it live: `--selftest understand`.

## Follow-ups

`l` (`Alt+L` from inside a session) queues a message for the selected session
to get **once its turn ends**: "run the tests and fix what fails", then
"commit and push". Nobody has to sit by the pane waiting for the moment to
type it.

```
╭ FOLLOW-UP api ─────────────────────────────────────────────╮
│  typed into api and sent once its turn ends —              │
│  one per turn, in order, never into text left in its prompt│
│                                                            │
│   ▸ 1. run the tests and fix what fails                    │
│      2. commit and push                                    │
│                                                            │
│ ╭ and then ──────────────────────────────────────────────╮ │
│ │ update the changelog                                   │ │
│ ╰────────────────────────────────────────────────────────╯ │
╰────────────────────────────────────────────────────────────╯
```

`enter` queues what is typed and closes the dialog, `shift+enter` (or
`ctrl+j`) starts a new line, `ctrl+u` clears the box. `↑` off the box's first
line walks the queue: `del` drops the follow-up under the cursor, `enter`
takes it back into the box to be changed (and queued again, at the end).

The card shows how many wait (`»2`) and the pane border what comes next
(`then: run the tests…`). A follow-up goes in when the registry has said
`idle` for a moment and nothing of the fleet's is still on its way in. A
session that is free when you queue one gets it straight away. The next one
waits for the turn this one starts, so they arrive in order, one per turn.
A session stopped on a question gets nothing until it is answered and the
turn is over.

Text typed into the prompt after the last Enter holds the queue back, since a
follow-up typed after it would be sent together with it. The border then says
`waits: text in its prompt`. Once that text is sent, the follow-ups carry on.

Follow-ups stay with the session through a restart (`r`) and a move to
another account, and go with it when it is killed. Shells take none: they
have no turn to end.

## BIG BROTHER

A Big Brother is a Claude Code session that oversees the others: it watches
what they do, reads their screens and transcripts, and reports what looks
wrong. When you tell it to, it also acts on them — types a message, answers a
prompt, runs `/clear`, kills one, starts a new one.

**Groups** decide what it watches. `j` then a letter puts the selected session
in that group (`j` `-` takes it out); the card shows it as `[a]`. `k` then a
letter starts a Big Brother over that group, `k` `*` over every session, and
`k` `enter` over the selected session's group (or all, when it has none). One
Big Brother per scope: `k` on a scope already watched jumps to its pane.

Its card is marked `@` and says what it watches. It is an ordinary session in
every other way — talk to it in its pane ("what is everyone doing?", "clear
api when it is done", "kill anything that force-pushes").

What it finds comes back as a **report**: on the status line at once, in the
sidebar as `@ 3 new reports`, and in the list `i` opens. `warn` and `alarm`
ring the terminal bell.

### How it reaches the fleet

The Big Brother is started with a system prompt that makes it an overseer
(`--append-system-prompt`), and with a `fleet` command on its `PATH` — a shim
that runs this binary as `claude-fleet bb …`. That command talks to the fleet
over a TCP socket on `127.0.0.1`, carrying a token the Big Brother was started
with; the token is what decides which sessions it may see and touch. It never
sees sessions outside its scope, or any other Big Brother.

| command | does |
|---|---|
| `fleet list` | the sessions it watches: name, group, state, directory |
| `fleet wait [secs]` | blocks until a session changes state (finishes a turn, stops on a question, starts, dies) and prints the changes; also returns the moment you start typing to the Big Brother, so it hears you instead of sitting out the wait |
| `fleet peek <name> [lines]` | the session's screen |
| `fleet log <name> [n]` | the last entries of its transcript: prompts, replies, tool calls, errors |
| `fleet alert <info\|warn\|alarm> <text>` | a report to you |
| `fleet send <name> <text>` | types a message and presses Enter |
| `fleet key <name> <key>…` | presses keys (`enter`, `esc`, `1`, …) — answers a permission prompt |
| `fleet clear <name>` | runs `/clear` in it |
| `fleet kill <name>` | kills it |
| `fleet spawn [--trust] <dir> [prompt]` | starts a session in its scope; `--trust` answers yes to the folder's trust question as it comes up |
| `fleet trust <name>` | answers yes to the trust question a session is stopped on |

A session started in a folder Claude Code has not worked in before stops on a
question: whether the folder is trusted. It opens on "No, exit", so nothing is
typed into it — a message sent meanwhile waits until it is answered — and
`fleet key <name> enter` is refused there. `fleet trust` finds yes by reading
the screen and presses Enter only once the caret stands on it. The session
shows as waiting for the user, and with voice on a plain "tak" answers it.
`fleet send` to a session stopped on any other question is refused too, since
typed text would pick an answer.

It is told to act on sessions only when you say so, and to report instead when
in doubt. `fleet` is pre-approved (`--allowedTools "Bash(fleet:*)"`), so the
watching loop runs without permission prompts, and anything else it tries is
refused on the spot rather than asked about (`--permission-mode dontAsk`): a
prompt in a pane nobody is looking at would stop it for good.

```toml
[bigbrother]
model = "claude-sonnet-5"                 # empty = Claude Code's default
instructions = "Report in Polish. You may clear a session that finished its task."
```

Groups and Big Brothers survive a restart with the rest: a Big Brother comes
back with its conversation, a new token, and goes on watching.

## Voice

`h` in the list, or `Alt+H` from anywhere, turns voice on. The fleet then
listens all the time: what you say is typed into the selected session and sent,
and what Claude writes back is read out, sentence by sentence as it arrives.
Starting to talk cuts the voice off mid-word, and it stays quiet while you
talk: what there was to say is dropped if you said something, said after all
if it was only a cough. What you say while Claude is in the middle of a turn
stops that turn first, as `Esc` does, so it is the next thing Claude does
rather than something waiting behind it — which also makes a sentence sent
too early at a pause easy to carry on. Other sessions are not read out,
only announced — "session api finished", "session web is waiting for an
answer". The card list shows what voice is doing (`~ voice: listening`,
`hearing you`, `recognising…`, `speaking`), and the bottom line shows your
words: as far as they have been recognised while you are still talking, then
the whole utterance for a few seconds after it is sent.

Short pips say the rest without words: one when you start to be heard, two
rising when what you said has gone to the session, and a quiet low one every
few seconds for as long as the session is working and nothing else is to be
heard — so a long silence is told from nothing happening. `sounds = false`
turns them off, `sound_volume` sets how loud they are.

Everything runs on the machine: nothing is sent anywhere but to the session.

- **Listening** — the microphone is cut into utterances by
  [Earshot](https://github.com/pykeio/earshot), a small voice detector, and
  each one is turned into text by `whisper-server` from
  [whisper.cpp](https://github.com/ggml-org/whisper.cpp), on the GPU with the
  CUDA build. The recogniser is primed with the sessions' names, so it spells
  them right. Whisper's habit of inventing "thanks for watching" out of
  silence is filtered, and so is the fleet's own voice coming back in through
  the microphone.
- **Speaking** — [Piper](https://github.com/rhasspy/piper), a neural voice
  that runs on the CPU faster than real time. Replies are cleaned up for the
  ear first: code blocks and tables become "the code is on screen", paths
  shrink to file names, markdown goes, and a long reply stops at a sentence
  with "the rest is on screen".
- **Sessions started while voice is on** get a line appended to their system
  prompt telling them they are heard: they lead with a short plain answer.

### The companion

Talking straight to the session that does the work means waiting for it: a
long turn is a long silence. The companion is a second, fast session — Sonnet
at low effort unless the config says otherwise — that is the one you talk to
instead. Say "włącz rozmówcę", or set `companion = true` to have it start
with voice. It shows up in the list as `VOICE`.

It answers at once and does no work itself. A request for work it passes to
the session on screen (or the one you name) with the context that session
needs; a question about what a session is doing it answers from that
session's screen and transcript; plain talk it just answers. When a session
finishes its turn or stops on a question the fleet tells it, and it tells you
in a sentence or two what came of it — so the sessions' own replies are not
read out, only its account of them. "Nie, zostaw to, zrób zamiast tego…"
stops the session and sends the new request.

It is a Big Brother underneath: the same `fleet` command, the same socket and
token, and the same rule that anything but `fleet` and reading is refused.
"wyłącz rozmówcę" ends it and your words go straight to the session again;
turning voice off ends it too.

```toml
[voice]
companion        = false                 # true starts it together with voice
companion_model  = "claude-sonnet-5-5"
companion_effort = "low"
```

A few short phrases steer the fleet rather than go to Claude (Polish shown;
English works with `language = "en"`):

| say | does |
|---|---|
| "stop", "cisza" | stop talking |
| "przerwij" | stop Claude's turn, as `Esc` does |
| "powtórz" | say the last reply again |
| "tak" | allow, when the session is on a permission prompt |
| "nie, zrób to inaczej…" | deny, and send the rest as what to do instead |
| "przełącz na api" | go to that session |
| "nowa sesja" | start a session |
| "wyłącz głos" | stop listening |
| "włącz rozmówcę", "wyłącz rozmówcę" | start or stop the companion |

Anything longer than four words is a message, even when it starts with one of
those: "stop using unwrap in the parser" goes to Claude.

**Setup.** The engines are downloaded, not built:

```
claude-fleet voice setup      # whisper-server + model, piper + voice (~1.3 GB to download with CUDA)
claude-fleet voice devices    # microphones and outputs, by name
claude-fleet voice test       # every engine in turn, with timings
claude-fleet voice test --mic # and 20 s of listening
```

They go to `%LOCALAPPDATA%\claude-fleet\voice`. Without an NVIDIA GPU the setup
takes the CPU build and a smaller model. The `[voice]` section of the config
picks the language, the Piper voice and its pace, the devices, how long a
pause ends an utterance, whether your words show as you say them (`live_text`,
which runs the recogniser about once a second of speech), an optional wake
word, whether what you say stops a turn in progress (`interrupt`), and
whether talking cuts the
voice off — which wants headphones: through speakers the microphone hears the
voice and it would cut itself off.

Both engine processes are in a job object that closes with the fleet, so a
crash does not leave the model sitting in GPU memory.

## Resuming conversations

`c` in the list opens the transcripts from `~/.claude/projects` — the twenty
most recent conversations, newest first:

```
╭ resume a conversation ──────────────────────────────────────────────╮
│ enter resumes, esc closes                                           │
│ > claude-fleet    make the limit progress bar bigger, add resume   2m│
│   billing-api     add a date filter to the orders view             5h│
│   pdf-tools       Batch print manager — build spec                 2d│
╰─────────────────────────────────────────────────────────────────────╯
```

`Enter` starts a new session in that conversation's directory with
`--resume <id>` — Claude Code loads the full history and keeps writing to the
same transcript. That is the only thing fleet does here: `claude` handles all
the rest, including the case where that conversation happens to be running
somewhere (it starts a copy and says so).

A conversation's name is its **first real user message**: no
`<system-reminder>`, no slash-command names, no tool results, no subagent
lines (`isSidechain`) and nothing Claude Code says on the user's behalf
(`isMeta`, an `origin` other than `human`, such as a background task
reporting back). A chat from the desktop app stores what was typed as text
blocks rather than a string; those count the same. Rows without such a message do not reach the list at all
— a session opened and closed without a word has nothing to resume.

Where the id comes from: the file name
`~/.claude/projects/<dir-with-dashes>/<id>.jsonl` is exactly what `--resume`
takes. The directory in that name is the working path with every non-alphanumeric
character replaced by `-`. `claude-fleet --history` prints the same list without
starting the panel — for when the question is "why is that conversation not
there".

## Live changes

Two different things, because they cost different amounts.

**Config — no restart, sessions live on.** Colours, the words on cards, the
text of the `understand project` prompt and the timings live in
`~/.claude/fleet.toml` (overridden by `CLAUDE_FLEET_CONFIG`). The file is
written on the first start and belongs to you from then on — fleet never
overwrites it. Its timestamp is checked four times a second, so a save shows up in the
next redraw; the panel says `config reloaded`.

Broken TOML **does not wipe the palette**: the previous values stand and the
status bar shows `config rejected: <error>`. A config is edited in place, and
half a line mid-keystroke has no business blanking the screen. An unknown key
is an error too — a typo that parsed would look like a setting with no effect.

**Code — a restart; processes die, conversations do not.** `r` in the list
restarts fleet into a new build. When sessions are alive, fleet asks first.
The processes themselves cannot be saved: a child under a ConPTY dies with the
process that created that pseudoconsole (`--orphan-probe` shows this), and a
`HPCON` is not transferable between processes — there is nothing to hand over.
Surviving processes would mean moving the PTY into a separate host process;
that is not here.

What does come back is the **conversation**. Before exiting, fleet appends the
transcript id of every live session to a restore file — the `sessionId` the
registry records next to that session's pid, so several sessions in one
directory each get their own conversation back — and on return starts
them with `claude --resume <id>` — same directory, same history, new process.
The status bar shows `3 sessions came back after the restart, with their
conversations`. When a transcript cannot be pinned down, that session comes
back empty and the counter in the message says so.

### How that works

The process you start is the **supervisor**: it copies the build output to a
temporary file and runs that copy in the same console. A copy asking for a
restart exits with code `75`, and the loop goes round again with whatever is
sitting at the build path by then. They never run at the same time, so nothing
fights over the terminal.

The copy is the point of the whole construction: **a running exe is locked on
Windows**, so a fleet started straight out of `target` breaks the next
`cargo build`. The supervisor does keep **its own** file open, though, so the
two paths have to differ:

```
claude-fleet.exe                     <- what you run (the supervisor)
target/release/claude-fleet.exe      <- what it watches and copies from
```

With that layout fleet finds the build output by itself — it takes the newer of
`target/release` and `target/debug` next to it. `CLAUDE_FLEET_BUILD` points at
it by hand. When the two are the same file, fleet says so at startup, because
no copying further down will help then.

The working loop therefore looks like this: `cargo build --release`, fleet
notices the new file within a second and prints `new build ready`, `r` moves
into the new version. Nothing has to be copied by hand.

Copies left behind by a fleet that was killed rather than closed are cleaned up
by the next start: trying to delete one is at the same time the test of whether
it is still running — Windows will not delete a running file.

## Running

```
claude-fleet [DIR]         TUI, current directory by default
claude-fleet --list        print the running sessions and exit
claude-fleet --help        help
```

Diagnostics: `--pipes` (names of the open pipes), `--selftest [ui]` (run
`claude` under a PTY and show its screen), `--selftest understand` (check that
queued text really reaches the child's prompt), `--selftest usage` (ask Claude
Code for fresh limit numbers once and report what happened), `--raw <prog> [args]` (raw
bytes from any program under a PTY), `--mouse` (whether this terminal hands
wheel events to the application at all), `--usage` (account limits as the
sidebar reads them), `--accounts` (the saved accounts, as the switcher lists
them, no tokens printed), `--history` (conversations to resume, as the `c` list
reads them), `--repos` (repositories the remote form offers).

`--raw` answers DSR itself — otherwise the child stalls at startup and the
probe shows exactly the four bytes you are asking about (see pitfall 1).

## Building

```
cargo build --release
cargo test
```

The repository is a Cargo workspace:

| crate | what |
|---|---|
| `crates/core` (`fleet-core`) | Claude Code's local state, accounts, limits, git: what both apps share |
| `crates/cli` (`claude-fleet`) | the terminal app |
| `crates/gui` (`fleet-gui`) | the desktop app (see "Desktop app") |

A plain `cargo build` / `test` / `clippy` covers the first two; the desktop
app needs its page built first, so it is left to `npx tauri build`.

The binary lands in `target/release/claude-fleet.exe`. For the restart loop
described under "Live changes", copy it once next to `target` and run that
copy.

On the `x86_64-pc-windows-gnu` toolchain, see "Build environment" below.

## Updates

A fleet started from a downloaded `claude-fleet.exe` asks the GitHub API for
the latest release at startup and every five minutes after. When there is a newer
one the sidebar shows `^ v0.2.0 available`, and `r` downloads it, puts it in
place of the exe the fleet was started from and asks for the usual restart —
sessions come back with their conversations. The exe that was running is moved
aside as `claude-fleet.old-<ms>.exe` (a running file cannot be overwritten on
Windows, only renamed) and swept on a later start.

Requests go through the `curl.exe` that ships with Windows. A fleet running out
of `target/release` or `target/debug` never updates itself: that file belongs
to cargo. To switch the check off:

```toml
[updates]
check = false
```

### Releases

Every push to `main` that changes the program is released by the `Release`
workflow: tested, built, tagged and published with `claude-fleet.exe` and
`claude-fleet-macos-arm64` attached. Pushes that only touch Markdown and repo housekeeping are skipped.

The version is the next patch after the newest `v*` tag. For a minor or major
step, set `version` in `Cargo.toml` above that tag and it is used instead. The
number is stamped into the build only; nothing is committed back.

## Account limits

Two bars sit at the bottom of the left pane: the five-hour window (`session`)
and the seven-day one (`weekly`), each with a percentage spent and the time
until it resets.

```
 LIMITS
 session                    21%   3h44m
 ██████▌░░░░░░░░░░░░░░░░░░░░░░░░
 weekly                     31%  11h34m
 █████████▉░░░░░░░░░░░░░░░░░░░░░
```

The bar runs the full width of the pane, on a line of its own under the
numbers. The fill is counted in eighths of a block (`▏▎▍▌▋▊▉█`), so movement
shows between whole cells — otherwise the bar would stand still for a quarter
of an hour at a time.

These are the same numbers `/usage` shows in Claude Code, and fleet **asks
nobody for them**: Claude Code keeps them in `~/.claude.json` under
`cachedUsageUtilization`, together with each window's `resets_at` and a
`fetchedAtMs` stamp. Fleet is a reader here exactly as it is for the session
registry.

The file is over a hundred kilobytes and almost never changes, so it is parsed
only when its mtime moves; the countdown to a reset is computed from what has
already been parsed, on every list refresh.

When a reset time has passed, the whole row goes faint and the time column says
`stale` — the percentage then describes a window that is over. With no cache at
all (before the first login, say) the footer is not drawn.

### Keeping the numbers current

Only Claude Code writes that cache, and it writes it when it feels like it — on
a quiet machine the numbers can be hours old, which is a percentage that means
nothing. So when they go stale, fleet asks for new ones the only way that is
documented: it drives a session the way a person would.

A hidden `claude` is spawned under a PTY exactly like any other session, `/usage`
is typed into it, and fleet waits for `fetchedAtMs` in `~/.claude.json` to move.
Then the child is killed. It takes about two seconds. `/usage` is a slash
command, so Claude Code answers it itself: `total_cost_usd` is `0`, `num_turns`
is `0` — the refresh costs no tokens.

Fleet stays a reader throughout. It does not know the usage endpoint, holds no
token, and writes nothing into the cache — the numbers are put there by Claude
Code, with absolute `resets_at` times in them, as always.

Two clocks decide when to ask:

| situation | asked again after |
|---|---|
| a session of ours has been working since the last fetch | 6 minutes |
| nothing here has run since then | 30 minutes |

Nothing running means nothing of ours spending, and the long clock is there only
because usage can move elsewhere — another machine, claude.ai. `r` in the account list (`a`)
asks straight away.

While the hidden session is alive the footer heading says `refreshing`, and that
session is kept off the list: it registers itself like any other, and showing it
would be the panel reporting its own bookkeeping as somebody's work.

An attempt that changes nothing is normal. Claude Code answers `/usage` from
numbers of its own for a few minutes before it asks upstream again, so a cache
that is already recent sits still — which is why the short clock is six minutes
and not one. Nothing is reported when that happens; the next attempt is five
minutes out anyway.

`claude-fleet --selftest usage` runs one attempt and prints what it did, with
the hidden session's screen when nothing moved.

When nobody has refreshed the numbers for more than twenty minutes, the heading
says `1h ago` instead of pretending they are current.

The percentage follows the usage: green up to 50%, yellow up to 85%, red above
that. The bar itself is the accent colour — its length says what the colour
would say, so it does not say it twice. By default it takes `theme.accent` and
`theme.accent_dim` from the config, which means changing one colour moves the
whole chrome along with the bar; `theme.bar` and `theme.bar_empty` give it
colours of its own when that is what you want:

```toml
[theme]
accent     = "#D97757"   # the bar and every other accent
accent_dim = "#8A4C36"   # the empty part of the bar
# bar       = "#6EA87A"  # the bar only, independent of the accent
# bar_empty = "#2A3A2E"
```

## Accounts

The top row of the list is the account new sessions run as. `a` (or a click
on it) drops down every account saved on this machine, each with the limits
last seen for it and how many sessions run on it, so the one with room left
is easy to spot:

```
╭ CLAUDE FLEET ────────────────────╮
│ ● me@example.com        +1 pro ▴ │
╭ ACCOUNTS 2 ──────────────────────╮
│   ● me@example.com      in use · 2 │
│   5h ██████░ 91%  7d ▍░░░░░░  7% │
│ ▸ ○ work@example.com   1 running │
│   5h ░░░░░░░  0%  7d ████▍░░ 64% │
│   + add account           /login │
│──────────────────────────────────│
│ enter new sessions  h hotswap    │
│ o new session as it  m move sel… │
│ n add  d forget  esc close       │
╰──────────────────────────────────╯
```

| key | does |
|---|---|
| `enter` | new sessions run as that account from now on (`s` or a click on it does the same); the running ones go on as the account they run as, and `~/.claude` stays signed in as it was |
| `h` | **hotswap**: sign in as that account and start the sessions on the one signed in again as it, each in its own slot with its name, group and conversation (`--resume`); sessions put on another account on purpose stay there. Claude Code asks in each, at its next message, whether the conversation may go on as the new account |
| `o` | a new session as that account, next to the ones on other accounts |
| `m` | move the selected session to that account, with its conversation (asks again when it is mid-turn) |
| `n` | add an account: a new session opens with `/login` typed in |
| `d` | forget the account under the cursor (twice, to be sure) |
| `r` | refresh the limits now |
| `esc` | close |

A `0%` with its label lit means that window has reset since the numbers were
read. `h` with sessions in the middle of a turn asks again first, since
moving them cuts the turn off.

### Several accounts at once

Every session runs as an account of its own, so two sessions side by side can
spend two different accounts' limits. The new-session dialog has an `as:`
line, the account picked with enter to start with: `ctrl+a` moves it on to
the next saved account, with that account's `5h`/`7d` numbers beside it. `o`
in the dropdown does the same in one key, in the selected session's directory.

Enter only changes where new sessions start. `~/.claude` is left signed in as
it was, and a new session on any other account runs from that account's own
home (see below). Signing `~/.claude` in as someone else would take the
sessions running from it along: a running `claude` picks up new tokens in its
config dir, and Claude Code then stops each one to ask which account its
conversation belongs to. The pick is kept in `~/.claude/fleet-new-account`
for the next run.

Once the fleet runs on more than one account, each card and pane border says
which, as `@name` (the part of the email before the `@`), one colour per
account. A session on the account new sessions run as shows nothing while it
is the only account in play.

A restart brings each session back on the account it ran as. One whose
account was forgotten or has to log in again comes back as the account new
sessions run as.

**How it works.** What Claude Code is signed in as lives in two places: the
OAuth tokens (`claudeAiOauth` in `~/.claude/.credentials.json`, or the login
keychain on macOS) and the account they belong to (`oauthAccount` in
`~/.claude.json`). Everything else, from transcripts and settings to MCP
servers and their own tokens, belongs to the machine and not to the account.
Fleet keeps a copy of those two things per account in
`~/.claude/fleet-accounts/<account-uuid>.json`, and switching puts a copy back.
Only those two keys are written: the rest of both files is left alone and
keeps its order.

The copy for the account in use is updated whenever its files change, because
Claude Code rotates the refresh token every time it refreshes, and a profile
holding the old one could no longer sign in. Switching away saves it once more
first. An account added with `/login` becomes a profile once its files have
settled. New tokens that turn up under the old account, nowhere near its
expiry, wait up to 20 s for the new account to be written, so a login halfway
through is never filed under the account it is replacing.

The limits footer shows the account new sessions run as: fetched live for the
account signed in, and for another one what its own sessions last saw. Right
after a hotswap it is blank until the refresh the switch asks for comes back.

A conversation belongs to the account it was started on. Claude Code asks
before it sends one's history as another account (the history includes the
files Claude read, and the other account's organisation may be able to read
it), which a hotswap and `m` run into: they start the session again with
`--resume` as the new account, so it asks at its next message. "Continue, and
don't ask again" there stops that for the account. Sessions started outside
fleet are not restarted.

A session on the account signed in runs from `~/.claude`, as always. One on
any other account runs with `CLAUDE_CONFIG_DIR` set to that account's own
home, `~/.claude/fleet-accounts/<account-uuid>/`. The home holds its own
`.credentials.json` and `.claude.json`. Everything else in it is a link back
to `~/.claude` (a junction for a folder and a hard link for a file on Windows,
a symlink elsewhere), so transcripts, the session registry, settings and
history stay shared, and the list, `c` and the git panel see every session
whatever account it is on. A token one home refreshes is carried to the
account's profile, and to `~/.claude` when it is the account signed in, before
anyone else needs it. Signing in as someone else rewrites `~/.claude` only, so
a session in its home goes on as before. The home's `.claude.json` is made
again from `~/.claude.json` at every start, though: what a session there
changes in it (a theme, an MCP server added from inside it) does not last.
That is why only sessions on another account go there. `/login` from `n` runs
in `~/.claude` itself, since that is where a new account is noticed; like a
hotswap, it signs `~/.claude` in as that account under the sessions running
from it.

The profiles hold live tokens, with the same protection as Claude Code's own
credentials file: owner-only on macOS and Linux, your user profile on Windows.

## Scrolling

The wheel has two possible recipients, and the child decides which one it is.

Claude Code usually renders in the normal buffer: history leaves through the
top of the screen and lands in the emulator's scrollback, so the wheel moves
our own view (`set_scrollback`) and the pane border shows `^12`.

But when Claude Code switches to the **alternate screen** (`ESC[?1049h`) and
turns on its own mouse tracking (`ESC[?1000h`…`ESC[?1006h`), both halves of
that mechanism disappear at once: the alternate `vt100` grid is created with
zero scrollback, so there is nothing to scroll, and the history is inside the
child anyway, not with us. The only thing that works then is passing the wheel
on — the way a real terminal does, as an SGR report `ESC[<64;col;rowM`.

So fleet looks at the emulator's `mouse_protocol_mode()`: a child that asked
for the mouse gets a wheel notice on the PTY (coordinates relative to the
inside of the pane, counting from 1); a child that did not ask stays with our
scrollback. That notice goes through `write_passthrough` rather than the usual
`write_input`, because the wheel is not a key press and has no business pulling
the view back to the end.

A shell running a full-screen program that did not ask for the mouse (a
pager such as `less`, an editor) is on the alternate screen too, with no
history behind it. There the wheel goes in as `↑`/`↓`, as xterm's alternate
scroll does, so the program scrolls itself. Claude Code never gets that: Up is
its prompt history.

The scroll position stops at the oldest line the emulator holds, so a wheel
spun past the top turns back down at once, and the `^12` on the border never
promises history that is not there.

The wheel over the session list moves the selection, not the terminal.

If nothing scrolls in any mode, the question is one level earlier: does the
terminal fleet is running in hand wheel events to applications at all?
`claude-fleet --mouse` answers that.

## Two pitfalls this code answers

**1. ConPTY blocks without an answer to DSR.** Right after startup, ConPTY
sends `ESC[6n` (a cursor position request) and **waits** for the terminal's
answer. An emulator that does not answer hangs every child at startup — the
process looks dead and has produced exactly 4 bytes. The `dsr` module scans the
child's output and sends back `ESC[<row>;<col>R`, `ESC[0n` and answers to
Device Attributes. That is why the PTY writer is shared (`Arc<Mutex<…>>`): both
the UI thread and the reading thread answer on it.

**2. A named pipe's name contains a backslash.** The pipe namespace is flat and
`\` is an ordinary character in it. `\\.\pipe\LOCAL\cc-msg-abc` appears as the
single name `LOCAL\cc-msg-abc`, so trimming to the last path segment never
matches. Only the `\\.\pipe\` prefix may be stripped.

## Build environment

The `x86_64-pc-windows-msvc` toolchain (with the VS Build Tools) needs nothing
special.

On `x86_64-pc-windows-gnu`, an old 32-bit `dlltool` earlier in `PATH` (a
leftover `C:\MinGW\bin`, typically) wins over the 64-bit one and the build
fails inside `windows-sys`:

```
dlltool could not create import library ... Invalid bfd target
```

`build.cmd` is a thin wrapper around `cargo` that puts a 64-bit mingw toolchain
ahead of it in `PATH` for the duration of the build only. It defaults to the
WinLibs package installed by winget; set `MINGW64` to point it elsewhere:

```
set MINGW64=C:\path\to\mingw64\bin
build.cmd build --release
```

Permanent fixes: move the old MinGW behind the 64-bit one in the system `PATH`,
or switch to the msvc toolchain.

Pointing `-C dlltool=` at `llvm-dlltool` instead gets past that error, but the
audio crates reach Windows through `windows` 0.62, which links with
`raw-dylib`, and the import libraries llvm-dlltool makes for it link into a
binary that crashes before `main` with `STATUS_ACCESS_VIOLATION`. The mingw64
`dlltool` makes working ones:

```toml
# ~/.cargo/config.toml
[target.x86_64-pc-windows-gnu]
rustflags = ["-C", "dlltool=C:/path/to/mingw64/bin/dlltool.exe"]
```

## What is not here

- **Sending messages to foreign sessions.** It would need the `cc-msg`
  protocol, which is undocumented. For our own sessions it is unnecessary —
  writing to the PTY's stdin does exactly the same thing.
- **Resurrecting a session process.** The conversation comes back through
  `claude --resume`, but the process is new — screen, scrollback and tool state
  start from zero.
- **git worktree integration.** Two sessions in one working tree mix up each
  other's state; fleet does not police that.

## License

MIT — see [LICENSE](LICENSE).
