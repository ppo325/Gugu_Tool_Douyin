using System;
using System.Drawing;
using System.Drawing.Drawing2D;
using System.IO;
using System.IO.Compression;
using System.Linq;
using System.Reflection;
using System.Security.Cryptography;
using System.Text;
using System.Threading;
using System.Threading.Tasks;
using System.Windows.Forms;
using System.Diagnostics;
using System.Runtime.InteropServices;

// A framework-only bootstrap: the first visible window does not depend on
// Electron being extracted. Payloads are immutable and keyed by their SHA256.
internal sealed class Launcher : Form {
    [DllImport("user32.dll")] private static extern bool ReleaseCapture();
    [DllImport("user32.dll")] private static extern IntPtr SendMessage(IntPtr window,int message,IntPtr first,IntPtr second);
    [DllImport("kernel32.dll", CharSet=CharSet.Unicode)] private static extern IntPtr GetModuleHandle(string moduleName);
    [DllImport("user32.dll", CharSet=CharSet.Unicode)] private static extern IntPtr LoadImage(IntPtr module,IntPtr name,uint type,int width,int height,uint flags);
    [DllImport("user32.dll")] private static extern bool DestroyIcon(IntPtr icon);
    private int percent;
    private string stage = "正在准备启动";
    private string release = "";
    private readonly float scale;
    private bool hoverClose;
    private bool canceled, complete, failed;
    private readonly string[] arguments;
    private readonly Image logo;
    private string pendingDirectory, statusFile;
    private Process child;
    private long lastUpdate;

