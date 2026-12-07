const validKey = /^(?:gachaverse-(?:language|theme)|gachaverse:(?:redemption:v1|petit-planet:(?:neighbors:)?v1|(?:build-lab|meta-team|meta-collection|pity):v1:[a-z0-9:-]+))$/;
const status = document.querySelector('#status');
const limit = 2 * 1024 * 1024;

function validValue(key, serialized) {
  if (!validKey.test(key) || typeof serialized !== 'string') return false;
  if (key === 'gachaverse-language') return ['pt-BR', 'en', 'es'].includes(serialized);
  if (key === 'gachaverse-theme') return ['light', 'dark'].includes(serialized);
  try {
    const value = JSON.parse(serialized);
    return value !== null && typeof value === 'object';
  } catch { return false; }
}

document.querySelector('#export').addEventListener('click', () => {
  try {
    const entries = Object.entries(localStorage).filter(([key, value]) => validValue(key, value));
    const blob = new Blob([JSON.stringify({ version: 1, entries })], { type: 'application/json' });
    if (blob.size > limit) throw new Error('size');
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'gachaverse-dados-locais.json';
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 30000);
    status.textContent = entries.length + ' registros exportados.';
  } catch { status.textContent = 'Não foi possível exportar os dados neste navegador.'; }
});

document.querySelector('#import').addEventListener('submit', async event => {
  event.preventDefault();
  let written = 0;
  try {
    const file = document.querySelector('#file').files[0];
    if (!file || file.size > limit) throw new Error('size');
    const data = JSON.parse(await file.text());
    if (data?.version !== 1 || !Array.isArray(data.entries) ||
        !data.entries.every(row => Array.isArray(row) && row.length === 2 &&
          typeof row[0] === 'string' && validValue(...row)) ||
        new Set(data.entries.map(([key]) => key)).size !== data.entries.length) {
      throw new Error('format');
    }
    for (const [key, value] of data.entries) {
      if (localStorage.getItem(key) !== null) continue;
      localStorage.setItem(key, value);
      written++;
    }
    status.textContent = written + ' registros importados. ' +
      (data.entries.length - written) + ' registros existentes preservados.';
  } catch {
    status.textContent = 'Importação interrompida. Registros adicionados antes da interrupção: ' + written + '.';
  }
});
