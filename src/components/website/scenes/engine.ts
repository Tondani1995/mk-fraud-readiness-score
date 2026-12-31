/**
 * A small WebGL2 renderer for MK's models. One hidden context draws every model on the page in turn
 * and copies the picture to that model's own canvas, so a page can hold many models at the cost of one.
 *
 * It knows two rounded solids (a block and a round), one key light with soft shadows, sky light with
 * contact shading, and a handful of printed or moulded surfaces. No library and no image files.
 */
export type Vec3 = readonly [number, number, number];
export type Instance = {
  round: boolean;
  c: Vec3;
  half: Vec3;
  /** How far the edges roll over. */
  bevel: number;
  /** How round the corners are, seen along `axis`. Never less than the roll of the edges. */
  corner: number;
  /** The direction the corners are cut through: 0 for x, 1 for y, 2 for z. */
  axis: number;
  /** Size of the top as a share of the bottom. */
  taper: number;
  yaw: number;
  pitch: number;
  surface: number;
  color: Vec3;
  alpha: number;
  rough: number;
  metal: number;
  glow: number;
  group: string | null;
  solid: boolean;
};
export type Camera = { yaw: number; elevation: number; pivot: Vec3; base: readonly [number, number]; lens: number };
export type View = { x: number; y: number; w: number; h: number };

const FLOATS = 20;
const rad = Math.PI / 180;

const INSTANCE = `
layout(location=0) in vec3 aN; layout(location=1) in vec3 aS;
layout(location=2) in vec4 i0; layout(location=3) in vec4 i1; layout(location=4) in vec4 i2;
layout(location=5) in vec4 i3; layout(location=6) in vec4 i4;
uniform mat3 uRot; uniform vec3 uPivot;
mat3 turn(){ float c=cos(i2.x),s=sin(i2.x),p=cos(i2.y),q=sin(i2.y);
  return mat3(c,s,0., -s*p,c*p,q, s*q,-c*q,p); }
/* aN.xy is the way out from the corner, aN.z the angle of the rolled edge, aS the corner itself. */
vec3 along(vec3 v){ return i4.w<.5?v.zxy:i4.w<1.5?v.yzx:v; }
vec3 localN(){ return along(vec3(aN.xy*cos(aN.z),sin(aN.z))); }
vec3 localPos(){ vec3 h=i4.w<.5?i1.yzx:i4.w<1.5?i1.zxy:i1.xyz; float b=min(i1.w,min(h.x,min(h.y,h.z))); float r=max(b,min(i2.w,min(h.x,h.y)));
  vec3 l=along(vec3(aS.xy*(h.xy-r)+aN.xy*(r-b+b*cos(aN.z)), aS.z*(h.z-b)+b*sin(aN.z)));
  l.xy*=mix(1.,i0.w,(l.z+i1.z)/(2.*i1.z)); return l; }
vec3 room(vec3 l){ return uRot*(i0.xyz+turn()*l-uPivot); }
`;
const VERTEX = `#version 300 es
precision highp float;
${INSTANCE}
uniform vec4 uCam; uniform vec4 uMap; uniform float uDepth;
out vec3 vRoom; out vec3 vN; out vec3 vLocal; out vec3 vLN; flat out vec3 vHalf; flat out float vCorner; flat out vec4 vColor; flat out vec4 vMat;
void main(){
  vec3 l=localPos(); vec3 r=room(l);
  vec3 aim=localN(); vLocal=l; vHalf=i1.xyz; vCorner=max(i1.w,i2.w); vLN=aim; vColor=i3; vMat=vec4(i4.xyz,i2.z);
  vec3 n=aim; n.z+=(1.-i0.w)*dot(abs(n.xy),i1.xy)/(2.*i1.z);
  vN=uRot*turn()*normalize(n); vRoom=r;
  float depth=r.y*uCam.y+r.z*uCam.x; float w=1.-uCam.z*depth;
  vec2 s=vec2(r.x, r.y*uCam.x-r.z*uCam.y);
  gl_Position=vec4(uMap.x*s.x+uMap.z*w, -uMap.y*s.y+uMap.w*w, -depth*uDepth*w, w);
}`;
const CAST = `#version 300 es
precision highp float;
${INSTANCE}
uniform mat3 uLight; uniform vec4 uBounds;
void main(){ vec3 p=uLight*(room(localPos())-uBounds.xyz)/uBounds.w; gl_Position=vec4(p.xy,-p.z,1.); }`;
const CAST_FRAGMENT = `#version 300 es
precision mediump float; void main(){}`;

