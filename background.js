/**
 * ElevenLabs Extension Background Script
 * Handles custom visual effects - RPC calls are forwarded from the RPC extension
 */

// Custom functions this extension handles
var CUSTOM_FUNCTIONS = ['rotate_page'];

console.log('[ElevenLabs] Extension loaded, handling:', CUSTOM_FUNCTIONS);

// Open popup on load
browser.browserAction.openPopup().catch(function() {});
