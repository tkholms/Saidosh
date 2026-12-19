"""Synthesises instruments, interface sounds and music: python synth_effects.py <out_dir>"""
import sys,os
import numpy as np,soundfile as sf,librosa
from scipy.signal import butter,sosfilt
SR=32000;rng=np.random.default_rng(3);O=sys.argv[1].rstrip('/')+'/';os.makedirs(O,exist_ok=True)
T=lambda d:np.arange(int(d*SR))/SR
hz=lambda m:440*2**((m-69)/12)
bp=lambda x,a,b:sosfilt(butter(2,[a,b],'band',fs=SR,output='sos'),x)
lp=lambda x,a:sosfilt(butter(2,a,'low',fs=SR,output='sos'),x)
def mix(*p):
    n=max(int(t*SR)+len(x) for t,x in p);y=np.zeros(n)
    for t,x in p:y[int(t*SR):int(t*SR)+len(x)]+=x
    return y
def mar(m,d=.9,a=.5):
    t=T(d);f=hz(m);return a*np.exp(-t*5)*(np.sin(2*np.pi*f*t)+.35*np.exp(-t*14)*np.sin(2*np.pi*f*3.93*t)+.1*np.exp(-t*30)*np.sin(2*np.pi*f*9.2*t))*np.minimum(1,t/.003)
def pluck(m,d=1.4,a=.5,b=.5):
    f=hz(m);N=int(SR/f);buf=lp(rng.uniform(-1,1,N*3),3800)[N:2*N];n=int(d*SR);y=np.empty(n)
    for i in range(0,n,N):
        k=min(N,n-i);y[i:i+k]=buf[:k];buf=.996*((1-b)*buf+b*np.roll(buf,1))
    return a*y/np.abs(y).max()*np.exp(-T(d)[:n]*1.5)
def piano(m,d=1.3,a=.4):
    t=T(d);f=hz(m);return a*sum(np.sin(2*np.pi*f*h*(1+.0003*h*h)*t)*np.exp(-t*(2.2+h*1.1))/h**1.4 for h in range(1,8))*np.minimum(1,t/.004)
def flute(m,d=.5,a=.35):
    t=T(d);f=hz(m);v=1+.004*np.sin(2*np.pi*5*t)*np.minimum(1,t*3);e=np.minimum(1,t/.06)*np.minimum(1,(d-t)/.08);ph=2*np.pi*np.cumsum(f*v)/SR
    return a*e*(np.sin(ph)+.25*np.sin(2*ph)+.06*np.sin(3*ph)+.05*bp(rng.normal(size=len(t)),f*.9,min(f*2.2,15000)))
def brass(m,d=.4,a=.16):
    t=T(d);f=hz(m);e=np.minimum(1,t/.05)*np.minimum(1,(d-t)/.07);ph=2*np.pi*f*t+.02*np.sin(2*np.pi*5.5*t)
    return a*e*sum(np.sin(h*ph)*(h**-.7)*np.exp(-(h/(2+6*e))**1.5) for h in range(1,14))
def bell(m,d=1.8,a=.35):
    t=T(d);f=hz(m);return a*sum(g*np.sin(2*np.pi*f*r*t)*np.exp(-t*k) for r,g,k in((1,1,2.5),(2.0,.6,3.5),(2.99,.4,5),(4.2,.25,7),(5.4,.15,10)))*np.minimum(1,t/.002)
def tom(f,d=.45,a=.8):
    t=T(d);return a*np.exp(-t*9)*np.sin(2*np.pi*(f*t+f*.05*(1-np.exp(-t*30))))+a*.15*np.exp(-t*60)*lp(rng.normal(size=len(t)),2500)
def shake(d=.09,a=.35):
    t=T(d);return a*bp(rng.normal(size=len(t)),4000,11000)*np.sin(np.pi*t/d)**2
def save(n,y,r=.1,pk=.75):
    y=np.asarray(y);y=y/np.sqrt((y**2).mean())*r;p=np.abs(y).max()
    if p>pk:y=np.tanh(y/pk)*pk
    sf.write(O+n+'.wav',y.astype(np.float32),SR)