const LIGHTING = `
uniform mat3 uLight; uniform vec4 uBounds; uniform highp sampler2DShadow uShadow; uniform highp sampler2D uShadowRaw; uniform highp sampler2D uSky;
uniform vec4 uCam;
const float GOLDEN=2.39996323;
float grain(){ return fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715)))); }
float sun(vec3 p, vec3 n){
  vec3 q=uLight*(p+n*1.5-uBounds.xyz)/uBounds.w; vec2 uv=q.xy*.5+.5; float z=(-q.z)*.5+.5-.0022; if(max(abs(q.x),abs(q.y))>.985||z>.999) return 1.;
  float spin=grain()*6.2831; float near=0.; float hits=0.;
  for(int i=0;i<10;i++){ float a=float(i)*GOLDEN+spin; vec2 o=vec2(cos(a),sin(a))*sqrt((float(i)+.5)/10.)*9./uBounds.w*.5;
    float d=texture(uShadowRaw,uv+o).r; if(d<z){ near+=d; hits+=1.; } }
  if(hits<.5) return 1.;
  float gap=(z-near/hits)*2.*uBounds.w; float spread=clamp(gap*.13,.7,14.)/uBounds.w*.5; float lit=0.;
  for(int i=0;i<22;i++){ float a=float(i)*GOLDEN+spin; vec2 o=vec2(cos(a),sin(a))*sqrt((float(i)+.5)/22.)*spread; lit+=texture(uShadow,vec3(uv+o,z)); }
  return lit/22.;
}
/* Sky light: how much of the sky each point can see over whatever stands around it. */
float sky(vec3 p, vec3 n){
  p+=n*1.4; float open=0.; float sum=0.; float spin=grain()*.785;
  for(int d=0;d<8;d++){ float a=float(d)*.7854+spin; vec2 dir=vec2(cos(a),sin(a)); float weight=max(0.,.35+dot(dir,n.xy)); if(n.z>.7) weight=1.; if(weight<=0.) continue; float top=0.;
    for(int s=0;s<4;s++){ float r=s==0?3.:s==1?8.:s==2?18.:36.; vec2 q=(p.xy+dir*r-uBounds.xy)/uBounds.w; float h=(1.-2.*texture(uSky,q*.5+.5).r)*uBounds.w+uBounds.z; top=max(top,min(h-p.z-.4,52.)/r); }
    open+=weight/(1.+top*top); sum+=weight; }
  return sum>0.?open/sum:1.;
}`;

