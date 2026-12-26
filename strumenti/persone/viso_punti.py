# Dal ritratto a figura intera al primo piano: ritaglia il viso, lo ingrandisce e segna i 468 punti. python -I viso_punti.py immagine cartella nome → <cartella>/<nome>_g.png e _g.json
import sys, json, numpy as np, cv2, mediapipe as mp
im, dove, nome = sys.argv[1:4]; i = cv2.imread(im); h, w = i.shape[:2]; FM = lambda c=.2: mp.solutions.face_mesh.FaceMesh(static_image_mode=True, max_num_faces=1, refine_landmarks=True, min_detection_confidence=c)
def punti(a, f=FM()): r = f.process(cv2.cvtColor(a, cv2.COLOR_BGR2RGB)).multi_face_landmarks; return None if not r else np.array([(q.x * a.shape[1], q.y * a.shape[0], q.z * a.shape[1]) for q in r[0].landmark])
p = None
for alto in (.4, .3, .22, .5): # la testa sta in alto al centro
    q = i[:int(h * alto)]; p = punti(cv2.resize(q, None, fx=2, fy=2, interpolation=cv2.INTER_CUBIC))
    if p is not None: p = p / 2; break
assert p is not None, 'viso non trovato'
c = p[:468, :2].mean(0); s = np.ptp(p[:468, 1]); x0, x1, y0, y1 = (int(v) for v in (c[0] - s * .95, c[0] + s * .95, c[1] - s * 1.12, c[1] + s * .98)); x0, y0 = max(0, x0), max(0, y0); r = i[y0:y1, x0:x1]; k = 1200 / r.shape[0]; g = cv2.resize(r, None, fx=k, fy=k, interpolation=cv2.INTER_LANCZOS4); q = punti(g); assert q is not None
cv2.imwrite(f'{dove}/{nome}_g.png', g); json.dump({'p': q.tolist(), 'w': g.shape[1], 'h': g.shape[0], 'ritaglio': [x0, y0, x1, y1], 'scala': k}, open(f'{dove}/{nome}_g.json', 'w')); print(nome, g.shape, 'viso alto', round(s), 'pixel')
