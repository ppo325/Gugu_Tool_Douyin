// GIF89a for indexed 8/16/32-colour ring strips. One global palette and one
// reusable prefix table per layer. Each entry is (prefix << bits) | colour.
export function ringGif(box,palette,fps){
  const bits=Math.log2(palette.length),clear=palette.length;
  const table=new Uint16Array(4096*clear);
  const origins=[];
  // Map a run of transparent pixels directly to its LZW prefix instead
  // of following one dependent dictionary lookup per empty pixel.
  const zeros=new Uint16Array(4096);
  let bytes=new Uint8Array(256*1024),pos=0;
  function put(...values){bytes.set(values,pos);pos+=values.length;}
  function word(n){put(n,n>>8);}
  put(71,73,70,56,57,97);
  word(box.width);word(box.height);
  put(128|(bits-1)*17,0,0);
  for(const color of palette)put(...color);
  put(33,255,11,78,69,84,83,67,65,80,69,50,46,48,3,1,0,0,0);
  function frame(pixels,x,y,w,h,keep){
    // 12 bits per input symbol plus sub-block lengths is bounded by 2n+64.
    const capacity=pos+pixels.length*2+64;
    if(capacity>bytes.length){
      const next=new Uint8Array(Math.max(capacity,bytes.length*2));
      next.set(bytes);bytes=next;
    }
    put(33,249,4,keep?5:9,Math.round(100/fps),0,0,0,44);
    origins.push(pos);
    word(x);word(y);word(w);word(h);put(0,bits);
    let block=pos++,buffer=0,count=0,size=bits+1,limit=1<<size,next=clear+2;
    function output(code){
      buffer|=code<<count;count+=size;
      while(count>=8){
        bytes[pos++]=buffer;count-=8;buffer>>>=8;
        if(pos-block===256){bytes[block]=255;block=pos++;}
      }
    }
    table.fill(0);output(clear);
    let prefix=pixels[0],run=1;
    for(let i=1;i<pixels.length;i++){
      if(prefix===0&&run>=8&&i+7<pixels.length&&!(pixels[i]|pixels[i+1]|pixels[i+2]|pixels[i+3]|pixels[i+4]|pixels[i+5]|pixels[i+6])){
        const end=Math.min(i+run-1,pixels.length);
        let j=i+7;
        while(j<end&&!pixels[j])j++;
        prefix=zeros[j-i+1];i=j;
        if(i===pixels.length)break;
      }
      const value=pixels[i],key=(prefix<<bits)|value,code=table[key];
      if(code){prefix=code;continue;}
      output(prefix);
      if(next===limit&&size<12){size++;limit*=2;}
      if(next<4096){
        if(!value&&prefix===zeros[run])zeros[++run]=next;
        table[key]=next++;
      }
      else{
        output(clear);table.fill(0);run=1;size=bits+1;limit=1<<size;next=clear+2;
      }
      prefix=value;
    }
    output(prefix);
    if(next===limit&&size<12)size++;
    output(clear+1);
    if(count)bytes[pos++]=buffer;
    bytes[block]=pos-block-1;
    if(pos>block+1)bytes[pos++]=0;
    return pos;
  }
  return {frame,origins,finish(){bytes[pos++]=59;return bytes.slice(0,pos);}};
}
