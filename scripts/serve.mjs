import http from 'node:http';
import {readFile,stat} from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
const root=path.resolve(fileURLToPath(new URL('../docs/',import.meta.url)));
const types={'.html':'text/html; charset=utf-8','.css':'text/css; charset=utf-8','.js':'text/javascript; charset=utf-8','.json':'application/json; charset=utf-8','.svg':'image/svg+xml','.pdf':'application/pdf'};
const port=Number(process.env.PORT)||4173;
http.createServer(async(req,res)=>{
 try{const url=new URL(req.url,'http://localhost');let pathname=decodeURIComponent(url.pathname);if(pathname==='/iot-study')pathname='/iot-study/';if(pathname.startsWith('/iot-study/'))pathname=pathname.slice('/iot-study'.length);const filename=path.resolve(root,'.'+pathname+(pathname.endsWith('/')?'index.html':''));if(filename!==root&&!filename.startsWith(root+path.sep)){res.writeHead(403);res.end();return;}const s=await stat(filename);if(!s.isFile())throw Error('not a file');const data=await readFile(filename);res.writeHead(200,{'Content-Type':types[path.extname(filename)]||'application/octet-stream','Cache-Control':'no-store'});res.end(data);}catch{res.writeHead(404,{'Content-Type':'text/plain; charset=utf-8'});res.end('No encontrado');}
}).listen(port,'127.0.0.1',()=>console.log(`IoT Study · Local: http://127.0.0.1:${port}/iot-study/`));