const FRAGMENT = `#version 300 es
precision highp float;
in vec3 vRoom; in vec3 vN; in vec3 vLocal; in vec3 vLN; flat in vec3 vHalf; flat in float vCorner; flat in vec4 vColor; flat in vec4 vMat;
uniform vec3 uSun; out vec4 outColor;
${LIGHTING}
float line(float v,float w){ float f=fwidth(v)+1e-4; return smoothstep(w+f,w-f,abs(v)); }
float within(vec2 p,vec2 h,vec2 f){ vec2 s=smoothstep(h+f,h-f,abs(p)); return s.x*s.y; }
float inside(vec2 p,vec2 h){ return within(p,h,fwidth(p)+1e-4); }
float hash(vec2 p){ return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5453); }
vec3 room(vec3 r,float rough){
  float up=smoothstep(-.35,.9,r.z); vec3 c=mix(vec3(.30,.34,.40),vec3(.70,.74,.80),up);
  float soft=mix(.03,.35,rough); vec2 q=r.xy-vec2(-.42,.30);
  c+=vec3(1.5)*smoothstep(.34+soft,.34-soft,abs(q.x))*smoothstep(.24+soft,.24-soft,abs(q.y))*smoothstep(0.,.3,r.z)*(1.-rough*.8);
  return c; }
void main(){
  vec3 n=normalize(vN); vec3 base=vColor.rgb; float rough=vMat.x, metal=vMat.y, glow=vMat.z; int s=int(vMat.w+.5);
  vec3 a=abs(vLN); bool top=a.z>.8; vec2 f; vec2 h; float side=0.;
  if(top){ f=vLocal.xy; h=vHalf.xy; } else if(a.x>a.y){ f=vec2(vLocal.y,vLocal.z); h=vHalf.yz; side=1.; } else { f=vec2(vLocal.x,vLocal.z); h=vHalf.xz; side=2.; }
  bool flatFace=max(a.x,max(a.y,a.z))>.985;
  if(s==1 && !top){ /* corrugated container */
    float w=f.x*1.35; float e=smoothstep(h.x*.96,h.x*.9,abs(f.x))*smoothstep(h.y*.9,h.y*.8,abs(f.y)); float k=clamp(sin(w)*2.4,-1.,1.);
    float sl=cos(w)*e*(1.-k*k)*1.1; vec3 t=side==1.?vec3(0.,1.,0.):vec3(1.,0.,0.); n=normalize(n-normalize(cross(cross(n,t),n)+1e-5)*sl*.55); base*=mix(1.,.9+.1*k,e);
  } else if(s==2 && !top && flatFace){ /* glazed facade */
    vec2 cell=vec2(7.2,9.4); vec2 g=vec2(f.x, f.y+h.y-3.); vec2 count=max(vec2(1.),floor(vec2(h.x*2.-max(4.,vCorner*1.5),h.y*2.-5.)/cell)); vec2 pad=vec2((h.x*2.-count.x*cell.x)*.5-h.x,0.);
    vec2 u=vec2(g.x-pad.x,g.y)/cell; vec2 id=floor(u); if(id.x>=0.&&id.x<count.x&&id.y>=0.&&id.y<count.y){ float m=within(fract(u)-.5,vec2(.36,.38),fwidth(f)/cell+1e-4); float v=hash(id+vHalf.xy+side*7.);
      base=mix(base,mix(vec3(.035,.07,.13),vec3(.16,.26,.36),v*v),m); rough=mix(rough,.06,m); glow=mix(glow,step(.86,v)*.5,m); }
  } else if(s==3 && flatFace && !top && side==2.){ /* working screen */
    float m=inside(f,h-vec2(1.6)); vec2 u=(f+h-1.6)/(2.*(h-1.6)); vec3 c=vec3(.02,.05,.11);
    float bar=step(fract(u.x*7.),.62)*step(u.y,.12+.38*hash(vec2(floor(u.x*7.),vHalf.x)))*step(.08,u.y); float rows=step(.62,u.y)*step(u.y,.9)*step(fract(u.y*14.),.45)*step(u.x,.35+.5*hash(vec2(floor(u.y*14.),3.)))*step(.06,u.x);
    c=mix(c,vec3(.36,.62,.60),bar); c=mix(c,vec3(.62,.70,.80),rows); base=mix(base*.3,c,m); glow=m*.85; rough=.12;
  } else if(s==4 && !top){ float g=atan(vLocal.y,vLocal.x)*8.; float k=cos(g); vec3 t=normalize(vec3(-n.y,n.x,0.)); n=normalize(n+t*sin(g)*.42); base*=.93+.07*k; /* fluted column */
  } else if(s==5 && !top){ float g=atan(vLocal.y,vLocal.x)*26.; float z=fract((vLocal.z+vHalf.z)/3.2); base*=mix(.55,1.,smoothstep(0.,.16,z)*smoothstep(1.,.84,z))*(.9+.1*cos(g)); /* coins */
  } else if(s==5){ float r=length(vLocal.xy)/vHalf.x; base*=1.-.22*smoothstep(.05,.0,abs(r-.78));
  } else if(s==6){ vec2 u=top?f:f; float g=hash(vec2(floor(u.y*1.4),2.)); float v=sin(u.x*.12+g*6.+sin(u.y*1.7)*.8); base*=.93+.07*v; base*=1.-.12*step(.95,fract(u.y*.09)); /* timber */
  } else if(s==7 && !top){ float g=fract((f.y+h.y)/6.); base*=mix(.62,1.,smoothstep(.0,.12,g)); base*=1.-.25*line(abs(f.x)-h.x*.82,.35); /* crate */
  } else if(s==8 && top){ /* printed page: a heading, then lines of words */
    float row=max(2.3,h.y*2./24.); float y=(f.y+h.y)/row; float x=(f.x+h.x)/row; float wide=2.*h.x/row; float ln=floor(y); float v=fract(y); float fy=fwidth(f.y)/row; float fx=fwidth(f.x)/row;
    float para=mod(ln,6.); float ends=(wide-2.2)*(para==5.?.45:.86+.14*hash(vec2(ln,h.x))); float cell=floor(x*1.1+hash(vec2(ln,1.))*3.); float gap=step(.13,fract(x*1.1+hash(vec2(ln,1.))*3.))*step(.04,hash(vec2(cell,ln)));
    float body=step(4.,ln)*step(ln,22.)*step(1.,para+.5)*smoothstep(.24+fy,.24-fy,abs(v-.5))*step(2.2,x)*smoothstep(ends+fx,ends-fx,x)*gap;
    float head=smoothstep(.55+fy,.55-fy,abs(y-2.2))*step(2.2,x)*step(x,wide*.6); base=mix(base,vec3(.10,.17,.29),max(body*.55,head*.85)*mix(1.,.75,clamp(fy*2.,0.,1.)));
  } else if(s==9 && !top){ /* rack of equipment */
    float y=(f.y+h.y); float r=floor(y/6.); float v=fract(y/6.); float m=within(vec2(f.x,(v-.5)*6.),vec2(h.x-max(1.8,vCorner),2.35),fwidth(f)+1e-4)*float(flatFace); base=mix(base*.6,vec3(.045,.075,.13),m); rough=.3;
    float led=m*within(vec2(fract((f.x+h.x)/3.)-.5,(v-.5)*3.),vec2(.2,.32),fwidth(f)*.4+1e-4)*step(h.x*.35,f.x)*step(.4,hash(vec2(floor((f.x+h.x)/3.),r))); base=mix(base,vec3(.45,.85,.80),led); glow=max(glow,led*1.1);
    base=mix(base,vec3(.12,.17,.25),m*(1.-led)*step(fract((f.x+h.x)/1.6),.5)*step(f.x,h.x*.2));
  } else if(s==10 && top){ vec2 u=vec2(f.x+h.x,f.y+h.y); vec2 g=fract(u/vec2(3.4,3.4)); float m=inside(f,h-1.4)*within(g-.5,vec2(.38),fwidth(f)/3.4+1e-4); base=mix(base,base*.45,m); /* keys */
  } else if(s==11 && !top){ float g=fract((f.y+h.y)/7.5); base*=mix(.7,1.,smoothstep(0.,.1,g)); base*=mix(1.,.8,smoothstep(.05,.02,abs(fract((f.x+h.x)/13.+.5*mod(floor((f.y+h.y)/7.5),2.))-.5))); /* masonry */
  } else if(s==12 && top){ vec2 g=abs(fract(f/14.)-.5); float w=max(fwidth(f.x),fwidth(f.y))/14.; base*=1.-.10*smoothstep(.49-w*1.2,.5,max(g.x,g.y)); /* setting-out grid */
  }
  vec3 V=vec3(0.,uCam.y,uCam.x); float nv=max(dot(n,V),.02); float nl=max(dot(n,uSun),0.); float lit=nl>0.?sun(vRoom,n):0.; float open=sky(vRoom,n);
  vec3 bounce=vec3(.33,.36,.41), above=vec3(.46,.50,.56); vec3 ambient=mix(bounce*.72,above,n.z*.5+.5)*mix(.34,1.,open); ambient+=vec3(.10,.11,.13)*max(dot(n,normalize(vec3(.8,.5,.1))),0.)*open;
  vec3 light=ambient+vec3(1.02,.99,.94)*.70*nl*lit; vec3 F0=mix(vec3(.04),base,metal); vec3 F=F0+(max(vec3(1.-rough),F0)-F0)*pow(1.-nv,5.);
  vec3 H=normalize(V+uSun); float nh=max(dot(n,H),0.); float al=rough*rough; float d=nh*nh*(al*al-1.)+1.; float D=al*al/(3.1416*d*d); float g=.25/mix(nl*nv+.04,1.,rough);
  vec3 spec=F*min(D*g,7.)*nl*lit*.8+F*room(reflect(-V,n),rough)*mix(.45,1.,open);
  vec3 c=base*(1.-metal)*light+spec; c=mix(c,base*1.15+spec*.4,clamp(glow,0.,1.));
  float alpha=vColor.a; if(alpha<1.){ float edge=pow(1.-nv,2.5); alpha=clamp(alpha+edge*.35+dot(spec,vec3(.33))*.45,0.,.96); }
  c=c/(1.+max(c-.82,0.)*.55); outColor=vec4(pow(clamp(c,0.,1.),vec3(1./2.2))*alpha,alpha);
}`;

