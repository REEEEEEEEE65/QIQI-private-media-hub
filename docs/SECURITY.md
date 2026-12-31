# Security status

This is an early development scaffold, not a secure vault.

- The PIN dialog is a UI placeholder, not authentication.
- Imported files are copied in plaintext into Electron's userData folder.
- Linked files remain at their original locations.
- Do not use this preview to protect sensitive media.
- Renderer Node.js access is disabled; privileged operations go through a small preload API.
- Future vault design requires a threat model, authenticated encryption, key lifecycle/recovery, backup tests and careful plaintext/temp-file handling.
