using System;
using System.IO;
using System.IO.Pipes;
using System.Text;
using System.Threading;
#if !HEADRING_QA
using BepInEx;
using UnityEngine;
using Live2D.Cubism.Core;
#endif

namespace Gugu.HeadRing {
    // Local, bounded, length-prefixed messages. Never access Unity objects on the pipe thread.
    internal sealed class Link : IDisposable {
        volatile bool closed;
        volatile NamedPipeServerStream pipe;
        readonly Thread worker;
        internal volatile string State="idle";
        internal string Pending;
        internal Link(){
            worker=new Thread(Run){IsBackground=true,Name="Gugu head ring"};
            worker.Start();
        }
        void Run(){
            while(!closed){
                try{
                    using(var p=new NamedPipeServerStream(PipeName,PipeDirection.InOut,1,PipeTransmissionMode.Byte,PipeOptions.None)){
                        pipe=p;
                        if(closed)return;
                        p.WaitForConnection();
                        var reader=new BinaryReader(p);
                        var writer=new BinaryWriter(p);
                        writer.Write("GuguHeadRing/1\n".ToCharArray()); writer.Flush();
                        while(!closed){
                            int length=reader.ReadInt32();
                            if(length<0||length>2097152)break;
                            if(length!=0){
                                var bytes=reader.ReadBytes(length);
                                if(bytes.Length!=length)break;
                                // Preserve strip uploads when the next slider edit arrives in the same frame.
                                while(!closed&&Interlocked.CompareExchange(ref Pending,null,null)!=null)Thread.Sleep(2);
                                if(closed)return;
                                Interlocked.Exchange(ref Pending,Encoding.UTF8.GetString(bytes));
                            }
                            writer.Write((State+"\n").ToCharArray());writer.Flush();
                        }
                    }
                }catch(Exception ex){
                    if(!closed && !(ex is IOException)) { State="pipe-error"; Thread.Sleep(1000); }
                }finally{
                    pipe=null; Interlocked.Exchange(ref Pending,"{}");
                }
            }
        }
        #if HEADRING_QA
        static readonly string PipeName=Environment.GetEnvironmentVariable("GUGU_QA_PIPE");
        #else
        const string PipeName="GuguHeadRing-v1";
        #endif
        public void Dispose(){closed=true;var p=pipe;try{if(p!=null)p.Dispose();}catch(IOException){}}
    }

