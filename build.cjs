// 免依赖构建。单文件在 file: 下也能离线运行。
const fs=require('node:fs'),path=require('node:path');
// Windows 和其他平台从同一份源码构建时生成相同的发布文件。
const read=name=>fs.readFileSync(path.join(__dirname,'src',name),'utf8').replace(/\r\n?/g,'\n').trim();
// atlas.js 追加第一章的后期研究内容。它依赖 expansion.js 中的基础数据，必须在 rules.js 之前合并。
const js=['catalog','expansion','atlas','metals','metal-extra','organic','assays','free','compare','rules','relay','space','game','render','panels','research','observatory','assay-panel','notebook','organic-panel','compare-panel'].map(n=>read(n+'.js')).join('\n\n');
const styles=['base','lab','metals','assays','notebook','organic'].map(n=>read(n+'.css')).join('\n');
const html='<!doctype html>\n<html lang="zh-CN"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><meta name="theme-color" content="#091423"><title>元素起源 · 有机世界</title>\n<style>\n'+styles+'\n</style></head>\n<body><main id="origins-lab" aria-label="元素起源">\n'+read('shell.html')+'\n</main><script>\n(()=>{\n"use strict";\n'+js+'\nstart();\n})();\n</script></body></html>';
fs.writeFileSync(path.join(__dirname,'元素起源.html'),html);
console.log('已生成 元素起源.html',Buffer.byteLength(html));
