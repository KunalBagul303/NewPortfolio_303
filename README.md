# Kunal Bagul | Web development portfolio

A responsive personal portfolio built with HTML, CSS and vanilla JavaScript. The site includes six projects, two internships, education, certification, technical skills and contact information. All images and fonts are local.

## Run locally

Open `index.html` in a modern browser or use Node.js 20.13+ for the local server.

```sh
git clone https://github.com/KunalBagul303/NewPortfolio_303.git
cd NewPortfolio_303
npm run dev
```

Open [http://127.0.0.1:5173](http://127.0.0.1:5173). No package installation or API keys are needed. `npm start` runs the same server.

## Test and deploy

- `npm test` checks the JavaScript syntax, local resources, URL format, section targets and project counts.
- `npm run build` copies the static website into `dist/`.
- `npm run preview` serves that build. Stop the development server first if it is using the same port.
- For Vercel or another static host, select the project root, set the build command to `npm run build` and the output directory to `dist`. The relative URLs also work under a GitHub Pages subpath.

## Update the portfolio

- Edit `index.html` for content and destination links. Project cards use `data-category="full"` or `data-category="front"`. Adjust the count assertions in `tools.mjs` when adding projects or jobs.
- Change theme colours and breakpoints in `styles.css`. The portrait uses a custom SVG clipping path for the current photo.
- `app.js` handles navigation, theme persistence, filters, the sample gallery, email copying and creating a draft in the visitor’s email client. The contact form does not transmit, log or store messages.
- Wanderlust uses an interactive three-listing sample based on the project's [seed data](https://github.com/KunalBagul303/WANDERLUST/blob/main/init/data.js). Its source link opens the complete project. The other five demos open their respective deployments.
- Resume and certificate links open the shared Google Drive documents.

## Assets

Portraits and project artwork come from [portfolio-assets](https://github.com/KunalBagul303/portfolio-assets). DM Sans, Space Grotesk and Caveat are bundled with their SIL Open Font Licenses in `assets/fonts/`. Product names and marks belong to their respective owners. The clone projects are learning exercises.
