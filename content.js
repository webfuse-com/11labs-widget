/**
 * ElevenLabs Extension Content Script
 * Custom visual effects for voice agent interactions
 */

console.log('[ElevenLabs] Content script loaded');

/**
 * Rotate the page with an animated CSS effect
 */
function rotatePage(params) {
  var duration = params.duration || 3000;
  var degrees = params.degrees || 360;
  var direction = params.direction || 'clockwise';
  var rotationDegrees = direction === 'counterclockwise' ? -degrees : degrees;
  var halfRotation = rotationDegrees / 2;

  // Inject animation styles
  var style = document.createElement('style');
  style.id = '__elevenlabs_rotate_style';
  style.textContent =
    '@keyframes __elevenlabs_rotate {' +
    '  0% { transform: perspective(1000px) rotateY(0deg); }' +
    '  50% { transform: perspective(1000px) rotateY(' + halfRotation + 'deg); }' +
    '  100% { transform: perspective(1000px) rotateY(0deg); }' +
    '}' +
    'body.__elevenlabs_rotating {' +
    '  animation: __elevenlabs_rotate ' + duration + 'ms ease-in-out;' +
    '  transform-origin: center center;' +
    '}';

  document.head.appendChild(style);
  document.body.classList.add('__elevenlabs_rotating');

  console.log('[ElevenLabs] Rotating page: ' + rotationDegrees + 'deg over ' + duration + 'ms');

  // Return promise that resolves when animation completes
  return new Promise(function(resolve) {
    setTimeout(function() {
      document.body.classList.remove('__elevenlabs_rotating');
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
