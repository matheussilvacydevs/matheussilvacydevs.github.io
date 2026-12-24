// O encontro das águas, desenhado na placa de vídeo.
// Rio Negro de um lado, Solimões do outro: a linha entre os dois ondula, mas eles não se misturam.

const VERTICE = `#version 300 es
in vec2 p; void main(){ gl_Position = vec4(p, 0., 1.); }`;

export const FRAGMENTO = `#version 300 es
precision highp float;
uniform vec2 uTam;      // tamanho em pixels
uniform float uT;       // tempo, em segundos
uniform int uModo;      // 0 = capa, 1 = faixa que se repete na vertical, 2 = curva de saída
uniform vec2 uEixo;     // para onde o rio corre
uniform float uDesloc;  // distância da linha até o centro
uniform float uEscala;  // quanto da cena cabe na altura
uniform float uPer;     // período (faixa que se repete)
uniform float uForca;   // tamanho das ondas da linha
uniform vec4 uMexe[6];  // rastro do ponteiro: x, y, força, giro
out vec4 cor;

uvec2 pcg(uvec2 v){
  v = v * 1664525u + 1013904223u;
  v.x += v.y * 1664525u; v.y += v.x * 1664525u;
  v ^= v >> 16u;
  v.x += v.y * 1664525u; v.y += v.x * 1664525u;
  v ^= v >> 16u; return v;
}
vec2 sorteio(vec2 c, float per){
  c.x = mod(c.x, per);
  uvec2 h = pcg(uvec2(ivec2(c) + 4096));
  return vec2(h) / 4294967295.0;
}
float ruido(vec2 p, float per){            // ruído de gradiente, periódico em x
  vec2 i = floor(p), f = fract(p);
  vec2 u = f*f*f*(f*(f*6.-15.)+10.);
  vec2 a = sorteio(i, per)*2.-1., b = sorteio(i+vec2(1,0), per)*2.-1.;
  vec2 c = sorteio(i+vec2(0,1), per)*2.-1., d = sorteio(i+vec2(1,1), per)*2.-1.;
  return mix(mix(dot(a,f), dot(b,f-vec2(1,0)), u.x),
             mix(dot(c,f-vec2(0,1)), dot(d,f-vec2(1,1)), u.x), u.y);
}
float soma(vec2 p, float per, int n){
  float s = 0., a = .5;
  for (int i=0; i<n; i++){ s += a*ruido(p, per); p = p*2. + vec2(0., 17.3); per *= 2.; a *= .5; }
  return s;
}
float nuvem(vec2 p, float per, int n){       // gomos arredondados, como a frente de uma água barrenta
  float s = 0., a = .5;
  for (int i=0; i<n; i++){ s += a*abs(ruido(p, per)); p = p*2. + vec2(0., 13.7); per *= 2.; a *= .52; }
  return s;
}
float crista(vec2 p, float per, int n){
  float s = 0., a = .5;
  for (int i=0; i<n; i++){ s += a*(1.-abs(ruido(p, per))*2.2); p = p*2. + vec2(0., 9.1); per *= 2.; a *= .5; }
  return s;
}

// Redemoinhos que descem com a corrente e enrolam a linha entre as duas águas.
vec2 redemoinhos(vec2 q, float passo, float raio, float giro, float veloc, float semente){
  float x = q.x - uT*veloc;
  float base = floor(x/passo);
  float per = floor(uPer/passo + .5);
  for (int k=-1; k<=1; k++){
    float id = base + float(k);
    vec2 h = sorteio(vec2(id, semente), per);
    vec2 c = vec2((id + .25 + .5*h.x)*passo + uT*veloc, (h.y-.5)*raio*1.1);
    vec2 r = q - c;
    float forca = giro*(.55 + .75*h.x)*(h.y > .5 ? 1. : -.55);
    float ang = forca*exp(-dot(r,r)/(raio*raio)*1.9);
    float s = sin(ang), co = cos(ang);
    q = c + mat2(co, s, -s, co)*r;
  }
  return q;
}

void main(){
  vec2 uv = (gl_FragCoord.xy - .5*uTam)/uTam.y*uEscala;
  vec2 q;                                    // x = ao longo do rio, y = de uma margem à outra
  if (uModo == 2) {                          // desce pelo meio, faz um quarto de círculo e sai pela direita
    float raio = .30;
    vec2 c = vec2(raio, .5*uEscala), r = c - uv;
    if (uv.x < raio) q = vec2(-.5*uPer - atan(r.y, r.x)*raio, raio - length(r));
    else q = vec2(-.5*uPer - 1.5707963*raio - (uv.x - raio), raio - r.y);
  } else {
    vec2 n = vec2(uEixo.y, -uEixo.x);
    q = vec2(dot(uv, uEixo), dot(uv, n) - uDesloc);
  }
  vec2 q0 = q;

  for (int i=0; i<6; i++){                   // o ponteiro mexe na água
    vec4 m = uMexe[i];
    if (m.z <= 0.) continue;
    vec2 n = vec2(uEixo.y, -uEixo.x);
    vec2 c = vec2(dot(m.xy, uEixo), dot(m.xy, n) - uDesloc);
    vec2 r = q - c;
    float ang = m.z*m.w*exp(-dot(r,r)*38.);
    float s = sin(ang), co = cos(ang);
    q = c + mat2(co, s, -s, co)*r;
  }

  float P = uPer;
  // curvas largas do rio
  float k = 6.2831853/P;
  q.y -= .050*sin(q.x*k*floor(P/2. + .5) + .8)*uForca + .026*sin(q.x*k*floor(P/.72 + .5) + 2.1)*uForca;

  // a água empurra a linha em várias escalas
  vec2 e = vec2(soma(vec2(q.x*2. - uT*.030, q.y*2.6 + 3.1), P*2., 4),
                soma(vec2(q.x*2. - uT*.024, q.y*2.6 + 41.7), P*2., 4));
  q += e*vec2(.11, .15)*uForca;
  q = redemoinhos(q, .50, .200*mix(.62,1.,uForca), 2.9*uForca, .010, 11.);
  q = redemoinhos(q, .25, .092, 3.4, .014, 23.);
  q.y += .030*soma(vec2(q.x*8. - uT*.05, q.y*9.), P*8., 4);
  q = redemoinhos(q, .125, .040, 3.1, .018, 37.);

  // a frente barrenta avança em gomos
  float gomo = nuvem(vec2(q.x*5. - uT*.030, q.y*5. + uT*.010), P*5., 5);
  float d = q.y + .30*(gomo - .19);

  // Rio Negro: água escura, quase sem textura, com marolas miúdas
  float ondaN = soma(vec2(q0.x*2. - uT*.04, q0.y*3.4), P*2., 4);
  float marola = soma(vec2(q0.x*26. - uT*.22, q0.y*44. + ondaN*5.), P*26., 3);
  vec3 negro = mix(vec3(.034,.066,.082), vec3(.064,.112,.132), smoothstep(-.40,.46,ondaN));
  negro *= 1. + .30*marola;

  // Solimões: silte em nuvens compridas
  float silte = soma(vec2(q.x*2. - uT*.045, q.y*5. + 8.), P*2., 5);
  float fino = soma(vec2(q0.x*8. - uT*.12, q0.y*26. + e.y*3.), P*8., 4);
  float h = silte + fino*.26 + (gomo - .2)*1.1*exp(-max(d,0.)/.20);
  vec3 barro = mix(vec3(.640,.465,.305), vec3(.868,.728,.548), smoothstep(-.44,.52,h));

  // passagem: o marrom se desmancha na água escura
  float pluma = soma(vec2(q.x*9. - uT*.03, q.y*9. + 5.), P*9., 5);
  float dentro = max(-d, 0.);
  float turva = smoothstep(.62, .0, dentro/.115 - pluma*1.5)*exp(-dentro/.075);
  float m = smoothstep(-.005, .009, d);
  vec3 c = negro;
  c = mix(c, vec3(.250,.190,.135), turva*.85);
  c = mix(c, vec3(.470,.350,.235), smoothstep(.70,1., turva)*.55);
  c = mix(c, barro, m);
  c *= 1. - .15*exp(-max(d,0.)/.026)*m;

  // espuma na linha: fio quebrado e renda
  float trecho = smoothstep(-.16,.26, soma(vec2(q.x*5. - uT*.03, q.y*5. + 21.), P*5., 3));
  float cr = crista(vec2(q.x*11. - uT*.03, q.y*17.), P*11., 4);
  float fio = exp(-pow(abs(d)/.0115, 1.4))*smoothstep(.26,.70,cr)*(.42 + .58*trecho);
  float renda = exp(-pow(abs(d+.006)/.040, 1.7))*smoothstep(.70,.94, crista(q*vec2(20.,24.) + vec2(0.,5.), P*20., 4))*trecho;
  c = mix(c, vec3(.965,.940,.898), clamp(fio*.90 + renda*.40, 0., .96));

  if (uModo != 0) {                          // bordas lisas, para encostar no fundo da página
    float meia = uModo == 2 ? .1744 : .5*uEscala*(abs(uEixo.y)*uTam.x/uTam.y + abs(uEixo.x));   // do centro até a borda, atravessando o rio
    float b = smoothstep(meia*mix(.42, .58, uModo == 1 ? abs(uEixo.x) : 0.), meia*.95, abs(q0.y));
    c = mix(c, q0.y < 0. ? vec3(13.,24.,29.)/255. : vec3(199.,159.,115.)/255., b);
  }
  cor = vec4(c + (sorteio(gl_FragCoord.xy, 4096.).x - .5)/255., 1.);
}`;

