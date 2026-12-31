# QiQi Private Media Hub

A Windows desktop media library built with Electron, React and TypeScript.

## Download the Windows app

You do **not** need Node.js, npm, Git or a development environment to run a released installer.

1. Open the repository's **Actions** tab and select the latest successful `Build and publish Windows installer` run.
2. Download the `QiQi-Private-Media-Hub-Windows-x64` artifact, or open **Releases** and download the `.exe` attached to a versioned release.
3. Run the installer on Windows.

A release is published automatically when a version tag such as `v0.1.0` is pushed. A manual workflow run also creates a downloadable Actions artifact.

## Developer setup (not needed by normal users)

Requirements: Node.js 20.19+ or 22.12+, npm.

```bash
npm install
npm run dev
npm run typecheck
npm run dist
```

## Security status

The current preview's PIN dialog is only a UI placeholder and does not authenticate users. Imported files are copied in plaintext into the app's local data folder; linked files remain in their original locations. Do not treat this preview as a secure vault. Full encryption, key recovery, secure temporary-file handling and tested backups are planned for a later milestone.
