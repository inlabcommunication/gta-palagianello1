# Trama dei gradoni dell'anfiteatro: il cemento a vista gia' in uso, schiarito e portato al beige che si vede nelle foto dall'alto (2016).
import numpy as np; from PIL import Image
O='/opt/lavoro/luoghi/trame/'; a=np.asarray(Image.open(O+'cementovista_c.png').convert('RGB')).astype(float)/255; g=a.mean(2); g=(g-g.mean())/(g.std()+1e-6)
Image.fromarray((np.clip(np.array([.85,.775,.64])*(1+.045*g)[...,None],0,1)*255).astype('uint8')).save(O+'gradone_c.png'); Image.open(O+'cementovista_n.png').save(O+'gradone_n.png')
