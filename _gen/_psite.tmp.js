const fs=require('fs');
const fn=fs.readFileSync('./_sites_fn.tmp','utf8');
let s=fs.readFileSync('build.js','utf8');
if(s.includes('function buildSites')){console.log('already');process.exit(0)}
s=s.replace('const ROOT_DIR = path.resolve', fn+'\nconst ROOT_DIR = path.resolve');
s=s.replace("SITE_META.software = data.software || SITE_META.software || [];",
"SITE_META.software = data.software || SITE_META.software || [];\nSITE_META.sites = data.sites || SITE_META.sites || [];");
// nav
s=s.replace(`    <a class="m-keep" href="\${root}recommend.html">项目推荐</a>
    <a class="m-keep" href="\${root}software.html">软件推荐</a>`,
`    <a class="m-keep" href="\${root}recommend.html"><span class="lbl">项目推荐</span><span class="lbl-s">项目</span></a>
    <a class="m-keep" href="\${root}software.html"><span class="lbl">软件推荐</span><span class="lbl-s">软件</span></a>
    <a class="m-keep" href="\${root}sites.html"><span class="lbl">网站推荐</span><span class="lbl-s">网站</span></a>`);
// write file
s=s.replace("  fs.writeFileSync(path.join(SITE, 'software.html'), buildSoftware(), 'utf8');",
"  fs.writeFileSync(path.join(SITE, 'software.html'), buildSoftware(), 'utf8');\n  fs.writeFileSync(path.join(SITE, 'sites.html'), buildSites(), 'utf8');");
fs.writeFileSync('build.js',s,'utf8');
console.log('buildSites',s.includes('function buildSites'),'nav',s.includes('sites.html'),'meta',s.includes('SITE_META.sites'));
