// One bay of a factory, repeated horizontally and vertically in the scene.
export const facade = `<svg xmlns="http://www.w3.org/2000/svg" width="672" height="660" viewBox="0 0 336 330">
<defs>
  <linearGradient id="panel" x2="0" y2="1"><stop stop-color="#8cbfbb"/><stop offset="1" stop-color="#a6d2c4"/></linearGradient>
  <linearGradient id="glass" x2="0" y2="1"><stop stop-color="#1c637e"/><stop offset=".58" stop-color="#448ca1"/><stop offset="1" stop-color="#80c5c2"/></linearGradient>
  <pattern id="seams" width="336" height="55" patternUnits="userSpaceOnUse">
    <rect width="336" height="2" fill="#87b9af"/><rect y="2" width="336" height="1" fill="#cae2cc"/>
  </pattern>
</defs>
<path fill="url(#panel)" d="M0 0H336V330H0Z"/>
<path fill="url(#seams)" d="M0 0H336V330H0Z"/>
<path fill="#659ea2" d="M0 0H19V330H0Z"/><path fill="#c1decc" d="M0 0H9V330H0Z"/>
<path fill="#7bafab" d="M39 54H312V245H39Z"/>
<rect x="37" y="45" width="272" height="183" rx="6" fill="#f9eacc"/>
<rect x="44" y="51" width="258" height="170" rx="2" fill="url(#glass)"/>
<path fill="#d8fbf7" opacity=".19" d="M59 221L154 51H184L89 221ZM99 221L194 51H205L110 221ZM170 221L265 51H302V80L224 221Z"/>
<path fill="#367491" opacity=".55" d="M44 51H302V62H54V221H44Z"/>
<path stroke="#f7eaca" stroke-width="6" d="M107 48V223M172 48V223M237 48V223M40 102H305"/>
<rect x="30" y="219" width="286" height="12" rx="3" fill="#f9ebd3"/>
<path fill="#58949d" d="M39 231H310V239H39Z"/>
<rect y="280" width="336" height="14" fill="#609b9b"/><rect y="277" width="336" height="9" fill="#efd897"/>
<rect x="48" y="273" width="13" height="18" rx="3" fill="#407a89"/><rect x="276" y="273" width="13" height="18" rx="3" fill="#407a89"/>
</svg>`
export const rung = `<svg xmlns="http://www.w3.org/2000/svg" width="288" height="88" viewBox="0 0 144 44">
  <path d="M24 0V44M132 0V44M24 26H132" fill="none" stroke="#163d50" opacity=".26" stroke-width="13"/>
  <path d="M18 22H126" stroke="#814832" stroke-width="13"/><path d="M18 20H126" stroke="#ffb53e" stroke-width="9"/>
  <path d="M18 17H126" stroke="#ffeb9e" stroke-width="3"/>
  <path d="M18 0V44M126 0V44" stroke="#8f5334" stroke-width="16"/>
  <path d="M17 0V44M125 0V44" stroke="#f5982f" stroke-width="12"/>
  <path d="M14 0V44M122 0V44" stroke="#ffd470" stroke-width="5"/>
  <circle cx="18" cy="22" r="3" fill="#8f5334"/><circle cx="126" cy="22" r="3" fill="#8f5334"/>
</svg>`
export const parapet = `<svg xmlns="http://www.w3.org/2000/svg" width="672" height="124" viewBox="0 0 336 62">
 <rect width="336" height="62" fill="#558b93"/><rect width="336" height="41" fill="#226078"/>
 <rect width="336" height="11" fill="#f8eac9"/><rect y="11" width="336" height="7" fill="#e8b675"/>
 <rect y="41" width="336" height="9" fill="#337789"/>
 ${Array.from({length:6},(_,i)=>'<circle cx="'+(28+56*i)+'" cy="30" r="4" fill="#9fcdc8"/>').join('')}
</svg>`
