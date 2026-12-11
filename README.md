<p align="center"><img src="https://socialify.git.ci/samay15jan/sparklines/image?description=1&amp;font=Rokkitt&amp;forks=1&amp;issues=1&amp;logo=https%3A%2F%2Fres.cloudinary.com%2Fsparklines%2Fimage%2Fupload%2Fc_fill%2Ch_500%2Cw_500%2Ftdliiyx6ibcsnnsijgmj%3F_a%3DBAMHUyXw0&amp;name=1&amp;owner=1&amp;pattern=Charlie%20Brown&amp;pulls=1&amp;stargazers=1&amp;theme=Auto" alt="project-image"></p>

<p align="center">
  <img src="https://res.cloudinary.com/sparklines/image/upload/mpf8cdmodwndfimt8ev7?_a=BAMHUyXw0" 
       style="display: inline-block; margin: 0 2px; border-radius: 10px;" 
       alt="project-screenshot" 
       width="250">
  <img src="https://res.cloudinary.com/sparklines/image/upload/fu3c76waegt41shqeb1y?_a=BAMHUyXw0" 
       style="display: inline-block; margin: 0 2px; border-radius: 10px;" 
       alt="project-screenshot" 
       width="250">
  <img src="https://res.cloudinary.com/sparklines/image/upload/xyysqd0uw6cu08zz2zhk?_a=BAMHUyXw0" 
       style="display: inline-block; margin: 0 2px; border-radius: 10px;" 
       alt="project-screenshot" 
       width="250">
</p>

<a href='https://asciinema.org/a/696484'>
	<p align="center">
  	<img src="tui/assets/demo.png" 
       style="display: inline-block; margin: 0 2px; border-radius: 10px;" 
       alt="project-screenshot" 
       width="500">
	</p>
</a>

<h2>🧐 Features</h2>

Here're some of the project's best features:

- Music Discovery: Browse and search for millions of songs and albums.
- Playlists: Create edit your very own custom playlists.
- High-Quality Audio: Enjoy music in high-quality audio formats.
- User Profiles: Manage your account like a pro.
- Artist Profiles: Explore artist bios discographies and more.
- Many more: Queue, lyrics, Downloads and what not.
- TUI Version Available.

### Deploy with Docker Compose

The root Compose file builds the web frontend and API, and starts MongoDB with a persistent volume.
The frontend serves the app and proxies `/api/...` requests to the backend. MongoDB is available only
on the private Compose network.

1. Copy `.env.example` to `.env` and replace the required credentials. Use alphanumeric MongoDB
   usernames and passwords because the backend connection string embeds them directly. Keep `.env`
   private. For profile image uploads, set the three Cloudinary values.
2. On the server, install Docker Engine and the Docker Compose plugin, then run:

   ```sh
   docker compose up -d --build
   ```

3. Open `http://SERVER_IP:8080` (or the port set in `FRONTEND_PORT`). Configure your server firewall
   and reverse proxy to expose that frontend port over HTTPS.

Useful operations:

```sh
docker compose ps
docker compose logs -f backend frontend mongodb
docker compose down
```

`docker compose down` keeps database data in the `mongodb_data` volume. Do not use `-v` unless you
intend to permanently delete that data. The database user initialization script runs only when
MongoDB initializes an empty data directory.

### Install Sparklines on a device

Serve the app over HTTPS, then open its site on your device. In Android Chrome, choose **Install app**
from the browser menu. On iPhone or iPad, open the site in Safari, tap **Share**, then **Add to Home
Screen**. The app shell and static files are cached for offline launch; account, API, and music
streaming features still need a network connection.

<h2>🛠️ Installation Steps:</h2>

For a full deployment, use the Docker Compose instructions above. They build and connect the frontend, backend, and MongoDB together.

### Web:-

#### Build from source:-

<p>1. Clone the repository</p>

```bash
git clone https://github.com/samay15jan/sparklines && cd sparklines
```

<p>2. Install dependencies:</p>

```bash
npm install
```

<p>3. Run and Enjoy the project</p>

```bash
npm run dev
```

<p>4. Navigate to http://localhost:5173 in your browser to access Sparklines.</p>
  
### TUI:-

#### Npm package:-
[![npm version](https://badge.fury.io/js/sparklines-tui.svg)](https://www.npmjs.com/package/sparklines-tui)

```bash
npm install sparklines-tui -g
```

#### Build from Source :-
<p>1. Clone the repository:</p>

```bash
git clone https://github.com/samay15jan/sparklines
```

<p>2. Install dependencies:</p>

```bash
cd TUI && npm install
```

<p>3. Link the package globally:</p>

```bash
sudo npm install -g sparklines-tui && sudo npm link
```

<p>4. Start the app in development mode:</p>

```bash
npm run dev 
```

<p>5. find help </p>
```bash
sparklines-tui -h
```

<h2>💻 Built with</h2>

Technologies used in the project:

#### Web
- React.js
- Tailwind CSS
- React Query

#### TUI
- React
- Inkjs and Inkjs/ui

<h2>🛡️ License:</h2>

This project is licensed under the MIT License.

### Contributing

Fork the repo, create a branch, and submit a pull request.
