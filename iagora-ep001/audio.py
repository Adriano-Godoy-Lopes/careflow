"""Trilha e efeitos sonoros sintetizados do EP001 (numpy). Gera audio_sfx.wav e audio_music.wav (60 s, 44.1 kHz)."""
import numpy as np, wave
SR=44100; DUR=60.0; N=int(SR*DUR)
rng=np.random.default_rng(7)
sfx=np.zeros(N); mus=np.zeros(N)
def T(t): return np.arange(int(t*SR))/SR
def add(buf,t0,x,g=1.0):
    i=int(t0*SR); j=min(N,i+len(x))
    if i<N and j>i: buf[i:j]+=x[:j-i]*g
def env(n,a=.005,r=.1):
    e=np.ones(n); na=max(1,int(a*SR)); nr=max(1,int(r*SR))
    e[:na]=np.linspace(0,1,na); e[-nr:]*=np.linspace(1,0,nr); return e
def lp(x,fc):
    a=np.exp(-2*np.pi*fc/SR); y=np.zeros_like(x); s=0
    for i in range(len(x)): s=(1-a)*x[i]+a*s; y[i]=s
    return y
def lpf(x,fc): # rápido via FFT
    X=np.fft.rfft(x); f=np.fft.rfftfreq(len(x),1/SR); X*=1/(1+(f/fc)**4); return np.fft.irfft(X,len(x))
def hpf(x,fc):
    X=np.fft.rfft(x); f=np.fft.rfftfreq(len(x),1/SR); X*=1-1/(1+(f/fc)**4); return np.fft.irfft(X,len(x))
def noise(d): return rng.standard_normal(int(d*SR))
def tone(f,d,kind='sin'):
    t=T(d); ph=2*np.pi*np.cumsum(np.broadcast_to(f,t.shape))/SR if np.ndim(f) else 2*np.pi*f*t
    if kind=='sq': return np.sign(np.sin(ph))*.6
    if kind=='tri': return 2/np.pi*np.arcsin(np.sin(ph))
    return np.sin(ph)
def sweep(f0,f1,d,kind='sin',curve=1.0):
    t=T(d); u=(t/d)**curve; return tone(f0+(f1-f0)*u,d,kind)
def whoosh(t0,d,g=.5,up=True):
    x=noise(d); x=hpf(lpf(x,3500),300); e=np.sin(np.linspace(0,np.pi,len(x)))**2; e=e if up else e[::-1]
    add(sfx,t0,x*e*0.4,g)
def pop(t0,f=700,g=.5):
    x=sweep(f*1.8,f*.6,.12)*env(int(.12*SR),.001,.1); add(sfx,t0,x,g)
def boing(t0,g=.5,f=300):
    d=.5; t=T(d); fr=f*(1+.5*np.sin(2*np.pi*9*t)*np.exp(-t*5)); x=tone(fr,d,'tri')*np.exp(-t*5); add(sfx,t0,x,g)
def ding(t0,f=880,g=.4):
    d=.7;t=T(d); x=(np.sin(2*np.pi*f*t)+.4*np.sin(2*np.pi*f*2.01*t))*np.exp(-t*6); add(sfx,t0,x,g)
def buzz(t0,g=.4,d=.4):
    x=tone(110,d,'sq')*env(int(d*SR),.005,.05)+tone(117,d,'sq')*.5*env(int(d*SR),.005,.05); add(sfx,t0,lpf(x,1500),g)
def thump(t0,g=.7,f=60):
    d=.3;t=T(d); x=np.sin(2*np.pi*(f+60*np.exp(-t*30))*t)*np.exp(-t*12); add(sfx,t0,x,g)
def splash(t0,g=.9,big=True):
    d=1.4 if big else .5; x=noise(d); x=lpf(x,4500)*np.exp(-T(d)*(3.2 if big else 7))
    add(sfx,t0,x,g*.8); add(sfx,t0,hpf(noise(.35),1500)*np.exp(-T(.35)*10),g*.5)
    t=T(.5); add(sfx,t0,np.sin(2*np.pi*(180-120*t)*t)*np.exp(-t*9),g*.9)
    for k in range(10 if big else 4): # gotas
        pop(t0+.08+rng.random()*.9,f=900+rng.random()*900,g=.12)
