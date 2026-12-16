 <p align="center">
  <img src="assets/logo.png" alt="Sparklines TUI" width="600"/>
  <br>
  **Terminal Music Player**
  <br>
  <a href="https://www.npmjs.com/package/sparklines-tui">
    <img src="https://img.shields.io/npm/v/sparklines-tui?style=for-the-badge" />
  </a>
  <a href="https://www.npmjs.com/package/sparklines-tui">
    <img src="https://img.shields.io/npm/dm/sparklines-tui?style=for-the-badge" />
  </a>
  <img src="https://img.shields.io/github/stars/samay15jan/sparklines?style=for-the-badge" />
  <img src="https://img.shields.io/github/issues/samay15jan/sparklines?style=for-the-badge" />
  <img src="https://img.shields.io/github/license/samay15jan/sparklines?style=for-the-badge" />
  <br>
  <img src="https://img.shields.io/badge/Node.js-20+-green?style=for-the-badge&logo=node.js" />
  <img src="https://img.shields.io/badge/React-Ink-blue?style=for-the-badge" />
  <img src="https://img.shields.io/badge/MPV-Audio%20Playback-orange?style=for-the-badge" />
  <br><br>
  <a href="https://medium.com/p/95958c5d4a7c">
    <img src="https://img.shields.io/badge/Medium-Blog-black?style=for-the-badge&logo=medium" />
  </a>
  <a href="https://dev.to/samay15jan/how-i-built-a-tui-without-leaving-the-terminal-1g0e">
    <img src="https://img.shields.io/badge/Dev.to-Article-black?style=for-the-badge&logo=devdotto" />
  </a>
  <a href="https://www.npmjs.com/package/sparklines-tui">
    <img src="https://img.shields.io/badge/NPM-Package-red?style=for-the-badge&logo=npm" />
  </a>
</p>

---

<p align="center">
  <img src="assets/demo.png" alt="Demo">
</p>

---

## Overview

**Sparklines TUI** is a terminal-based music streaming client built with **React Ink** that brings a modern music experience directly into the command line.

The project allows users to:

- Search songs and albums
- Stream music directly from the terminal
- Manage playback and queues
- Authenticate against the Sparklines backend
- Navigate through a rich text-based interface

Originally created as an experiment to answer:

> Can a complete music streaming experience exist entirely inside a terminal?

Over time, the project evolved into a fully interactive terminal application.

## Features

- Greeting with your Sparklines username
- Search **songs and albums** (one query, `t` switches between them)
- Playlists, albums and charts, plus **Liked Songs** and **Recently Played** (synced with your account)
- **Queue** you can add to, reorder-by-jump, remove from and clear
- **Next / previous**, shuffle, repeat (off / all / one), seek, volume, speed
- **Continuous playback**: when the queue ends, recommendations for the current song keep it going (toggle with `u`)
- **Resumes where you left off**: last song, position, queue and settings are restored on launch (paused, never autoplays)
- Lyrics tab (coming soon)

## Requirements

- Node.js 18+
- [mpv](https://mpv.io) for audio (`brew install mpv`, `sudo apt install mpv`, `winget install mpv`)
- A terminal of at least 80x20

---

## Installation

### Prebuilt installers

**Linux / macOS**

```bash
curl -fsSL https://sparklines.samay15jan.com/install.sh | bash
```

**Windows** (Command Prompt)

```cmd
curl -fsSL https://sparklines.samay15jan.com/install.bat -o "%TEMP%\sparklines-install.bat" && "%TEMP%\sparklines-install.bat"
```

After installation, run `sparklines-tui -h` to view the help menu.

## Usage

```bash
sparklines-tui             # start
sparklines-tui --login     # log in
sparklines-tui --register  # create an account
sparklines-tui --logout    # forget the login and the resume data
sparklines-tui --version
```

### Keyboard shortcuts (press `?` in the app)

| Key | Action |
| --- | --- |
| `Tab`, `ctrl+a` `ctrl+s` `ctrl+d` `ctrl+f` | move between panels |
| `↑ ↓` / `j k`, `g G` | move in a list |
| `Enter` | play / open the selected item |
| `space` | play / pause (also resumes the last session) |
| `n` `p` | next / previous (`p` restarts the song after 3s) |
| `← →` | seek 5 seconds |
| `[` `]`, `m` | volume, mute |
| `ctrl+← →` | playback speed |
| `l` / `L` | like the playing song / the song under the cursor |
| `a` / `A` | add to queue / play next |
| `s` `r` `u` | shuffle, repeat, autoplay |
| `ctrl+k` | search (`t` songs/albums, `/` edit query) |
| `ctrl+q` | queue (`d` remove, `c` clear, `Enter` jump) |
| `ctrl+l` | lyrics |
| `ctrl+x` | hide the side panel |
| `q`, `ctrl+c` | quit |

### Configuration

Everything lives in `~/.sparklines` (`config`, `state.json`, `logs/mpv.log`).

| Variable | Purpose |
| --- | --- |
| `SPARKLINES_HOME` | use another config folder |
| `SPARKLINES_API` | use another backend (default: the hosted one) |
| `SPARKLINES_MPV` | path to the mpv binary |
| `SPARKLINES_MPV_ARGS` | extra mpv flags, e.g. `--audio-device=...` |

---

## Development

```bash
git clone https://github.com/samay15jan/sparklines.git
cd sparklines/tui
npm install
npm run dev          # babel --watch
npm run build
npm run test:unit    # player logic, API shapes, config (no network, no mpv)
```

---

## Demo

[![TUI Demo](https://asciinema.org/a/696484.svg)](https://asciinema.org/a/696484)

---

## Author

**Samay Kumar**

- GitHub: [https://github.com/samay15jan](https://github.com/samay15jan)
- Website: [https://samay15jan.com](https://samay15jan.com)

---
