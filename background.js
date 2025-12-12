/**
 * ElevenLabs Extension Background Script
 * Listens for RPC calls via Webfuse session broadcast and delegates custom effects to content script
 */

// Custom functions this extension handles
var CUSTOM_FUNCTIONS = ['rotate_page'];

/**
 * Validate message structure for security
 */
function isValidRpcMessage(message) {
  // Must be an object
  if (!message || typeof message !== 'object') {
    console.warn('[ElevenLabs] Rejected: message is not an object');
    return false;
  }

  // Must be an rpc_call
  if (message.type !== 'rpc_call') {
    return false; // Not for us, ignore silently
  }

  // Validate unique_id
  if (!message.unique_id || typeof message.unique_id !== 'string') {
    console.warn('[ElevenLabs] Rejected: missing valid unique_id');
    return false;
  }

  // Validate method
  if (!message.method || typeof message.method !== 'string') {
    console.warn('[ElevenLabs] Rejected: missing valid method');
    return false;
  }

  // Validate method name format (alphanumeric + underscores)
  if (!/^[a-zA-Z_][a-zA-Z0-9_]*$/.test(message.method)) {
    console.warn('[ElevenLabs] Rejected: invalid method name format');
    return false;
  }

  // Validate parameters if present
  if (message.parameters !== undefined && typeof message.parameters !== 'object') {
    console.warn('[ElevenLabs] Rejected: parameters must be an object');
    return false;
  }

  return true;
}

// Listen for Webfuse session broadcast messages (NOT browser.runtime.onMessage)
browser.webfuseSession.on.addListener(function(message, sender) {
  // Unwrap the message - Webfuse wraps it in a "message" property
  var unwrapped = (message && message.message) ? message.message : message;

  // Validate message structure
  if (!isValidRpcMessage(unwrapped)) return;

  // Only handle our custom functions
  if (CUSTOM_FUNCTIONS.indexOf(unwrapped.method) === -1) return;

  console.log('[ElevenLabs] Handling: ' + unwrapped.method);

  // Forward to content script
  browser.tabs.sendMessage(null, {
    type: 'execute_effect',
    method: unwrapped.method,
    params: unwrapped.parameters || {},
    unique_id: unwrapped.unique_id
  });
});

// Open popup on load
browser.browserAction.openPopup().catch(function() {});
console.log('[ElevenLabs] Extension loaded, handling:', CUSTOM_FUNCTIONS);
