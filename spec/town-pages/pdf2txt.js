ObjC.import('PDFKit'); ObjC.import('Foundation');
function run(a){ for(const f of a){ const d=$.PDFDocument.alloc.initWithURL($.NSURL.fileURLWithPath(f)); if(!d||!d.pageCount){console.log('bad '+f);continue}
 let s=''; for(let i=0;i<d.pageCount;i++){ s+='\n[p'+(i+1)+'] '+ObjC.unwrap(d.pageAtIndex(i).string) }
 $(s).writeToFileAtomicallyEncodingError(f.replace(/\.pdf$/,'.txt'),true,4,null); console.log(f+' '+d.pageCount+'p '+s.length) } }