    #pragma warning disable 0649 // Unity JSON fields
    [Serializable]
    internal class Pose {
        public string model,front,back,png,backPng;
        public int copies;
        public float width,x,y,thickness,depth,angle,tilt,range,speed;
        public bool reverse;
    }
    #pragma warning restore 0649
    internal sealed class Motion {
        internal float pitch;
        internal double phase;
        float lastInput,lost;
        internal void Step(Pose pose,float value,float dt){
            if(!float.IsNaN(value)&&!float.IsInfinity(value)){
                lastInput=Math.Max(-1,Math.Min(1,value));lost=0;
            }else if((lost+=dt)>.35f)lastInput=0;
            float target=Math.Max(-40,Math.Min(40,pose.tilt+lastInput*pose.range));
            pitch+=(target-pitch)*(float)(1-Math.Exp(-dt/.035));
            phase=(phase+(pose.reverse?-1:1)*dt/pose.speed+1)%1;
        }
        internal float Rise(Pose pose,float side){
            return -side*(float)Math.Sin(pitch*Math.PI/180)*pose.depth;
        }
        internal float U(Pose pose,float side,float t){
            return (float)((phase*pose.copies)%1)+side*(t-1)*.5f*pose.copies;
        }
    }
    #if !HEADRING_QA
    // Two meshes are children of the two transparent VTS item sprites. Their
    // parents retain the native pin, model roll, camera layer and scene order.
    internal sealed class Wall : IDisposable {
        const int Segments=128;
        readonly Vector3[] vertices=new Vector3[2*(Segments+1)];
        readonly Vector2[] uv=new Vector2[2*(Segments+1)];
        readonly float[] cos=new float[Segments+1],sin=new float[Segments+1];
        readonly GameObject root;
        readonly SpriteRenderer pin;
        readonly MeshRenderer surface;
        readonly Mesh mesh;
        readonly Material material;
        readonly float side,unit;
        internal Wall(SpriteRenderer sprite,Shader shader,bool front){
            pin=sprite; side=front?1:-1;
            unit=1f/sprite.sprite.pixelsPerUnit;
            root=new GameObject(front?"Gugu Ring Front":"Gugu Ring Back");
            root.layer=pin.gameObject.layer;
            root.transform.SetParent(pin.transform,false);
            mesh=new Mesh {name=root.name};mesh.MarkDynamic();
            root.AddComponent<MeshFilter>().sharedMesh=mesh;
            surface=root.AddComponent<MeshRenderer>();
            surface.sortingLayerID=pin.sortingLayerID;surface.sortingOrder=pin.sortingOrder;
            material=new Material(shader);
            material.color=front?Color.white:new Color(.66f,.66f,.66f,1);
            surface.sharedMaterial=material;
            var tris=new int[6*Segments];
            for(int i=0;i<=Segments;i++){
                float t=(float)i/Segments;
                cos[i]=-Mathf.Cos(t*Mathf.PI);sin[i]=Mathf.Sin(t*Mathf.PI);
                int j=2*i,k=6*i;
                if(i==Segments)break;
                tris[k]=j;tris[k+1]=j+1;tris[k+2]=j+2;
                tris[k+3]=j+1;tris[k+4]=j+3;tris[k+5]=j+2;
            }
            mesh.vertices=vertices;mesh.triangles=tris;
        }
        internal bool Alive {get{return pin!=null&&root!=null;}}
        internal void Configure(Pose p,Texture2D tex){
            material.mainTexture=tex;
            root.transform.localPosition=new Vector3(p.x*unit,p.y*unit,0);
            root.transform.localRotation=Quaternion.Euler(0,0,p.angle);
            root.transform.localScale=Vector3.one*(p.width*unit*.5f);
        }
        internal void Draw(Pose p,Motion motion){
            float rise=motion.Rise(p,side);
            float half=p.thickness/428f;
            for(int i=0;i<=Segments;i++){
                int j=2*i;
                float y=rise*sin[i],u=motion.U(p,side,i/(float)Segments);
                vertices[j]=new Vector3(cos[i],y-half,0);
                vertices[j+1]=new Vector3(cos[i],y+half,0);
                uv[j]=new Vector2(u,0);uv[j+1]=new Vector2(u,1);
            }
            mesh.vertices=vertices;mesh.uv=uv;mesh.RecalculateBounds();
            surface.sortingOrder=pin.sortingOrder;
        }
        public void Dispose(){
            if(root!=null){root.SetActive(false);UnityEngine.Object.Destroy(root);}
            UnityEngine.Object.Destroy(mesh);UnityEngine.Object.Destroy(material);
        }
    }

