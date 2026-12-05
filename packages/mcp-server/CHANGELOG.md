# @originalvoices/mcp-server

## 2.1.0

### Minor Changes

- 9cffca0: Show Twins images, videos and PDFs with a question, by public `https://` URL.
  
  - SDK: types regenerated from the current API spec, so a question takes `media: [{ uri, mediaType, label? }]`.
  - CLI: `ov ask --media <url>` (or `--media label=url`), repeatable.
  - AI SDK and MCP server: `media` on the object form of a question.

### Patch Changes

- Updated dependencies [9cffca0]
  - originalvoices@1.1.0
