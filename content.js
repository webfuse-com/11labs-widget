/**
 * ElevenLabs Extension Content Script
 * Custom visual effects for voice agent interactions
 */

console.log('[ElevenLabs] Content script loaded');

// Wires/circuit image for the back of the page
var BACK_IMAGE_URL = 'https://images.unsplash.com/photo-1683322499436-f4383dd59f5a?q=80&w=4507&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D';

/**
 * Rotate the page with an animated CSS effect
 * Shows a "wires" image on the back of the page during rotation
 */
function rotatePage(params) {
  var duration = params.duration || 3000;
  var degrees = params.degrees || 360;
  var direction = params.direction || 'clockwise';
  var rotationDegrees = direction === 'counterclockwise' ? -degrees : degrees;
  var halfRotation = rotationDegrees / 2;

  // Create a container for the 3D flip effect
  var container = document.createElement('div');
  container.id = '__elevenlabs_flip_container';
  container.style.cssText =
    'position: fixed;' +
    'top: 0; left: 0;' +
    'width: 100vw; height: 100vh;' +
    'z-index: 999999;' +
    'pointer-events: none;' +
    'perspective: 1200px;';

  // Create the backface element with wires image
  // Black background as fallback, blue-purple gradient for empty areas
  var backface = document.createElement('div');
  backface.id = '__elevenlabs_backface';
  backface.style.cssText =
    'position: absolute;' +
    'top: 0; left: 0;' +
    'width: 100%; height: 100%;' +
    'background: linear-gradient(135deg, #1a1a2e 0%, #16213e 25%, #0f3460 50%, #533483 75%, #e94560 100%);' +
    'backface-visibility: hidden;' +
    'transform: rotateY(180deg);';

  // Create inner div for the wires image (on top of gradient)
  var wiresImage = document.createElement('div');
  wiresImage.style.cssText =
    'position: absolute;' +
    'top: 0; left: 0;' +
    'width: 100%; height: 100%;' +
    'background-color: #000;' +
    'background-image: url(' + BACK_IMAGE_URL + ');' +
    'background-size: cover;' +
    'background-position: center;';

  backface.appendChild(wiresImage);

  container.appendChild(backface);

  // Inject animation styles
  var style = document.createElement('style');
  style.id = '__elevenlabs_rotate_style';
  style.textContent =
    '@keyframes __elevenlabs_rotate_body {' +
    '  0% { transform: perspective(1200px) rotateY(0deg); }' +
    '  50% { transform: perspective(1200px) rotateY(' + halfRotation + 'deg); }' +
    '  100% { transform: perspective(1200px) rotateY(0deg); }' +
    '}' +
    '@keyframes __elevenlabs_rotate_back {' +
    '  0% { transform: rotateY(180deg); }' +
    '  50% { transform: rotateY(' + (180 + halfRotation) + 'deg); }' +
    '  100% { transform: rotateY(180deg); }' +
    '}' +
    'html.__elevenlabs_rotating {' +
    '  background: linear-gradient(135deg, #1a1a2e 0%, #16213e 25%, #0f3460 50%, #533483 75%, #e94560 100%) !important;' +
    '}' +
    'body.__elevenlabs_rotating {' +
    '  animation: __elevenlabs_rotate_body ' + duration + 'ms ease-in-out !important;' +
    '  transform-origin: center center !important;' +
    '  backface-visibility: hidden !important;' +
    '}' +
    '#__elevenlabs_backface {' +
    '  animation: __elevenlabs_rotate_back ' + duration + 'ms ease-in-out;' +
    '  transform-origin: center center;' +
    '}';

  document.head.appendChild(style);
  document.documentElement.classList.add('__elevenlabs_rotating');
  document.body.classList.add('__elevenlabs_rotating');
  document.documentElement.appendChild(container);

  console.log('[ElevenLabs] Rotating page: ' + rotationDegrees + 'deg over ' + duration + 'ms');

  // Return promise that resolves when animation completes
  return new Promise(function(resolve) {
    setTimeout(function() {
      document.documentElement.classList.remove('__elevenlabs_rotating');
      document.body.classList.remove('__elevenlabs_rotating');
      container.remove();
      style.remove();
      console.log('[ElevenLabs] Rotation complete');
      resolve({ success: true, duration: duration, degrees: rotationDegrees });
    }, duration);
  });
}

// Listen for effect requests via DOM event from RPC extension
// The RPC extension's content script dispatches 'webfuse-rpc-execute' events
window.addEventListener('webfuse-rpc-execute', function(event) {
  var detail = event.detail;
  var method = detail.method;
  var params = detail.params;
  var unique_id = detail.unique_id;
  var rpc_config = detail.rpc_config;

  // Only handle methods we know about
  if (method !== 'rotate_page') {
    return;
  }

  console.log('[ElevenLabs] Executing: ' + method);

  (function() {
    var executeEffect = function() {
      if (method === 'rotate_page') {
        return rotatePage(params || {});
      } else {
        return Promise.reject(new Error('Unknown effect: ' + method));
      }
    };

    // Post result via DOM event - RPC extension will forward to background script
    // This avoids CORS issues since background scripts don't go through the proxy
    var postResult = function(result) {
      console.log('[ElevenLabs] Posting result via DOM event');
      window.dispatchEvent(new CustomEvent('webfuse-rpc-result', {
        detail: {
          unique_id: unique_id,
          status: 'success',
          result: result,
          rpc_config: rpc_config
        }
      }));
    };

    var postError = function(errorMsg) {
      console.log('[ElevenLabs] Posting error via DOM event');
      window.dispatchEvent(new CustomEvent('webfuse-rpc-result', {
        detail: {
          unique_id: unique_id,
          status: 'error',
          error: errorMsg,
          rpc_config: rpc_config
        }
      }));
    };

    executeEffect()
      .then(function(result) {
        console.log('[ElevenLabs] Effect complete');
        postResult(result);
      })
      .catch(function(error) {
        console.error('[ElevenLabs] Effect error:', error);
        postError(error.message);
      });
  })();
});
