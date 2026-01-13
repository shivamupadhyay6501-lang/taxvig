# Restart Dev Server

The .env.local file is correct but Next.js needs to be restarted to pick up the environment variables.

## Do This:

1. **Stop the dev server**: Press `Ctrl+C` in terminal
2. **Start again**: `npm run dev`
3. **Refresh browser**: http://localhost:3000

That's it! The DATABASE_URL will be loaded and everything will work.

## Why This Happens:

Next.js only reads .env files when the server starts. If you add/change env variables while the server is running, you must restart it.

**Just restart the server and you're good to go!** 🚀