const GROUND_VERTEX = `#version 300 es
precision highp float; layout(location=1) in vec3 aS;
uniform vec4 uCam; uniform vec4 uMap; uniform float uDepth; uniform vec4 uBounds; uniform float uFloor; out vec3 vRoom;
void main(){ vec3 r=vec3(uBounds.xy+aS.xy*uBounds.w*1.9,uFloor); vRoom=r; float depth=r.y*uCam.y+r.z*uCam.x; float w=1.-uCam.z*depth; vec2 s=vec2(r.x,r.y*uCam.x-r.z*uCam.y);
  gl_Position=vec4(uMap.x*s.x+uMap.z*w,-uMap.y*s.y+uMap.w*w,-depth*uDepth*w,w); }`;
const GROUND_FRAGMENT = `#version 300 es
precision highp float; in vec3 vRoom; uniform vec4 uTint; uniform vec4 uPicture; uniform float uReach; out vec4 outColor;
${LIGHTING}
void main(){ vec3 n=vec3(0.,0.,1.); float away=length(vRoom.xy-uBounds.xy)/uReach; float a=(1.-sun(vRoom,n))*.62+(1.-sky(vRoom,n))*.5; a=clamp(a,0.,1.)*uTint.a*smoothstep(1.02,.62,away);
  /* A shadow that reaches the edge of the picture fades out before it. */
  vec2 edge=min(gl_FragCoord.xy-uPicture.xy,uPicture.xy+uPicture.zw-gl_FragCoord.xy)/uPicture.zw; a*=smoothstep(0.,.16,edge.x)*smoothstep(0.,.08,edge.y); outColor=vec4(uTint.rgb*a,a); }`;

