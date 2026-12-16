<p align="center"><img src="https://socialify.git.ci/samay15jan/sparklines/image?description=1&amp;font=Rokkitt&amp;forks=1&amp;issues=1&amp;logo=https%3A%2F%2Fres.cloudinary.com%2Fsparklines%2Fimage%2Fupload%2Fc_fill%2Ch_500%2Cw_500%2Ftdliiyx6ibcsnnsijgmj%3F_a%3DBAMHUyXw0&amp;name=1&amp;owner=1&amp;pattern=Charlie%20Brown&amp;pulls=1&amp;stargazers=1&amp;theme=Auto" alt="Sparklines project banner"></p>

<p align="center">
  <img src="https://res.cloudinary.com/sparklines/image/upload/mpf8cdmodwndfimt8ev7?_a=BAMHUyXw0" alt="Sparklines screenshot" width="250">
  <img src="https://res.cloudinary.com/sparklines/image/upload/fu3c76waegt41shqeb1y?_a=BAMHUyXw0" alt="Sparklines screenshot" width="250">
  <img src="https://res.cloudinary.com/sparklines/image/upload/xyysqd0uw6cu08zz2zhk?_a=BAMHUyXw0" alt="Sparklines screenshot" width="250">
</p>

<p align="center"><a href="https://asciinema.org/a/696484"><img src="tui/assets/demo.png" alt="Sparklines TUI demo" width="500"></a></p>

# Sparklines

Music discovery and playback for the web and terminal.

## Live services

| Service | URL |
| --- | --- |
| Web app | [sparklines.samay15jan.com](https://sparklines.samay15jan.com) |
| Documentation | [sparklines.samay15jan.com/docs](https://sparklines.samay15jan.com/docs) |
| Backend API | [sparklines.samay15jan.com/api](https://sparklines.samay15jan.com/api) |

## Features

- Discover and search songs, albums, artists, and playlists.
- Play music, manage queues, and view lyrics.
- Create playlists and manage your profile.
- Use the web app or terminal interface (TUI).

## Installation

### Terminal app (TUI)

#### Linux / macOS

```bash
curl -fsSL https://sparklines.samay15jan.com/install.sh | bash
```

#### Windows (Command Prompt)

```cmd
curl -fsSL https://sparklines.samay15jan.com/install.bat -o "%TEMP%\sparklines-install.bat" && "%TEMP%\sparklines-install.bat"
```

After installation, run `sparklines-tui -h` to see the help menu. The TUI requires [mpv](https://mpv.io) for audio playback.

### Web app

Open the [Sparklines web app](https://sparklines.samay15jan.com) over HTTPS. On Android, choose **Install app** in Chrome. On iPhone or iPad, choose **Share → Add to Home Screen** in Safari. The app shell can launch offline, but account, API, and streaming features require a network connection.

## Self-host with Docker Compose

The root Compose file runs the frontend, backend API, and MongoDB. The frontend serves the web app and proxies `/api/...` requests to the backend. MongoDB stays on the private Compose network.

1. Copy `.env.example` to `.env` and fill in the required credentials. Use alphanumeric MongoDB usernames and passwords because they are embedded in the connection string. Keep `.env` private. Cloudinary values are optional and only needed for profile image uploads.
2. Install Docker Engine and the Docker Compose plugin, then start the services:

   ```sh
   docker compose up -d
   ```

3. Open `http://SERVER_IP:8080` (or the port set by `FRONTEND_PORT`). Configure your firewall and reverse proxy to expose the frontend over HTTPS.

Useful commands:

```sh
docker compose ps
docker compose logs -f backend frontend mongodb
docker compose down
```

`docker compose down` keeps database data in the `mongodb_data` volume. Do not use `-v` unless you intend to delete that data. The database initialization script runs only when MongoDB initializes an empty data directory.

## Development

### Web frontend

```bash
git clone https://github.com/samay15jan/sparklines.git
cd sparklines/frontend
npm install
npm run dev
```

Vite serves the frontend at `http://localhost:5173`. Its `/api` proxy expects the backend at `http://localhost:3000`; start the backend separately using [`backend/README.md`](backend/README.md).

### Build the TUI from source

```bash
git clone https://github.com/samay15jan/sparklines.git
cd sparklines/tui
npm install
npm run build
node dist/cli.js -h
```

## Built with

- **Web:** React, Tailwind CSS, React Query
- **TUI:** React, Ink, and Ink UI

## License

This project is licensed under the MIT License.

## Contributing

Fork the repository, create a branch, and submit a pull request.
