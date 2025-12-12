/**
 * ElevenLabs Extension Background Script
 * Listens for RPC calls and delegates custom effects to content script
 */

// Custom functions this extension handles
var CUSTOM_FUNCTIONS = ['rotate_page'];

// Listen for RPC broadcast messages
browser.runtime.onMessage.addListener(function(message, sender) {
  if (!message || message.type !== 'rpc_call') return;
  if (CUSTOM_FUNCTIONS.indexOf(message.method) === -1) return;

  console.log('[ElevenLabs] Handling: ' + message.method);

  // Forward to content script
  browser.tabs.sendMessage(null, {
    type: 'execute_effect',
    method: message.method,
    params: message.parameters || {},
    unique_id: message.unique_id
  });
});

// Open popup on load
browser.browserAction.openPopup().catch(function() {});
console.log('[ElevenLabs] Extension loaded, handling:', CUSTOM_FUNCTIONS);
