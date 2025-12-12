/**
 * ElevenLabs Extension Background Script
 * Listens for RPC calls via Webfuse session broadcast and delegates custom effects to content script
 */

// Custom functions this extension handles
var CUSTOM_FUNCTIONS = ['rotate_page'];

// Listen for Webfuse session broadcast messages (NOT browser.runtime.onMessage)
browser.webfuseSession.on.addListener(function(message, sender) {
  // Unwrap the message - Webfuse wraps it in a "message" property
  var unwrapped = (message && message.message) ? message.message : message;

  if (!unwrapped || unwrapped.type !== 'rpc_call') return;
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