def plink(t0,g=.25):
    f=1200+rng.random()*900; t=T(.18); add(sfx,t0,np.sin(2*np.pi*f*t)*np.exp(-t*30),g)
def slosh(t0,d,g=.4):
    x=lpf(noise(d),1800)*(.5+.5*np.sin(2*np.pi*3.2*T(d)))**2; add(sfx,t0,x*env(len(x),.05,.2),g)
def step(t0,g=.3):
    x=lpf(noise(.08),900)*np.exp(-T(.08)*45); add(sfx,t0,x,g)
def rub(t0,d,g=.3):
    x=hpf(lpf(noise(d),5000),1200)*(.4+.6*np.abs(np.sin(2*np.pi*1.7*T(d)))); add(sfx,t0,x*env(len(x),.05,.1),g)
def wind(t0,d,g=.2):
    x=lpf(hpf(noise(d),200),1100)*(.6+.4*np.sin(2*np.pi*.6*T(d))); add(sfx,t0,x*env(len(x),.5,.6),g)
def scratch(t0,g=.5):
    d=.35;x=sweep(1400,200,d,'sq')*np.exp(-T(d)*5); add(sfx,t0,lpf(x,3000)+hpf(noise(d),2000)*.2,g)
def sting(t0,notes,g=.35,d=.9):
    t=T(d)
    for f in notes: add(sfx,t0,(np.sin(2*np.pi*f*t)+.5*np.sin(2*np.pi*2*f*t)*np.exp(-t*3))*np.exp(-t*3.2),g/len(notes))
