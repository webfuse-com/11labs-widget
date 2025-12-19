# ElevenLabs Voice Agent Extension

A Webfuse extension that integrates ElevenLabs Conversational AI voice agents with browser automation capabilities.

## Overview

This extension embeds an ElevenLabs voice widget that can control browser sessions via the Webfuse RPC system. The AI voice agent can execute browser automation commands like navigation, clicking, and custom visual effects.

## Features

- **Voice-controlled browser automation** - Speak commands to control the browser
- **Custom visual effects** - Includes a `rotate_page` effect that flips the page with a 3D animation
- **Session-aware** - Automatically passes the Webfuse session ID to the voice agent
- **Floating widget** - Positions in the bottom-right corner with transparent background

## Files

| File | Description |
|------|-------------|
| `manifest.json` | Webfuse extension manifest with RPC tool declarations |
| `content.js` | Registers custom RPC functions (e.g., `rotate_page`) |
| `background.js` | Service worker that opens the popup on load |
| `popup.html` | Embeds the ElevenLabs Conversational AI widget |

## Custom RPC Functions

### `rotate_page`

Rotates the page with a 3D flip animation, revealing a "server rack" backface with tiled Webfuse branding.

**Parameters:**
- `duration` (number, optional): Animation duration in ms (default: 3000)
- `degrees` (number, optional): Rotation degrees (default: 360)
- `direction` (string, optional): `"clockwise"` or `"counterclockwise"` (default: `"clockwise"`)

**Example:**
```javascript
await session.call("rotate_page", { duration: 2000, direction: "clockwise" });
```

## Configuration

The extension connects to an ElevenLabs agent configured with:
- **Agent ID**: `agent_7301kbys9bt4ed2ax6exjyqw5eq6`
- **MCP Server**: `https://rpc.webfuse.com/mcp?space_id=1479`

The voice agent has access to all standard Webfuse RPC tools plus the custom `rotate_page` function.

## Installation

1. Upload this extension to your Webfuse space
2. Configure the ElevenLabs agent with the MCP server URL
3. Start a session - the voice widget will appear automatically

## How It Works

```
User speaks → ElevenLabs Agent → MCP Protocol → RPC Service → Centrifugo → Browser Extension → DOM
```

1. User speaks a command to the ElevenLabs widget
2. The AI agent interprets the command and calls the appropriate MCP tool
3. The RPC service routes the call via Centrifugo to the browser
4. The RPC extension (or this extension's custom functions) executes the command
5. Results are returned to the voice agent for spoken feedback

## Development

To add more custom functions:

1. Define the function in `content.js`:
```javascript
function myCustomFunction(params) {
  // Your implementation
  return { success: true };
}
```

2. Register it with the RPC system:
```javascript
waitForRpc().then(function() {
  window.webfuse.rpc.register('my_custom_function', myCustomFunction);
});
```

3. Declare it in `manifest.json` under `env.RPC_TOOLS`:
```json
{
  "key": "RPC_TOOLS",
  "value": [
    {"name": "my_custom_function", "description": "Description for the AI agent"}
  ]
}
```

## Requirements

- Webfuse session with RPC extension installed
- ElevenLabs API key (configured in the agent)
- Space configured with appropriate API key for MCP access
