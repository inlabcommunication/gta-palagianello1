// Il pezzo che parla con Firebase. Viaggia in un file a parte (online.js, lo prepara build.mjs) e si scarica solo quando qualcuno apre la classifica o e' gia' entrato: chi gioca e basta non lo paga.
import { initializeApp } from '@firebase/app'; import { browserLocalPersistence, browserPopupRedirectResolver, connectAuthEmulator, deleteUser, GoogleAuthProvider, indexedDBLocalPersistence, initializeAuth, onAuthStateChanged, reauthenticateWithCredential, reauthenticateWithPopup, signInWithCredential, signInWithPopup, signOut } from '@firebase/auth';
import { collection, connectFirestoreEmulator, doc, getCount, getDoc, getDocs, getFirestore, limit, orderBy, query, serverTimestamp, startAfter, where, writeBatch } from '@firebase/firestore/lite';
export function apri(config, prove) {
  const app = initializeApp(config), A = initializeAuth(app, { persistence: [indexedDBLocalPersistence, browserLocalPersistence], popupRedirectResolver: browserPopupRedirectResolver }), D = getFirestore(app); A.languageCode = 'it'; if (prove) { connectAuthEmulator(A, prove.auth, { disableWarnings: true }); connectFirestoreEmulator(D, prove.host, prove.porta); }
  const google = () => { const g = new GoogleAuthProvider(); g.setCustomParameters({ prompt: 'select_account' }); return g; }, C = () => collection(D, 'classifica'), partita = u => doc(D, 'partite', u), riga = u => doc(D, 'classifica', u), dati = async r => { const d = await getDoc(r); return d.exists() ? d.data() : null; };
  /* solo col Firebase finto: entra senza finestra */ const finto = () => GoogleAuthProvider.credential(JSON.stringify(prove.chi));
  return {
    /** chi era gia' entrato su questo dispositivo, o null */ chi: () => new Promise(ok => { const via = onAuthStateChanged(A, u => { via(); ok(u ? { uid: u.uid } : null); }, () => ok(null)); }),
    entra: async () => ({ uid: (await (prove?.chi ? signInWithCredential(A, finto()) : signInWithPopup(A, google()))).user.uid }), esci: () => signOut(A), partita: u => dati(partita(u)), riga: u => dati(riga(u)),
    /** partita e riga della classifica insieme: o tutte e due o nessuna. null = quella resta com'e' */
    scrivi: async (u, p, r) => { const b = writeBatch(D); if (p) b.set(partita(u), { ...p, quando: serverTimestamp() }); if (r) b.set(riga(u), { ...r, quando: serverTimestamp() }); await b.commit(); },
    /** una pagina di classifica: {righe: [{uid, nome, livello, missioni, soldi}], segue} */
    pagina: async (n, dopo) => { const q = await getDocs(query(C(), orderBy('ordine', 'desc'), ...(dopo ? [startAfter(dopo)] : []), limit(n))); return { righe: q.docs.map(d => ({ uid: d.id, ...d.data(), quando: undefined })), segue: q.docs.length === n ? q.docs[n - 1] : null }; },
    quanti: async () => (await getCount(C())).data().count, davanti: async o => (await getCount(query(C(), where('ordine', '>', o)))).data().count,
    /** via tutto: partita, riga e account. Google vuole un accesso fresco: se e' vecchio lo si richiede prima di toccare qualcosa */
    elimina: async () => { const u = A.currentUser; if (!u) return; if (Date.now() - Date.parse(u.metadata.lastSignInTime || 0) > (prove?.fresco ?? 240e3)) await (prove?.chi ? reauthenticateWithCredential(u, finto()) : reauthenticateWithPopup(u, google())); const b = writeBatch(D); b.delete(partita(u.uid)); b.delete(riga(u.uid)); await b.commit(); await deleteUser(u); }
  };
}
