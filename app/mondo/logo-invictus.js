// Il marchio della palestra Invictus Club, ridisegnato a mano: gufo, bilanciere e scritte. La stessa funzione serve per l'insegna, la sala e le magliette.
const NERO = '#0b0b0d', BLU = '#2fb3dc', GIALLO = '#fdc50b', BIANCO = '#ffffff', GRIGIO = '#6f7073';
export const COLORI = { NERO, BLU, GIALLO, BIANCO };
/** g = penna, x y = centro, s = lato del quadrato che lo contiene */
export function logoInvictus(g, x, y, s) {
  const u = s / 560; g.save(); g.translate(x, y); g.scale(u, u); g.translate(-460, -873); g.lineJoin = 'round'; g.lineCap = 'round';
  const giro = p => { g.beginPath(); for (let i = 0; i < p.length; i += 2) g[i ? 'lineTo' : 'moveTo'](p[i], p[i + 1]); g.closePath(); }, pieno = (c, p) => { giro(p); g.fillStyle = c; g.fill(); }, bordo = (c, w) => { g.strokeStyle = c; g.lineWidth = w; g.stroke(); };
  /** ogni pezzo di lato si disegna due volte: come sta e allo specchio */ const due = f => { f(); g.save(); g.translate(920, 0); g.scale(-1, 1); f(); g.restore(); };
  const curva = (c, d) => { const p = new Path2D(d); g.fillStyle = c; g.fill(p); return p; }, tondo = (c, X, Y, r, r2 = r) => { g.beginPath(); g.ellipse(X, Y, r, r2, 0, 0, 7); g.fillStyle = c; g.fill(); };
  const scudo = [460, 620, 630, 720, 630, 1050, 562, 1062, 562, 1073, 460, 1127, 358, 1073, 358, 1062, 290, 1050, 290, 720];
  // i pesi stanno dietro allo scudo, con lo stesso filo azzurro
  const pesi = [[187, 866, 24, 32], [205, 832, 26, 98], [224, 820, 26, 122], [243, 811, 30, 140]];
  for (const w of [7, 0]) due(() => { for (const [a, b, l, h] of pesi) { g.beginPath(); g.roundRect(a, b, l, h, 4); if (w) { bordo(BLU, w); } else { g.fillStyle = NERO; g.fill(); } } });
  giro(scudo); bordo(BLU, 7); pieno(NERO, scudo);
  // il fondo rigato
  g.save(); giro([303, 727, 460, 634, 617, 727, 617, 904, 303, 904]); g.clip(); due(() => { g.beginPath(); for (let i = -20; i < 26; i++) { g.moveTo(290 + i * 13.5, 912); g.lineTo(290 + i * 13.5 + 170, 700); } g.save(); g.beginPath(); g.rect(290, 640, 170, 280); g.clip(); g.beginPath(); for (let i = -20; i < 26; i++) { g.moveTo(290 + i * 13.5, 912); g.lineTo(290 + i * 13.5 + 230, 652); } bordo(BLU, 5.4); g.restore(); }); g.restore();
  // l'asta e i dischi
  g.fillStyle = NERO; g.fillRect(296, 864, 328, 25); g.fillStyle = BIANCO; g.fillRect(300, 871, 320, 10);
  due(() => { g.fillStyle = BIANCO; g.fillRect(192, 872, 18, 5); g.fillRect(192, 880, 18, 4); for (const [a, b, l, h] of [[211, 839, 10, 84], [226, 827, 14, 108], [246, 818, 19, 126]]) { g.beginPath(); g.roundRect(a, b, l, h, 5); g.fill(); } tondo(NERO, 281, 879, 19, 68); tondo(BIANCO, 280, 879, 15, 63); tondo(NERO, 285, 879, 11, 56); tondo(BIANCO, 294, 879, 4, 10); g.beginPath(); g.moveTo(256, 846); g.lineTo(255, 912); bordo(NERO, 2.4); });
  // la testa del gufo
  const testa = 'M460 652 C408 652 366 672 344 706 C318 742 316 796 336 832 C352 862 380 872 400 880 C420 890 442 902 460 911 C478 902 500 890 520 880 C540 872 568 862 584 832 C604 796 602 742 576 706 C554 672 512 652 460 652Z', pt = new Path2D(testa); g.strokeStyle = BLU; g.lineWidth = 6; g.stroke(pt); g.fillStyle = NERO; g.fill(pt);
  due(() => {
    curva(GRIGIO, 'M456 670 C430 670 408 678 394 692 C414 688 432 690 452 700 Z'); curva(GRIGIO, 'M392 698 C412 694 432 700 444 714 L440 734 C428 716 412 706 392 698Z'); curva(GRIGIO, 'M448 722 L456 730 L456 772 C450 754 446 740 448 722Z'); curva(GRIGIO, 'M421 852 L437 862 L441 849 L458 886 L457 906 L440 892 L442 880 L428 876Z');
    // l'occhio: cerchi uno dentro l'altro, aperti sotto il sopracciglio
    g.save(); g.beginPath(); g.moveTo(320, 690); g.lineTo(356, 694); g.lineTo(458, 786); g.lineTo(452, 860); g.lineTo(320, 860); g.closePath(); g.clip();
    tondo(GIALLO, 392, 777, 58, 68); tondo(BIANCO, 395, 770, 57, 65); tondo(NERO, 400, 768, 54, 58); tondo(BLU, 399, 768, 49, 49); tondo(NERO, 405, 769, 37, 38); tondo(BIANCO, 404, 768, 33, 33); tondo(NERO, 406, 768, 27, 27); tondo(GIALLO, 405, 768, 22, 21); tondo(NERO, 406, 769, 13.5, 12.5); g.restore();
    // il ciuffo sopra l'occhio
    const c = curva(NERO, 'M361 650 L369 682 L390 702 L456 780 L436 783 L404 756 L366 716 L342 684 L343 668 L354 680 L352 660Z'); g.strokeStyle = NERO; g.lineWidth = 7; g.stroke(c); curva(BIANCO, 'M360 652 L369 684 L391 706 L450 777 L438 773 L384 714 L362 684Z'); curva(GIALLO, 'M343 670 L372 702 L426 760 L452 780 L436 782 L404 754 L368 716 L343 684Z M351 660 L364 684 L374 696 L358 684Z');
    tondo(BIANCO, 404, 766, 4.4);
  });
  curva(BIANCO, 'M460 795 C450 796 444 806 445 818 L460 832 L475 818 C476 806 470 796 460 795Z'); curva(GIALLO, 'M442 813 C438 828 449 846 460 864 C471 846 482 828 478 813 L471 829 L466 820 L460 834 L454 820 L449 829Z'); tondo(GIALLO, 460, 711, 12.5);
  // le scritte
  const testo = (t, Y, h, l, filo, sp = 'Georgia,"Times New Roman",serif') => { g.font = `700 ${h}px ${sp}`; g.textAlign = 'center'; g.textBaseline = 'alphabetic'; const k = l / g.measureText(t).width; g.save(); g.translate(460, Y); g.scale(k, 1); if (filo) { g.strokeStyle = BLU; g.lineWidth = 4.6; g.strokeText(t, 0, 0); } g.fillStyle = BIANCO; g.fillText(t, 0, 0); g.restore(); };
  g.fillStyle = NERO; g.fillRect(296, 908, 328, 138); testo('INVICTUS', 963, 64, 306, true); testo('CLUB', 1016, 60, 170, true); g.fillStyle = BIANCO; testo('PALAGIANELLO', 1046, 27, 256, false);
  tondo(GIALLO, 460, 1088, 19); g.fillStyle = GIALLO; g.fillRect(423, 1077, 11, 5); g.fillRect(486, 1077, 11, 5); g.restore();
}