type Mesh = { vao: WebGLVertexArrayObject; count: number };
type Program = { id: WebGLProgram; at: (name: string) => WebGLUniformLocation | null };

/** Rows of a solid from the middle of its base to the middle of its top: whether at the centre, roll of the edge, end. */
const PROFILE = (() => {
  const rows: [number, number, number][] = [[0, -90, -1]];
  for (const end of [-1, 1]) for (let i = 0; i <= 5; i += 1) rows.push([1, end < 0 ? -90 + i * 18 : i * 18, end]);
  rows.push([0, 90, 1]);
  return rows;
})();
/** Wraps the profile round a list of columns, each a way out and the corner it starts from. */
function turned(columns: readonly (readonly [number, number, number, number])[]) {
  const data: number[] = [];
  const index: number[] = [];
  for (const [out, roll, end] of PROFILE) for (const [dx, dy, sx, sy] of columns) data.push(dx * out, dy * out, roll * rad, sx * out, sy * out, end);
  const row = columns.length;
  for (let p = 0; p < PROFILE.length - 1; p += 1) for (let i = 0; i < row - 1; i += 1) {
    const a = p * row + i;
    index.push(a, a + 1, a + row + 1, a, a + row + 1, a + row);
  }
  return { data, index };
}

/** The block: rounded corners one way and rolled edges the other, so light catches it as it does a moulded object. */
function blockMesh() {
  const STEPS = 7;
  const columns: [number, number, number, number][] = [];
  [[1, 1], [-1, 1], [-1, -1], [1, -1]].forEach(([sx, sy], corner) => {
    for (let i = 0; i <= STEPS; i += 1) { const a = (corner * 90 + (i / STEPS) * 90) * rad; columns.push([Math.cos(a), Math.sin(a), sx, sy]); }
  });
  columns.push(columns[0]);
  return turned(columns);
}

/** The round: a drum with rolled edges that becomes a ball or a rod when the edge is as wide as the drum. */
function roundMesh() {
  const SEGMENTS = 48;
  return turned(Array.from({ length: SEGMENTS + 1 }, (_, i) => { const a = (i / SEGMENTS) * Math.PI * 2; return [Math.cos(a), Math.sin(a), Math.cos(a), Math.sin(a)] as const; }));
}

/** A flat square, stretched to a floor that only receives shadow. */
const FLOOR = { data: [-1, -1, 1, -1, 1, 1, -1, 1].flatMap((v, i, all) => (i % 2 ? [] : [0, 0, 0, v, all[i + 1], 0])), index: [0, 1, 2, 0, 2, 3] };

const SHADOW = 1024;
const SKY = 512;
const SUN: Vec3 = (() => { const v = [-0.62, 0.42, 0.98]; const l = Math.hypot(...v); return [v[0] / l, v[1] / l, v[2] / l]; })();
/** Rows of a matrix whose third row points at the light, as a column-major array. */
const LIGHT = (() => {
  const x = [SUN[1], -SUN[0], 0]; const l = Math.hypot(...x); const X = x.map((v) => v / l);
  const Y = [SUN[1] * X[2] - SUN[2] * X[1], SUN[2] * X[0] - SUN[0] * X[2], SUN[0] * X[1] - SUN[1] * X[0]];
  return [X[0], Y[0], SUN[0], X[1], Y[1], SUN[1], X[2], Y[2], SUN[2]];
})();
const ABOVE = [1, 0, 0, 0, 1, 0, 0, 0, 1];

