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

  // Create the backface element with wires image
  var backface = document.createElement('div');
  backface.id = '__elevenlabs_backface';
  backface.style.cssText =
    'position: fixed;' +
    'top: 0; left: 0; right: 0; bottom: 0;' +
    'width: 100vw; height: 100vh;' +
    'background-image: url(' + BACK_IMAGE_URL + ');' +
    'background-size: cover;' +
    'background-position: center;' +
    'z-index: 999999;' +
    'pointer-events: none;' +
    'backface-visibility: hidden;' +
    'transform: rotateY(180deg);';

  // Inject animation styles
  var style = document.createElement('style');
  style.id = '__elevenlabs_rotate_style';
  style.textContent =
    '@keyframes __elevenlabs_rotate_front {' +
    '  0% { transform: perspective(1200px) rotateY(0deg); }' +
    '  50% { transform: perspective(1200px) rotateY(' + halfRotation + 'deg); }' +
    '  100% { transform: perspective(1200px) rotateY(0deg); }' +
    '}' +
    '@keyframes __elevenlabs_rotate_back {' +
    '  0% { transform: perspective(1200px) rotateY(180deg); }' +
    '  50% { transform: perspective(1200px) rotateY(' + (180 + halfRotation) + 'deg); }' +
    '  100% { transform: perspective(1200px) rotateY(180deg); }' +
    '}' +
    'html.__elevenlabs_rotating {' +
    '  transform-style: preserve-3d;' +
    '}' +
    'body.__elevenlabs_rotating {' +
    '  animation: __elevenlabs_rotate_front ' + duration + 'ms ease-in-out;' +
    '  transform-origin: center center;' +
    '  backface-visibility: hidden;' +
    '}' +
    '#__elevenlabs_backface {' +
    '  animation: __elevenlabs_rotate_back ' + duration + 'ms ease-in-out;' +
    '  transform-origin: center center;' +
    '}';

  document.head.appendChild(style);
  document.body.parentElement.classList.add('__elevenlabs_rotating');
  document.body.classList.add('__elevenlabs_rotating');
  document.body.appendChild(backface);

  console.log('[ElevenLabs] Rotating page: ' + rotationDegrees + 'deg over ' + duration + 'ms');

  // Return promise that resolves when animation completes
  return new Promise(function(resolve) {
    setTimeout(function() {
      document.body.parentElement.classList.remove('__elevenlabs_rotating');
      document.body.classList.remove('__elevenlabs_rotating');
      backface.remove();
      style.remove();
      console.log('[ElevenLabs] Rotation complete');
      resolve({ success: true, duration: duration, degrees: rotationDegrees });
    }, duration);
  });
}

// Listen for effect requests from background script
browser.runtime.onMessage.addListener(function(message, sender) {
  if (message.type !== 'execute_effect') return false;

  var method = message.method;
  var params = message.params;
  var unique_id = message.unique_id;

  console.log('[ElevenLabs] Executing: ' + method);

  (function() {
    var executeEffect = function() {
      if (method === 'rotate_page') {
        return rotatePage(params || {});
      } else {
        return Promise.reject(new Error('Unknown effect: ' + method));
      }
    };

    executeEffect()
      .then(function(result) {
        return window.webfuseRpc.postResult(unique_id, result);
      })
      .catch(function(error) {
        console.error('[ElevenLabs] Effect error:', error);
        return window.webfuseRpc.postError(unique_id, error.message);
      });
  })();

  return false;
});
