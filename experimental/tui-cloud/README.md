 <p align="center">
  <img src="docs/logo.png" alt="Sparklines" width="600"/>
  <br/>
  **Experimental Cloud Platform • Containerized TUI Sessions • Browser-Based Music Streaming**
  <br/><br/>
  <a href="https://www.npmjs.com/package/sparklines-tui">
    <img src="https://img.shields.io/npm/v/sparklines-tui?style=for-the-badge" />
  </a>
  <a href="https://www.npmjs.com/package/sparklines-tui">
    <img src="https://img.shields.io/npm/dm/sparklines-tui?style=for-the-badge" />
  </a>
  <img src="https://img.shields.io/github/stars/samay15jan/sparklines?style=for-the-badge" />
  <img src="https://img.shields.io/github/issues/samay15jan/sparklines?style=for-the-badge" />
  <img src="https://img.shields.io/github/license/samay15jan/sparklines?style=for-the-badge" />
  <br/>
  <img src="https://img.shields.io/badge/Node.js-20+-green?style=for-the-badge&logo=node.js" />
  <img src="https://img.shields.io/badge/React-Ink-blue?style=for-the-badge" />
  <img src="https://img.shields.io/badge/Docker-Supported-2496ED?style=for-the-badge&logo=docker" />
  <img src="https://img.shields.io/badge/WebRTC-Experimental-orange?style=for-the-badge" />
  <br/><br/>
  <a href="https://medium.com/@samay15jan/how-my-terminal-music-player-accidentally-became-a-cloud-platform-d1aa46d0cb86">
    <img src="https://img.shields.io/badge/Medium-Cloud%20Platform%20Article-black?style=for-the-badge&logo=medium" />
  </a>
  <a href="https://dev.to/samay15jan/how-i-built-a-tui-without-leaving-the-terminal-1g0e">
    <img src="https://img.shields.io/badge/Dev.to-TUI%20Article-black?style=for-the-badge&logo=devdotto" />
  </a>
</p>

---

<p align="center">
  <img src="docs/demo.png" alt="Sparklines TUI Demo" />
</p>

---

## Overview

**Sparklines** started as a terminal-based music streaming client built with React Ink. It was an experiment to explore whether a complete music streaming experience could exist entirely inside a terminal.

That experiment eventually led to something different: **Sparklines TUI Cloud**, an exploration of running interactive terminal applications inside isolated Docker containers and making them accessible through a browser.

Instead of limiting the project to a local terminal experience, I started experimenting with container orchestration, remote terminal streaming, session isolation, and browser-based audio delivery.

Today, the repository contains two distinct components:

### 1. Sparklines TUI

The original standalone terminal music player.

- Search songs, albums, and artists.
- Stream music directly from the terminal.
- Authenticate against the Sparklines backend.
- Manage playback and queues.
- Keyboard-driven navigation.
- React Ink interface.
- MPV-based audio playback.

The TUI is distributed independently through npm.

### 2. Sparklines TUI Cloud

An experimental extension that explores bringing the Sparklines TUI into the browser.

The idea is simple: instead of running the music player locally, launch an isolated TUI session inside a Docker container and expose that session through a browser.

The experiment involves:

- Docker-based session isolation.
- Container lifecycle management.
- Browser-accessible terminal rendering.
- WebSocket-based terminal communication.
- Dockerode orchestration.
- Audio capture and transport.
- Experimental WebRTC audio delivery.

**Important:** TUI Cloud is an experimental implementation, not a production-ready cloud service. Its code is intentionally separated into the `experimental/` directory to keep it independent from the stable TUI implementation.

Both components live in the same repository and share the underlying TUI codebase.

---

## Sparklines TUI Cloud

<p align="center">
  <img src="docs/architecture.png" alt="Sparklines TUI Cloud Architecture" width="100%" />
</p>

### Architecture

TUI Cloud introduces a browser-to-container architecture around the existing terminal application.

Rather than rebuilding the TUI as a web application, the experiment runs the actual terminal application inside Docker and streams its interface to the browser.

The architecture consists of two primary flows.

**1. Terminal Session Flow**

The browser communicates with a Node.js server over WebSockets. The server uses Dockerode to manage isolated Docker containers running individual TUI sessions.

```text
Browser
   |
   | WebSocket
   |
Node.js Server
   |
   | Dockerode
   |
Docker Container
   |
   |
Sparklines TUI
```

**2. Audio Streaming Flow**

Audio generated inside the container is captured, processed, and transported to the host, where Node.js handles the browser-facing audio connection.

```text
MPV
 |
PulseAudio
 |
FFmpeg
 |
FIFO Pipe
 |
Host Machine
 |
Node.js
 |
WebRTC
 |
Browser
```

The terminal and audio pipelines operate independently, allowing terminal interaction and audio delivery to be explored as separate systems.

### Technology Stack

| Component | Technology |
|---|---|
| Runtime | Node.js |
| Containerization | Docker |
| Container Management | Dockerode |
| Terminal Application | React Ink |
| Terminal Rendering | xterm.js |
| Terminal Transport | WebSocket |
| Audio Playback | MPV |
| Audio Capture | PulseAudio |
| Audio Processing | FFmpeg |
| Audio Transport | FIFO |
| Browser Audio | WebRTC |

