import sharp from 'sharp';
import subsetFont from 'subset-font';
import { siJavascript, siHtml5, siCss, siPython, siCplusplus, siGit, siGithub, siInstagram, siFacebook, siNodedotjs, siReact, siMysql, siDocker } from 'simple-icons';
import { readFile, readdir, unlink, mkdir, writeFile } from 'node:fs/promises';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const dir = dirname(fileURLToPath(import.meta.url));
const root = resolve(dir, '..');
const config = JSON.parse(await readFile(join(dir, 'config.json'), 'utf8'));
const avatarBytes = await readFile(resolve(root, config.photo));
const avatarMetadata = await sharp(avatarBytes).metadata();
const avatarMime = avatarMetadata.format === 'jpeg' ? 'image/jpeg' : `image/${avatarMetadata.format}`;
const avatarHref = `data:${avatarMime};base64,${avatarBytes.toString('base64')}`;
const dataPath = join(dir, 'data', 'github.json');
let fetched = null;
try { fetched = JSON.parse(await readFile(dataPath, 'utf8')); } catch { /* preview with explicit sample labels */ }
const sample = !fetched;
const data = fetched ?? {
  commits: 48, pullRequests: 4, issues: 7, stars: 9, repos: 12,
  contributions: 132, followers: 1,
  streak: { current: 3, longest: { days: 9, start: '2026-04-13', end: '2026-04-21' } },
  calendar: Array.from({ length: 371 }, (_, i) => ({ date: new Date(Date.now() - (370 - i) * 86400000).toISOString().slice(0, 10), contributionCount: (i * 7 + Math.floor(i / 11)) % 6 === 0 ? (i % 3) + 1 : 0 })),
  languages: [ { name: 'JavaScript', color: '#f1e05a', percent: .52 }, { name: 'CSS', color: '#563d7c', percent: .28 }, { name: 'HTML', color: '#e34c26', percent: .12 }, { name: 'Python', color: '#3572A5', percent: .08 } ]
};
const palette = config.colors;
const icons = { JavaScript:siJavascript, HTML5:siHtml5, CSS3:siCss, Python:siPython, 'C++':siCplusplus, Git:siGit, GitHub:siGithub, 'VS Code':'vscode', 'Node.js':siNodedotjs, 'React.js':siReact, MySQL:siMysql, Java:'java', Docker:siDocker, instagram:siInstagram, github:siGithub, facebook:siFacebook, linkedin:'linkedin' };
const esc = (s='') => String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'",'&apos;');
const slug = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
const fontPath = join(root, 'node_modules', '@fontsource', 'jetbrains-mono', 'files');
const font = await readFile(join(fontPath,'jetbrains-mono-latin-400-normal.woff2'));
const vietnameseFont = await readFile(join(fontPath,'jetbrains-mono-vietnamese-400-normal.woff2'));
const subsetCache = new Map();
async function fontCss(text) {
  const all=[...new Set([...text])];
  const latin=all.filter((c)=>c.codePointAt(0)<128).join('')||' ';
  const nonLatin=all.filter((c)=>c.codePointAt(0)>=128).join('');
  if (!subsetCache.has(`latin:${latin}`)) {
    const bytes = await subsetFont(font, latin, { targetFormat: 'woff2' });
    subsetCache.set(`latin:${latin}`, Buffer.from(bytes).toString('base64'));
  }
  let css=`@font-face{font-family:JB;src:url(data:font/woff2;base64,${subsetCache.get(`latin:${latin}`)}) format('woff2');font-weight:400}`;
  if(nonLatin){
    const key=`vietnamese:${latin}${nonLatin}`;
    if(!subsetCache.has(key)){const bytes=await subsetFont(vietnameseFont,latin+nonLatin,{targetFormat:'woff2'});subsetCache.set(key,Buffer.from(bytes).toString('base64'));}
    css+=`@font-face{font-family:JB;src:url(data:font/woff2;base64,${subsetCache.get(key)}) format('woff2');font-weight:400;unicode-range:U+0100-024F,U+1E00-1EFF}`;
  }
  return css;
}
function svgStart(w,h,p, css, extra='') {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}"><style>${css}@keyframes pop{0%,69%{opacity:1;transform:scale(1)}74%{opacity:0;transform:scale(.55)}92%,100%{opacity:1;transform:scale(1)}}.pop{transform-box:fill-box;transform-origin:center;animation:pop 12s ease-in-out infinite}.flip{animation-name:flipPop}@keyframes flipPop{0%,69%{opacity:1;transform:rotateY(0)}74%{opacity:0;transform:rotateY(90deg) scale(.7)}92%,100%{opacity:1;transform:rotateY(0)}}.sweep{animation:sweep 12s ease-in-out infinite}@keyframes sweep{0%,78%{opacity:0;transform:translateX(-160px)}88%{opacity:.65}96%,100%{opacity:0;transform:translateX(480px)}}.branch{stroke-dasharray:220;stroke-dashoffset:220;animation:branch 12s ease-in-out infinite}@keyframes branch{0%,74%{stroke-dashoffset:220}95%,100%{stroke-dashoffset:0}}@media(prefers-reduced-motion:reduce){*,.pop,.flip{animation:none!important;opacity:1!important;transform:none!important}.sweep{animation:none!important;opacity:0!important;transform:none!important}.branch{animation:none!important;stroke-dashoffset:0!important}}</style><rect x="1" y="1" width="${w-2}" height="${h-2}" rx="16" fill="${p.bg}" stroke="${p.border}" stroke-width="2"/>${extra}`;
}
const txt = (x,y,text,size=16,color='var(--text)',weight=400,anchor='start') => `<text x="${x}" y="${y}" fill="${color}" font-family="JB,monospace" font-size="${size+5}" font-weight="${weight}" text-anchor="${anchor}">${esc(text)}</text>`;
function wrapWords(text, maxChars) {
  const lines=[]; let line='';
  for(const word of String(text).split(/\s+/)) {
    const next=line?`${line} ${word}`:word;
    if(next.length>maxChars&&line){lines.push(line);line=word;}else line=next;
  }
  if(line)lines.push(line);
  return lines;
}
function paletteAt(p, level) { return p.squares[Math.max(0, Math.min(4, level))]; }
function square(x,y,size,fill, cls='', delay=0, rx=1.5) { return `<rect class="${cls}" style="animation-delay:${delay}s" x="${x}" y="${y}" width="${size}" height="${size}" rx="${rx}" fill="${fill}"/>`; }
function cardCss(p) { return `:root{--text:${p.text};--muted:${p.muted}}text{font-family:JB,monospace}`; }
function emptyGrid(w=10,h=10,size=8,gap=3,p) { let out=''; for(let i=0;i<w*h;i++) out+=square((i%w)*(size+gap),(i/w|0)*(size+gap),size,p.squares[0],'pop',(i%70)/70*1.5); return out; }

