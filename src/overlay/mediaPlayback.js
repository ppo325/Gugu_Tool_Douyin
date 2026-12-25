// Keep the native audio clock authoritative without making normal drift a keyframe seek.
export function createMediaClock(video,{now=()=>performance.now()}={}){
  let started=false,lastSeek=-Infinity,pendingPlay=null,generation=0;
  const clock={
    reset(){started=false;lastSeek=-Infinity;pendingPlay=null;generation++;video.playbackRate=1;},
    stop(){video.pause();video.playbackRate=1;},
    sync(elapsed,duration){
      if(video.readyState<2||video.seeking)return;
      const difference=elapsed-video.currentTime,tick=now();
      if((!started||Math.abs(difference)>1.5)&&tick-lastSeek>2500){
        if(Math.abs(difference)>.1){video.currentTime=Math.max(0,Math.min((Number.isFinite(video.duration)?video.duration:duration)-.001,elapsed));lastSeek=tick;}
        started=true;video.playbackRate=1;
      }else video.playbackRate=Math.abs(difference)>.06?Math.max(.95,Math.min(1.05,1+difference*.12)):1;
      if(video.paused&&!video.ended&&!pendingPlay){
        const current=generation;
        pendingPlay=Promise.resolve(video.play()).catch(error=>{if(error.name!=='AbortError')console.warn('媒体画面播放失败',error);}).finally(()=>{if(current===generation)pendingPlay=null;});
      }
    }
  };
  video.addEventListener?.('loadstart',()=>clock.reset());
  return clock;
}

export function createMediaSurface(video,mediaUrl){
  const canvas=document.createElement('canvas');canvas.className='gift-media-video gift-media-alpha';canvas.hidden=true;video.after(canvas);
  let media=null,gl,program,texture,buffer,animation,source='',copiedStyle='',packed=false,failed=false;
  function disposeGpu(){
    if(gl){gl.deleteTexture(texture);gl.deleteBuffer(buffer);gl.deleteProgram(program);}
    texture=buffer=program=null;
  }
  function stop(){
    if(animation!=null)cancelAnimationFrame(animation);
    animation=null;
  }
  function fallback(){
    if(failed)return;failed=true;stop();disposeGpu();packed=false;canvas.hidden=true;video.style.visibility='';
    if(media?.path){source=mediaUrl(media.path);video.src=source;video.load();}
  }
  function shader(type,text){
    const s=gl.createShader(type);gl.shaderSource(s,text);gl.compileShader(s);
    if(!gl.getShaderParameter(s,gl.COMPILE_STATUS)){const error=gl.getShaderInfoLog(s);gl.deleteShader(s);throw Error(error);}
    return s;
  }
  function initialize(){
    gl=canvas.getContext('webgl',{alpha:true,premultipliedAlpha:false,antialias:false,depth:false,stencil:false,preserveDrawingBuffer:false});
    if(!gl)throw Error('WebGL unavailable');
    if(Math.max(media.packedWidth||media.width*2,media.packedHeight||media.height)>gl.getParameter(gl.MAX_TEXTURE_SIZE))throw Error('Media exceeds GPU texture limit');
    canvas.width=media.width;canvas.height=media.height;
    const vertex=shader(gl.VERTEX_SHADER,'attribute vec2 position; varying vec2 uv; void main(){ gl_Position=vec4(position,0.,1.);uv=vec2((position.x+1.)*.5,(1.-position.y)*.5); }');
    const fragment=shader(gl.FRAGMENT_SHADER,'precision highp float; varying vec2 uv; uniform sampler2D frame; uniform vec2 size; uniform vec2 packedSize; void main(){vec2 p=(uv*(size-1.)+.5)/packedSize;vec3 rgb=texture2D(frame,p).rgb;float a=texture2D(frame,p+vec2(.5,0.)).r;a=a<.005?0.:(a>.995?1.:a);gl_FragColor=vec4(rgb,a);}');
    program=gl.createProgram();gl.attachShader(program,vertex);gl.attachShader(program,fragment);gl.linkProgram(program);gl.deleteShader(vertex);gl.deleteShader(fragment);
    if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));
    gl.useProgram(program);buffer=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buffer);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),gl.STATIC_DRAW);
    const attr=gl.getAttribLocation(program,'position');gl.enableVertexAttribArray(attr);gl.vertexAttribPointer(attr,2,gl.FLOAT,false,0,0);
    texture=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,texture);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
    gl.uniform2f(gl.getUniformLocation(program,'size'),media.width,media.height);
    gl.uniform2f(gl.getUniformLocation(program,'packedSize'),media.packedWidth||media.width*2,media.packedHeight||media.height);
    gl.viewport(0,0,canvas.width,canvas.height);
  }
  function draw(){
    if(!packed||failed||!media||video.readyState<2)return;
    try{
      if(!program)initialize();
      gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,video);
      gl.drawArrays(gl.TRIANGLE_STRIP,0,4);
    }catch(error){console.warn('透明视频使用兼容播放',error);fallback();}
  }
  function schedule(){
    stop();if(!packed||failed)return;
    // A concealed <video> can stop compositor frame callbacks. Pull decoded frames
    // from the visible canvas loop instead. Decoder counters can update in bursts,
    // so they cannot be used to gate presentation of individual frames.
    let last=-1;
    const update=()=>{
      animation=null;
      const frame=video.currentTime;
      if(frame!==last){last=frame;draw();}
      if(packed&&!failed)animation=requestAnimationFrame(update);
    };
    animation=requestAnimationFrame(update);
  }
  video.addEventListener('error',()=>{if(media?.playbackPath&&source!==mediaUrl(media.path))fallback();});
  video.addEventListener('loadeddata',()=>{draw();schedule();});
  video.addEventListener('seeked',draw);
  canvas.addEventListener('webglcontextlost',event=>{event.preventDefault();fallback();});
  return {
    canvas,
    set(next){
      stop();disposeGpu();media=next;failed=false;packed=next?.playbackFormat==='alpha-sbs'&&Boolean(next.playbackPath);
      canvas.hidden=!packed;video.style.visibility=packed?'hidden':'';
      source=next?mediaUrl(next.playbackPath||next.path):'';
      if(source){video.src=source;video.load();}else{video.removeAttribute('src');video.load();}
      if(packed){try{initialize();}catch{fallback();}}
    },
    update(){
      if(copiedStyle!==video.style.cssText){copiedStyle=video.style.cssText;canvas.style.cssText=copiedStyle;canvas.style.visibility='';}
      canvas.hidden=!packed||video.hidden;
    },
    stop
  };
}