    [STAThread] private static void Main(string[] args) {
        AppContext.SetSwitch("Switch.System.IO.UseLegacyPathHandling",false);
        AppContext.SetSwitch("Switch.System.IO.BlockLongPaths",false);
        Application.EnableVisualStyles();
        Application.SetCompatibleTextRenderingDefault(false);
        Application.Run(new Launcher(args));
    }
    internal Launcher(string[] args) {
        arguments=args;
        Text="咕咕の百宝箱 · 启动中";
        AutoScaleMode=AutoScaleMode.None;
        using(var screen=Graphics.FromHwnd(IntPtr.Zero))scale=Math.Max(1,screen.DpiX/96f);
        StartPosition=FormStartPosition.CenterScreen;
        FormBorderStyle=FormBorderStyle.None; MaximizeBox=false; MinimizeBox=false;
        BackColor=Color.FromArgb(16,18,26); ForeColor=Color.FromArgb(244,245,252);
        ClientSize=new Size((int)Math.Round(488*scale),(int)Math.Round(212*scale));
        using(var outline=RoundBox(0,0,ClientSize.Width,ClientSize.Height,16*scale))Region=new Region(outline);
        Font=new Font("Microsoft YaHei UI",9f); DoubleBuffered=true;
        Icon=ReadExecutableIcon(32);
        using(var startupIcon=ReadExecutableIcon(256)) {
            if(startupIcon!=null)using(var decoded=startupIcon.ToBitmap())logo=new Bitmap(decoded);
        }
        Shown+=(s,e)=>Task.Factory.StartNew(Run);
        FormClosing+=(s,e)=>{canceled=true;if(!complete && child!=null){try{if(!child.HasExited)child.Kill();}catch{}}};
        FormClosed+=(s,e)=>{if(logo!=null)logo.Dispose();};
    }
    private static Icon ReadExecutableIcon(int size) {
        const int applicationIconGroup=32512; // Group created by csc /win32icon.
        const uint imageIcon=1;
        var handle=LoadImage(GetModuleHandle(null),(IntPtr)applicationIconGroup,imageIcon,size,size,0);
        if(handle==IntPtr.Zero)return null;
        try {
            using(var icon=Icon.FromHandle(handle))return (Icon)icon.Clone();
        } finally {
            DestroyIcon(handle);
        }
    }
    private static GraphicsPath RoundBox(float x,float y,float w,float h,float radius) {
        float d=Math.Min(Math.Min(w,h),radius*2);
        var path=new GraphicsPath();
        path.AddArc(x,y,d,d,180,90);path.AddArc(x+w-d,y,d,d,270,90);
        path.AddArc(x+w-d,y+h-d,d,d,0,90);path.AddArc(x,y+h-d,d,d,90,90);
        path.CloseFigure();return path;
    }
    private static void Spark(Graphics g,float x,float y,float r,Color color) {
        using(var shape=new GraphicsPath())using(var fill=new SolidBrush(color)) {
            for(int i=0;i<4;i++){
                float a=(float)Math.Cos(i*Math.PI/2),b=(float)Math.Sin(i*Math.PI/2);
                shape.AddBezier(x+a*r,y+b*r,x+a*r*.25f,y+b*r*.25f,
                    x-b*r*.25f,y+a*r*.25f,x-b*r,y+a*r);
            }
            g.FillPath(fill,shape);
        }
    }
    private void DrawOrbit(Graphics g){
        using(var path=new GraphicsPath()){
            path.AddEllipse(238,-93,331,302);
            using(var glow=new PathGradientBrush(path)){
                glow.CenterColor=Color.FromArgb(62,132,106,244);
                glow.SurroundColors=new[]{Color.FromArgb(0,132,106,244)};
                g.FillPath(glow,path);
            }
        }
        var state=g.Save();g.TranslateTransform(398,76);g.RotateTransform(-26);
        using(var p=new Pen(Color.FromArgb(66,175,159,255),1))g.DrawEllipse(p,-93,-33,186,66);
        using(var p=new Pen(Color.FromArgb(126,175,159,255),1))g.DrawEllipse(p,-70,-22,140,44);
        double a=(percent*.0075+.16)*Math.PI;
        using(var dot=new SolidBrush(Color.FromArgb(215,206,255)))g.FillEllipse(dot,(float)Math.Cos(a)*70-3,(float)Math.Sin(a)*22-3,6,6);
        g.Restore(state);
        Spark(g,398,76,24,Color.FromArgb(192,180,255));
        Spark(g,418,55,8,Color.FromArgb(242,238,255));
        Spark(g,371,101,6,Color.FromArgb(171,153,255));
        Spark(g,345,41,4,Color.FromArgb(156,141,222));
    }
    protected override void OnPaint(PaintEventArgs e) {
        base.OnPaint(e);
        var g=e.Graphics;g.SmoothingMode=SmoothingMode.AntiAlias;
        g.InterpolationMode=InterpolationMode.HighQualityBicubic;
        g.TextRenderingHint=System.Drawing.Text.TextRenderingHint.AntiAliasGridFit;
        g.ScaleTransform(scale,scale);
        var orbit=g.Save();
        g.TranslateTransform(393,80);g.ScaleTransform(.85f,.85f);g.TranslateTransform(-398,-76);
        DrawOrbit(g);g.Restore(orbit);
        var lavender=Color.FromArgb(186,174,255);
        var accent=failed?Color.FromArgb(255,145,154):lavender;
        if(logo!=null)g.DrawImage(logo,new Rectangle(26,38,72,72));
        using(var title=new Font("Microsoft YaHei UI",24,FontStyle.Bold,GraphicsUnit.Pixel))
        using(var label=new Font("Microsoft YaHei UI",14,FontStyle.Regular,GraphicsUnit.Pixel))
        using(var small=new Font("Segoe UI",12,FontStyle.Bold,GraphicsUnit.Pixel))
        using(var numbers=new Font("Segoe UI",15,FontStyle.Bold,GraphicsUnit.Pixel))
        using(var white=new SolidBrush(ForeColor))
        using(var muted=new SolidBrush(Color.FromArgb(170,176,199)))
        using(var highlight=new SolidBrush(accent))
        using(var center=new StringFormat{Alignment=StringAlignment.Center,LineAlignment=StringAlignment.Center})
        using(var end=new StringFormat{Alignment=StringAlignment.Far,LineAlignment=StringAlignment.Center})
        using(var line=new StringFormat{LineAlignment=StringAlignment.Center,Trimming=StringTrimming.EllipsisCharacter,FormatFlags=StringFormatFlags.NoWrap}){
            g.DrawString("咕咕の百宝箱",title,white,new RectangleF(108,41,166,36),line);
            if(release.Length>0){
                using(var pill=RoundBox(267,49,61,22,6))
                using(var color=new SolidBrush(Color.FromArgb(48,42,76)))g.FillPath(color,pill);
                g.DrawString(release,small,highlight,new RectangleF(267,48,61,22),center);
            }
            g.DrawString("让直播互动更有趣",label,muted,new RectangleF(110,80,206,24),line);
            g.DrawString(stage,label,failed?highlight:white,new RectangleF(28,134,352,26),line);
            g.DrawString(failed?"失败":percent+"%",failed?label:numbers,highlight,new RectangleF(385,134,74,26),end);
        }
        using(var bar=RoundBox(32,171,424,6,3))
        using(var track=new SolidBrush(Color.FromArgb(43,46,64)))g.FillPath(track,bar);
        if(percent>0){
            float length=424*percent/100f;
            using(var fill=RoundBox(32,171,length,6,3))
            using(var gradient=new LinearGradientBrush(new RectangleF(32,171,length,6),failed?accent:Color.FromArgb(127,102,225),accent,0f))g.FillPath(gradient,fill);
        }
        if(hoverClose)using(var bg=RoundBox(445,11,30,30,7))
        using(var fill=new SolidBrush(Color.FromArgb(54,55,81)))g.FillPath(fill,bg);
        using(var p=new Pen(hoverClose?ForeColor:Color.FromArgb(161,163,188),1.6f)){
            p.StartCap=p.EndCap=LineCap.Round;
            g.DrawLine(p,455,21,465,31);g.DrawLine(p,465,21,455,31);
        }
        using(var edge=RoundBox(.5f,.5f,487,211,16))
        using(var p=new Pen(Color.FromArgb(62,63,85)))g.DrawPath(p,edge);
    }
    private bool CloseHit(MouseEventArgs e){return new RectangleF(445,11,30,30).Contains(e.X/scale,e.Y/scale);}
    protected override void OnMouseMove(MouseEventArgs e) {
        base.OnMouseMove(e);
        bool inside=CloseHit(e);
        if(inside!=hoverClose){hoverClose=inside;Cursor=inside?Cursors.Hand:Cursors.Default;Invalidate();}
    }
    protected override void OnMouseLeave(EventArgs e) {
        base.OnMouseLeave(e);if(hoverClose){hoverClose=false;Cursor=Cursors.Default;Invalidate();}
    }
    protected override void OnMouseDown(MouseEventArgs e) {
        base.OnMouseDown(e);
        if(e.Button!=MouseButtons.Left)return;
        if(CloseHit(e)){Close();return;}
        if(e.Y<122*scale){ReleaseCapture();SendMessage(Handle,0xA1,(IntPtr)2,IntPtr.Zero);}
    }
    private void UpdateProgress(int value,string text,bool force=false) {
        if(canceled)throw new OperationCanceledException();
        if(!force && Environment.TickCount-lastUpdate<60)return;
        lastUpdate=Environment.TickCount;
        if(IsDisposed)return;
        BeginInvoke((Action)(()=>{if(value==percent&&stage==text)return;percent=Math.Max(percent,Math.Min(100,value));stage=text;Invalidate();}));
    }
    private void Run() {
        try {
            var executable=Assembly.GetExecutingAssembly().Location;
            using(var source=new FileStream(executable,FileMode.Open,FileAccess.Read,FileShare.Read)) {
                if(source.Length<48)throw new InvalidDataException("程序包不完整，请重新下载。");
                source.Position=source.Length-48;
                var footer=new BinaryReader(source,Encoding.UTF8,true);
                long size=footer.ReadInt64();var expectedHash=footer.ReadBytes(32);
                if(Encoding.ASCII.GetString(footer.ReadBytes(8))!="GUGUPKG1" || size<=0 || size>source.Length-48)
                    throw new InvalidDataException("程序包校验信息不完整，请重新下载。");
                long start=source.Length-48-size;
                string hash=BitConverter.ToString(expectedHash).Replace("-","").ToLowerInvariant();
                using(var bounded=new PayloadStream(source,start,size))
                using(var zip=new ZipArchive(bounded,ZipArchiveMode.Read,true)) {
                    var metadata=zip.GetEntry(".gugu-launcher");
                    if(metadata==null)throw new InvalidDataException("缺少启动信息。");
                    string version,appFile;
                    using(var reader=new StreamReader(metadata.Open())){version=reader.ReadLine();appFile=reader.ReadLine();}
                    if(String.IsNullOrWhiteSpace(version)||version.Any(c=>!Char.IsDigit(c)&&c!='.') || String.IsNullOrEmpty(appFile) || appFile!=Path.GetFileName(appFile))
                        throw new InvalidDataException("启动信息无效。");
                    BeginInvoke((Action)(()=>{release="v"+version;Invalidate();}));
                    var root=Path.Combine(Environment.GetEnvironmentVariable("APPDATA")??Environment.GetFolderPath(Environment.SpecialFolder.ApplicationData),"gugu-live-toolbox");
                    string cache=Path.Combine(root,"application-cache",version+"-"+hash.Substring(0,20));
                    Directory.CreateDirectory(Path.GetDirectoryName(cache));
                    using(var gate=new Mutex(false,"Local\\GuguBootstrap-"+hash.Substring(0,24))) {
                        UpdateProgress(2,"正在检查启动缓存",true);
                        bool acquired=false;
                        try {
                            while(!acquired){if(canceled)throw new OperationCanceledException();try{acquired=gate.WaitOne(100);}catch(AbandonedMutexException){acquired=true;}}
                            if(!ValidCache(cache,zip,hash)) {
                                UpdateProgress(3,"正在校验程序包",true);
                                bounded.Position=0;
                                using(var sha=SHA256.Create())if(!sha.ComputeHash(bounded).SequenceEqual(expectedHash))throw new InvalidDataException("程序包损坏，请重新下载。");
                                Extract(zip,cache,hash);
                            } else UpdateProgress(78,"已复用缓存，无需重新解压",true);
                        } finally {if(acquired)gate.ReleaseMutex();}
                    }
                    Launch(cache,appFile,root,executable);
                }
            }
        } catch(OperationCanceledException) { Finish(false); }
        catch(Exception error) {
            try {
                var logRoot=Path.Combine(Environment.GetEnvironmentVariable("APPDATA")??Environment.GetFolderPath(Environment.SpecialFolder.ApplicationData),"gugu-live-toolbox","startup");
                Directory.CreateDirectory(logRoot);File.WriteAllText(Path.Combine(logRoot,"launcher-error.log"),DateTime.Now.ToString("s")+"\r\n"+error);
            }catch{}
            if(!canceled && !IsDisposed)BeginInvoke((Action)(()=>{failed=true;stage=error.Message;Text="百宝箱启动失败";Invalidate();MessageBox.Show(this,error.Message,"百宝箱启动失败",MessageBoxButtons.OK,MessageBoxIcon.Error);}));
        } finally {
            if(pendingDirectory!=null){try{Directory.Delete(pendingDirectory,true);}catch{}}
            if(statusFile!=null){try{File.Delete(statusFile);File.Delete(statusFile+".tmp");}catch{}}
        }
    }
    private static string Destination(string root,string name) {
        string path=Path.GetFullPath(Path.Combine(root,name.Replace('/',Path.DirectorySeparatorChar)));
        if(!path.StartsWith(Path.GetFullPath(root)+Path.DirectorySeparatorChar,StringComparison.OrdinalIgnoreCase))throw new InvalidDataException("程序包中包含无效路径。");
        return path;
    }
    private bool ValidCache(string cache,ZipArchive zip,string hash) {
        try {
            if(File.ReadAllText(Path.Combine(cache,".ready"))!=hash)return false;
            foreach(var entry in zip.Entries) {
                if(canceled)throw new OperationCanceledException();
                if(entry.FullName.EndsWith("/"))continue;
                var info=new FileInfo(Destination(cache,entry.FullName));
                if(!info.Exists||info.Length!=entry.Length)return false;
            }
            return true;
        }catch(IOException){return false;}catch(UnauthorizedAccessException){return false;}
    }
    private void Extract(ZipArchive zip,string cache,string hash) {
        pendingDirectory=cache+".building-"+Guid.NewGuid().ToString("N").Substring(0,8);
        Directory.CreateDirectory(pendingDirectory);
        long total=zip.Entries.Sum(e=>e.Length),done=0;
        var buffer=new byte[256*1024];
        foreach(var entry in zip.Entries) {
            if(canceled)throw new OperationCanceledException();
            var target=Destination(pendingDirectory,entry.FullName);
            if(entry.FullName.EndsWith("/")){Directory.CreateDirectory(target);continue;}
            Directory.CreateDirectory(Path.GetDirectoryName(target));
            using(var input=entry.Open())using(var output=new FileStream(target,FileMode.CreateNew,FileAccess.Write,FileShare.None)){
                int length;while((length=input.Read(buffer,0,buffer.Length))>0){
                    if(canceled)throw new OperationCanceledException();output.Write(buffer,0,length);done+=length;
                    UpdateProgress(4+(int)(74d*done/Math.Max(1,total)),"正在解压程序文件");
                }
            }
        }
        File.WriteAllText(Path.Combine(pendingDirectory,".ready"),hash);
        // Repair incomplete caches atomically; only this payload's cache can
        // be replaced. Keep previous versions and all user settings intact.
        if(Directory.Exists(cache))Directory.Move(cache,cache+".incomplete-"+Guid.NewGuid().ToString("N"));
        Directory.Move(pendingDirectory,cache);pendingDirectory=null;
        UpdateProgress(78,"解压完成",true);
    }
    private void Launch(string cache,string file,string root,string executable) {
        string statusDirectory=Path.Combine(root,"startup");Directory.CreateDirectory(statusDirectory);
        statusFile=Path.Combine(statusDirectory,Guid.NewGuid().ToString("N")+".status");
        var info=new ProcessStartInfo(Path.Combine(cache,file),String.Join(" ",arguments.Select(Quote).ToArray())){UseShellExecute=false,WorkingDirectory=cache};
        info.EnvironmentVariables.Remove("ELECTRON_RUN_AS_NODE");
        info.EnvironmentVariables["GUGU_STARTUP_STATUS_FILE"]=statusFile;
        info.EnvironmentVariables["GUGU_LAUNCHER_PID"]=Process.GetCurrentProcess().Id.ToString();
        info.EnvironmentVariables["PORTABLE_EXECUTABLE_FILE"]=executable;
        info.EnvironmentVariables["PORTABLE_EXECUTABLE_DIR"]=Path.GetDirectoryName(executable);
        UpdateProgress(82,"正在启动百宝箱",true);
        child=Process.Start(info);var watch=Stopwatch.StartNew();
        while(!canceled){
            try {
                var lines=File.ReadAllLines(statusFile);int value;
                if(lines.Length>=2 && Int32.TryParse(lines[0],out value)){
                    if(value<0)throw new InvalidOperationException(lines[1]);
                    UpdateProgress(value,lines[1],true);
                    if(value>=100){complete=true;Thread.Sleep(200);Finish(true);return;}
                }
            }catch(IOException){}catch(UnauthorizedAccessException){}
            if(child.HasExited)throw new InvalidOperationException("程序已退出，未完成启动。请重试。");
            if(watch.Elapsed.TotalSeconds>120)throw new TimeoutException("主界面启动超时，请关闭后重试。");
            Thread.Sleep(100);
        }
        throw new OperationCanceledException();
    }
    private void Finish(bool success){if(IsDisposed)return;BeginInvoke((Action)(()=>{complete=success;Close();}));}
    internal static string Quote(string value) {
        var b=new StringBuilder("\"");int slashes=0;
        foreach(char c in value){if(c=='\\'){slashes++;continue;}if(c=='\"'){b.Append('\\',slashes*2+1);b.Append(c);}else{b.Append('\\',slashes);b.Append(c);}slashes=0;}
        b.Append('\\',slashes*2);return b.Append('"').ToString();
    }
}

// ZIP offsets are relative to the appended payload, never the PE executable.
internal sealed class PayloadStream : Stream {
    private readonly Stream source;private readonly long start,length;private long position;
    internal PayloadStream(Stream stream,long offset,long size){source=stream;start=offset;length=size;}
    public override bool CanRead{get{return true;}}public override bool CanSeek{get{return true;}}public override bool CanWrite{get{return false;}}
    public override long Length{get{return length;}}public override long Position{get{return position;}set{Seek(value,SeekOrigin.Begin);}}
    public override int Read(byte[] buffer,int offset,int count){source.Position=start+position;int n=source.Read(buffer,offset,(int)Math.Min(count,length-position));position+=n;return n;}
    public override long Seek(long offset,SeekOrigin origin){long next=(origin==SeekOrigin.Begin?0:origin==SeekOrigin.Current?position:length)+offset;if(next<0||next>length)throw new IOException("无效的程序包读取位置");return position=next;}
    public override void Flush(){}public override void SetLength(long v){throw new NotSupportedException();}public override void Write(byte[] b,int o,int c){throw new NotSupportedException();}
}
