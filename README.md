# Heirloom Continuity — interactive demo v0.1

Public demonstration: https://urnanabhaya-alt.github.io/heirloom-continuity-demo/

Fictional Project Lantern records only.

Open `index.html` in a modern browser, or serve the folder via static HTTPS hosting. No build process, account, server-side code, external dependencies or network calls are needed. The demo uses the browser Web Crypto API; some browser configurations require HTTPS or localhost.

## Reproduce
1. Verify: expect PASS, 3/3.
2. Alter a record: expect FAIL, 2/3, chapter changed (same-length edit).
3. Remove a record: expect FAIL, 1/3, handoff missing.
4. Restore sample: expect PASS, 3/3.
5. Download archive and compare the manifest digests with SHA-256 over UTF-8 record contents.

The manifest is a fixed bundled reference; the demonstration detects difference from it, not authenticity or completeness. The restore action reloads the original fixture. This is not the production Continuity browser, not a full restoration system, and not a security certification. It does not connect to private Heirloom infrastructure.

Authorship: Nathan Stewart; AI-assisted implementation. License selection remains pending Nathan's approval. Do not publish the private checkpoint or other private project records with this demo.
