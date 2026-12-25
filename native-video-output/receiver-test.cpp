#define NOMINMAX
#define NDILIB_CPP_DEFAULT_CONSTRUCTORS 0
#include <windows.h>
#include <iostream>
#include <vector>
#include <string>
#include "SpoutDX.h"
#include "Processing.NDI.Lib.h"
static bool pixels(const unsigned char* p,int stride,int w,int h,bool ndi){
 if(w!=256||h!=128)return false;auto a=p+32*stride+16*4,b=p+32*stride+80*4,c=p+32*stride+160*4;
 std::cout<<(ndi?"NDI":"Spout")<<" samples ["<<(int)a[0]<<","<<(int)a[1]<<","<<(int)a[2]<<","<<(int)a[3]<<"] ["<<(int)b[0]<<","<<(int)b[1]<<","<<(int)b[2]<<","<<(int)b[3]<<"] ["<<(int)c[0]<<","<<(int)c[1]<<","<<(int)c[2]<<","<<(int)c[3]<<"]"<<std::endl;
 return a[3]<8&&b[2]>235&&b[3]>115&&b[3]<140&&c[1]>235&&c[3]>245;
}
int main(int argc,char** argv){
 bool ndi=argc>1&&std::string(argv[1])=="ndi";ULONGLONG end=GetTickCount64()+15000;
 if(!ndi){spoutDX r;r.SetReceiverName("Gugu GPU fixture");r.OpenDirectX11();std::vector<unsigned char> buffer(256*128*4);while(GetTickCount64()<end){bool received=r.ReceiveImage(buffer.data(),256,128,false,false);bool updated=r.IsUpdated();if(received&&!updated&&pixels(buffer.data(),256*4,256,128,false))return 0;Sleep(30);}return 1;}
 auto dll=LoadLibraryW(L"C:/Program Files/NDI/NDI 6 Tools/Runtime/Processing.NDI.Lib.x64.dll");if(!dll)return 2;
 #define SYM(name) auto name=(decltype(&NDIlib_##name))GetProcAddress(dll,"NDIlib_" #name)
 SYM(initialize);SYM(find_create_v2);SYM(find_get_current_sources);SYM(find_wait_for_sources);SYM(find_destroy);SYM(recv_create_v3);SYM(recv_capture_v2);SYM(recv_free_video_v2);SYM(recv_destroy);
 initialize();NDIlib_find_create_t f={true,nullptr,nullptr};auto finder=find_create_v2(&f);NDIlib_recv_instance_t recv=nullptr;
 while(GetTickCount64()<end&&!recv){uint32_t count=0;auto sources=find_get_current_sources(finder,&count);for(uint32_t n=0;n<count;n++)if(strstr(sources[n].p_ndi_name,"Gugu GPU fixture")){NDIlib_recv_create_v3_t c={};c.source_to_connect_to=sources[n];c.color_format=NDIlib_recv_color_format_BGRX_BGRA;c.bandwidth=NDIlib_recv_bandwidth_highest;c.allow_video_fields=false;c.p_ndi_recv_name="Gugu transparent fixture receiver";recv=recv_create_v3(&c);break;}if(!recv)find_wait_for_sources(finder,500);}
 bool pass=false;while(recv&&GetTickCount64()<end&&!pass){NDIlib_video_frame_v2_t v={};if(recv_capture_v2(recv,&v,nullptr,nullptr,1000)==NDIlib_frame_type_video){if(v.FourCC==NDIlib_FourCC_type_BGRA)pass=pixels(v.p_data,v.line_stride_in_bytes,v.xres,v.yres,true);recv_free_video_v2(recv,&v);}}
 if(recv)recv_destroy(recv);find_destroy(finder);return pass?0:1;
}
