---
"originalvoices": minor
"@originalvoices/cli": minor
"@originalvoices/ai-sdk": minor
"@originalvoices/mcp-server": minor
---

Show Twins images, videos and PDFs with a question, by public `https://` URL.

- SDK: types regenerated from the current API spec, so a question takes `media: [{ uri, mediaType, label? }]`.
- CLI: `ov ask --media <url>` (or `--media label=url`), repeatable.
- AI SDK and MCP server: `media` on the object form of a question.
