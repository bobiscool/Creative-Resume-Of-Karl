// Separate cut-outs let the cook shift its weight, look up, stir, and taste.
// The face, black sleeves and cream apron follow the Chengdu ink painting.
const cut = (w,h,body)=>`<svg xmlns="http://www.w3.org/2000/svg" width="${w*2}" height="${h*2}" viewBox="0 0 ${w} ${h}">${body}</svg>`
export const kitchen = {
  head: cut(246,200,`
    <g fill="#231f25"><circle cx="37" cy="43" r="32"/><circle cx="202" cy="37" r="34"/></g>
    <circle cx="38" cy="43" r="19" fill="#4f4246"/><circle cx="202" cy="39" r="21" fill="#4f4246"/>
    <path d="M8 114Q12 66 58 37Q90 17 169 25Q222 31 237 113Q251 182 144 193Q18 201 8 132Z" fill="#fff" stroke="#372937" stroke-width="3"/>
    <g fill="#211f23">
      <ellipse cx="66" cy="100" rx="27" ry="38" transform="rotate(29 66 100)"/>
      <ellipse cx="157" cy="98" rx="29" ry="40" transform="rotate(-28 157 98)"/>
    </g>
    <g fill="white"><circle cx="74" cy="94" r="10"/><circle cx="144" cy="92" r="11"/></g>
    <ellipse cx="102" cy="126" rx="17" ry="10" fill="#201f21"/><ellipse cx="98" cy="122" rx="8" ry="2" fill="#aaa"/>
    <path d="M83 142Q90 154 102 141Q117 154 129 138" stroke="#35262e" stroke-width="4" fill="none" stroke-linecap="round"/>
    <g fill="#f8b0a0"><ellipse cx="46" cy="140" rx="14" ry="7"/><ellipse cx="187" cy="134" rx="14" ry="7"/></g>`),
  body: cut(260,230,`
    <path fill="#201f22" d="M44 21Q133 -6 204 27Q246 67 248 150Q257 222 145 224Q25 236 14 164Q17 87 44 21Z"/>
    <path fill="#fffdf6" d="M29 138Q36 87 109 85Q214 76 221 165Q213 210 135 214Q34 219 29 166Z"/>
    <path fill="#c74930" d="M41 44L205 36Q189 83 129 90L143 126L110 112L101 89Q62 84 41 44Z"/>
    <path fill="#eb653e" d="M107 78L92 116L71 126L91 80Z"/><circle cx="107" cy="85" r="16" fill="#ffb24a"/>
    <path d="M55 139H169V186H55Z" fill="#f7eed8"/><path d="M55 140H168" fill="none" stroke="#e5cfaa" stroke-width="5"/>`),
  toque:cut(184,115,`<path d="M27 61C-13 51 7 -4 51 17C81 -14 123 6 128 22C181 0 197 61 157 72L149 106L36 107Z" fill="#fff" stroke="#403640" stroke-width="4" stroke-linejoin="round"/>
    <path d="M32 80Q91 65 156 82M55 51L62 77M97 45L95 73M133 52L127 77" fill="none" stroke="#b2d4d2" stroke-width="5" stroke-linecap="round"/>`),
  wok:cut(320,114,`<path stroke="#322832" stroke-width="15" d="M217 70L310 25"/><path stroke="#b05135" stroke-width="22" stroke-linecap="round" d="M259 50L305 26"/>
    <path d="M4 30Q26 109 123 109Q219 104 243 30Z" fill="#213340"/><path d="M18 47Q65 96 164 93Q51 123 18 47" fill="#466874"/>
    <ellipse cx="123" cy="31" rx="118" ry="21" fill="#0e2431" stroke="#617675" stroke-width="7"/>
    <path fill="#eba345" d="M34 31Q81 9 155 20L204 37L158 46L72 42Z"/><path stroke="#a8cc58" stroke-width="10" d="M50 32L83 39M116 28L149 19M163 25L180 40"/>`),
  pepper:cut(65,30,`<path fill="#dc4029" d="M1 1Q21 18 43 7Q55 5 57 18Q40 38 13 19Z"/><path d="M44 11L54 14L62 4" fill="none" stroke="#327345" stroke-width="6"/><path d="M26 16L40 13" stroke="#ff8f59" stroke-width="3"/>`),
  bambooSlice:cut(49,29,`<path fill="#f6bd48" d="M2 24L9 1H42L48 24Z"/><path fill="#ffeba3" d="M2 21L9 1H34L40 21Z"/>`),
  steam:cut(26,86,`<path fill="#fffcf4" d="M18 86Q-7 68 10 41Q22 23 12 0Q36 21 18 51Q8 66 18 86Z"/>`)
}
