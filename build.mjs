import {build} from 'esbuild'
import {readFileSync as read,writeFileSync as write} from 'node:fs'
import {createHash} from 'node:crypto'
import {fileURLToPath} from 'node:url'
process.chdir(fileURLToPath(new URL('.',import.meta.url)))

const result=await build({
 absWorkingDir:process.cwd(),entryPoints:['src/app.js'],bundle:true,format:'iife',target:'es2021',
 minify:true,write:false,legalComments:'inline',loader:{'.css':'text'},charset:'utf8'
})
const js=Buffer.from(result.outputFiles[0].text.replace(/[ \t]+$/gm,''))
const version=createHash('sha256').update(js).digest('hex').slice(0,12)
const csp="default-src 'self'; connect-src 'none'; img-src 'self' data: blob:; media-src 'self' data: blob:; script-src 'self'; style-src 'self' 'unsafe-inline'; object-src 'none'; base-uri 'none'; form-action 'none'; frame-src 'none'"
const html=read('src/level-shell.html','utf8').replaceAll('\r\n','\n')
 .replace('<title>Predator · 01 · The briefing</title><link rel="icon" href="data:,">',`<meta http-equiv="Content-Security-Policy" content="${csp}">
<meta name="description" content="A playable 3D jungle rescue campaign in your browser. Explore 25 levels with a keyboard and mouse. Unofficial fan project.">
<title>Predator 3D · Jungle campaign</title><link rel="icon" type="image/svg+xml" href="./sight.svg">`)
 .replace('</style>',read('src/web.css','utf8').replaceAll('\r\n','\n')+'</style>')
 .replace('Loading the coast','Loading the campaign…')
 .replace('<div id="shade"></div>','<div id="shade"></div><div id="optic" hidden></div><div id="scope" hidden></div><div id="impact"></div>')
 .replace('<div id="timing" hidden>','<div id="bars"><i></i></div><div id="progress" hidden><i></i></div><div id="reticle" hidden></div><div id="statusNote"></div><div id="timing" hidden>')
 .replace('<!-- bundle -->',`<noscript>Enable JavaScript to play.</noscript><script defer src="./game.js?v=${version}"></script>`)
if(!html.includes('Content-Security-Policy')||!html.includes('id="optic"'))throw Error('Shell is incomplete')
write('docs/game.js',js)
write('docs/index.html',html)
write('docs/.nojekyll','')
console.log('Built',version,js.length,'bytes')