### Key Features

- Isolated containerized user sessions.
- Browser-accessible terminal interface.
- WebSocket terminal communication.
- Docker container lifecycle management.
- Per-session terminal execution.
- Audio capture pipeline.
- FIFO-based audio transport.
- Experimental WebRTC integration.

---

## Current Development Status

TUI Cloud is intentionally maintained as an experiment. The following describes the current implementation rather than a production-readiness assessment.

### Implemented

- Native TUI application.
- Browser terminal rendering.
- Dockerized TUI sessions.
- Session lifecycle management.
- Dockerode orchestration.
- WebSocket terminal streaming.
- MPV audio playback inside the container.
- PulseAudio audio capture.
- FFmpeg audio processing.
- FIFO-based audio transport.
- Docker Compose support.

### Experimental / Under Investigation

- Browser-side audio playback.
- Complete WebRTC audio delivery.

### Verified Audio Pipeline

```text
MPV
 |
PulseAudio
 |
FFmpeg
 |
FIFO
 |
Host
 |
Node.js
 |
WebRTC
 |
Browser
```

Audio successfully reaches the host machine, and WebRTC establishes a connection with the browser.

However, complete browser-side audio playback remains under investigation.

---

## Repository Structure

The repository maintains the original TUI and the cloud experiment separately.

```text
sparklines/
│
├── docs/
│   ├── logo.png
│   ├── demo.png
│   └── architecture.png
│
├── experimental/
│   └── tui-cloud/
│       └── ...
│
├── src/
│   └── ...
│
├── package.json
├── docker-compose.yml
└── README.md
```

*The directory structure above is illustrative; refer to the repository for the actual implementation.*

The separation serves a specific purpose:

- The original TUI remains independently usable and distributable.
- TUI Cloud can evolve without introducing unnecessary changes to the stable TUI.
- Experimental infrastructure and browser integration remain isolated.
- Both implementations can share the same underlying application code.

TUI Cloud is not intended to be a separate stable release at this stage.

---

## Running Sparklines TUI

The original terminal application can be installed independently.

### Installation

```bash
npm install -g sparklines-tui
```

### Verify Installation

```bash
sparklines-tui --help
```

### Start

```bash
sparklines-tui
```

### Available Commands

```bash
sparklines-tui --login
sparklines-tui --register
sparklines-tui --help
```

---

## Running the Development Environment

### Clone Repository

```bash
git clone https://github.com/samay15jan/sparklines.git
cd sparklines
```

### Install Dependencies

```bash
npm install
```

### Start TUI Development

```bash
npm run dev
```

---

## Running TUI Cloud

**TUI Cloud is experimental.** Its development environment and dependencies are maintained separately from the standalone TUI wherever possible.

The cloud implementation uses Docker to launch isolated sessions and expose them through a browser.

### Docker

Build the container images:

```bash
docker compose build
```

Start the environment:

```bash
docker compose up
```

Stop the environment:

```bash
docker compose down
```

Refer to the configuration and documentation inside `experimental/` for the current TUI Cloud setup and implementation details.

---

## Project Evolution

### V1 — Sparklines TUI

A terminal-based music streaming client built using React Ink.

The original goal was to bring a complete music playback experience into the command line.

### V2 — Sparklines TUI Cloud (Experimental)

An attempt to extend the terminal application beyond the local machine.

This introduced:

- Docker containerization.
- Isolated application sessions.
- Remote terminal streaming.
- Browser-based interaction.
- Audio capture and transport.
- WebRTC experimentation.

### Future Exploration

- Complete browser audio playback.
- Shared listening sessions.
- Playlist synchronization.
- Further improvements to session management.

These are exploratory directions rather than committed production features.

---

## Blog Posts

### How My Terminal Music Player Accidentally Became a Cloud Platform

An account of how an ordinary terminal music player evolved into an experiment involving Docker, WebSockets, containerized sessions, and WebRTC.

[Read on Medium](https://medium.com/@samay15jan/how-my-terminal-music-player-accidentally-became-a-cloud-platform-d1aa46d0cb86)

### How I Built a TUI Without Leaving the Terminal

A look at building the original terminal interface and working with React Ink.

[Read on Medium](https://medium.com/@samay15jan/how-i-built-a-tui-without-leaving-the-terminal-95958c5d4a7c)

---

## Contributing

Contributions are welcome.

### Setup

```bash
git clone https://github.com/samay15jan/sparklines.git
cd sparklines
npm install
npm run dev
```

### Workflow

1. Fork the repository.
2. Create a feature branch.
3. Commit your changes.
4. Open a Pull Request.

Please keep the distinction between the stable TUI and experimental TUI Cloud in mind when contributing.

---

## Demo

[![TUI Demo](https://asciinema.org/a/696484.svg)](https://asciinema.org/a/696484)

---

## License

MIT License.

---

## Author

**Samay Kumar**

- GitHub: [samay15jan](https://github.com/samay15jan)
- Website: [samay15jan.com](https://samay15jan.com)

---

> Building unusual systems is often more interesting than building useful ones.