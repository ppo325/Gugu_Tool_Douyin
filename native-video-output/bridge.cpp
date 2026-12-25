// Node-API bridge: GPU-only Spout; bounded native-worker readback for standard NDI.
#define NOMINMAX
#define NDILIB_CPP_DEFAULT_CONSTRUCTORS 0
#include <windows.h>
#include <d3d11_1.h>
#include <d3dcompiler.h>
#include <wrl/client.h>
#include <node_api.h>
#include "SpoutDX.h"
#include "Processing.NDI.Lib.h"
#include <string>
#include <vector>
#include <stdexcept>
#include <memory>
#include <atomic>
#include <array>
using Microsoft::WRL::ComPtr;
static void check(HRESULT h,const char* label){if(FAILED(h))throw std::runtime_error(std::string(label)+" HRESULT="+std::to_string((unsigned)h));}
static napi_value prop(napi_env e,napi_value o,const char* k){napi_value v;napi_get_named_property(e,o,k,&v);return v;}
static std::string str(napi_env e,napi_value v){size_t n=0;napi_get_value_string_utf8(e,v,nullptr,0,&n);std::string s(n+1,0);napi_get_value_string_utf8(e,v,s.data(),s.size(),&n);s.resize(n);return s;}
static bool getBool(napi_env e,napi_value v){bool b=false;napi_get_value_bool(e,v,&b);return b;}
static int number(napi_env e,napi_value v){int n=0;napi_get_value_int32(e,v,&n);return n;}
static void set(napi_env e,napi_value o,const char* k,const std::string& s){napi_value v;napi_create_string_utf8(e,s.c_str(),s.size(),&v);napi_set_named_property(e,o,k,v);}
static void set(napi_env e,napi_value o,const char* k,bool b){napi_value v;napi_get_boolean(e,b,&v);napi_set_named_property(e,o,k,v);}
static void setn(napi_env e,napi_value o,const char* k,double n){napi_value v;napi_create_double(e,n,&v);napi_set_named_property(e,o,k,v);}
struct Ndi {
 HMODULE dll=nullptr;
 decltype(&NDIlib_initialize) init=nullptr;decltype(&NDIlib_version) version=nullptr;
 decltype(&NDIlib_send_create) create=nullptr;decltype(&NDIlib_send_destroy) destroy=nullptr;
 decltype(&NDIlib_send_send_video_v2) send=nullptr;decltype(&NDIlib_send_get_no_connections) connections=nullptr;
 template<class T>void symbol(T& f,const char* n){f=reinterpret_cast<T>(GetProcAddress(dll,n));if(!f)throw std::runtime_error(std::string("NDI runtime missing ")+n);}
 void load(const std::string& path){
  if(path.empty())throw std::runtime_error("NDI runtime not installed");
  int len=MultiByteToWideChar(CP_UTF8,0,path.c_str(),-1,nullptr,0);std::wstring w(len,0);MultiByteToWideChar(CP_UTF8,0,path.c_str(),-1,w.data(),len);
  // Pin the one detected runtime for the process lifetime. Unloading a runtime
  // after a probe can invalidate its discovery threads or another live sender.
  static HMODULE cached=nullptr;static std::wstring cachedPath;
  if(cached&&cachedPath!=w)throw std::runtime_error("Restart application before changing NDI runtime");
  if(!cached){cached=LoadLibraryExW(w.c_str(),nullptr,LOAD_LIBRARY_SEARCH_DLL_LOAD_DIR|LOAD_LIBRARY_SEARCH_DEFAULT_DIRS);cachedPath=w;}
  dll=cached;
  if(!dll)throw std::runtime_error("Cannot load NDI runtime: "+std::to_string(GetLastError()));
  symbol(init,"NDIlib_initialize");symbol(version,"NDIlib_version");symbol(create,"NDIlib_send_create");symbol(destroy,"NDIlib_send_destroy");symbol(send,"NDIlib_send_send_video_v2");symbol(connections,"NDIlib_send_get_no_connections");
  if(!init())throw std::runtime_error("NDI runtime initialization failed");
 }
 // Runtime is reference counted by Windows; NDI global destroy would break other sources.
 ~Ndi()=default;
};
struct Bridge {
 bool wantSpout=false,wantNdi=false,closed=false,busy=false;int fps=30;
 std::string name,ndiPath,spoutError,ndiError,adapterName;
 uint64_t frames=0,ndiFrames=0;double lastMs=0;
 ComPtr<ID3D11Device> device;ComPtr<ID3D11DeviceContext> context;
 ComPtr<ID3D11Texture2D> input,output;
 std::array<ComPtr<ID3D11Texture2D>,2> staging;int stagingIndex=0;bool stagingReady=false;
 ComPtr<ID3D11Query> completion;
 ComPtr<ID3D11ShaderResourceView> srv;ComPtr<ID3D11RenderTargetView> rtv;
 ComPtr<ID3D11VertexShader> vs;ComPtr<ID3D11PixelShader> ps;ComPtr<ID3D11SamplerState> sampler;
 std::unique_ptr<spoutDX> spout;Ndi ndi;NDIlib_send_instance_t sender=nullptr;
 int width=0,height=0;
 ~Bridge(){close();}
 void close(){if(closed)return;closed=true;if(sender){ndi.destroy(sender);sender=nullptr;}if(spout){spout->ReleaseSender();spout.reset();}for(auto& t:staging)t.Reset();completion.Reset();srv.Reset();rtv.Reset();input.Reset();output.Reset();sampler.Reset();vs.Reset();ps.Reset();context.Reset();device.Reset();}
 ComPtr<ID3D11Texture2D> open(HANDLE handle){
  ComPtr<ID3D11Texture2D> texture;
  if(device){ComPtr<ID3D11Device1> d;check(device.As(&d),"D3D11.1");check(d->OpenSharedResource1(handle,IID_PPV_ARGS(&texture)),"Open shared texture");return texture;}
  ComPtr<IDXGIFactory1> factory;check(CreateDXGIFactory1(IID_PPV_ARGS(&factory)),"DXGI factory");
  for(UINT i=0;;i++){
   ComPtr<IDXGIAdapter1> adapter;if(factory->EnumAdapters1(i,&adapter)==DXGI_ERROR_NOT_FOUND)break;
   DXGI_ADAPTER_DESC1 desc;adapter->GetDesc1(&desc);if(desc.Flags&DXGI_ADAPTER_FLAG_SOFTWARE)continue;
   ComPtr<ID3D11Device> candidate;ComPtr<ID3D11DeviceContext> ctx;
   if(FAILED(D3D11CreateDevice(adapter.Get(),D3D_DRIVER_TYPE_UNKNOWN,nullptr,D3D11_CREATE_DEVICE_BGRA_SUPPORT,nullptr,0,D3D11_SDK_VERSION,&candidate,nullptr,&ctx)))continue;
   ComPtr<ID3D11Device1>d;if(FAILED(candidate.As(&d))||FAILED(d->OpenSharedResource1(handle,IID_PPV_ARGS(&texture))))continue;
   device=candidate;context=ctx;char a[512];WideCharToMultiByte(CP_UTF8,0,desc.Description,-1,a,sizeof(a),nullptr,nullptr);adapterName=a;
   if(wantSpout){spout=std::make_unique<spoutDX>();if(!spout->OpenDirectX11(device.Get()))throw std::runtime_error("Spout D3D11 initialization failed");spout->SetSenderName(name.c_str());spout->SetSenderFormat(DXGI_FORMAT_B8G8R8A8_UNORM);}
   const char* shader=R"(
Texture2D image:register(t0);SamplerState sampleState:register(s0);
struct V{float4 p:SV_POSITION;float2 uv:TEXCOORD0;};
V vertex(uint id:SV_VertexID){V v;v.uv=float2((id<<1)&2,id&2);v.p=float4(v.uv*float2(2,-2)+float2(-1,1),0,1);return v;}
float4 pixel(V v):SV_TARGET{float4 c=image.SampleLevel(sampleState,v.uv,0);return float4(c.a>0.0001?saturate(c.rgb/c.a):0,c.a);}
)";
   ComPtr<ID3DBlob> code,error;
   check(D3DCompile(shader,strlen(shader),nullptr,nullptr,nullptr,"vertex","vs_4_0",D3DCOMPILE_OPTIMIZATION_LEVEL3,0,&code,&error),"Compile vertex shader");check(device->CreateVertexShader(code->GetBufferPointer(),code->GetBufferSize(),nullptr,&vs),"Vertex shader");code.Reset();
   check(D3DCompile(shader,strlen(shader),nullptr,nullptr,nullptr,"pixel","ps_4_0",D3DCOMPILE_OPTIMIZATION_LEVEL3,0,&code,&error),"Compile alpha shader");check(device->CreatePixelShader(code->GetBufferPointer(),code->GetBufferSize(),nullptr,&ps),"Pixel shader");
   D3D11_SAMPLER_DESC sd={};sd.Filter=D3D11_FILTER_MIN_MAG_MIP_POINT;sd.AddressU=sd.AddressV=sd.AddressW=D3D11_TEXTURE_ADDRESS_CLAMP;sd.MaxLOD=D3D11_FLOAT32_MAX;check(device->CreateSamplerState(&sd,&sampler),"Sampler");return texture;
  }
  throw std::runtime_error("No matching GPU can open Electron shared texture; CPU fallback disabled");
 }
 void size(int w,int h){
  if(width==w&&height==h)return;width=w;height=h;for(auto& t:staging)t.Reset();stagingIndex=0;stagingReady=false;srv.Reset();rtv.Reset();input.Reset();output.Reset();
  D3D11_TEXTURE2D_DESC d={};d.Width=w;d.Height=h;d.MipLevels=d.ArraySize=1;d.Format=DXGI_FORMAT_B8G8R8A8_UNORM;d.SampleDesc.Count=1;d.Usage=D3D11_USAGE_DEFAULT;d.BindFlags=D3D11_BIND_SHADER_RESOURCE;
  check(device->CreateTexture2D(&d,nullptr,&input),"Input texture");check(device->CreateShaderResourceView(input.Get(),nullptr,&srv),"Input SRV");
  d.BindFlags=D3D11_BIND_RENDER_TARGET;check(device->CreateTexture2D(&d,nullptr,&output),"Output texture");check(device->CreateRenderTargetView(output.Get(),nullptr,&rtv),"Output RTV");
  if(wantNdi){d.Usage=D3D11_USAGE_STAGING;d.BindFlags=0;d.CPUAccessFlags=D3D11_CPU_ACCESS_READ;for(auto& t:staging)check(device->CreateTexture2D(&d,nullptr,&t),"NDI staging texture");}
  if(!completion){D3D11_QUERY_DESC q={D3D11_QUERY_EVENT,0};check(device->CreateQuery(&q,&completion),"GPU completion query");}
 }
 void frame(HANDLE h,int x,int y,int w,int ht){
  LARGE_INTEGER start,end,freq;QueryPerformanceCounter(&start);QueryPerformanceFrequency(&freq);
  if(h){
  auto texture=open(h);D3D11_TEXTURE2D_DESC d;texture->GetDesc(&d);
  if(d.Format!=DXGI_FORMAT_B8G8R8A8_UNORM||w<=0||ht<=0||x<0||y<0||x+w>(int)d.Width||y+ht>(int)d.Height)throw std::runtime_error("Unsupported shared texture format or bounds");
  size(w,ht);D3D11_BOX box={(UINT)x,(UINT)y,0,(UINT)(x+w),(UINT)(y+ht),1};context->CopySubresourceRegion(input.Get(),0,0,0,0,texture.Get(),0,&box);
  ID3D11RenderTargetView* rt=rtv.Get();ID3D11ShaderResourceView* s=srv.Get();ID3D11SamplerState* sm=sampler.Get();
  context->OMSetRenderTargets(1,&rt,nullptr);D3D11_VIEWPORT vp={0,0,(float)w,(float)ht,0,1};context->RSSetViewports(1,&vp);context->IASetPrimitiveTopology(D3D11_PRIMITIVE_TOPOLOGY_TRIANGLELIST);context->VSSetShader(vs.Get(),nullptr,0);context->PSSetShader(ps.Get(),nullptr,0);context->PSSetShaderResources(0,1,&s);context->PSSetSamplers(0,1,&sm);context->Draw(3,0);
  s=nullptr;rt=nullptr;context->PSSetShaderResources(0,1,&s);context->OMSetRenderTargets(1,&rt,nullptr);
  }else{w=width;ht=height;if(!output)return;}
  if(spout&&spoutError.empty()&&!spout->SendTexture(output.Get()))spoutError="Spout GPU send failed";
  if(sender&&ndiError.empty()&&ndi.connections(sender,0)>0){
   // Two fixed staging textures overlap readback with the next GPU frame.
   // A busy readback is skipped rather than blocking or growing a frame queue.
   context->CopyResource(staging[stagingIndex].Get(),output.Get());int previous=1-stagingIndex;D3D11_MAPPED_SUBRESOURCE map;
   HRESULT mapped=stagingReady?context->Map(staging[previous].Get(),0,D3D11_MAP_READ,D3D11_MAP_FLAG_DO_NOT_WAIT,&map):DXGI_ERROR_WAS_STILL_DRAWING;
   if(SUCCEEDED(mapped)){
   NDIlib_video_frame_v2_t frame={};frame.xres=w;frame.yres=ht;frame.FourCC=NDIlib_FourCC_type_BGRA;frame.frame_rate_N=fps;frame.frame_rate_D=1;frame.picture_aspect_ratio=(float)w/ht;frame.frame_format_type=NDIlib_frame_format_type_progressive;frame.timecode=NDIlib_send_timecode_synthesize;frame.p_data=(uint8_t*)map.pData;frame.line_stride_in_bytes=map.RowPitch;
   ndi.send(sender,&frame);context->Unmap(staging[previous].Get(),0);ndiFrames++;
   }else if(mapped!=DXGI_ERROR_WAS_STILL_DRAWING)check(mapped,"NDI GPU readback");
   stagingIndex=previous;stagingReady=true;
  }else stagingReady=false;
  // Chromium must not recycle its texture before CopySubresourceRegion completes.
  context->End(completion.Get());context->Flush();ULONGLONG deadline=GetTickCount64()+3000;
  HRESULT result;while((result=context->GetData(completion.Get(),nullptr,0,0))==S_FALSE){if(GetTickCount64()>deadline)throw std::runtime_error("GPU copy timed out");Sleep(1);}check(result,"GPU copy completion");
  frames++;QueryPerformanceCounter(&end);lastMs=1000.0*(end.QuadPart-start.QuadPart)/freq.QuadPart;
 }
};
static napi_value status(napi_env e,Bridge* b){napi_value o;napi_create_object(e,&o);set(e,o,"spout",b->wantSpout&&b->spout&&b->spoutError.empty());set(e,o,"ndi",b->sender&&b->ndiError.empty());set(e,o,"spoutError",b->spoutError);set(e,o,"ndiError",b->ndiError);set(e,o,"adapter",b->adapterName);setn(e,o,"frames",(double)b->frames);setn(e,o,"ndiFrames",(double)b->ndiFrames);setn(e,o,"frameMs",b->lastMs);setn(e,o,"width",b->width);setn(e,o,"height",b->height);return o;}
static Bridge* get(napi_env e,napi_value v){Bridge* b=nullptr;napi_get_value_external(e,v,(void**)&b);if(!b)throw std::runtime_error("Invalid bridge");return b;}
static napi_value create(napi_env e,napi_callback_info info){try{size_t n=1;napi_value a;napi_get_cb_info(e,info,&n,&a,nullptr,nullptr);auto b=std::make_unique<Bridge>();b->name=str(e,prop(e,a,"name"));b->wantSpout=getBool(e,prop(e,a,"spout"));b->wantNdi=getBool(e,prop(e,a,"ndi"));b->fps=number(e,prop(e,a,"fps"))==60?60:30;
 if(b->wantNdi)try{b->ndi.load(str(e,prop(e,a,"ndiPath")));NDIlib_send_create_t c={b->name.c_str(),nullptr,false,false};b->sender=b->ndi.create(&c);if(!b->sender)throw std::runtime_error("NDI sender creation failed");}catch(std::exception& ex){b->ndiError=ex.what();}
 napi_value out;napi_create_external(e,b.release(),[](napi_env,void* data,void*){delete (Bridge*)data;},nullptr,&out);return out;}catch(std::exception& ex){napi_throw_error(e,nullptr,ex.what());return nullptr;}}
