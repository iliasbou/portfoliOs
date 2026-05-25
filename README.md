# Elias Portfolio OS — repaired static build

This build is structured for static hosting. Keep the folders exactly as shipped:

```text
index.html
css/
js/
assets/
```

## Run locally

```bash
python3 -m http.server 8080
```

Open:

```text
http://localhost:8080/
```

Do not open `index.html` directly from the filesystem. ES modules and `fetch()` require an HTTP server.

## Deploy

Upload the full folder contents to the server directory. The code resolves JSON, PDF, icon, and wallpaper URLs from the application root at runtime, so deployment under a subfolder such as `/portfolio/` does not require code changes.
