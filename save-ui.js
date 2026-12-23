/* Transfert volontaire de progression entre navigateurs, sans réseau. */
(() => {
  'use strict';
  const file = $('save-import'), status = $('save-status'), review = $('save-review');
  let candidate = null, read = 0;
  $('save-select').onclick = () => file.click();
  $('save-export').onclick = () => {
    let text;
    try { text = saveReadable ? JSON.stringify(state, null, 2) : localStorage.getItem(SAVE_KEY); }
    catch { status.textContent = 'Impossible de lire la sauvegarde locale.'; return; }
    if (!text) { status.textContent = 'Aucune sauvegarde locale à exporter.'; return; }
    const url = URL.createObjectURL(new Blob([text], { type: 'application/json' }));
    const a = document.createElement('a'); a.href = url;
    a.download = saveReadable ? 'anime-destiny-card-sauvegarde.json' : 'anime-destiny-card-sauvegarde-illisible.json';
    a.click(); setTimeout(() => URL.revokeObjectURL(url), 1000);
    status.textContent = saveReadable ? 'Une copie de ta progression est téléchargée.' : 'Copie brute téléchargée. Cette sauvegarde ne se charge pas dans le jeu.';
  };
  file.onchange = async () => {
    const token = ++read, input = file.files[0];
    candidate = null; review.hidden = true;
    if (!input) { status.textContent = ''; return; }
    if (input.size > 4_000_000) { status.textContent = 'Fichier trop volumineux pour une sauvegarde.'; return; }
    let inspected;
    try { inspected = AdcSave.inspect(await input.text()); }
    catch { inspected = { error: 'Impossible de lire ce fichier.' }; }
    if (token !== read) return;
    if (inspected.error) { status.textContent = inspected.error + ' Rien n’a été remplacé.'; return; }
    candidate = AdcSave.migrate(inspected.data, fresh());
    status.textContent = `Fichier valide : ${Object.keys(candidate.owned).length} cartes, ${fm(candidate.cr)} crédits. Exporte l’ancienne sauvegarde si tu veux la garder.`;
    review.hidden = false;
  };
  $('save-cancel').onclick = () => { ++read; candidate = null; file.value = ''; review.hidden = true; status.textContent = 'Import annulé. Rien n’a été remplacé.'; };
  $('save-commit').onclick = () => {
    if (!candidate) return;
    try { localStorage.setItem(SAVE_KEY, JSON.stringify(candidate)); }
    catch { status.textContent = 'Import impossible. La sauvegarde précédente n’a pas été remplacée.'; return; }
    candidate = null; file.value = ''; review.hidden = true; location.reload();
  };
})();
