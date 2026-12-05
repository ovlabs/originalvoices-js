# OriginalVoices CLI

[![npm version](https://img.shields.io/npm/v/@originalvoices/cli.svg)](https://www.npmjs.com/package/@originalvoices/cli)

Command-line interface for the [OriginalVoices API](https://originalvoices.ai) — ask questions to Digital Twins, manage audiences, and ask your studies from your terminal.

## Installation

```bash
npm install -g @originalvoices/cli
```

Or run directly with npx:

```bash
npx @originalvoices/cli ask "What matters most when buying coffee?" --audience "coffee drinkers aged 20-40"
```

Requires Node.js 18+.

## Authentication

```bash
# Interactive login
ov auth login

# Or pass your key directly
ov auth login --key ov_live_abc123

# Use an environment variable (for CI/scripting)
export OV_API_KEY=ov_live_abc123

# Check auth status
ov auth status

# Remove stored key
ov auth logout
```

Your API key is stored at `~/.ov/config.json`. The `OV_API_KEY` environment variable takes priority over the config file.

## Usage

### Ask questions

Ask open-ended questions to an audience:

```bash
ov ask "What factors influence your decision to try a new skincare product?" \
  --audience "women aged 25-45 in the US"
```

Ask multiple questions at once:

```bash
ov ask "What do you look for in a coffee brand?" "How often do you try new brands?" \
  --audience "coffee drinkers aged 20-40"
```

Ask a saved audience by ID:

```bash
ov ask "What would make you switch banks?" --audience-id 550e8400-e29b-41d4-a716-446655440000
```

Ask a multiple choice question:

```bash
ov ask "Which social media platform do you use most?" \
  --audience "Gen Z men 18-25" \
  --type choices \
  --choices "Instagram,TikTok,YouTube,X,Facebook"
```

Ask a study's participants, optionally narrowed with a filter:

```bash
ov ask "What would make you order more often?" \
  --study 550e8400-e29b-41d4-a716-446655440000 \
  --filter "said price was the main barrier"
```

With `--type choices`, every question gets the same options. Add `--multiple-choice` to allow several picks.

Show Twins an image, video or PDF with your questions:

```bash
ov ask "Which pack would you pick up first?" \
  --audience "UK, 18-30, fitness enthusiasts" \
  --type choices --choices "A,B" \
  --media "A=https://cdn.example.com/packs/a.png" \
  --media "B=https://cdn.example.com/packs/b.png"
```

`--media` takes a public `https://` URL ending in `.png`, `.jpg`, `.jpeg`, `.webp`, `.mp4` or `.pdf`, up to 15 MB. Keep videos to 90 seconds or less. Write `label=url` to give the file a name Twins see, and repeat the flag for more files (up to 4). Every question gets the same files. Local files aren't supported: host the file first.

Control how many Twins answer:

```bash
ov ask "How do you discover new music?" \
  --audience "millennials in urban areas" \
  --sample-size 50
```

`--sample-size` takes a number, or `low` (10), `medium` (25), `high` (50) or `very_high` (100). A described audience asks 25 by default.

### Manage audiences

```bash
# List saved audiences
ov audiences list

# Create a new audience
ov audiences create --title "Health-conscious millennials" --prompt "Health-conscious adults aged 25-40"

# Update an audience title
ov audiences update <id> --title "New title"

# Delete an audience
ov audiences delete <id>
```

### List studies

```bash
ov studies list
```

Use a study's ID with `ov ask --study`.

## JSON output

Use the `--json` flag to get raw JSON output, useful for scripting and piping:

```bash
ov ask "What do you think about electric cars?" --audience "car owners 30-50" --json

ov audiences list --json | jq '.[].title'
```

## Configuration

| Source | Priority |
|--------|----------|
| `--api-key` flag | Highest |
| `OV_API_KEY` env var | Medium |
| `~/.ov/config.json` | Lowest |

Set a custom API base URL:

```bash
ov auth login --base-url https://your-api-url.com
```

Or via environment variable:

```bash
export OV_BASE_URL=https://your-api-url.com
```
