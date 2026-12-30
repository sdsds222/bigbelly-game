import * as T from 'three'
const data = new Uint8Array(64 ** 3)
for (let i = 0; i < data.length; i++) data[i] = Math.random() * 256
const tex = new T.Data3DTexture(data, 64, 64, 64)
tex.format = T.RedFormat
tex.wrapS = tex.wrapT = tex.wrapR = T.RepeatWrapping
tex.magFilter = tex.minFilter = T.LinearFilter
tex.needsUpdate = true
export function shader(food: number) {
  return new T.ShaderMaterial({
    uniforms: { noiseTex: { value: tex }, food: { value: food } },
    vertexShader: `
 attribute vec3 tint;
 attribute vec4 detail;
 varying vec3 p,n,base;
 varying vec4 info;
 void main(){
  base=tint;info=detail;
  n=normalize(normalMatrix*normal);
  p=position;
  gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
 }`,
    fragmentShader: `
 precision highp sampler3D;
 uniform sampler3D noiseTex;
 uniform float food;
 varying vec3 p,n,base;
 varying vec4 info;
 float noise3(vec3 v){return texture(noiseTex,v/64.).r;}
 void main(){
   vec3 c=base;
   float grain=noise3(p*19.);
   float fine=noise3(p*42.);
   float cloud=noise3(p*2.2);
   float gloss=info.y,rough=info.x;
   if(info.w<-.01){
     float strands=noise3(p*vec3(1.32,14.,13.)+sin(p.zxy*2.3)*.42);
     float lines=smoothstep(.52,.84,strands);
     c*=1.+(.31-lines*.67)*(-info.w);
     grain=mix(grain,strands,-info.w*.68);
     gloss=.18;
   }
   if(food==10. && p.y>-.2) {
     float a=atan(p.x,p.z);
     float valley=smoothstep(.2,1.,cos(14.*a+.92*p.y+.26*sin(3.*a)));
     c*=1.-.24*valley*smoothstep(-.2,2.6,p.y);
   }
   if(food==11.) {
      c*=mix(vec3(.57,.39,.26),vec3(1.35,1.12,.95),cloud);
      if(p.y>1.85){gloss=.92;c*=vec3(.84,.54,.4);}
   }
   if(food==13. && p.z>.71 && p.y<3.1) c*=mix(vec3(.71,.39,.22),vec3(1.14,1.13,.87),cloud);
   if(food==15. && info.z>-.1){
     // Resolve the edge of the sponge in local coordinates, between voxel samples.
     float h=p.y+.08*sin(p.x*1.7+p.z)+.05*sin(p.z*2.);
     float sponge=1.-smoothstep(-.09,.09,cos(h*2.83)+.1*(fine-.5));
     float cocoa=smoothstep(2.35,2.41,p.y+.06*(grain-.5));
     vec3 crumb=vec3(.37,.112,.026)*(.68+.7*cloud);
     vec3 cream=vec3(.99,.88,.67)*(.94+.1*grain);
     c=mix(mix(cream,crumb,sponge),vec3(.1,.021,.01)*(.45+grain),cocoa);
     rough=max(sponge,cocoa);
     gloss=.08;
   }
   if(food==17. && rough>.3 && length(p.yz)>2.3)c*=1.-.64*smoothstep(.81,.995,cos((p.x+.46*p.y)*4.3+cloud));
   if(food==20.){
     float r=length(p.xy);
     vec2 q=p.xy+vec2(-.38*sin(p.z*1.55+info.x),.3*cos(p.z*1.5+info.x));
     rough=.05;gloss=.3;
     c=vec3(.46,.73,.13);
     c=mix(c,vec3(1.,.18,.08),1.-smoothstep(1.22,1.31,length(q-vec2(.55,-.41))));
     c=mix(c,vec3(1.,.62,.055),1.-smoothstep(.87,.96,length(q-vec2(.48,.98))));
     c=mix(c,vec3(.29,.58,.032),1.-smoothstep(.82,.91,length(q-vec2(-1.16,.48))));
     c=mix(c,vec3(1.,.64,.4),1.-smoothstep(1.21,1.3,length(vec3(q-vec2(.64*info.y,-.29),p.z*1.08))));
     c=mix(c,vec3(.94,.9,.8),smoothstep(2.12,2.24,r-.06*cos(p.x*5.)));
     c=mix(c,vec3(.01,.029,.019)*(.65+.68*cloud),smoothstep(3.28,3.36,r));

   }
   if(food==19.) {
     float h=p.y-1.42+.055*p.x*p.x+.067*p.z*p.z+.09*sin(1.7*p.x-p.z);
     float fish=smoothstep(-.84,-.73,h);
     float fat=smoothstep(.65,.96,base.g);
     c=mix(vec3(.97,.91,.79),mix(vec3(1.,.172,.077),vec3(1.,.8,.53),fat),fish);
     if(fish>.01){

     float line=abs(sin(2.68*p.x+.85*abs(p.z)+p.y*1.55+.54*sin(1.4*p.x)+.1*cloud));
     c=mix(vec3(1.,.74,.56),c,smoothstep(.02,.26,line));
     gloss=.64;
     }
   }
   if((info.z<-.65 && info.z> -1.35 && food!=20.) || (food==20.&&length(p.xy)>2.22&&length(p.xy)<3.32)){
     vec3 rice=p*vec3(2.75,5.8,4.25);
     rice.x+=floor(rice.y)*.5;
     rice.y+=.18*sin(p.x*5.+p.z*7.);
     vec3 cell=fract(rice)-.5;
     c*=1.-.13*smoothstep(.32,.65,length(cell))*(1.-smoothstep(.65,1.5,length(fwidth(rice))));
     rough=.11;
     gloss=.35;
   }
   if(info.z< -1.5) {
     float ribbon=noise3(p*vec3(1.4,6.,1.8)+.7*sin(p.zxy*2.6));
     c*=.81+.42*ribbon;
     gloss=1.55;
   }
   if(food==9. && rough>.3) c*=vec3(.24,.105,.07);
   if(food==24. && rough>.5) {
      c=mix(vec3(.16,.30,.036),vec3(.49,.65,.145),cloud)*(.75+.48*grain);
      rough=.36;
   }
   if((food==22.||food==23.) && rough>.5) {
     c*=mix(vec3(.5,.26,.07),vec3(1.22,.92,.49),grain);
     c=mix(c,vec3(1.,.88,.68),smoothstep(.77,.89,fine));
   }
   if((food==4.||food==8.||food==25.)&&rough>.3&&info.w>-.3){
     float flake=noise3(p*6.6+sin(p*4.7));
     c=mix(c*vec3(.68,.45,.22),c*vec3(1.39,1.48,1.33),smoothstep(.25,.78,flake));
     gloss=.16;
   }
   if(food==16. && rough>.5 && p.y<1.55) {
     float toast=noise3(p*4.8);
     c*=mix(vec3(.69,.41,.19),vec3(1.35,1.26,.91),smoothstep(.28,.63,toast));
   }
   if(food==1. && abs(p.y)>1.12){
     float grill=smoothstep(.81,.975,cos((p.x+p.z*.52)*5.7+grain*.4));
     c*=1.-.8*grill;
   }
   if(food==2.&&p.y>1.6 && rough>.1)c*=mix(vec3(1.35,1.83,1.6),vec3(.91,.7,.43),smoothstep(1.6,3.5,p.y));
   if(food==3.){
     float a=atan(p.x,2.28-p.y);
     float r=length(p.xy-vec2(0.,2.28));
     vec3 flesh=vec3(.97,.031,.052)*(.79+.4*cloud+.09*grain);
     vec3 rind=mix(vec3(.024,.19,.045),vec3(.15,.43,.06),smoothstep(-.5,.7,sin(a*34.+p.z*.81+cloud)));
     c=mix(flesh,vec3(.96,.93,.62),smoothstep(4.64,5.13,r));
     c=mix(c,rind,smoothstep(5.32,5.45,r));
     // Tapered seeds on the two cut faces. Avoid stretching the pattern down a bite wall.
     float k=floor(a*3.95+.5);
     float dr=r-3.37-.31*sin(17.*k+sign(p.z));
     vec2 uv=vec2((a-k/3.95)*r+.06*sin(k*3.)+.16*dr,dr);
     float pit=length(uv/vec2(.102+.085*clamp(dr,-.23,.23),.206));
     float aa=clamp(fwidth(pit)*.55,.045,.48);
     float mask=(1.-smoothstep(1.-aa,1.+aa,pit))*smoothstep(1.87,1.93,abs(p.z));
     c=mix(c,vec3(.031,.011,.008)+.14*(1.-smoothstep(.0,.045,length(uv-vec2(-.03,.065)))),mask);
     gloss=.37;
   }
   if(food==0.&&p.y<0.13&&p.y>-1.08&&info.z>.03){
     float h=(p.y+.47+.05*sin(p.x*1.41+p.z)+.03*cos(p.x*2.3-p.z))*2.56;
     float u=sin((p.x+.31)*1.78)*1.04;
     float r=sqrt(u*u+h*h-.34*h+.03);
     vec3 jam=mix(vec3(1.,.315,.19),vec3(.95,.008,.024),smoothstep(.1,.61,r));
     jam+=.029*cos(atan(h,u)*16.);
     c=mix(vec3(1.,.9,.72),jam,1.-smoothstep(.86,.942,r));
     gloss=.15;
   }
   if(food==0.&&info.z>.75&&p.y>1.43){
     vec3 u=p*vec3(4.,3.35,4.);
     u.xz+=floor(u.y)*.5;
     float seed=length((fract(u)-.5)*vec3(1.,.64,1.));
     c=mix(c*.74+c*.4*cloud,vec3(1.,.65,.21),1.-smoothstep(.098,.17,seed));
   }
   // Compute drizzle edges continuously in object space, even on rotated dishes.
   if(food==23.||food==25.||food==31.){
     float phase=info.w>=7.?info.w-7.:info.w;
     float side=info.w>=7.?-1.:1.;
     float off=.83*sin(phase+.8);
     float line=1.;
     bool exterior=false;
     vec3 bread=vec3(.94,.46,.118);
     vec3 syrup=vec3(.095,.024,.009);
     if(food==31.){
       line=abs(sin(p.x*2.1+p.z+.38*sin(2.*p.z+phase)+phase))-.42-.12*off;
       exterior=p.y>1.04&&length(vec3(p.x,(p.y-.84)*3.18,p.z))>3.89;
       bread=vec3(.79,.304,.067);
     }else if(food==23.){
       vec2 q=vec2(p.y-.26*sin(.87*p.x),p.z);
       float a=atan(q.y,q.x);
       float mark=side*2.71+.32*cos(phase+(1.+side)*2.37);
       float cap=abs(p.x)-4.63+.23*cos(a*3.+phase)+.28*side*p.x/5.;
       line=min(-cap,abs(p.x-mark+.41*sin(a*2.+phase))-.25-.12*sin(a+phase));
       exterior=length(q)>1.58+.19*cos(10.*a+.25*p.x)||abs(p.x)>5.08;
       bread*=.55+.87*grain;
     }else{
       line=abs(sin((1.77+.21*off)*p.x+p.y*.87+.26*cos(p.y*2.)+phase))-.25-.19*cos(p.y-.93*sin(p.x*1.04+phase)+phase);
       exterior=p.z>2.11&&info.z>-.3;
       bread*=vec3(1.,.72,.41)*(.36+1.42*grain);
       syrup=vec3(.48,.042,.008);
     }
     float aa=clamp(fwidth(line)*.64,.018,.22);
     if(exterior){
       float mask=1.-smoothstep(-aa,aa,line);
       c=mix(bread,syrup,mask);
       rough=mix(.42,.03,mask);gloss=mix(.09,1.,mask);
     }
   }
   if((food==55.||food==56.||food==58.)&&rough>.3){
     float scorch=noise3(p*2.52)+.23*noise3(p*7.2);
     c*=mix(vec3(1.24,1.18,1.14),vec3(.41,.22,.13),smoothstep(.61,.86,scorch));
     if(food==55.)c*=.67+.33*smoothstep(.01,.14,abs(p.y-.23*p.x+.69));
     if(food==56.){
       float layer=abs(sin((p.y+.08*sin(p.x*3.+p.z))*10.));
       c*=mix(vec3(.54,.32,.18),vec3(1.1,.94,.74),smoothstep(.02,.55,layer));
     }
     if(food==58.)c*=vec3(1.05,.78,.54)*(.87+.24*grain);
   }
   if(food==58.&&abs(p.x)>3.8){
     float r=length(vec2(p.y-.18*p.x,p.z));
     float rim=smoothstep(1.23,1.65,r+.14*p.x);
     c*=mix(.55+.32*cloud,1.,rim);
   }
   if(food==57.&&p.y< -1.72&&base.g>base.r){
     float veins=abs(sin(16.*atan(p.z,p.x)+p.y));
     c*=mix(vec3(.21,.52,.17),vec3(.85,.95,.68),.47*cloud+.53*veins);
   }
   if(food==54. && info.z>0.){
     float fiber=noise3(p*vec3(.66,23.,23.));
     float wood=smoothstep(.15,.68,info.z);
     c=mix(c,mix(vec3(.43,.18,.043),vec3(.92,.64,.26),fiber),wood);
     rough=mix(rough,.24,wood);
     gloss*=1.-wood;
   }
   if(food==57.&&info.w>.5){
     c=mix(vec3(.22,.024,.009),vec3(.86,.22,.036),smoothstep(.24,.91,.72*noise3(p*3.7)+.28*grain));
     gloss=1.1;
   }
   if(food==57. && info.z>0.){
     float fat=smoothstep(.15,.64,info.z);
     c=mix(c,vec3(1.,.71,.19)*(.89+.22*cloud),fat);
     gloss=mix(gloss,1.32,fat);
   }
   if(food==50. && info.w>-.4){
     c*=mix(vec3(.65,.38,.27),vec3(1.23,1.29,1.11),cloud);
     gloss=.93;
   }
   if(food==51. || food==52.){
     float fleck=smoothstep(.52,.84,noise3(p*5.5));
     c*=1.-.32*fleck;
     if(food==52.&&rough>.46)c*=vec3(1.,.76,.56);
   }
   if(food==52.){
     float crease=abs(p.x+.33*p.y-.6);
     c*=.77+.23*smoothstep(.05,.26,crease);
   }
   if(food==53. && info.z<-.55){
     vec2 grainUV=vec2(p.x*2.6+p.z*1.4,p.y*6.+p.z*2.);
     grainUV.x+=.5*floor(grainUV.y);
     vec2 kernel=fract(grainUV)-.5;
     c*=.69+.46*(1.-smoothstep(.23,.58,length(kernel)));
     c*=mix(vec3(.83,.45,.28),vec3(1.,1.2,1.69),cloud);
   }
   if(food==47. && rough>.4){
      c=mix(vec3(.31,.043,.008),vec3(.83,.24,.036),smoothstep(.15,.88,cloud+.15*grain));
      rough=.22;gloss=1.2;
   }
   if(food==48. && p.z>4.22){
     vec2 q=p.xy-vec2(0.,.26);
     float r=length(q);
     c=mix(vec3(.28,.036,.79)*(.67+.52*grain),vec3(1.,.9,.76),smoothstep(1.03,1.1,r));
     c=mix(c,vec3(.019,.008,.026),1.-smoothstep(.54,.6,r));
     c=mix(c,vec3(1.),1.-smoothstep(.145,.2,length(q-vec2(-.29,.32))));
     gloss=.81;
   }
   if(food==42. && info.w<-.1) {
     c=mix(vec3(1.,.28,.11),vec3(1.,.81,.56),smoothstep(.2,.68,cloud));
     gloss=.67;
   }
   if(food==43.){
     float phase=info.w>=7.?info.w-7.:info.w;
     float h=p.y-.29*sin(p.x*1.3+p.z+phase)-.09*cos(p.z*2.4);
     float marks=smoothstep(.78,.95,cos(4.*p.x+p.z+cloud*.51));
     float rim=length(p.xz+vec2(0.,2.69));
     if(rim>5.45 && abs(h)<1.25){
       float cheese=1.-smoothstep(.15,.24,abs(h-.27*sin(p.x*2.+phase)));
       float salsa=smoothstep(.6,.72,sin(p.x*4.+p.z*2.)*cos(4.*h));
       c=mix(vec3(.28,.046,.013)*(.49+grain),vec3(.91,.046,.011),salsa);
       c=mix(c,vec3(1.,.48,.015),cheese);
       c=mix(c,vec3(.83,.5,.16),smoothstep(.98,1.11,abs(h)));
       rough=.24;gloss=.34;
     }else if(rough>.6)c*=mix(vec3(1.52,1.98,2.61),vec3(.42,.32,.21),marks*.67+grain*.29);
   }
   if(food==44.){
     vec2 q=vec2(p.x*.67,p.y);
     float spiral=length(q)*17.+atan(q.y,q.x);
     float herb=sin(5.*p.z+p.y+p.x)*cos(4.*p.y-p.x*2.);
     c=mix(vec3(1.,.68,.078),vec3(.79,.32,.022),smoothstep(.52,.99,cos(spiral)));
     c=mix(c,vec3(.54,.18,.013),smoothstep(1.47,1.65,abs(p.y))*.74);
     c=mix(c,vec3(.07,.25,.018),smoothstep(.74,.87,herb));
     rough=.12;gloss=.32;
   }
   if(food==45.&&rough>.5)c*=.52+1.14*grain;
   if(food==46.&&p.y>.51){
     float seam=p.y-1.19+.036*p.z*p.z+.07*sin(2.*p.x+p.z);
     float glaze=smoothstep(-.55,-.36,seam);
     c=mix(vec3(.97,.86,.71),vec3(.52,.097,.028)*(.6+.84*cloud),glaze);
     c*=1.-.54*smoothstep(.46,.94,cos(p.y*17.+sin(3.*p.x)+.6*cloud));
     c*=.75+.36*cloud-.38*smoothstep(.67,.98,cos(p.z*8.+sin(p.x*2.)+.34*grain));
     gloss=1.27;
   }
   if(food==41. && info.w<-.05){
     c*=vec3(.63,.7,.48)*(.68+.7*cloud);
     gloss=.61;
   }
   if(food==41. && rough>.08){
     float r=length(p.xz);
     float spiral=cos(r*16.+atan(p.z,p.x)+cloud*.65);
     float toast=smoothstep(.28,.78,cloud+.14*spiral+.19*grain-.12)*smoothstep(.85,1.28,abs(p.y-.05*p.z));
     c=mix(vec3(1.,.84,.57),vec3(.47,.154,.029),toast);
     rough=.42;
   }
   if(food==33. && rough>.5 && p.y>1.26) {
     float crackle=noise3(p*vec3(6.,4.,6.));
     c*=mix(vec3(.48,.23,.11),vec3(1.35,1.44,1.61),smoothstep(.31,.66,crackle));
     gloss=.3;
   }
   if((food==34.||food==35.||food==40.) && gloss>.25 && info.z>-.5) {
     c*=mix(vec3(.56,.31,.22),vec3(1.48,1.64,1.4),smoothstep(.22,.82,cloud+.18*grain));
     gloss=1.1;
   }
   if(food==34. && gloss>.45 && info.w>-.25) {
     float caramel=smoothstep(.1,.89,cloud*.65+.22*grain+.12*p.y+.15);
     c*=mix(vec3(.56,.26,.13),vec3(1.24,1.34,1.12),caramel);
     gloss=1.5;
   }
   float pore=smoothstep(.73,.9,grain*.7+fine*.3);
   c*=1.+(cloud-.5)*(.13+.34*rough)+(grain-.5)*(.12+.43*rough)+(fine-.5)*(.09+.47*rough);
   c*=1.-rough*.68*pore;
   vec3 N=normalize(n+vec3(fine-.5,grain-.5,0.)*(.08+.57*rough+.1*gloss));
   vec3 L=normalize(vec3(-.5,.8,.62));
   float diff=max(0.,dot(N,L));
   float edge=pow(1.-max(0.,N.z),3.);
   vec3 light=vec3(.46,.36,.37)+vec3(.87,.83,.76)*diff+.14*N.y;
   vec3 H=normalize(L+vec3(0.,0.,1.));
   float spec=pow(max(dot(N,H),0.),39.)*(.038+.32*gloss);
   float back=max(0.,dot(N,normalize(vec3(.86,.46,-.25))));
   float shadow=food==0.?1.-.21*smoothstep(1.04,1.32,p.y)*(1.-smoothstep(1.36,1.65,p.y)):1.;
   gl_FragColor=vec4(c*light*shadow+vec3(1.,.87,.72)*(spec+.24*edge*max(0.,N.y+.3)+back*back*(.19+.21*gloss)),1.);
   #include <colorspace_fragment>
 }`,
  })
}