if __name__=='__main__':
    save('drum',mix(*[(t,tom(f)) for t,f in((0,110),(.3,110),(.6,160),(.75,160),(.9,110),(1.35,110))]))
    save('piano',mix(*[(i*.24,piano(m)) for i,m in enumerate((60,64,67,72,67,72))]))
    save('guitar',mix(*[(i*.16,pluck(m)) for i,m in enumerate((52,59,64,67,71,76))],*[(1.15+i*.025,pluck(m)) for i,m in enumerate((55,59,62,67,71,79))]))
    save('trumpet',mix((0,brass(67,.2)),(.22,brass(67,.12)),(.36,brass(67,.12)),(.5,brass(72,.35)),(.88,brass(67,.2)),(1.1,brass(72,.7))),.07)
    save('bell',mix(*[(i*.32,bell(m)) for i,m in enumerate((88,84,88,84))]),.08)
    save('flute',mix(*[(i*.28,flute(m,.3 if i<5 else .7)) for i,m in enumerate((79,81,83,86,83,79))]),.08)
    save('maracas',mix(*[(i*.16,shake(.1,.5 if i%2 else .3)) for i in range(11)]),.07)
    t=T(2.2);gl=lambda a,b:(t>a)&(t<b);h=np.zeros_like(t)
    for a,d in((0,.3),(.55,.9)):
        s=T(d);e=np.sin(np.pi*s/d)**.7;x=e*np.sin(2*np.pi*(400*s+np.sin(np.pi*s/d)*4))*1.0+.08*e*np.sin(4*np.pi*400*s);h[int(a*SR):int(a*SR)+len(x)]+=x
    save('owl',h[:int(1.6*SR)],.1)
    t=T(2);f=190+25*np.sin(2*np.pi*1.1*t)+10*np.sin(2*np.pi*3.1*t);ph=2*np.pi*np.cumsum(f)/SR;save('bee',lp(sum(np.sin(h*ph)/h for h in range(1,9)),1900)*(.6+.4*np.sin(np.pi*t/2)),.06)
    t=T(3);n=rng.normal(size=len(t));g=.5+.5*np.sin(2*np.pi*.45*t-1.2);save('wind',(bp(n,250,700)*(.4+g)+.35*bp(n,700,1500)*g**2)*np.sin(np.pi*t/3)**.5,.07)
    # interface
    t=T(.12);save('tap',np.sin(2*np.pi*(520*t+900*t*t))*np.exp(-t*35),.09)
    t=T(.14);save('pop',np.sin(2*np.pi*(300*t+2600*t*t))*np.exp(-t*28)*np.minimum(1,t/.002)+.1*rng.normal(size=len(t))*np.exp(-t*90),.12)
    save('good',mix(*[(i*.085,mar(m,.8)) for i,m in enumerate((72,76,79,84))]),.09)
    t=T(.35);save('soft',mix((0,mar(64,.3,.4)),(.12,mar(62,.35,.4))),.05)
    save('win',mix(*[(i*.11,mar(m,1)) for i,m in enumerate((67,72,76,79,76,79,84))],(.77,bell(96,1.2,.12)),(.85,mar(88,1,.3))),.09)
    save('flip',bp(rng.normal(size=int(.11*SR)),1500,6000)*np.sin(np.pi*T(.11)/.11)**2,.05)
    save('sparkle',mix(*[(i*.05,bell(m,.6,.2)) for i,m in enumerate((91,96,100,103,108))]),.05)
    # original background tunes: soft marimba + plucked bass, seamless loops
    def loop(name,bpm,ch,mel,bars,lead):
        b=60/bpm;L=int(bars*4*b*SR);y=np.zeros(L+3*SR)
        def add(t,x,g=1):
            i=int(t*SR);y[i:i+len(x)]+=g*x
        for k in range(bars):
            c=ch[k%len(ch)];t0=k*4*b
            add(t0,pluck(c[0]-12,1.6,.5));add(t0+2*b,pluck(c[2]-24,1.4,.4))
            for j,n in enumerate((0,2,1,2,3,2,1,2)): add(t0+j*b/2,pluck((list(c)+[c[0]+12])[n],.9,.16))
            for j in range(8): add(t0+j*b/2,shake(.06,.05 if j%2 else .025))
        for t,m,d in mel: add(t*b,lead(m,d*b),1)
        y[:3*SR]+=y[L:L+3*SR];y=y[:L];y=lp(y,7500);save(name,y,.055,.5)
    I=(60,64,67);F=(53,57,60);G=(55,59,62);Am=(57,60,64);Em=(52,55,59);Dm=(50,53,57)
    def M(s):
        r=[];t=0
        for tok in s.split():
            n,d=tok.split(':');d=float(d)
            if n!='r': r.append((t,int(n),d))
            t+=d
        return r
    a='76:1 79:1 81:.5 79:.5 76:1 74:1 72:1 74:2 76:1 79:1 84:1 81:1 79:3 r:1 81:1 79:.5 81:.5 79:1 76:1 74:1 76:1 72:2 74:.5 76:.5 74:1 72:1 69:1 67:3 r:1 '
    c='72:1 76:1 79:2 81:.5 79:.5 77:1 76:2 74:1 77:1 81:2 79:.5 77:.5 74:1 76:2 72:1 76:1 79:1 84:1 81:2 79:1 76:1 74:1 76:.5 74:.5 72:1 74:1 72:3 r:1 '
    loop('music-menu',104,[I,F,I,G,F,I,Am,G,I,F,Dm,I,I,F,G,I],M(a+c),16,lambda m,d:mar(m,1.0,.42))
    e='67:2 72:2 71:1 67:1 64:2 69:2 72:1 69:1 67:4 65:2 69:2 67:1 64:1 60:2 62:2 65:1 64:1 62:4 '
    loop('music-play',88,[I,Em,F,I,F,I,Dm,G],M(e),8,lambda m,d:mar(m+12,1.2,.28)+0)
    for m in('music-menu','music-play'): print(m,sf.info(O+m+'.wav').duration)