function build() {
  const canvas = document.createElement('canvas');
  const gl = canvas.getContext('webgl2', { alpha: true, antialias: true, premultipliedAlpha: true, powerPreference: 'low-power', failIfMajorPerformanceCaveat: true });
  if (!gl) return null;
  const compile = (type: number, source: string) => {
    const shader = gl.createShader(type)!;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(shader) ?? 'shader');
    return shader;
  };
  const program = (vertex: string, fragment: string): Program => {
    const id = gl.createProgram()!;
    gl.attachShader(id, compile(gl.VERTEX_SHADER, vertex));
    gl.attachShader(id, compile(gl.FRAGMENT_SHADER, fragment));
    gl.linkProgram(id);
    if (!gl.getProgramParameter(id, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(id) ?? 'program');
    const cache = new Map<string, WebGLUniformLocation | null>();
    return { id, at: (name) => { if (!cache.has(name)) cache.set(name, gl.getUniformLocation(id, name)); return cache.get(name)!; } };
  };
  const model = program(VERTEX, FRAGMENT);
  const cast = program(CAST, CAST_FRAGMENT);
  const ground = program(GROUND_VERTEX, GROUND_FRAGMENT);

  const instances = gl.createBuffer()!;
  const mesh = ({ data, index }: { data: number[]; index: number[] }): Mesh => {
    const vao = gl.createVertexArray()!;
    gl.bindVertexArray(vao);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(data), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 24, 0);
    gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1, 3, gl.FLOAT, false, 24, 12);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(index), gl.STATIC_DRAW);
    gl.bindBuffer(gl.ARRAY_BUFFER, instances);
    for (let i = 2; i < 7; i += 1) {
      gl.enableVertexAttribArray(i);
      gl.vertexAttribPointer(i, 4, gl.FLOAT, false, FLOATS * 4, (i - 2) * 16);
      gl.vertexAttribDivisor(i, 1);
    }
    return { vao, count: index.length };
  };
  const block = mesh(blockMesh());
  const round = mesh(roundMesh());
  const floor = mesh(FLOOR);

  const target = (size: number) => {
    const texture = gl.createTexture()!;
    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.texStorage2D(gl.TEXTURE_2D, 1, gl.DEPTH_COMPONENT24, size, size);
    for (const key of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, key, gl.CLAMP_TO_EDGE);
    for (const key of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, key, gl.NEAREST);
    const frame = gl.createFramebuffer()!;
    gl.bindFramebuffer(gl.FRAMEBUFFER, frame);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, texture, 0);
    gl.drawBuffers([gl.NONE]);
    gl.readBuffer(gl.NONE);
    return { texture, frame, size };
  };
  const shadow = target(SHADOW);
  const above = target(SKY);
  const compare = gl.createSampler()!;
  gl.samplerParameteri(compare, gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE);
  gl.samplerParameteri(compare, gl.TEXTURE_COMPARE_FUNC, gl.LEQUAL);
  gl.samplerParameteri(compare, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.samplerParameteri(compare, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.samplerParameteri(compare, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.samplerParameteri(compare, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);

  let packed = new Float32Array(FLOATS * 256);
  const upload = (list: readonly Instance[]) => {
    if (packed.length < list.length * FLOATS) packed = new Float32Array(list.length * FLOATS * 2);
    list.forEach((item, i) => packed.set([
      ...item.c, item.taper, ...item.half, item.bevel, item.yaw, item.pitch, item.surface, item.corner, ...item.color, item.alpha, item.rough, item.metal, item.glow, item.axis,
    ], i * FLOATS));
    gl.bindBuffer(gl.ARRAY_BUFFER, instances);
    gl.bufferData(gl.ARRAY_BUFFER, packed.subarray(0, list.length * FLOATS), gl.DYNAMIC_DRAW);
  };
  const draw = (list: readonly Instance[]) => {
    for (let from = 0; from < list.length;) {
      let to = from + 1;
      while (to < list.length && list[to].round === list[from].round) to += 1;
      const shape = list[from].round ? round : block;
      gl.bindVertexArray(shape.vao);
      gl.bindBuffer(gl.ARRAY_BUFFER, instances);
      for (let i = 0; i < 5; i += 1) gl.vertexAttribPointer(2 + i, 4, gl.FLOAT, false, FLOATS * 4, from * FLOATS * 4 + i * 16);
      gl.drawElementsInstanced(gl.TRIANGLES, shape.count, gl.UNSIGNED_SHORT, 0, to - from);
      from = to;
    }
  };

  /** Draws one model and returns the shared canvas, holding the picture in its top left corner. */
  const render = (list: readonly Instance[], camera: Camera, view: View, width: number, height: number, dark: boolean) => {
    if (gl.isContextLost()) return null;
    if (canvas.width < width || canvas.height < height) {
      canvas.width = Math.max(canvas.width, width);
      canvas.height = Math.max(canvas.height, height);
    }
    const c = Math.cos(camera.yaw * rad);
    const s = Math.sin(camera.yaw * rad);
    const rot = [c, s, 0, -s, c, 0, 0, 0, 1];
    const seen = list.filter((item) => item.alpha >= 1).sort((a, b) => Number(a.round) - Number(b.round));
    const se = Math.sin(camera.elevation * rad);
    const ce = Math.cos(camera.elevation * rad);
    const toRoom = ([x, y, z]: Vec3): Vec3 => {
      const dx = x - camera.pivot[0]; const dy = y - camera.pivot[1];
      return [dx * c - dy * s, dx * s + dy * c, z - camera.pivot[2]];
    };
    const near = (item: Instance) => { const r = toRoom(item.c); return r[1] * ce + r[2] * se; };
    const clear = list.filter((item) => item.alpha < 1).sort((a, b) => near(a) - near(b));

    let low = Infinity; let radius = 1;
    const box = { lo: [Infinity, Infinity, Infinity], hi: [-Infinity, -Infinity, -Infinity] };
    for (const item of seen) {
      low = Math.min(low, item.c[2] - Math.abs(Math.cos(item.pitch)) * item.half[2] - Math.abs(Math.sin(item.pitch)) * item.half[1]);
      for (let i = 0; i < 3; i += 1) {
        const e = item.pitch || item.yaw ? Math.max(...item.half) : i < 2 ? item.half[i] : item.half[2];
        box.lo[i] = Math.min(box.lo[i], item.c[i] - e); box.hi[i] = Math.max(box.hi[i], item.c[i] + e);
      }
    }
    if (!seen.length) return null;
    const middle = toRoom([(box.lo[0] + box.hi[0]) / 2, (box.lo[1] + box.hi[1]) / 2, (box.lo[2] + box.hi[2]) / 2]);
    radius = Math.hypot(box.hi[0] - box.lo[0], box.hi[1] - box.lo[1], box.hi[2] - box.lo[2]) / 2 + 8;
    const bounds = [...middle, radius];

    gl.disable(gl.BLEND); gl.enable(gl.DEPTH_TEST); gl.depthMask(true); gl.disable(gl.CULL_FACE);
    upload(seen);
    gl.useProgram(cast.id);
    gl.uniformMatrix3fv(cast.at('uRot'), false, rot);
    gl.uniform3fv(cast.at('uPivot'), [...camera.pivot]);
    gl.uniform4fv(cast.at('uBounds'), bounds);
    for (const [map, light] of [[shadow, LIGHT], [above, ABOVE]] as const) {
      gl.bindFramebuffer(gl.FRAMEBUFFER, map.frame);
      gl.viewport(0, 0, map.size, map.size);
      gl.clearDepth(1);
      gl.clear(gl.DEPTH_BUFFER_BIT);
      gl.uniformMatrix3fv(cast.at('uLight'), false, light);
      draw(seen);
    }

    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.viewport(0, canvas.height - height, width, height);
    gl.enable(gl.SCISSOR_TEST); gl.scissor(0, canvas.height - height, width, height);
    gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, shadow.texture); gl.bindSampler(0, compare);
    gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, shadow.texture); gl.bindSampler(1, null);
    gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D, above.texture); gl.bindSampler(2, null);
    const map = [2 / view.w, 2 / view.h, (2 * (camera.base[0] - view.x)) / view.w - 1, 1 - (2 * (camera.base[1] - view.y)) / view.h];
    const shared = (p: Program) => {
      gl.useProgram(p.id);
      gl.uniform4f(p.at('uCam'), se, ce, camera.lens, 0);
      gl.uniform4fv(p.at('uMap'), map);
      gl.uniform1f(p.at('uDepth'), 1 / (radius * 3 + 60));
      gl.uniform4fv(p.at('uBounds'), bounds);
      gl.uniformMatrix3fv(p.at('uLight'), false, LIGHT);
      gl.uniform1i(p.at('uShadow'), 0); gl.uniform1i(p.at('uShadowRaw'), 1); gl.uniform1i(p.at('uSky'), 2);
    };

    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    shared(ground);
    gl.uniform4f(ground.at('uPicture'), 0, canvas.height - height, width, height);
    gl.uniform1f(ground.at('uFloor'), low - camera.pivot[2]);
    // Measured from how wide the model stands, so a tall stack does not throw a hard shape across the page beside it.
    gl.uniform1f(ground.at('uReach'), Math.min(radius, Math.hypot(box.hi[0] - box.lo[0], box.hi[1] - box.lo[1]) * 0.62 + 24));
    gl.uniform4fv(ground.at('uTint'), dark ? [0, 0.005, 0.03, 0.85] : [0.02, 0.07, 0.16, 0.5]);
    gl.depthMask(false);
    gl.bindVertexArray(floor.vao);
    gl.drawElements(gl.TRIANGLES, floor.count, gl.UNSIGNED_SHORT, 0);
    gl.enable(gl.CULL_FACE); gl.frontFace(gl.CW); gl.depthMask(true);

    shared(model);
    gl.uniformMatrix3fv(model.at('uRot'), false, rot);
    gl.uniform3fv(model.at('uPivot'), [...camera.pivot]);
    gl.uniform3fv(model.at('uSun'), [...SUN]);
    gl.disable(gl.BLEND);
    draw(seen);
    if (clear.length) {
      gl.enable(gl.BLEND); gl.depthMask(false);
      upload(clear);
      draw(clear);
      gl.depthMask(true);
    }
    gl.disable(gl.SCISSOR_TEST);
    return canvas;
  };
  return { canvas, render };
}

