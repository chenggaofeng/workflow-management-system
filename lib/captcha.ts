export function generateCaptcha() {
  // 生成随机验证码
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let code = '';
  for (let i = 0; i < 4; i++) {
    code += chars.charAt(Math.floor(Math.random() * chars.length));
  }

  // 生成干扰线
  let lines = '';
  for (let i = 0; i < 5; i++) {
    const x1 = Math.random() * 150;
    const y1 = Math.random() * 50;
    const x2 = Math.random() * 150;
    const y2 = Math.random() * 50;
    const color = `rgb(${Math.floor(Math.random() * 255)},${Math.floor(Math.random() * 255)},${Math.floor(Math.random() * 255)})`;
    lines += `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${color}" stroke-width="1"/>`;
  }

  // 生成干扰点
  let dots = '';
  for (let i = 0; i < 30; i++) {
    const cx = Math.random() * 150;
    const cy = Math.random() * 50;
    const color = `rgb(${Math.floor(Math.random() * 255)},${Math.floor(Math.random() * 255)},${Math.floor(Math.random() * 255)})`;
    dots += `<circle cx="${cx}" cy="${cy}" r="1" fill="${color}"/>`;
  }

  // 生成文字
  let text = '';
  for (let i = 0; i < code.length; i++) {
    const x = 25 + i * 30;
    const y = 25 + (Math.random() - 0.5) * 10;
    const rotate = (Math.random() - 0.5) * 30;
    const color = `rgb(${Math.floor(Math.random() * 100 + 50)},${Math.floor(Math.random() * 100 + 50)},${Math.floor(Math.random() * 100 + 50)})`;
    text += `<text x="${x}" y="${y}" font-size="28" font-weight="bold" fill="${color}" text-anchor="middle" dominant-baseline="middle" transform="rotate(${rotate}, ${x}, ${y})">${code[i]}</text>`;
  }

  // 生成 SVG
  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" width="150" height="50" viewBox="0 0 150 50">
      <rect width="150" height="50" fill="#f5f5f5"/>
      ${lines}
      ${dots}
      ${text}
    </svg>
  `;

  // 转换为 base64
  const base64 = Buffer.from(svg).toString('base64');
  const image = `data:image/svg+xml;base64,${base64}`;

  return {
    code: code.toLowerCase(),
    image,
  };
}
