// Original chunky lettering, drawn at build time. No remote fonts.
const paths = {
  R: 'M0 0H58L76 16V54L62 65L80 100H51L34 70H26V100H0ZM26 22V48H49V22Z',
  E: 'M0 0H71V23H26V39H62V60H26V77H72V100H0Z',
  S: 'M16 0H74V23H26V38H60L76 52V85L60 100H0V77H50V61H15L0 46V15Z',
  U: 'M0 0H26V77H52V0H78V82L60 100H17L0 83Z',
  M: 'M0 0H27L46 34L65 0H92V100H66V45L46 76L26 45V100H0Z'
}
const word = [...'RESUME'].map((key,i) => '<path transform="translate(' +
  [0,86,166,251,338,439][i] + ' 0)" d="' + paths[key] + '"/>').join('')
export const title = `<svg width="1536" height="540" viewBox="0 0 768 270" xmlns="http://www.w3.org/2000/svg">
<defs>
  <linearGradient id="ink" x2="0" y2="1"><stop stop-color="#fff6a3"/><stop offset=".52" stop-color="#ffdf58"/><stop offset=".53" stop-color="#ffc63a"/><stop offset="1" stop-color="#ffad22"/></linearGradient>
  <g id="letters" fill-rule="evenodd" stroke-linejoin="round">${word}</g>
  <path id="spark" d="M0 -19 Q2 -2 16 0 Q2 3 0 19 Q-3 2 -16 0 Q-3 -3 0 -19" fill="#ffdf50" stroke="#173941" stroke-width="3"/>
</defs>
<g transform="rotate(-3 384 145)">
  <g transform="translate(65 84) skewX(-10) scale(1.29 1.41)">
    <use href="#letters" transform="translate(1 10)" stroke="#173941" stroke-width="13" fill="#173941"/>
    <use href="#letters" transform="translate(1 6)" stroke="#173941" stroke-width="11" fill="#f56a29"/>
    <use href="#letters" stroke="#173941" stroke-width="11" fill="#ff8b2b"/>
    <use href="#letters" stroke="#fffcd8" stroke-width="2.5" fill="url(#ink)"/>
  </g>
  <g transform="translate(385 42) skewX(-10)">
    <text x="0" y="16" text-anchor="middle" font-family="Arial, sans-serif" font-size="49" font-weight="1000" letter-spacing="9" stroke-linejoin="round" stroke-width="11" fill="#173941" stroke="#173941">INTERACTIVE</text>
    <text x="0" y="13" text-anchor="middle" font-family="Arial, sans-serif" font-size="49" font-weight="1000" letter-spacing="9" stroke-width="1.6" fill="#fffbea" stroke="#fffbea">INTERACTIVE</text>
  </g>
  <use href="#spark" x="117" y="40"/><use href="#spark" x="646" y="40"/>
</g></svg>`.replaceAll('<use href=', '<use xlink:href=').replace('<svg ', '<svg xmlns:xlink="http://www.w3.org/1999/xlink" ')

export function label(text, size=46) {
  return `<svg width="${size*text.length+64}" height="${size*1.6}" xmlns="http://www.w3.org/2000/svg">
    <text x="50%" y="72%" text-anchor="middle" font-family="Arial,sans-serif" font-size="${size}" font-weight="bold" fill="#ffffff">${text}</text></svg>`
}
