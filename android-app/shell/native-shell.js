/* Copied into www by build:www. Not part of the Vercel site.
   Opens http(s) links to other sites in the system browser so WhatsApp,
   a book page, or similar cannot navigate the WebView off Pateela.
   Safe-area insets come from Capacitor SystemBars (see capacitor.config.json)
   plus the pages' existing env(safe-area-inset-*) CSS. */
(function () {
  try {
    var cap = window.Capacitor;
    if (!cap || typeof cap.isNativePlatform !== 'function' || !cap.isNativePlatform()) return;

    var bars = cap.Plugins && cap.Plugins.SystemBars;
    if (bars && typeof bars.setStyle === 'function') {
      Promise.resolve(bars.setStyle({ style: 'DARK' })).catch(function () {});
    }

    var Browser = cap.Plugins && cap.Plugins.Browser;
    function isExternal(url) {
      try {
        var u = new URL(String(url), location.href);
        if (u.protocol !== 'http:' && u.protocol !== 'https:') return false;
        return u.hostname !== location.hostname;
      } catch (e) {
        return false;
      }
    }
    function openOut(url) {
      if (Browser && typeof Browser.open === 'function') {
        Promise.resolve(Browser.open({ url: url })).catch(function () {});
        return;
      }
      window.open(url, '_blank', 'noopener');
    }

    document.addEventListener('click', function (e) {
      var el = e.target && e.target.closest && e.target.closest('a[href]');
      if (!el || !isExternal(el.getAttribute('href'))) return;
      e.preventDefault();
      openOut(el.href);
    }, true);

    var proto = window.Location && Location.prototype;
    var desc = proto && Object.getOwnPropertyDescriptor(proto, 'href');
    if (desc && desc.set && desc.configurable) {
      Object.defineProperty(proto, 'href', {
        configurable: true,
        enumerable: desc.enumerable,
        get: desc.get,
        set: function (v) {
          if (isExternal(v)) {
            openOut(new URL(String(v), location.href).href);
            return;
          }
          desc.set.call(this, v);
        }
      });
    }
  } catch (e) {}
})();
