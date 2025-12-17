/**
 * ElevenLabs Extension Content Script
 * Custom visual effects for voice agent interactions
 *
 * Uses window.webfuse.rpc.register() API from the RPC extension
 */

console.log('[ElevenLabs] Content script loaded');

// Create tiled "webfuse" SVG pattern - white text for server rack look (loads instantly)
function createWebfusePattern() {
  var svg = '<svg xmlns="http://www.w3.org/2000/svg" width="70" height="30">' +
    '<text x="35" y="18" text-anchor="middle" font-family="Arial, sans-serif" font-size="10" font-weight="bold" fill="rgba(255,255,255,0.12)" transform="rotate(-15, 35, 15)">webfuse</text>' +
    '</svg>';
  return 'url("data:image/svg+xml,' + encodeURIComponent(svg) + '")';
}

/**
 * Wait for the RPC extension to initialize
 */
function waitForRpc() {
  return new Promise(function(resolve) {
    if (window.webfuse && window.webfuse.rpc && window.webfuse.rpc.register) {
      return resolve();
    }
    var check = setInterval(function() {
      if (window.webfuse && window.webfuse.rpc && window.webfuse.rpc.register) {
        clearInterval(check);
        resolve();
      }
    }, 100);
  });
}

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

  // Create the backface element - dark server rack look
  var backface = document.createElement('div');
  backface.id = '__elevenlabs_backface';
  backface.style.cssText =
    'position: absolute;' +
    'top: 0; left: 0;' +
    'width: 100%; height: 100%;' +
    'background: linear-gradient(180deg, #0a0a0a 0%, #1a1a1a 50%, #0d0d0d 100%);' +
    'backface-visibility: hidden;' +
    'transform: rotateY(180deg);';

  // Create tiled webfuse logo pattern overlay (white on dark)
  var patternOverlay = document.createElement('div');
  patternOverlay.style.cssText =
    'position: absolute;' +
    'top: 0; left: 0;' +
    'width: 100%; height: 100%;' +
    'background-image: ' + createWebfusePattern() + ';' +
    'background-repeat: repeat;';

  backface.appendChild(patternOverlay);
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

// Register the rotate_page function when RPC extension is ready
waitForRpc().then(function() {
  window.webfuse.rpc.register('rotate_page', rotatePage);
  console.log('[ElevenLabs] rotate_page registered via window.webfuse.rpc.register()');
});
