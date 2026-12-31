# QiQi Private Media Hub

Windows desktop media library built with Electron, React and TypeScript.

## Development
Requirements: Node.js 20.19+ or 22.12+, npm.

```bash
npm install
npm run dev
```

## Checks and Windows installer

```bash
npm run typecheck
npm run build
npm run dist
```

## Current preview limitations
The PIN dialog is a UI placeholder, not authentication. Imported files are copied in plaintext into the app's local data folder. Linked files stay at their original paths. Do not treat this preview as a secure vault. Full encryption, key recovery, secure temporary-file handling and tested backups are planned for a later milestone.