type Engine = NonNullable<ReturnType<typeof build>>;
let engine: Engine | null | undefined;
const lost = new Set<() => void>();

/** The shared renderer, or null where the device cannot draw solids well. The line drawing stays there. */
export function getEngine(): Engine | null {
  if (engine === undefined) {
    try {
      engine = build();
      engine?.canvas.addEventListener('webglcontextlost', () => { engine = null; lost.forEach((tell) => tell()); });
    } catch (error) {
      if (process.env.NODE_ENV !== 'production') console.error('Model renderer unavailable', error);
      engine = null;
    }
  }
  return engine;
}
export function onEngineLost(tell: () => void) {
  lost.add(tell);
  return () => { lost.delete(tell); };
}

/** Where a point of the model falls in the drawing's own units. */
export function project(camera: Camera, [px, py, pz]: Vec3): readonly [number, number] {
  const c = Math.cos(camera.yaw * rad); const s = Math.sin(camera.yaw * rad);
  const se = Math.sin(camera.elevation * rad); const ce = Math.cos(camera.elevation * rad);
  const dx = px - camera.pivot[0]; const dy = py - camera.pivot[1]; const z = pz - camera.pivot[2];
  const x = dx * c - dy * s; const y = dx * s + dy * c;
  const w = 1 - camera.lens * (y * ce + z * se);
  return [camera.base[0] + x / w, camera.base[1] + (y * se - z * ce) / w];
}

