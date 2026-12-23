// SPDX-License-Identifier: Apache-2.0
(function(){
  "use strict";
  const linear=x=>(x/=255,x<=.04045?x/12.92:((x+.055)/1.055)**2.4);
  const grey=v=>'#'+v.toString(16).padStart(2,'0').repeat(3);
  const greys=Array.from({length:256},(_,g)=>({g,L:linear(g),color:grey(g)}));
  function lum(input){
    if(typeof input!=="string"||!/^#[0-9a-f]{6}$/i.test(input))return NaN;
    const [r,g,b]=input.slice(1).match(/../g).map(p=>linear(parseInt(p,16)));
    return .2126*r+.7152*g+.0722*b;
  }
  const ratio=(x,y)=>(Math.max(x,y)+.05)/(Math.min(x,y)+.05);
  function measure(ink,page,large=false){
    if(typeof large!=='boolean')throw new Error("large must be true or false");
    const a=lum(ink),b=lum(page),minimum=large?3:4.5;
    if(!Number.isFinite(a+b))return {decision:'REVIEW',rule:'surface'};
    const contrast=ratio(a,b),pass=contrast>=minimum;
    const result={decision:pass?'PASS':'MISS',minimum,contrast,rule:'threshold'};
    if(!pass){
      const neutral=/^#(..)\1\1$/i.test(ink);
      let best=Infinity;
      for(const {g,L,color} of greys){
        const delta=neutral?Math.abs(g-parseInt(ink.slice(1,3),16)):Math.abs(L-a);
        if(ratio(L,b)>=minimum&&delta<best){
          best=delta;result.suggestion={ink:color,contrast:ratio(L,b),neutral,rule:'remedy'};
        }
      }
    }
    return result;
  }
  const pub=Object.freeze({lum,measure});
  if(typeof module!=='undefined'&&module.exports)module.exports=pub;
  else globalThis.Hairline=pub;
})();
