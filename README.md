# QiQi Private Media Hub

Windows desktop prototype built with Electron, React and TypeScript.

## Development
Requires Node.js 22 and npm for contributors:
```bash
npm install
npm run dev
npm run typecheck
npm run dist
```

## GitHub Actions
Every push to `main` builds a Windows x64 NSIS installer. Download the EXE from the successful workflow run under **Artifacts**. End users do not need Node.js or npm.

## Prototype scope
Local media import and folder linking, image/GIF/video preview, persistent library state, tags, favorites, collections, search and sorting. EPUB and comic files are catalogued, but integrated readers are not implemented yet.

## Security
This prototype is not an encrypted vault. Imported media is copied in plaintext to the app data directory. Linked media stays in its original location. Do not rely on the PIN placeholder or this prototype to protect private content.
