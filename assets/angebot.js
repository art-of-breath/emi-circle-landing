/* ============================================================
   Das Angebot an EINER Stelle: Preis, Bezahl-Links, freie Plätze.
   ------------------------------------------------------------
   Early Bird bis einschließlich 03.01.2027. Um Mitternacht
   (deutsche Zeit) schaltet die Seite selbst auf den regulären
   Preis und den regulären Link um, auch in einem Tab, der offen
   geblieben ist. In Stripe muss der Early-Bird-Link am 04.01.
   trotzdem von Hand deaktiviert werden.

   Wenn jemand bucht: PLAETZE_FREI anpassen. Bei 0 zeigt die
   Seite "Ausgebucht" und die Buttons führen zur Warteliste.
   ============================================================ */
(function () {
  'use strict';

  var PLAETZE_GESAMT = 6;
  var PLAETZE_FREI = 6;                                   // OFFEN(Emi): schon Plätze vergeben?
  var WECHSEL = Date.parse('2027-01-04T00:00:00+01:00');  // MEZ

  var FRUEH = { preis: 50, link: 'https://buy.stripe.com/bJecN81rA5kb7OS4kF8Vi06' };  // Stripe Payment Link Early Bird
  var REGULAER = { preis: 60, link: 'https://buy.stripe.com/aFa5kG5HQeUL9X05oJ8Vi07' };  // Stripe Payment Link regulär

  var WARTELISTE = 'mailto:emi.atmet@gmx.de?subject=Warteliste%20Circle%2024.01.';

  function frueh() { return Date.now() < WECHSEL; }
  function tarif() { return frueh() ? FRUEH : REGULAER; }

  window.emiAngebot = { preis: function () { return tarif().preis; }, frueh: frueh };

  function text(sel, wert) {
    document.querySelectorAll(sel).forEach(function (el) { el.textContent = wert; });
  }

  function zeichnen() {
    var voll = PLAETZE_FREI <= 0;
    var t = tarif();

    text('[data-preis]', t.preis + ' €');
    text('[data-preis-hinweis]', frueh()
      ? 'Early Bird bis 3. Januar, danach ' + REGULAER.preis + ' €'
      : 'für den ganzen Nachmittag');
    text('[data-preis-kurz]', frueh()
      ? FRUEH.preis + ' € bis 3. Januar, danach ' + REGULAER.preis + ' €'
      : REGULAER.preis + ' €');
    text('[data-plaetze]', voll ? 'Ausgebucht'
      : PLAETZE_FREI < PLAETZE_GESAMT
        ? 'Noch ' + PLAETZE_FREI + (PLAETZE_FREI === 1 ? ' Platz' : ' Plätze') + ' frei'
        : PLAETZE_GESAMT + ' Plätze');

    document.querySelectorAll('[data-buchen]').forEach(function (a) {
      if (voll) {
        a.href = WARTELISTE;
        a.removeAttribute('data-checkout');
        a.querySelector('[data-buchen-text]').textContent = 'Auf die Warteliste';
      } else if (t.link) {
        /* consent.js hängt client_reference_id an, deshalb nur bei echtem Wechsel setzen. */
        if (a.href.indexOf(t.link) !== 0) a.href = t.link;
        a.setAttribute('data-checkout', '');
      } else {
        a.href = '#anmeldung';
        a.removeAttribute('data-checkout');
      }
    });
  }

  zeichnen();

  /* Offener Tab über Mitternacht: beim Zurückkommen und vor jedem Klick neu prüfen. */
  document.addEventListener('visibilitychange', zeichnen);
  document.addEventListener('click', zeichnen, true);
})();
