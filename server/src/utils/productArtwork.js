function escapeXml(value) {
  return String(value).replace(/[&<>"']/g, character => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&apos;"
  })[character]);
}

function packageShape(form, color) {
  const fill = escapeXml(color || "#d8d0bf");
  if (form === "jar") {
    return `<rect x="176" y="222" width="248" height="228" rx="38" fill="${fill}" filter="url(#shadow)"/><rect x="165" y="187" width="270" height="58" rx="14" fill="#eee7dc"/><rect x="185" y="211" width="230" height="18" rx="8" fill="#d2c8b8"/>`;
  }
  if (form === "tube") {
    return `<path d="M220 130h160l-22 320q-58 30-116 0z" fill="${fill}" filter="url(#shadow)"/><rect x="258" y="442" width="84" height="44" rx="8" fill="#e7dfd2"/>`;
  }
  if (form === "dropper") {
    return `<rect x="267" y="125" width="66" height="104" rx="20" fill="#c9b8a5"/><rect x="245" y="205" width="110" height="36" rx="8" fill="#eee7dc"/><rect x="218" y="235" width="164" height="226" rx="34" fill="${fill}" filter="url(#shadow)"/>`;
  }
  if (form === "compact") {
    return `<ellipse cx="300" cy="388" rx="135" ry="80" fill="${fill}" filter="url(#shadow)"/><rect x="165" y="235" width="270" height="100" rx="30" fill="#eee7dc"/><rect x="180" y="265" width="240" height="84" rx="24" fill="${fill}"/><circle cx="300" cy="305" r="52" fill="#f7e7d8" opacity=".8"/>`;
  }
  if (form === "pencil") {
    return `<path d="M285 445 320 180q5-35 22-50l35 11q5 24-5 50L302 455z" fill="${fill}" filter="url(#shadow)"/><path d="m337 142 30 9-17 38-35-11z" fill="#dbc9b4"/><path d="m285 445-8 38 25-28z" fill="#55443d"/>`;
  }
  if (form === "brush") {
    return `<path d="m278 444 57-220 28 8-57 220q-16 20-28-8z" fill="${fill}" filter="url(#shadow)"/><ellipse cx="357" cy="186" rx="48" ry="88" transform="rotate(18 357 186)" fill="#b49a7e"/><path d="M328 254q31-83 70-105" fill="none" stroke="#e4d8c8" stroke-width="8" opacity=".7"/>`;
  }
  if (form === "perfume") {
    return `<path d="M270 180v-35h60v35l36 36v235q-66 26-132 0V216z" fill="${fill}" filter="url(#shadow)"/><rect x="258" y="110" width="84" height="48" rx="8" fill="#b89b70"/><rect x="286" y="90" width="28" height="28" rx="4" fill="#e1d6c5"/>`;
  }
  return `<rect x="260" y="132" width="80" height="72" rx="13" fill="#e9e1d5"/><rect x="282" y="95" width="36" height="60" rx="8" fill="#c8b698"/><rect x="220" y="190" width="160" height="270" rx="42" fill="${fill}" filter="url(#shadow)"/>`;
}

function renderProductArtwork(product) {
  const brand = escapeXml(product.brand);
  const name = escapeXml(product.name);
  const category = escapeXml(product.subcategory);
  const shape = packageShape(product.form, product.color);
  return `<svg xmlns="http://www.w3.org/2000/svg" width="600" height="600" viewBox="0 0 600 600">
  <defs><linearGradient id="background" x2="0" y2="1"><stop stop-color="#faf7f1"/><stop offset="1" stop-color="#eee7dc"/></linearGradient><filter id="shadow" x="-30%" y="-30%" width="160%" height="170%"><feDropShadow dx="0" dy="18" stdDeviation="14" flood-color="#604f40" flood-opacity=".2"/></filter></defs>
  <rect width="600" height="600" fill="url(#background)"/><circle cx="92" cy="112" r="52" fill="#fff" opacity=".35"/><circle cx="516" cy="498" r="82" fill="#d5c8b4" opacity=".25"/><ellipse cx="300" cy="500" rx="155" ry="24" fill="#8b7965" opacity=".16"/>
  ${shape}
  <rect x="216" y="276" width="168" height="116" rx="8" fill="#fbf8f2" opacity=".96"/>
  <text x="300" y="310" text-anchor="middle" font-family="Arial,sans-serif" font-size="17" font-weight="700" fill="#49433c">${brand}</text>
  <text x="300" y="342" text-anchor="middle" font-family="Arial,sans-serif" font-size="13" fill="#5b554d">${name}</text>
  <text x="300" y="368" text-anchor="middle" font-family="Arial,sans-serif" font-size="11" letter-spacing="2" fill="#8a8176">${category.toUpperCase()}</text>
  <text x="300" y="555" text-anchor="middle" font-family="Arial,sans-serif" font-size="13" letter-spacing="3" fill="#746b60">JEEVEE ${escapeXml(product.category).toUpperCase()}</text>
</svg>`;
}

module.exports = renderProductArtwork;