    [BepInPlugin("cn.oni.gugu.headring","Gugu Head Ring","1.1.0")]
    [DefaultExecutionOrder(30000)]
    public sealed class RendererPlugin:BaseUnityPlugin {
        Link link;
        Pose pose;
        Texture2D texture,inside;
        Wall front,back;
        VTubeStudioModel model;
        CubismParameter angleY;
        Motion motion=new Motion();
        int lastReport;
        void Awake(){link=new Link();Logger.LogInfo("Realtime head ring ready");}
        void Clear(){
            if(front!=null)front.Dispose();
            if(back!=null)back.Dispose();
            if(texture!=null)Destroy(texture);
            if(inside!=null)Destroy(inside);
            front=back=null;texture=inside=null;pose=null;model=null;angleY=null;
            link.State="idle";
        }
        void OnDestroy(){if(link!=null){Clear();link.Dispose();}}
        static SpriteRenderer Pin(string id){
            var item=ItemController.Instance().GetItemWithInstanceIDInCurrentScene(id,null);
            // VTS may rename uploaded files. Match the controller and marker
            // dimensions rather than assuming a particular cache filename.
            if(item==null||item.ItemInfo==null||!item.ItemInfo.FromAPI||item.ItemInfo.Plugin!="咕咕的砸砸乐")
                throw new InvalidOperationException("Ring anchor not found");
            foreach(var sprite in item.GetComponentsInChildren<SpriteRenderer>(true)){
                if(sprite.sprite!=null&&sprite.sortingOrder==item.GetSpriteRendererOrder()&&
                    sprite.sprite.rect.width==128&&sprite.sprite.rect.height==64)return sprite;
            }
            throw new InvalidOperationException("Ring sprite unavailable");
        }
        static int Dimension(byte[] image,int offset){
            return (image[offset]<<24)|(image[offset+1]<<16)|(image[offset+2]<<8)|image[offset+3];
        }
        static Texture2D Decode(string png){
            var bytes=Convert.FromBase64String(png);
            if(bytes.Length<32||bytes[0]!=137||bytes[1]!=80||bytes[2]!=78||bytes[3]!=71||
                Dimension(bytes,16)<1||Dimension(bytes,16)>8192||Dimension(bytes,20)<1||Dimension(bytes,20)>512)
                throw new InvalidDataException("Invalid strip");
            var tex=new Texture2D(2,2,TextureFormat.RGBA32,true);
            if(!tex.LoadImage(bytes,true)){Destroy(tex);throw new InvalidDataException("Invalid texture");}
            tex.wrapModeU=TextureWrapMode.Repeat;tex.wrapModeV=TextureWrapMode.Clamp;
            tex.filterMode=FilterMode.Trilinear;tex.anisoLevel=4;
            return tex;
        }
        void Apply(Pose next){
            if(next==null||String.IsNullOrEmpty(next.front)){Clear();return;}
            if(!(next.width>0&&next.width<=900&&Math.Abs(next.x)<=900&&Math.Abs(next.y)<=900&&
                next.thickness>=28&&next.thickness<=96&&next.depth>=.25f&&next.depth<=2&&
                Math.Abs(next.angle)<=60&&Math.Abs(next.tilt)<=40&&Math.Abs(next.range)<=20&&
                next.speed>=2&&next.speed<=30&&next.copies>=1&&next.copies<=8))throw new InvalidDataException();
            if(pose==null||pose.front!=next.front||pose.back!=next.back||pose.model!=next.model){
                Clear();
                model=VTubeStudioModelLoader.GetMainModel();
                if(model==null||model.ModelJSON.ModelID!=next.model)throw new InvalidOperationException("Different model");
                foreach(var param in model.Live2DModel.Parameters){
                    if(param.Id=="ParamAngleY"||param.Id=="PARAM_ANGLE_Y"){angleY=param;break;}
                }
                Shader shader=Shader.Find("Sprites/Default");
                if(shader==null)throw new InvalidOperationException("Sprite shader unavailable");
                front=new Wall(Pin(next.front),shader,true);
                back=new Wall(Pin(next.back),shader,false);
                motion=new Motion{pitch=next.tilt,phase=motion.phase};
                Logger.LogInfo("Ring anchors attached, source: "+(angleY!=null?"model":"face"));
            }
            if(!String.IsNullOrEmpty(next.png)){
                if(texture!=null)Destroy(texture);
                if(inside!=null)Destroy(inside);
                texture=inside=null;
                texture=Decode(next.png);
                if(!String.IsNullOrEmpty(next.backPng))inside=Decode(next.backPng);
                next.png=next.backPng=null;
            }
            if(texture==null)throw new InvalidDataException("Missing strip");
            pose=next;
            front.Configure(pose,texture);back.Configure(pose,inside!=null?inside:texture);
        }
        float PitchInput(){
            if(angleY!=null){
                float neutral=angleY.DefaultValue,delta=angleY.Value-neutral;
                float scale=delta>=0?angleY.MaximumValue-neutral:neutral-angleY.MinimumValue;
                if(scale>.0001f)return delta/scale;
            }
            float value;
            if(model.ModelAnimator!=null&&model.ModelAnimator.GetFaceParameters()!=null&&
               model.ModelAnimator.GetFaceParameters().TryGetFaceTrackingParameterValue(FaceTrackingParamInfo.FaceTrackingParam.FaceAngleY,out value))return value/30f;
            return float.NaN;
        }
        void LateUpdate(){
            try{
                string message=Interlocked.Exchange(ref link.Pending,null);
                if(message!=null)Apply(JsonUtility.FromJson<Pose>(message));
                if(pose==null)return;
                if(!front.Alive||!back.Alive||model==null||VTubeStudioModelLoader.GetMainModel()!=model){Clear();return;}
                motion.Step(pose,pose.range==0?0:PitchInput(),Time.unscaledDeltaTime);
                front.Draw(pose,motion);back.Draw(pose,motion);
                if(message!=null||Time.frameCount-lastReport>=3){
                    lastReport=Time.frameCount;
                    link.State=(angleY!=null?"model ":"face ")+Mathf.RoundToInt(motion.pitch*1000);
                }
            }catch(Exception ex){
                Clear();link.State="error";Logger.LogWarning("Head ring disabled: "+ex.Message);
            }
        }
    }
    #endif
}