export function criarRio(tela, opcoes = {}) {
  const gl = tela.getContext('webgl2', { alpha: false, antialias: false, depth: false, powerPreference: 'low-power', preserveDrawingBuffer: !!opcoes.guardar });
  if (!gl) return null;
  const compila = (tipo, fonte) => {
    const s = gl.createShader(tipo);
    gl.shaderSource(s, fonte); gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s));
    return s;
  };
  const prog = gl.createProgram();
  gl.attachShader(prog, compila(gl.VERTEX_SHADER, VERTICE));
  gl.attachShader(prog, compila(gl.FRAGMENT_SHADER, FRAGMENTO));
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(prog));
  gl.useProgram(prog);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const loc = gl.getAttribLocation(prog, 'p');
  gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
  const u = (n) => gl.getUniformLocation(prog, n);
  const U = { tam: u('uTam'), t: u('uT'), modo: u('uModo'), eixo: u('uEixo'), desloc: u('uDesloc'), escala: u('uEscala'), per: u('uPer'), forca: u('uForca'), mexe: u('uMexe') };
  return {
    gl,
    desenha({ t = 0, modo = 0, eixo = [0, 1], desloc = 0, escala = 1, periodo = 64, forca = 1, mexe = null }) {
      gl.viewport(0, 0, tela.width, tela.height);
      gl.uniform2f(U.tam, tela.width, tela.height);
      gl.uniform1f(U.t, t); gl.uniform1i(U.modo, modo);
      gl.uniform2f(U.eixo, eixo[0], eixo[1]);
      gl.uniform1f(U.desloc, desloc); gl.uniform1f(U.escala, escala); gl.uniform1f(U.per, periodo); gl.uniform1f(U.forca, forca);
      gl.uniform4fv(U.mexe, mexe || new Float32Array(24));
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    },
  };
}
