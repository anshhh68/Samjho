Static files served as-is.

- icons/: app and home-screen icons (the स seal). Made once; committed.
- sw.js: the offline shell (service worker). It never caches /api/ requests.
- tesseract/ and pdfjs/ are copied here from node_modules on every npm install (frontend/reading/copy-reader-files.mjs). Don't edit them; they are git-ignored.
