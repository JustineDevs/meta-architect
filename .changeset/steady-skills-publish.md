---
"@jstn-sdk/ma": patch
---

### Fixed

- Added byte-accurate `size` metadata to every generated MCP Skills resource so ChatGPT and other Skills-capable clients can validate and read the embedded skill bundle.
- Switched Changesets publishing to npm trusted publishing with GitHub Actions OIDC and provenance instead of an OTP-blocked long-lived npm token.