const glyphs = {
  A:['01110','10001','10001','11111','10001','10001','10001'],B:['11110','10001','10001','11110','10001','10001','11110'],C:['01111','10000','10000','10000','10000','10000','01111'],D:['11110','10001','10001','10001','10001','10001','11110'],E:['11111','10000','10000','11110','10000','10000','11111'],F:['11111','10000','10000','11110','10000','10000','10000'],G:['01111','10000','10000','10111','10001','10001','01111'],H:['10001','10001','10001','11111','10001','10001','10001'],I:['11111','00100','00100','00100','00100','00100','11111'],J:['00111','00010','00010','00010','10010','10010','01100'],K:['10001','10010','10100','11000','10100','10010','10001'],L:['10000','10000','10000','10000','10000','10000','11111'],M:['10001','11011','10101','10101','10001','10001','10001'],N:['10001','11001','10101','10011','10001','10001','10001'],O:['01110','10001','10001','10001','10001','10001','01110'],P:['11110','10001','10001','11110','10000','10000','10000'],Q:['01110','10001','10001','10001','10101','10010','01101'],R:['11110','10001','10001','11110','10100','10010','10001'],S:['01111','10000','10000','01110','00001','00001','11110'],T:['11111','00100','00100','00100','00100','00100','00100'],U:['10001','10001','10001','10001','10001','10001','01110'],V:['10001','10001','10001','10001','10001','01010','00100'],W:['10001','10001','10001','10101','10101','10101','01010'],X:['10001','10001','01010','00100','01010','10001','10001'],Y:['10001','10001','01010','00100','00100','00100','00100'],Z:['11111','00001','00010','00100','01000','10000','11111'],
  0:['01110','10001','10011','10101','11001','10001','01110'],1:['00100','01100','00100','00100','00100','00100','01110'],2:['01110','10001','00001','00010','00100','01000','11111'],3:['11110','00001','00001','01110','00001','00001','11110'],4:['00010','00110','01010','10010','11111','00010','00010'],5:['11111','10000','10000','11110','00001','00001','11110'],6:['01110','10000','10000','11110','10001','10001','01110'],7:['11111','00001','00010','00100','01000','01000','01000'],8:['01110','10001','10001','01110','10001','10001','01110'],9:['01110','10001','10001','01111','00001','00001','01110']
};
function pixelName(name,p) { let out='', col=0; for(const ch of name.toUpperCase()) { const g=glyphs[ch]; if(g)for(let y=0;y<7;y++) for(let x=0;x<5;x++) if(g[y][x]==='1') out+=square(516+(col+x)*11,152+y*11,8,p.squares[3],'pop',(col+x+y*7)/55*1.3,1.3); col+=ch===' '?4:6; } return out; }
function iconPath(icon, color, x, y, size=22) {
  if(!icon) return `<path d="M${x+2} ${y+size/2}h${size-4}m-${size/2+4} -${size/2-2}v${size-4}" stroke="${color}" stroke-width="2" stroke-linecap="round"/>`;
  return `<svg x="${x}" y="${y}" width="${size}" height="${size}" viewBox="0 0 ${icon.path.length ? (icon===siGithub?24:24):24} 24"><path fill="${color}" d="${icon.path}" transform="scale(${24/24})"/></svg>`;
}
function iconSvg(icon,color,x,y,size=22) {
  if(icon==='linkedin') return `<g transform="translate(${x},${y})" fill="none" stroke="${color}" stroke-width="2"><rect x="1" y="1" width="${size-2}" height="${size-2}" rx="3"/><path d="M6 9v8M6 6v.2M11 17v-8m0 4c0-5 7-5 7 0v4" stroke-linecap="round"/></g>`;
  if(icon==='java') return `<g transform="translate(${x},${y})" fill="none" stroke="${color}" stroke-width="1.8" stroke-linecap="round"><path d="M7 16h9c0 3-2 4-5 4s-4-1-4-4Zm9 1h2c2 0 2-3 0-3h-2M10 13c-2-2 3-2 1-5m4 5c-2-2 3-3 1-6M6 22h13"/></g>`;
  if(icon==='vscode') return `<svg x="${x}" y="${y}" width="${size}" height="${size}" viewBox="0 0 24 24"><path d="M20 3.5 9 7.8 4.1 5.2 2 7v10l2.1 1.8L9 16.2l11 4.3L22 19V5L20 3.5ZM18.5 6.5v11l-7.5-3v-5l7.5-3ZM4.5 8.4 8 10.5v3l-3.5 2.1V8.4Z" fill="none" stroke="${color}" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round"/></svg>`;
  if(!icon) return `<g transform="translate(${x},${y})" fill="none" stroke="${color}" stroke-width="2"><rect x="1" y="3" width="${size-2}" height="${size-6}" rx="3"/><path d="m2 5 ${size/2-2} ${size/2-1} ${size/2-2}-${size/2-1}"/></g>`;
  return `<svg x="${x}" y="${y}" width="${size}" height="${size}" viewBox="0 0 24 24"><path fill="${color}" d="${icon.path}"/></svg>`;
}
function shadeForCount(count, max, p) { return count ? p.squares[Math.max(1,Math.min(4,Math.ceil(Math.log1p(count)/Math.log1p(max)*4)))] : p.squares[0]; }

