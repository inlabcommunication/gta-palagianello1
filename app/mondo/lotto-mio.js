// Il terreno in Via Mottola dove chi gioca si costruisce la casa: dove sta, come e' girato, dov'e' la porta. Il terreno e il luogo sono inventati (li' c'e' un campo vuoto). Niente import: lo leggono sia la citta sia la storia.
/** il centro della casa, quanto e' girata (il lato della porta guarda la strada) e le mezze misure del terreno: x lungo la strada (verso nord), z verso la strada */
export const LOTTO = { x: -116.4, z: -835, r: 1.6645, a: 21.5, dietro: -5.35, davanti: 6.15 };
export const CO = Math.cos(LOTTO.r), SI = Math.sin(LOTTO.r);
/** dal terreno al mondo e ritorno */
export const nelMondo = (x, z) => [LOTTO.x + x * CO + z * SI, LOTTO.z - x * SI + z * CO], nelLotto = (X, Z) => { const a = X - LOTTO.x, b = Z - LOTTO.z; return [a * CO - b * SI, a * SI + b * CO]; };
/** qui non crescono erbacce e cespugli */ export const sulLotto = (X, Z) => { const [x, z] = nelLotto(X, Z); return Math.abs(x) < LOTTO.a && z > LOTTO.dietro - .3 && z < LOTTO.davanti + .4; };
/** la porta di casa, buona anche quando la casa ancora non c'e' */ const [PX, PZ] = nelMondo(0, 1.62); export const PORTA = { x: PX, z: PZ, r: LOTTO.r };
/** dove si lascia l'auto: nel vialetto, col muso verso la strada */ export const SOSTA = l => { const [x, z] = nelMondo(-9 * l, 2.6); return [x, z, LOTTO.r]; };
