// Optional adapter for Windows sandboxes where native esbuild cannot traverse ancestors.
// Normal environments should use npm run build.
const fs = require('node:fs');
const path = require('node:path');
const { createRequire } = require('node:module');
const entry = require.resolve('esbuild');
const original = require(entry);
const plugin = {name:'restricted-filesystem',setup(build){
 build.onResolve({filter:/.*/}, args=>{
  if(args.path.startsWith('angular:') || args.path.includes('://') || args.kind==='url-token')return;
  const base=args.resolveDir||process.cwd();
  try {
   let resolved;
   if(path.isAbsolute(args.path)||args.path.startsWith('.')||fs.existsSync(path.resolve(base,args.path))){
    const candidate=path.resolve(base,args.path);
    resolved=[candidate,candidate+'.ts',candidate+'.js',candidate+'.mjs',candidate+'.scss',candidate+'.css',path.join(candidate,'index.ts'),path.join(candidate,'index.js')].find(p=>{try{return fs.statSync(p).isFile();}catch{return false;}});
   }else if(args.path==='tslib')resolved=path.join(process.cwd(),'node_modules/tslib/tslib.es6.mjs');
   else if(args.path==='rxjs'||args.path==='rxjs/operators')resolved=path.join(process.cwd(),'node_modules/rxjs/dist/esm',args.path==='rxjs'?'index.js':'operators/index.js');
   else resolved=createRequire(path.join(base,'__resolve.cjs')).resolve(args.path);
   if(resolved)return {path:resolved};
  }catch{}
 });
 build.onLoad({filter:/\.(?:mjs|cjs|js|json)$/},args=>({contents:fs.readFileSync(args.path,'utf8'),loader:args.path.endsWith('.json')?'json':'js'}));
}};
const prepare=options=>({...options,plugins:[{name:'restricted-resolve',setup(build){plugin.setup({onResolve:build.onResolve.bind(build),onLoad:()=>{}});}},...(options.plugins||[]),{name:'restricted-load',setup(build){plugin.setup({onResolve:()=>{},onLoad:build.onLoad.bind(build)});}}]});
require.cache[entry].exports={...original,build:options=>original.build(prepare(options)),context:options=>original.context(prepare(options))};
require('../node_modules/@angular/cli/bin/ng.js');