const cards = [];
const expectedFiles = new Set();
for (const theme of ['light','dark']) {
  const p=palette[theme], css=cardCss(p);
  let header=svgStart(1280,420,p,await fontCss(`${config.name} ${config.fullName} ${config.role} ${config.location}`),`<defs><clipPath id="avatarClip"><circle cx="179" cy="210" r="153"/></clipPath></defs><circle cx="179" cy="210" r="153" fill="${p.squares[0]}" stroke="${p.border}" stroke-width="2"/><image href="${avatarHref}" x="26" y="57" width="306" height="306" preserveAspectRatio="xMidYMid slice" clip-path="url(#avatarClip)"/>`);
  header+=txt(516,76,'HELLO / PROFILE',13,p.muted)+txt(516,130,config.fullName,17,p.muted);
  for(let i=0;i<60*10;i++) { const x=i%60,y=(i/60)|0, seed=(i*37+Math.floor(i/13)*19)%17, level=seed<11?0:seed<16?1:2; header+=square(510+x*11,140+y*10,6,p.squares[level],'pop',((x*13+y*7)%97)/97*1.4,1.3); }
  header+=pixelName(config.name,p);
  header+=`<rect class="sweep" x="510" y="139" width="32" height="90" fill="${p.squares[1]}" opacity="0.12"/>`;
  wrapWords(config.role,54).forEach((line,i)=>{header+=txt(516,270+i*26,line,15,p.text);});
  header+=txt(516,328,config.location,14,p.muted)+txt(516,370,`@${config.username}`,12,p.muted);
  header+='</svg>';
  cards.push({id:'header',alt:`${config.fullName}, ${config.role}, ${config.location}`,svg:header,width:1280,height:420});

  let about=svgStart(1280,340,p,await fontCss('0123456789abcdef git log graph HEAD main '+config.about.map(x=>x.message+' '+x.date+' '+hash(`${x.message}|${x.date}`)).join(' ')));
  about+=txt(34,44,'01 / ABOUT — git log --graph',14,p.muted)+`<path d="M52 70V283" stroke="${p.squares[2]}" stroke-width="3" class="branch"/>`;
  config.about.forEach((item,i)=>{const y=100+i*54; about+=`<circle class="pop" style="animation-delay:${i*.18}s" cx="52" cy="${y-5}" r="5" fill="${p.squares[3]}"/>`+txt(74,y,`${i===0?'(HEAD -> main) ':''}${item.message}`,16,p.text)+txt(1180,y,`(${item.date})`,12,p.muted,400,'end')+txt(74,y+18,hash(`${item.message}|${item.date}`),11,p.muted);});
  about+='</svg>'; cards.push({id:'about',alt:'About me as a four entry git log',svg:about,width:1280,height:340});

  let stack=svgStart(1280,250,p,await fontCss(config.stack.join(' ')));
  stack+=txt(34,44,'02 / STACK',16,p.muted);
  config.stack.slice(0,16).forEach((label,i)=>{const x=34+(i%8)*151,y=66+Math.floor(i/8)*82,ic=icons[label];stack+=`<g class="pop flip" style="animation-delay:${i*.08}s"><rect x="${x}" y="${y}" width="146" height="76" rx="10" fill="${p.bg}" stroke="${p.border}"/><rect x="${x+54}" y="${y+5}" width="38" height="38" rx="8" fill="${p.squares[0]}"/>${iconSvg(ic,p.text,x+62,y+13,22)}${txt(x+73,y+66,label,13,p.text,400,'middle')}</g>`;});
  stack+='</svg>'; cards.push({id:'stack',alt:`Technology stack: ${config.stack.join(', ')}`,svg:stack,width:1280,height:250});

  const stats=[['commits',data.commits],['PRs',data.pullRequests],['issues',data.issues],['stars',data.stars],['repos',data.repos]];
  let stat=svgStart(630,360,p,await fontCss('0123456789 STATS commits PRs issues stars repos Sample data '+stats.map(([label,n])=>`${label} ${n}`).join(' ')));
  stat+=txt(26,42,'03 / ACTIVITY',13,p.muted); if(sample)stat+=txt(600,42,'SAMPLE DATA',9,p.muted,400,'end');
  stats.forEach(([label,n],i)=>{const x=28+i*117, top=265-Math.max(18,Math.log1p(n)/Math.log1p(Math.max(...stats.map((v)=>v[1]),1))*132), blocks=Math.max(1,Math.ceil(Math.log1p(n)/Math.log1p(Math.max(...stats.map((v)=>v[1]),1))*8));stat+=txt(x+38,top-12,String(n),17,p.text,400,'middle');for(let b=0;b<blocks;b++)stat+=square(x,265-(b+1)*14,76,p.squares[Math.min(4,1+b)],'pop',(i*8+b)*.055,2);stat+=txt(x+38,294,label,11,p.muted,400,'middle');});
  stat+='</svg>'; cards.push({id:'stats',alt:`${sample?'Sample data: ':''}GitHub activity counts`,svg:stat,width:630,height:360});

  const langs=(data.languages?.length?data.languages:[]).slice(0,8); const total=langs.reduce((s,l)=>s+Number(l.percent||0),0)||1;
  let lang=svgStart(630,360,p,await fontCss('0123456789% LANGUAGES '+langs.map(l=>`${l.name} ${Math.round((l.percent||0)*100)}%`).join(' ')));
  lang+=txt(26,42,'04 / LANGUAGES',13,p.muted); if(sample)lang+=txt(600,42,'SAMPLE DATA',9,p.muted,400,'end');
  const counts=langs.map((l)=>Math.round((l.percent||0)/total*100)); if(counts.length)counts[0]+=100-counts.reduce((a,b)=>a+b,0);
  let levels=[];counts.forEach((c,i)=>{for(let j=0;j<c;j++)levels.push(i)});while(levels.length<100)levels.push(0);levels=levels.slice(0,100);
  lang+=`<g transform="translate(28 68)">`;for(let i=0;i<100;i++)lang+=square((i%10)*13,((i/10)|0)*13,9,langs[levels[i]]?.color??p.squares[0],'pop',i/100*1.4,1.4);lang+='</g>';
  langs.forEach((l,i)=>{const x=190+(i%2)*208,y=94+Math.floor(i/2)*52;lang+=`<circle cx="${x}" cy="${y-4}" r="5" fill="${l.color??p.squares[2]}"/>`+txt(x+14,y,l.name,11,p.text)+txt(x+174,y,`${counts[i]??0}%`,11,p.muted,400,'end');});
  lang+='</svg>'; cards.push({id:'languages',alt:`${sample?'Sample data: ':''}Language usage percentages`,svg:lang,width:630,height:360});

  const cal=data.calendar??[]; const maxCount=Math.max(1,...cal.map(d=>d.contributionCount));
  let streak=svgStart(1280,220,p,await fontCss('0123456789-→ STREAK total contributions current streak longest streak '+data.contributions+' '+data.streak.current+' '+data.streak.longest.days+' '+data.streak.longest.start+' '+data.streak.longest.end));
  streak+=txt(26,40,'05 / CONTRIBUTION YEAR',13,p.muted); if(sample)streak+=txt(1250,40,'SAMPLE DATA',9,p.muted,400,'end');
  const grid=cal.slice(-371), longRange=data.streak.longest;
  const longestDates=new Set(); if(longRange.start&&longRange.end){for(let day=new Date(`${longRange.start}T00:00:00Z`);day<=new Date(`${longRange.end}T00:00:00Z`);day.setUTCDate(day.getUTCDate()+1))longestDates.add(day.toISOString().slice(0,10));}
  grid.forEach((d,i)=>{const x=28+(i%53)*10,y=58+((new Date(`${d.date}T00:00:00Z`).getUTCDay()+6)%7)*11, isLongest=longestDates.has(d.date);streak+=square(x,y,7,isLongest?p.squares[4]:shadeForCount(d.contributionCount,maxCount,p),'pop',isLongest?((i%10)*.12):(i/371*1.2),1.5);});
  streak+=txt(650,92,String(data.contributions),25,p.text)+txt(650,113,'contributions',10,p.muted)+txt(820,92,String(data.streak.current),25,p.text)+txt(820,113,'current streak',10,p.muted)+txt(1015,92,String(data.streak.longest.days),25,p.text)+txt(1015,113,'longest streak',10,p.muted);
  streak+=txt(1015,142,`${data.streak.longest.start??'—'} → ${data.streak.longest.end??'—'}`,9,p.muted);
  streak+='</svg>'; cards.push({id:'streak',alt:`${sample?'Sample data: ':''}${data.contributions} contributions; current streak ${data.streak.current}; longest streak ${data.streak.longest.days} days`,svg:streak,width:1280,height:220});

  let heading=svgStart(1280,94,p,await fontCss('06 PROJECTS repositories made in public'));
  heading+=txt(30,43,'06 / PROJECTS',13,p.muted)+txt(30,70,'Selected repositories',20,p.text)+txt(1246,62,'made in public',11,p.muted,400,'end')+'</svg>';
  cards.push({id:'projects-heading',alt:'Selected projects',svg:heading,width:1280,height:94});
  for(const project of config.projects.slice(0,4)) {
    let proj=svgStart(630,230,p,await fontCss(`${project.name} ${project.description} ${project.language} ${project.tags.join(' ')}`));
    proj+=txt(26,43,project.name,15,p.text)+`<circle cx="32" cy="77" r="5" fill="${(data.languages.find(l=>l.name===project.language)?.color)||p.squares[3]}"/>`+txt(44,81,project.language,10,p.muted);
    proj+=txt(26,122,project.description,11,p.muted);
    project.tags.slice(0,3).forEach((tag,i)=>{const x=26+i*115;proj+=`<rect x="${x}" y="174" width="101" height="25" rx="5" fill="${p.squares[0]}"/>`+txt(x+50,191,tag,9,p.muted,400,'middle');});
    proj+='</svg>';cards.push({id:`project-${slug(project.name)}`,alt:`${project.name}: ${project.description} Language: ${project.language}. Tags: ${project.tags.join(', ')}`,svg:proj,width:630,height:230,href:project.url});
  }

  for(const link of config.links.slice(0,4)) {
    let lsvg=svgStart(290,74,p,await fontCss(link.label)); const ic=icons[link.icon];
    lsvg+=`<rect x="12" y="12" width="50" height="50" rx="9" fill="${p.squares[0]}"/>${iconSvg(ic,p.text,26,26,22)}`+txt(76,44,link.label,13,p.text)+'</svg>';
    cards.push({id:`link-${slug(link.label)}`,alt:`${link.label}${link.url?' profile link':' link not configured'}`,svg:lsvg,width:290,height:74,href:link.url||undefined});
  }

  let footer=svgStart(1280,110,p,await fontCss('git push origin main Everything up-to-date'));
  footer+=txt(32,42,'$ git push origin main',13,p.text)+txt(1248,42,'Everything up-to-date',12,p.muted,400,'end');
  for(let i=0;i<46;i++)footer+=square(32+i*26,62,19,i<39?p.squares[1+i%4]:p.squares[0],'pop',i*.025,3);
  footer+='</svg>';cards.push({id:'footer',alt:'Git push origin main; everything up-to-date',svg:footer,width:1280,height:110});

  for(const card of cards) {
    const output=join(dir,'cards',`${card.id}-${theme}.svg`);
    await mkdir(dirname(output),{recursive:true});
    await writeFile(output,card.svg,'utf8');
    expectedFiles.add(`${card.id}-${theme}.svg`);
  }
}
for (const file of await readdir(join(dir,'cards'))) {
  if (file.endsWith('.svg') && !expectedFiles.has(file)) await unlink(join(dir,'cards',file));
}

