/*
 * Simple password screen for the portfolio.
 *
 * NOTE: this is a courtesy gate, not real security. GitHub Pages has no
 * server-side login, and the files in this repository are public.
 *
 * To change the password, put the SHA-256 hash of the new password in
 * PASSWORD_HASH below. You can get it in a terminal with:
 *   printf 'your-new-password' | shasum -a 256
 */
(function () {
  var PASSWORD_HASH = 'a7389df9baa0a4bd11f60c88654f9c553ab05e80a011f839854bfd1ce660dbd7';
  var STORAGE_KEY = 'portfolio-unlocked';

  function isUnlocked() {
    try { return sessionStorage.getItem(STORAGE_KEY) === PASSWORD_HASH; } catch (e) { return false; }
  }

  if (isUnlocked()) return;

  // Hide the page right away so its content never flashes on screen.
  var hide = document.createElement('style');
  hide.id = 'gate-hide';
  hide.textContent = 'body > *:not(#gate) { display: none !important; }';
  document.head.appendChild(hide);

  function sha256(text) {
    var data = new TextEncoder().encode(text);
    return crypto.subtle.digest('SHA-256', data).then(function (buf) {
      return Array.prototype.map.call(new Uint8Array(buf), function (b) {
        return ('0' + b.toString(16)).slice(-2);
      }).join('');
    });
  }

  function buildGate() {
    var gate = document.createElement('div');
    gate.id = 'gate';
    gate.innerHTML =
      '<style>' +
      '#gate{position:fixed;inset:0;z-index:99999;display:flex;align-items:center;justify-content:center;' +
      'background:#f5f5f5;font-family:Poppins,sans-serif;padding:20px}' +
      '#gate form{background:#fff;padding:40px 32px;border-radius:8px;box-shadow:0 4px 24px rgba(0,0,0,.08);' +
      'width:100%;max-width:360px;text-align:center}' +
      '#gate h1{font-family:"Playfair Display",serif;font-size:26px;margin:0 0 8px;color:#222}' +
      '#gate p{color:#666;font-size:14px;margin:0 0 24px}' +
      '#gate label{position:absolute;left:-9999px}' +
      '#gate input{width:100%;box-sizing:border-box;padding:12px 14px;font-size:16px;border:1px solid #ccc;' +
      'border-radius:4px;margin-bottom:12px}' +
      '#gate input:focus{outline:none;border-color:#0078ff}' +
      '#gate button{width:100%;padding:12px;font-size:16px;border:0;border-radius:4px;background:#0078ff;' +
      'color:#fff;cursor:pointer}' +
      '#gate button:hover{background:#0062d1}' +
      '#gate .gate-error{color:#c0392b;font-size:14px;min-height:20px;margin:12px 0 0}' +
      '</style>' +
      '<form>' +
      '<h1>McKenzie Calvert</h1>' +
      '<p>This portfolio is password protected.</p>' +
      '<label for="gate-password">Password</label>' +
      '<input id="gate-password" type="password" placeholder="Password" autocomplete="current-password" required>' +
      '<button type="submit">Enter</button>' +
      '<div class="gate-error" role="alert"></div>' +
      '</form>';
    document.body.appendChild(gate);

    var form = gate.querySelector('form');
    var input = gate.querySelector('input');
    var error = gate.querySelector('.gate-error');
    input.focus();

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      sha256(input.value).then(function (hash) {
        if (hash === PASSWORD_HASH) {
          try { sessionStorage.setItem(STORAGE_KEY, hash); } catch (err) {}
          gate.remove();
          hide.remove();
          // Let layout-dependent scripts (carousels, isotope) recalculate.
          window.dispatchEvent(new Event('resize'));
        } else {
          error.textContent = 'Incorrect password. Please try again.';
          input.value = '';
          input.focus();
        }
      });
    });
  }

  if (document.body) buildGate();
  else document.addEventListener('DOMContentLoaded', buildGate);
})();
