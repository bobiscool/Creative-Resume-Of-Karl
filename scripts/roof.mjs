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

// A building maintenance bot. The shell and the ladder share the same enamel.
export function robot(blink=false) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="420" height="348" viewBox="0 0 210 174">
  <defs>
    <linearGradient id="h" x2="0" y2="1"><stop stop-color="#ffe381"/><stop offset=".72" stop-color="#ffaa36"/><stop offset="1" stop-color="#dd632d"/></linearGradient>
    <linearGradient id="s" x2="0" y2="1"><stop stop-color="#fff6dc"/><stop offset=".72" stop-color="#f4e7c9"/><stop offset="1" stop-color="#aec9bb"/></linearGradient>
    <linearGradient id="f" x2="0" y2="1"><stop stop-color="#0e3347"/><stop offset="1" stop-color="#265969"/></linearGradient>
  </defs>
  <path d="M48 111Q20 105 16 138M164 111Q192 105 195 138M67 134V159M143 134V159" stroke="#214250" fill="none" stroke-width="16"/>
  <path d="M6 150Q-4 126 16 124Q34 122 31 145L22 143L17 135L12 149Z M179 148Q174 126 194 124Q213 126 206 148L199 144L193 135L187 149Z" fill="#39767d"/>
  <rect x="38" y="150" width="49" height="20" rx="9" fill="#204251"/><rect x="118" y="150" width="49" height="20" rx="9" fill="#204251"/>
  <path d="M42 155H78M123 155H159" stroke="#72bdb6" stroke-width="6" stroke-linecap="round"/>
  <rect x="20" y="71" width="170" height="45" rx="17" fill="#226979"/>
  <rect x="31" y="44" width="148" height="103" rx="44" fill="#26515c"/>
  <rect x="34" y="42" width="142" height="101" rx="41" fill="url(#s)"/>
  <rect x="45" y="70" width="120" height="56" rx="25" fill="#72a7a4"/>
  <rect x="46" y="68" width="118" height="54" rx="24" fill="url(#f)"/>
  <path fill="#fff" opacity=".09" d="M76 69H97L66 121Q55 120 52 113ZM106 69H114L83 121H75Z"/>
  <path d="${blink?'M66 100H83 M120 100H137':'M67 88L82 97L68 101 M136 88L121 97L135 101'}" stroke="#ffcf56" stroke-width="6" stroke-linejoin="round" stroke-linecap="round" fill="none"/>
  <path d="M90 110L96 105L103 110L110 105L116 110" stroke="#8aede1" stroke-width="3" fill="none"/>
  <path d="M146 35L161 12" stroke="#194354" stroke-width="5"/><circle cx="161" cy="12" r="10" fill="#f85f40"/><circle cx="159" cy="10" r="4" fill="#ffd49e"/>
  <path d="M38 60Q41 12 105 12Q168 12 172 60Z" fill="url(#h)"/>
  <path d="M48 50Q55 23 87 22Q62 31 57 50Z" fill="#ffefa6"/>
  <rect x="92" y="9" width="26" height="53" rx="8" fill="#e57728"/><rect x="95" y="10" width="19" height="49" rx="6" fill="#ffcc45"/>
  <rect x="21" y="52" width="165" height="18" rx="9" fill="#c9662c"/><rect x="20" y="50" width="165" height="14" rx="7" fill="#ffb432"/>
  <path d="M31 54H91" stroke="#ffed95" stroke-width="4" stroke-linecap="round"/>
  <path d="M87 133H122" stroke="#7c9f9b" stroke-width="3" stroke-linecap="round" stroke-dasharray="4 5"/>
  </svg>`
}
export const bird=`<svg xmlns="http://www.w3.org/2000/svg" width="216" height="144" viewBox="0 0 108 72">
  <path fill="#153f58" d="M67 44L105 27L96 43L108 45L78 56Z"/>
  <path d="M19 35Q14 9 41 8Q55 8 66 27L87 44Q78 68 48 66Q16 64 19 35Z" fill="#176984"/>
  <path fill="#fff3cc" d="M20 37Q36 50 49 35Q72 37 74 58Q55 73 33 61Q17 54 20 37Z"/>
  <path fill="#f8a537" d="M0 37L22 28L26 40Z"/>
  <path fill="#16394c" d="M28 14Q36 3 48 2L45 7L55 5L50 14Z"/>
  <circle fill="#fff" cx="34" cy="27" r="8"/><circle fill="#123748" cx="31" cy="28" r="4"/>
  <path stroke="#ff8656" stroke-width="4" d="M31 39H42"/>
</svg>`
export const wing=`<svg xmlns="http://www.w3.org/2000/svg" width="120" height="80" viewBox="0 0 60 40">
  <path d="M1 27Q1 17 19 14Q40 14 57 2L50 16L58 14L44 29Q7 48 1 27" fill="#113f60"/>
  <path d="M1 27Q4 3 39 12Q25 33 1 27" fill="#38b5b7"/>
</svg>`
