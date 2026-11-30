// Diagnostic public : un ISBN public vérifié, aucune collection utilisateur.
const isbn='9782505142683';
const uri='https://covers.openlibrary.org/b/isbn/'+isbn+'-M.jpg?default=false';
try {
 const response=await fetch(uri,{redirect:'manual',signal:AbortSignal.timeout(11000),headers:{Accept:'image/jpeg'}});
 const type=response.headers.get('content-type')||'';
 const length=response.headers.get('content-length')||'unknown';
 console.log('OPENLIBRARY_ISBN_PROBE',JSON.stringify({status:response.status,contentType:type,contentLength:length,redirect:response.headers.get('location')?new URL(response.headers.get('location'),uri).hostname:null}));
 if(response.ok&&type.startsWith('image/jpeg')){
  const bytes=new Uint8Array(await response.arrayBuffer());
  console.log('OPENLIBRARY_IMAGE',JSON.stringify({bytes:bytes.length,jpeg:bytes[0]===255&&bytes[1]===216,withinCacheLimit:bytes.length<=320000}));
 }else console.log('OPENLIBRARY_IMAGE_NOT_AVAILABLE: fallback required');
}catch(error){console.log('OPENLIBRARY_IMAGE_NOT_AVAILABLE',String(error).slice(0,200));}
