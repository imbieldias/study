/* A marca: um livro aberto com o "certo". O nome aparece aqui, no <title> do index.html e nos arquivos da pasta marca. */
(function () {
  'use strict';

  var CERTO = 'M14.500 22.500L23 31.500L39 8';
  var simbolo =
    '<svg class="simbolo" viewBox="0 0 48 48" fill="none" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
    '<mask id="marca-corte" maskUnits="userSpaceOnUse" x="0" y="0" width="48" height="48"><rect width="48" height="48" fill="#fff"/><path class="m-certo" pathLength="1" d="' + CERTO + '" stroke="#000" stroke-width="11"/></mask>' +
    '<g mask="url(#marca-corte)"><path class="m-pagina" d="M22.5 18C17.5 13.8 11 12.600 5.500 13.300A1.600 1.600 0 0 0 4 15V36.500A1.600 1.600 0 0 0 5.700 38.100C11.500 37.600 17.500 38.700 22.500 42.500Z"/><path class="m-pagina" d="M25.5 18C30.5 13.8 37 12.600 42.500 13.300A1.600 1.600 0 0 1 44 15V36.500A1.600 1.600 0 0 1 42.300 38.100C36.500 37.600 30.500 38.700 25.500 42.500Z"/></g>' +
    '<path class="m-certo cor" pathLength="1" d="' + CERTO + '"/></svg>';

  /* ---------- ilustração do início: a porteira, a casa, o rio e os babaçus ---------- */
  var folha = 'M0 0C12-26 36-38 68-26C44-25 20-15 0 0Z';
  function palmeira(x, y, e) {
    var copa = [-58, -34, -10, 16, 42].map(function (g) {
      return '<path d="' + folha + '" transform="rotate(' + g + ')"/><path d="' + folha + '" transform="scale(-1 1) rotate(' + g + ')"/>';
    }).join('');
    return '<g transform="translate(' + x + ' ' + y + ') scale(' + e + ')"><path class="c-tronco" d="M-5 0C-2-40-2-72-3-106H4C4-72 5-40 7 0Z"/><g class="c-copa" transform="translate(0 -104)">' + copa + '</g></g>';
  }
  function cerca(x1, x2) {
    var s = '<path class="c-arame" d="M' + x1 + ' 266H' + x2 + 'M' + x1 + ' 290H' + x2 + '"/>';
    for (var x = x1 + 26; x < x2 - 10; x += 62) s += '<path class="c-estaca" d="M' + x + ' 254V312"/>';
    return s;
  }
  var linhas = [470, 530, 590, 650, 710, 770, 840].map(function (x) { return 'M' + (566 + (x - 600) / 7) + ' 249L' + x + ' 344'; }).join('');
  var cena =
    '<svg class="cena" viewBox="0 0 720 340" preserveAspectRatio="xMidYMax slice" role="img" aria-label="Uma porteira se abre para o caminho de uma casa no campo, com palmeiras de babaçu e um rio ao fundo">' +
    '<rect class="c-ceu" width="720" height="340"/>' +
    '<g class="c-astro"><circle class="c-halo" cx="506" cy="112" r="72"/><circle class="c-sol" cx="506" cy="112" r="40"/></g>' +
    '<path class="c-nuvem" d="M206 92a15 15 0 0 1 2-30a24 24 0 0 1 45-7a19 19 0 0 1 28 14a12 12 0 0 1 1 23ZM570 66a10 10 0 0 1 2-20a16 16 0 0 1 30-5a13 13 0 0 1 19 10a8 8 0 0 1 0 15Z"/>' +
    '<path class="c-longe" d="M0 188C90 150 170 162 260 180S430 148 520 168S660 150 720 172V340H0Z"/>' +
    '<path class="c-campo" d="M0 202C150 188 300 202 420 197S640 188 720 196V340H0Z"/>' +
    '<path class="c-rio" d="M720 203C640 198 600 207 560 214C500 224 470 213 400 212C330 211 300 221 220 218C140 215 80 208 0 215V231C90 224 150 233 230 235C310 237 340 228 410 230C480 232 520 243 590 234C640 227 680 221 720 224Z"/>' +
    palmeira(608, 250, 0.9) + palmeira(664, 256, 0.66) + palmeira(176, 250, 0.72) + palmeira(108, 258, 1) +
    '<path class="c-chao" d="M0 248C120 238 240 252 360 248S620 240 720 252V340H0Z"/>' +
    '<path class="c-lavoura" d="' + linhas + '"/>' +
    '<path class="c-terra" d="M364 248C372 268 338 286 316 340H432C424 300 388 270 382 248Z"/>' +
    '<g><path class="c-parede" d="M340 214H408V251H340Z"/><path class="c-telhado" d="M330 217L352 191H396L418 217Z"/><path class="c-porta" d="M366 226H380V251H366Z"/><path class="c-janela" d="M388 224H400V236H388ZM347 224H359V236H347Z"/></g>' +
    cerca(-10, 296) + cerca(444, 730) +
    '<g class="c-folha-porteira"><path class="c-regua" d="M306 254H434M306 276H434M306 298H434M310 298L430 254"/></g>' +
    '<path class="c-mourao" d="M300 236V320M440 236V320"/></svg>';

  window.MARCA = { nome: 'Study', simbolo: simbolo, cena: cena };
})();
