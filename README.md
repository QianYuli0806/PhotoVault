# PhotoVault

PhotoVault is a local web app for organizing photographs. It supports photo uploads, EXIF metadata, a searchable gallery, a map of geotagged photos, scheduled publishing, and an administrator statistics dashboard.

## Run locally

Install Python 3.10 or later. On a fresh copy, open Terminal in this directory and run the following commands. Enter your own password with at least 12 characters when prompted. The credentials are used to create the local `admin` account.

```zsh
read -s "PHOTOVAULT_ADMIN_PASSWORD?New local admin password: "
echo
PHOTOVAULT_ADMIN_PASSWORD="$PHOTOVAULT_ADMIN_PASSWORD" python3 server.py
```

Open [PhotoVault](http://127.0.0.1:8000/) in your browser. On later runs with the same database, start with `python3 server.py`. Press Ctrl+C to stop the server.

The server binds to the local computer. It creates the SQLite database and uploaded-image storage on first launch, and the browser loads map, chart, and EXIF libraries from public CDNs.

## Source

| File | Role |
| --- | --- |
| `index.html` and `style.css` | Page structure and layout |
| `app.js` | Gallery, metadata extraction, filtering, and account interactions |
| `server.py` | HTTP API, authentication, SQLite, and scheduled publishing |
| `tests/` | Acceptance and stress checks |

Run the Python checks with `python3 -m unittest discover -s tests -v`. Run the client checks with `node tests/test_client.cjs` using Node.js 20 or later.