# ---------------- CENA 01 ----------------
add(sfx,0,lpf(noise(7),400)*.04)                      # ambiente de cozinha
for t0 in (.62,.85,1.05): add(sfx,t0,lpf(noise(.12),600)*np.exp(-T(.12)*25),.3) # goles
pop(2.05,900,.3)
add(sfx,1.9,sweep(180,640,2.05,'tri',2)*np.linspace(0,1,int(2.05*SR))**2*.28)   # suspense crescente
add(sfx,1.9,sweep(90,300,2.05,'sq',2)*np.linspace(0,1,int(2.05*SR))**3*.1)
for k,tb in enumerate(np.arange(2.3,3.9,.5-.05)): thump(tb,.5+k*.08)                  # coração em câmera lenta
whoosh(2.2,1.6,.35)
splash(3.95,1.0)
thump(3.95,1.0,50)
for tb in (4.3,4.85,5.4): boing(tb,.45,260); thump(tb,.5)
slosh(5.4,1.0,.5); [plink(6.7+i*.25) for i in range(14)]
whoosh(6.4,.4,.25)
pop(7.9,500,.25); add(sfx,7.9,sweep(300,260,.7,'tri')*env(int(.7*SR),.1,.3)*.12)
pop(9.0,820,.35)
scratch(9.9,.7); pop(9.95,1000,.5); boing(9.92,.4,420)
whoosh(10.45,.3,.6)
sting(10.6,[392,587,784,987],.7,1.4)                 # vinheta IAgora?
add(sfx,10.6,hpf(noise(.3),2500)*np.exp(-T(.3)*12),.4)
# ---------------- CENA 03 ----------------
for k in range(5): step(12.05+k*.196,.3); step(12.15+k*.196,.25)
whoosh(11.95,.35,.3)
add(sfx,13.0,lpf(hpf(noise(.7),300),900)*np.sin(np.linspace(0,np.pi,int(.7*SR)))*.2)
ding(13.9,1500,.15)
scratch(14.95,.6); pop(14.9,700,.4)
buzz(19.0,.5,.45); whoosh(19.2,.3,.4); ding(19.3,300,.25)
whoosh(20.5,.5,.4); add(sfx,20.6,hpf(lpf(noise(3.4),3000),500)*.05*(.5+.5*np.sin(2*np.pi*7*T(3.4))))
buzz(22.4,.3,.3)
# ---------------- CENA 04 ----------------
whoosh(23.75,.5,.55); whoosh(24.35,.3,.3); pop(24.5,700,.3)
for i,f in enumerate((880,660,440,330)): add(sfx,26.6+i*.12,sweep(f,f*.9,.3)*env(int(.3*SR),.005,.25)*.2)
pop(26.65,600,.3)
whoosh(29.4,.3,.3); buzz(29.9,.45,.45)
pop(31.12,500,.7); [add(sfx,31.5+k*.17,lpf(noise(.05),3000)*np.exp(-T(.05)*40),.5) for k in range(4)]
# ---------------- CENA 05 ----------------
whoosh(34.75,.5,.55); pop(35.3,700,.3)
for k in range(10): rub(36.2+k*.3,.28,.3)
[plink(35.9+i*.22,.15) for i in range(22)]
add(sfx,41.9,lpf(noise(.06),1200)*np.exp(-T(.06)*40),.6)
wind(42.3,3.8,.22)
ding(44.3,1175,.2); ding(44.45,1568,.2)
# ---------------- CENA 06 ----------------
whoosh(45.75,.5,.55); pop(46.4,700,.3)
add(sfx,47.4,lpf(noise(.05),2000)*np.exp(-T(.05)*40),.5)
add(sfx,48.1,tone(95,.9,'sq')*env(int(.9*SR),.3,.3)*.08)
whoosh(48.8,.5,.45); pop(49.5,420,.6); whoosh(49.5,.5,.35,False)
for tb in (51.0,51.5,52.0): buzz(tb,.3,.2); ding(tb+.02,500,.15)
pop(51.0,800,.25); [plink(54+i*.3,.2) for i in range(9)]
whoosh(56.75,.5,.55)
sting(57.1,[523,659,784,1047],.7,2.2); pop(57.1,900,.4)
# ---------------- MÚSICA (leve, descontraída, 108 bpm) ----------------
bpm=108; beat=60/bpm
prog=[(130.8,[261.6,329.6,392]),(110.0,[220,261.6,329.6]),(87.3,[174.6,220,261.6]),(98.0,[196,246.9,293.7])]
def play_music(t_start,t_end,gain):
    t=t_start; bar=0
    while t<t_end:
        root,ch=prog[bar%4]
        for b in range(4):
            tb=t+b*beat
            if tb>=t_end: break
            d=beat*.9; tt=T(d)
            add(mus,tb,np.sin(2*np.pi*root*tt)*np.exp(-tt*4)*.5,gain)           # baixo
            for f in ch: add(mus,tb+beat/2,tone(f*2,.2,'tri')*np.exp(-T(.2)*14)*.2,gain)   # pluck contratempo
            if b%2==0: add(mus,tb,lpf(noise(.06),3000)*np.exp(-T(.06)*50)*.4,gain*.6)   # kick-ish
            add(mus,tb+beat/2,hpf(noise(.04),6000)*np.exp(-T(.04)*60)*.3,gain*.5)      # hat
        t+=4*beat; bar+=1
play_music(12.0,56.9,.55)
play_music(0.0,3.9,0)  # silêncio no acidente
play_music(57.0,60.0,.5)
def norm(x,peak):
    m=np.max(np.abs(x))+1e-9; return x/m*peak
sfx=np.tanh(sfx*1.2); sfx=norm(sfx,.9); mus=norm(mus,.5)
# fade final
f=np.ones(N); f[-int(.4*SR):]=np.linspace(1,0,int(.4*SR)); sfx*=f; mus*=f
def save(name,x):
    with wave.open(name,'wb') as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(x,-1,1)*32767).astype('<i2').tobytes())
save('audio_sfx.wav',sfx); save('audio_music.wav',mus); print('ok')
