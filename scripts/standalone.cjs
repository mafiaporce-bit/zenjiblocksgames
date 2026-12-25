// Bundle this exact release into a self-contained file the family can open
// without a development server. The PWA in zenji/ remains unmodified.
const fs=require('fs'),path=require('path');
const root=path.resolve(__dirname,'../zenji');
const read=f=>fs.readFileSync(path.join(root,f),'utf8');
const data=(f,mime)=>'data:'+mime+';base64,'+fs.readFileSync(path.join(root,f)).toString('base64');
const result=read('index.html')
  .replace(/<link rel="(?:manifest|apple-touch-icon)"[^>]*>/g,'')
  .replace('href="assets/icon-192.png"',()=> 'href="'+data('assets/icon-192.png','image/png')+'"')
  .replace(/<link rel="stylesheet" href="(.*?)">/g,(_,file)=>'<style>\n'+read(file)
    .replace(/url\((assets\/[^)]+)\)/g,(_,f)=>'url('+data(f,f.endsWith('ttf')?'font/ttf':'image/webp')+')')+'\n</style>')
  .replace('<body>', '<body>\n<script>window.ZENJI_LOCAL=true;</script>')
  .replace(/<script src="(.*?)"><\/script>/g,(_,file)=>'<script>\n'+read(file).replace('"assets/count.mp3"',()=>'"'+data('assets/count.mp3','audio/mpeg')+'"')+'\n</script>')
  .replace('</head>',()=>'<style>/*! '+read('assets/OFL.txt')+' */</style>\n</head>');
fs.writeFileSync(process.argv[2]||'Zenji-Blocks-Games.html',result);