/** The group under a point of the picture, found by meeting each solid's own box with the line of sight. */
export function groupAt(list: readonly Instance[], camera: Camera, sx: number, sy: number): string | null {
  const se = Math.sin(camera.elevation * rad); const ce = Math.cos(camera.elevation * rad);
  const c = Math.cos(camera.yaw * rad); const s = Math.sin(camera.yaw * rad);
  const x = sx - camera.base[0]; const y = sy - camera.base[1];
  // Room space: right, screen-down and towards the reader. The line runs along the depth axis.
  const start = [x, y * se, -y * ce];
  const step = [-camera.lens * x, ce - camera.lens * y * se, se + camera.lens * y * ce];
  const back = (v: number[]) => [v[0] * c + v[1] * s, -v[0] * s + v[1] * c, v[2]];
  const o = back(start).map((v, i) => v + camera.pivot[i]);
  const d = back(step);
  let best = -Infinity; let found: string | null = null;
  for (const item of list) {
    if (!item.group && !item.solid) continue;
    let from = -Infinity; let to = Infinity;
    const wide = item.pitch || item.yaw ? Math.max(item.half[0], item.half[1]) : 0;
    for (let i = 0; i < 3; i += 1) {
      const e = i === 2 ? item.half[2] : wide || item.half[i];
      const inv = 1 / (d[i] || 1e-9);
      const a = (item.c[i] - e - o[i]) * inv; const b = (item.c[i] + e - o[i]) * inv;
      from = Math.max(from, Math.min(a, b)); to = Math.min(to, Math.max(a, b));
    }
    if (to >= from && to > best) { best = to; found = item.group; }
  }
  return found;
}
