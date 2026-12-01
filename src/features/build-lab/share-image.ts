export async function saveMetaImage(title: string, lines: string[]) {
  const canvas = document.createElement('canvas');
  canvas.width = 900;
  canvas.height = 230 + 70 * lines.length;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas indisponível');
  const background = ctx.createLinearGradient(0, 0, 900, canvas.height);
  background.addColorStop(0, '#100e22');
  background.addColorStop(1, '#312353');
  ctx.fillStyle = background;
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = '#c8b6ff';
  ctx.font = '24px system-ui';
  ctx.fillText('GachaVerse · Meta Center', 48, 62, 804);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 42px system-ui';
  ctx.fillText(title, 48, 140, 804);
  ctx.font = '27px system-ui';
  lines.forEach((line, index) => ctx.fillText(line, 48, 210 + index * 70, 804));
  const image = await new Promise<Blob>((resolve, reject) => {
    canvas.toBlob(blob => blob ? resolve(blob) : reject(new Error('PNG indisponível')), 'image/png');
  });
  const url = URL.createObjectURL(image);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = 'gachaverse-build.png';
  anchor.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}