struct Work{Bridge*b;napi_env env;napi_async_work work;napi_deferred deferred;napi_ref ref;HANDLE handle;int x,y,w,h;std::string error;};
static napi_value submit(napi_env e,napi_callback_info info){try{size_t n=3;napi_value a[3];napi_get_cb_info(e,info,&n,a,nullptr,nullptr);Bridge*b=get(e,a[0]);if(b->closed||b->busy)throw std::runtime_error("Bridge closed or busy");void* data=nullptr;size_t len=0;napi_valuetype type;napi_typeof(e,a[1],&type);if(type!=napi_null&&(napi_get_buffer_info(e,a[1],&data,&len)!=napi_ok||len!=sizeof(HANDLE)))throw std::runtime_error("Invalid NT handle buffer");
 auto w=new Work{b,e};w->handle=nullptr;if(data)memcpy(&w->handle,data,sizeof(HANDLE));w->x=number(e,prop(e,a[2],"x"));w->y=number(e,prop(e,a[2],"y"));w->w=number(e,prop(e,a[2],"width"));w->h=number(e,prop(e,a[2],"height"));napi_value promise,label;napi_create_promise(e,&w->deferred,&promise);napi_create_reference(e,a[0],1,&w->ref);napi_create_string_utf8(e,"GPU video send",NAPI_AUTO_LENGTH,&label);b->busy=true;
 napi_create_async_work(e,nullptr,label,[](napi_env,void* data){auto w=(Work*)data;try{w->b->frame(w->handle,w->x,w->y,w->w,w->h);}catch(std::exception& ex){w->error=ex.what();}},[](napi_env e,napi_status result,void* data){auto w=(Work*)data;w->b->busy=false;if(w->error.empty()&&result==napi_ok)napi_resolve_deferred(e,w->deferred,status(e,w->b));else{napi_value message,err;napi_create_string_utf8(e,w->error.c_str(),NAPI_AUTO_LENGTH,&message);napi_create_error(e,nullptr,message,&err);napi_reject_deferred(e,w->deferred,err);}napi_delete_reference(e,w->ref);napi_delete_async_work(e,w->work);delete w;},w,&w->work);napi_queue_async_work(e,w->work);return promise;}catch(std::exception& ex){napi_throw_error(e,nullptr,ex.what());return nullptr;}}
static napi_value close(napi_env e,napi_callback_info info){size_t n=1;napi_value a;napi_get_cb_info(e,info,&n,&a,nullptr,nullptr);auto b=get(e,a);if(b->busy){napi_throw_error(e,nullptr,"Cannot close a busy bridge");return nullptr;}b->close();return status(e,b);}
static napi_value probe(napi_env e,napi_callback_info info){size_t n=1;napi_value a,o;napi_get_cb_info(e,info,&n,&a,nullptr,nullptr);napi_create_object(e,&o);try{Ndi ndi;ndi.load(str(e,a));set(e,o,"available",true);set(e,o,"version",std::string(ndi.version()));}catch(std::exception& ex){set(e,o,"available",false);set(e,o,"error",ex.what());}return o;}
NAPI_MODULE_INIT(){napi_property_descriptor p[]={{"create",0,create,0,0,0,napi_default,0},{"submit",0,submit,0,0,0,napi_default,0},{"close",0,close,0,0,0,napi_default,0},{"probeNdi",0,probe,0,0,0,napi_default,0}};napi_define_properties(env,exports,4,p);return exports;}
