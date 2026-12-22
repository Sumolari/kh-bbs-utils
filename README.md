# ⚔️ Birth by Sleep melding utility

This web tool helps you meld commands in Kingdom Hearts Birth by Sleep. It is in Spanish and English.

The tool is a static site. It has only HTML, CSS, JavaScript and image files. It does not use code on the server.

## 🧰 Requirements

- Node.js 22.23.4 or later.
- pnpm 12.

If you use Nix, run `nix develop`. This command gives you the correct versions of Node.js and pnpm.

## 💻 Run the tool on your computer

1. Install the dependencies:

   ```bash
   pnpm install
   ```

2. Start the development server:

   ```bash
   pnpm dev
   ```

3. Open http://localhost:4321/es or http://localhost:4321/en.

## 📦 Build the static site

1. Build the site:

   ```bash
   pnpm build
   ```

   The build puts the static files in `dist/`.

2. To examine the build before you deploy it, start the local server:

   ```bash
   pnpm start
   ```

3. Open http://localhost:3010/es.

## 🚀 Deploy the site

Copy the contents of `dist/` to a static web server.

Make sure that the web server does these steps:

- It serves the file of the path. If there is no file, it serves the path with `.html`. For example, the path `/es/terra/inventory` gives the file `dist/es/terra/inventory.html`.
- It sends the path `/` to `/es` or `/en`. The build does not make a `dist/index.html` file.

The names of the files in `dist/_astro/` include a hash of their contents. Thus, the server can keep these files in the cache for a long time.

## 📄 License

MIT. See `LICENSE`.
