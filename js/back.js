// Duka · phone Back button / back gesture (Android) works inside the app instead of closing it.
// Back closes the open sheet first, then a More page, then goes to the Sell tab; on Sell with nothing
// open it leaves the app as usual. One "guard" entry is kept in the browser history while there is
// something to go back to; pressing Back removes it, we step back once in the app and add it again if needed.
// Plain browser script: loaded in order by index.html and shares the page's global scope.
const BACK_HOME = 'sell';
const backNeeded = () => !!document.querySelector('.modal') || !!S.mp || (S.inApp && S.tab != BACK_HOME && S.tab != 'admin');
function backGuard() {
  try { if (backNeeded() && !(history.state && history.state.dukaBack)) history.pushState({ dukaBack: 1 }, ''); } catch (e) { /* ignore */ }
}
window.addEventListener('popstate', () => {
  const m = document.querySelectorAll('.modal');
  if (m.length) m[m.length - 1].remove();
  else if (S.mp) { S.mp = null; render(); }
  else if (S.inApp && S.tab != BACK_HOME && S.tab != 'admin') go(BACK_HOME);
  else { try { history.back(); } catch (e) { /* ignore */ } return; } // nothing left inside Duka: leave as usual
  backGuard();
});
// Sheets are added in many places; watch the page for them, and check again after every screen change.
try { new MutationObserver(backGuard).observe(document.body, { childList: true }); } catch (e) { /* ignore */ }
const backRender = render;
render = function () { const r = backRender.apply(this, arguments); backGuard(); return r; };
