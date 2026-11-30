export function renderPin(root, ctx, onUnlock) {
  root.innerHTML = `
    <div class="pin">
      <p class="eyebrow">Teretana</p>
      <h1 class="page-title">Upiši PIN</h1>
      <p class="muted" style="margin-top:6px">Samo prvi put na ovom uređaju.</p>
      <form>
        <input type="password" inputmode="numeric" pattern="[0-9]*" maxlength="6" autocomplete="current-password" aria-label="PIN" autofocus>
        <div class="err" aria-live="polite"></div>
        <button class="btn btn-primary btn-lg btn-block" type="submit" style="max-width:280px;margin:6px auto 0">Otključaj</button>
      </form>
    </div>`;
  const form = root.querySelector('form');
  const input = form.querySelector('input');
  const err = form.querySelector('.err');
  const btn = form.querySelector('button');
  input.addEventListener('input', () => {
    input.value = input.value.replace(/\D/g, '').slice(0, 6);
    err.textContent = '';
    if (input.value.length === 6) form.requestSubmit();
  });
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (input.value.length !== 6) {
      err.textContent = 'PIN ima 6 znamenki.';
      return;
    }
    btn.disabled = true;
    btn.textContent = 'Provjeravam…';
    const ok = await ctx.store.unlock(input.value).catch(() => false);
    if (ok) {
      document.body.classList.remove('no-nav');
      onUnlock();
      return;
    }
    btn.disabled = false;
    btn.textContent = 'Otključaj';
    err.textContent = 'Pogrešan PIN. Pokušaj ponovno.';
    input.value = '';
    input.focus();
  });
}
