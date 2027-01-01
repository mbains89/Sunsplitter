// Sunsplitter — moving-light.js
// SUN-ALIVE-SHIP-01 (Manraj 2027-01-01): light, haze and dust over a picture that doesn't move. Nothing in the picture is changed: lamps are
// found by how bright they are, and the haze takes its color from what is near it. One small program for every picture.
// - Without WebGL2 the picture is simply there. When the phone asks for less motion it stands still.
// - It draws thirty times a second at most, and not at all while nothing on the page uses it.
// STATE WRITES: none.
class MovingLight {
  constructor() {
    const c = this.canvas = document.createElement("canvas");
    c.className = "moving-light"; c.setAttribute("aria-hidden", "true");
    this.now = { dark: 0, red: 0, cold: 0, amp: 1 }; this.to = { ...this.now }; this.drift = 1; this.aim = .2;
    const gl = this.gl = c.getContext("webgl2", { alpha: false, antialias: false, powerPreference: "low-power" });
    if (!gl) return;
    c.addEventListener("webglcontextlost", e => { e.preventDefault(); this.lost = true; }); // a phone may take it back while the page is away
    c.addEventListener("webglcontextrestored", () => { this.lost = false; this.build(); this.load(); });
    this.build();
    MovingLight.all.push(this);
  }
  build() {
    const gl = this.gl;
    const make = (kind, text) => { const s = gl.createShader(kind); gl.shaderSource(s, text); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(s)); return s; };
    const p = this.program = gl.createProgram();
    gl.attachShader(p, make(gl.VERTEX_SHADER, `#version 300 es
      out vec2 p; void main(){ vec2 v=vec2(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.); p=vec2(v.x*.5+.5,.5-v.y*.5); gl_Position=vec4(v,0.,1.); }`));
    gl.attachShader(p, make(gl.FRAGMENT_SHADER, `#version 300 es
      precision highp float; in vec2 p; out vec4 o;
      uniform sampler2D T; uniform vec4 V; uniform vec2 R; uniform float t,dark,red,cold,amp,drift;
      float h(vec2 q){ q=fract(q*vec2(123.34,456.21)); q+=dot(q,q+45.32); return fract(q.x*q.y); }
      float n(vec2 q){ vec2 i=floor(q),f=fract(q); f=f*f*(3.-2.*f); return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y); }
      float fb(vec2 q){ return n(q)*.55+n(q*2.1+7.)*.3+n(q*4.3+3.)*.15; }
      void main(){
        vec2 u=V.xy+V.zw*p;
        u=(u-.5)*(1.-drift*(.018+.014*sin(t*.17)))+.5+drift*.005*vec2(sin(t*.13),cos(t*.1));
        vec3 a=texture(T,u).rgb, b=textureLod(T,u,4.6).rgb;
        float m=max(a.r,max(a.g,a.b)), s=m-min(a.r,min(a.g,a.b));
        float lamp=smoothstep(.42,.9,m)*(.25+.75*smoothstep(.3,.62,s)+.4*smoothstep(.93,1.,m));
        vec2 w=u*vec2(4.,6.);
        float slow=n(w+vec2(t*.5,0.))-.5, quick=n(w*.7+vec2(3.,t*3.1))-.5;
        float drop=smoothstep(.74,.8,n(w*.55+vec2(9.,t*.31)))*step(.45,n(vec2(t*13.,2.)))*smoothstep(.34,.6,s);
        a*=1.+amp*lamp*(slow*.7+quick*.32-drop*.6);
        float f=fb(u*vec2(2.4,3.2)+vec2(t*.035,-t*.05)+fb(u*3.+t*.03)*.6);
        a+=b*smoothstep(.38,.8,f)*amp*.62*(1.-m);
        for(float k=0.;k<2.;k++){
          vec2 g=(u*vec2(R.x/R.y,1.))*(13.+k*9.)+vec2(t*(.09+k*.05)+sin(t*.2+k)*.3,-t*(.12+k*.07)), i=floor(g);
          float r=h(i+k*17.); vec2 c=vec2(.2+.6*h(i+3.1),.2+.6*h(i+8.7));
          a+=(b*2.6+.02)*(1.-smoothstep(0.,.07,length(fract(g)-c)))*step(.7,r)*(.5+.5*sin(t*(.4+r)+r*40.))*amp*(1.-smoothstep(.12,.3,m)); // never on a face
        }
        float l=dot(a,vec3(.3,.59,.11));
        a=mix(a,a*(.16+max(lamp*.7,.6*smoothstep(.75,1.,m))),dark);
        a=mix(a,vec3(l*1.5+.05,l*.3,l*.24),red*(.62+.38*sin(t*3.6)));
        a=mix(a,vec3(l*.8+.03,l*1.08+.06,l*1.25+.09),cold);
        o=vec4(a,1.);
      }`));
    gl.linkProgram(p); gl.useProgram(p); gl.bindVertexArray(gl.createVertexArray());
    this.at = Object.fromEntries("V R t dark red cold amp drift".split(" ").map(k => [k, gl.getUniformLocation(p, k)]));
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    for (const side of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, side, gl.CLAMP_TO_EDGE);
  }
  load() {
    const gl = this.gl; if (!this.image || this.lost) return;
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, this.image); gl.generateMipmap(gl.TEXTURE_2D);
    this.stale = true; this.left = 4;
  }
  // `image`: a picture or a canvas. The canvas goes into `host`, under whatever else is there.
  show(host, image, { aim = .2, drift = 1, fill = false, ...light } = {}) {
    if (this.canvas.parentNode !== host) host.prepend(this.canvas);
    this.image = image; this.aim = aim; this.drift = drift; this.fill = fill; this.set({ dark: 0, red: 0, cold: 0, amp: 1, ...light });
    const gl = this.gl;
    if (!gl) { const c = this.canvas, k = c.getContext("2d"); c.width = image.width; c.height = image.height; k.drawImage(image, 0, 0); c.style.objectFit = fill ? "fill" : "cover"; return; }
    this.load(); MovingLight.wake();
  }
  set(light) { Object.assign(this.to, light); this.stale = true; this.left = 4; }
  jump(light) { Object.assign(this.now, light); this.set(light); }
  draw(time) {
    const c = this.canvas, gl = this.gl, still = MovingLight.still.matches;
    if (!this.image || this.lost || !c.isConnected || !c.clientWidth) return;
    // Nothing moves, so it's drawn when something has changed: four times over, and once a second after that. Safari leaves out the first frame of a new
    // canvas, and forgets the last one while the phone is locked: the whole ship was black for whoever asks for less motion (SUN-IPHONE-PASS-01).
    if (still && !this.stale && !(this.left > 0) && time - this.drawn < 1) return;
    const scale = Math.min(1.6, window.devicePixelRatio || 1), w = Math.round(c.clientWidth * scale), tall = Math.round(c.clientHeight * scale);
    if (c.width !== w || c.height !== tall) { c.width = w; c.height = tall; }
    for (const k in this.to) this.now[k] = still ? this.to[k] : this.now[k] + (this.to[k] - this.now[k]) * .09;
    const frame = w / tall, own = this.image.width / this.image.height;
    const V = this.fill ? [0, 0, 1, 1] : frame > own ? [0, (1 - own / frame) * this.aim, 1, own / frame] : [(1 - frame / own) / 2, 0, frame / own, 1];
    gl.viewport(0, 0, w, tall); gl.uniform4f(this.at.V, ...V); gl.uniform2f(this.at.R, w, tall); gl.uniform1f(this.at.t, still ? 4 : time % 4000);
    gl.uniform1f(this.at.drift, still ? 0 : this.drift);
    for (const k of ["dark", "red", "cold"]) gl.uniform1f(this.at[k], this.now[k]);
    gl.uniform1f(this.at.amp, still ? 0 : this.now.amp);
    gl.drawArrays(gl.TRIANGLES, 0, 3); this.stale = false; this.left--; this.drawn = time;
  }
}
MovingLight.all = []; MovingLight.last = 0; MovingLight.on = false;
MovingLight.still = typeof matchMedia === "function" ? matchMedia("(prefers-reduced-motion: reduce)") : { matches: true };
MovingLight.wake = () => { if (!MovingLight.on) { MovingLight.on = true; requestAnimationFrame(MovingLight.tick); } };
MovingLight.tick = ms => {
  if (!MovingLight.all.some(one => one.canvas.isConnected)) { MovingLight.on = false; return; }
  requestAnimationFrame(MovingLight.tick);
  if (document.hidden || ms - MovingLight.last < 31) return;
  MovingLight.last = ms;
  for (const one of MovingLight.all) one.draw(ms / 1000);
};
