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
    <text x="0" y="16" text-anchor="middle" font-family="Arial, sans-serif" font-size="49" font-weight="1000" letter-spacing="13" stroke-linejoin="round" stroke-width="11" fill="#173941" stroke="#173941">CREATIVE</text>
    <text x="0" y="13" text-anchor="middle" font-family="Arial, sans-serif" font-size="49" font-weight="1000" letter-spacing="13" stroke-width="1.6" fill="#fffbea" stroke="#fffbea">CREATIVE</text>
  </g>
  <use href="#spark" x="117" y="40"/><use href="#spark" x="646" y="40"/>
</g></svg>`.replaceAll('<use href=', '<use xlink:href=').replace('<svg ', '<svg xmlns:xlink="http://www.w3.org/1999/xlink" ')

export function label(text, size=46) {
  const w=size*text.length+64,h=size*1.6,dpi=Math.min(2,1950/w)
  return `<svg width="${Math.round(w*dpi)}" height="${Math.round(h*dpi)}" viewBox="0 0 ${w} ${h}" xmlns="http://www.w3.org/2000/svg">
    <text x="50%" y="72%" text-anchor="middle" font-family="Arial,sans-serif" font-size="${size}" font-weight="bold" fill="#ffffff">${text}</text></svg>`
}

// Envelope back, lifted notepaper and folded front are independent layers.
const mailPiece=content=>`<svg xmlns="http://www.w3.org/2000/svg" width="312" height="270" viewBox="0 0 104 90">${content}</svg>`
export const mailBack=mailPiece(`<path d="M5 39Q5 35 10 32L46 7Q52 3 58 7L98 34Q100 36 100 41V80H5Z" fill="#ffca61"/>
  <path d="M7 39L51 11L98 40V78H7Z" fill="#cd6a32"/>`)
export const mailPaper=mailPiece(`<rect x="16" y="21" width="72" height="59" rx="5" fill="#fffcec"/>
  <path d="M52 27L55 34L63 35L57 41L59 49L52 45L45 49L47 41L41 35L49 34Z" fill="#ed7048"/>`)
export const mailFront=mailPiece(`<path d="M5 35L52 65L100 35V80Q100 85 95 85H10Q5 85 5 80Z" fill="#ffe69d"/>
  <path d="M6 82L49 54Q52 52 55 54L99 82Q98 86 94 86H10Q7 86 6 82" fill="#ffb443"/>
  <path d="M9 81L49 55Q52 53 55 55L96 81" fill="none" stroke="#fff1bf" stroke-width="3" stroke-linecap="round"/>`)
export const mailWord=`<svg xmlns="http://www.w3.org/2000/svg" width="470" height="188" viewBox="0 0 235 94">
  <text x="112" y="69" text-anchor="middle" font-family="Arial,sans-serif" font-weight="bold" font-size="64" letter-spacing="2" fill="#fff9df">Email</text></svg>`

export const plane=`<svg xmlns="http://www.w3.org/2000/svg" width="288" height="152" viewBox="0 0 144 76">
  <path fill="#fff9e6" stroke="#468184" stroke-width="2" stroke-linejoin="round" d="M3 15L141 3L62 73L47 42Z"/>
  <path fill="#75a9ac" d="M47 42L141 3L55 49L62 73Z"/>
  <path fill="#cde6e4" d="M55 49L141 3L87 62Z"/>
</svg>`

export function sheet(text,accent) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="448" height="356" viewBox="0 0 224 178">
  <path fill="#164452" opacity=".28" d="M9 12H215V174H9Z"/>
  <path fill="#fff8df" d="M6 5H217V166H6Z"/>
  <path stroke="${accent}" stroke-width="9" d="M6 9H217"/>
  <rect fill="${accent}" x="22" y="29" width="22" height="21" rx="3"/>
  <path d="M57 35H173M57 47H134M25 131H191M25 145H98" stroke="#aec7bc" stroke-width="5"/>
  <text x="112" y="104" font-size="32" font-weight="bold" font-family="Arial,sans-serif" fill="#183f49" text-anchor="middle">${text}</text>
  </svg>`
}