function hash(str) { let h=2166136261; for(const c of str)h=Math.imul(h^c.charCodeAt(0),16777619);return (h>>>0).toString(16).padStart(7,'0').slice(0,7); }
function picture(id,alt,width=100,href) {
  const img=`<picture><source media="(prefers-color-scheme: dark)" srcset="profile/cards/${id}-dark.svg"><img src="profile/cards/${id}-light.svg" width="${width}%" alt="${esc(alt)}"></picture>`;
  return href?`<a href="${esc(href)}">${img}</a>`:img;
}
const projectCards=cards.filter(c=>c.id.startsWith('project-'));
const uniqueCards=[...new Map(cards.map((c)=>[c.id,c])).values()];
let readme='<!-- Generated by profile/render.mjs. Edit profile/config.json instead. -->\n';
for(const id of ['header','about','stack']) { const c=cards.find(v=>v.id===id);readme+=`${picture(id,c.alt,100)}\n\n`; }
readme+='<table><tr><td width="49%">'+picture('stats',cards.find(c=>c.id==='stats').alt,100)+'</td><td width="49%">'+picture('languages',cards.find(c=>c.id==='languages').alt,100)+'</td></tr></table>\n\n';
readme+=`${picture('streak',cards.find(c=>c.id==='streak').alt,100)}\n\n${picture('projects-heading',cards.find(c=>c.id==='projects-heading').alt,100)}\n\n`;
readme+='<table><tr><td width="49%">'+picture(projectCards[0].id,projectCards[0].alt,100,projectCards[0].href)+'</td><td width="49%">'+picture(projectCards[1].id,projectCards[1].alt,100,projectCards[1].href)+'</td></tr><tr><td width="49%">'+picture(projectCards[2].id,projectCards[2].alt,100,projectCards[2].href)+'</td><td width="49%">'+picture(projectCards[3].id,projectCards[3].alt,100,projectCards[3].href)+'</td></tr></table>\n\n';
readme+='<p align="center">'+uniqueCards.filter(c=>c.id.startsWith('link-')).map(c=>picture(c.id,c.alt,23,c.href)).join(' ')+'</p>\n';
readme+=`${picture('footer',cards.find(c=>c.id==='footer').alt,100)}\n`;
await writeFile(join(root,'README.md'),readme,'utf8');
console.log(`Rendered ${uniqueCards.length * 2} theme cards and README.md${sample?' (sample stats and language data)':''}.`);
