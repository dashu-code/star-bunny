// Windows PowerShell 5 / .NET Framework. Serves only the game and forwards the players' messages.
using System;
using System.IO;
using System.Net;
using System.Net.Sockets;
using System.Net.NetworkInformation;
using System.Collections.Generic;
using System.Security.Cryptography;
using System.Diagnostics;
using System.Text;
using System.Threading;

public static class BunnyRoom {
  static string saveDir,aiPage;
  static bool soloOnly;
  // The LAN host and solo launchers use separate PowerShell processes but share saves.
  static readonly Mutex bookGate=new Mutex(false,@"Local\StarBunny-Saves-v1");
  static string WithSaveLock(Func<string> operation){
    try{if(!bookGate.WaitOne(5000))throw new IOException("存档忙，请稍后重试。");}
    catch(AbandonedMutexException){ /* The current thread now owns the mutex. */ }
    try{return operation();}finally{bookGate.ReleaseMutex();}
  }
  static readonly System.Text.RegularExpressions.Regex matchLine=new System.Text.RegularExpressions.Regex(@"^\[""[a-f0-9]{24}"",(?:0|[1-9][0-9]{0,15}),[0-5],[0-5],[1-5],[0-8],[0-2],[0-7]\]$");
  static bool GoodRow(string row){
    if(row.Length>96||!matchLine.IsMatch(row))return false;
    string[] f=row.Split(',');return long.Parse(f[1])<=8640000000000000L && f[2]!=f[3] && Math.Max(int.Parse(f[2]),int.Parse(f[3]))==int.Parse(f[4]);
  }
  static bool GoodBase(string row){return System.Text.RegularExpressions.Regex.IsMatch(row,@"^\[(0|[1-9][0-9]{0,8}|1000000000),(0|[1-9][0-9]{0,8}|1000000000)\]$");}
  // Append only. A broken final line after a crash cannot replace earlier results.
  static string Ledger(string id,string incoming){
    return WithSaveLock(delegate{
      string name=Path.Combine(saveDir,id+".jsonl");
      var seen=new HashSet<string>();var lines=new List<string>();
      bool partyData=id.StartsWith("party-",StringComparison.Ordinal);if(File.Exists(name))foreach(string row in File.ReadLines(name)){
        if((partyData?GoodParty(row):GoodRow(row)||GoodBase(row))&&seen.Add(row.Length>24?row.Substring(0,26):row))lines.Add(row);
      }
      if(incoming==null)return string.Join("\n",lines.ToArray());
      var add=new List<string>();
      foreach(string row in incoming.Split('\n')){
        if(partyData?!GoodParty(row):!GoodRow(row)&&!GoodBase(row))throw new InvalidDataException();
        if(seen.Add(row.Length>24?row.Substring(0,26):row))add.Add(row);
      }
      if(add.Count>0){
        Directory.CreateDirectory(saveDir);
        string text=(File.Exists(name)&&new FileInfo(name).Length>0?"\n":"")+string.Join("\n",add.ToArray());
        byte[] data=Encoding.ASCII.GetBytes(text);
        using(var file=new FileStream(name,FileMode.Append,FileAccess.Write,FileShare.Read)){file.Write(data,0,data.Length);file.Flush(true);}
      }
      return "ok";
    });
  }
  // Two host-owned slots. A stale session must never replace another room's checkpoint.
  static bool GoodVoyage(string data,int mode){
    if(data.Length>480||!System.Text.RegularExpressions.Regex.IsMatch(data,@"\A\[1,[67](?:,(?:0|[1-9][0-9]{0,14})){25}\]\z"))return false;
    var a=Array.ConvertAll(data.Trim('[',']').Split(','),long.Parse);
    int last=mode==6?15:36;
    if(a[1]!=mode||a[2]==0||a[3]>2147483647||a[4]>last||a[5]>1||a[5]==1&&(a[4]==0||a[4]==last)||a[10]>3||a[26]>=(1L<<((int)a[4])))return false;
    long levels=0;
    for(int j=11;j<26;j++){if(a[j]>(j<23?4:5))return false;if(j<23)levels+=a[j];}
    return levels==a[4]-a[5]-(a[4]==last?1:0);
  }
  static string Voyage(int mode,string body){
    return WithSaveLock(delegate{
      var file=Path.Combine(saveDir,mode==6?"voyage-ember.dat":"voyage-hold.dat");
      var bak=file+".bak";string current="";bool damaged=false;
      if(File.Exists(file)){
        current=File.ReadAllText(file);damaged=!GoodVoyage(current,mode);
      }
      if(damaged||(!File.Exists(file)&&File.Exists(bak))){
        current=File.ReadAllText(bak);
        if(!GoodVoyage(current,mode))throw new InvalidDataException();
      }
      if(body==null)return current;
      string[] fields=body.Split(':');string old=current==""?"0":current.Split(',')[2];
      if(fields.Length!=2||!GoodVoyage(fields[1],mode))throw new InvalidDataException();
      if(old!=fields[0]||long.Parse(fields[1].Split(',')[2])<=long.Parse(old))return "conflict";
      Directory.CreateDirectory(saveDir);
      string temp=file+"."+Guid.NewGuid().ToString("N")+".tmp";
      try{
        var bytes=Encoding.ASCII.GetBytes(fields[1]);
        using(var stream=new FileStream(temp,FileMode.CreateNew,FileAccess.Write,FileShare.None)){stream.Write(bytes,0,bytes.Length);stream.Flush(true);}
        if(File.Exists(file))File.Replace(temp,file,damaged?null:bak);else File.Move(temp,file);
      }finally{if(File.Exists(temp))File.Delete(temp);}
      return "ok";
    });
  }
  static void SaveEndpoint(NetworkStream s,Dictionary<string,string> h,string method,string name){
    try{
      if(!h.ContainsKey("Host")||h["Host"]!="127.0.0.1:"+port||!h.ContainsKey("X-Bunny-Book")||h["X-Bunny-Book"]!="1")throw new InvalidDataException();
      string body=null;
      if(method=="POST"){
        int count;if(!h.ContainsKey("Origin")||h["Origin"]!="http://"+h["Host"]||!int.TryParse(h["Content-Length"],out count)||count<=0||count>(name.StartsWith("voyage")?512:6291456))throw new InvalidDataException();
        var bytes=new byte[count];int pos=0;
        while(pos<count){int n=s.Read(bytes,pos,count-pos);if(n==0)throw new EndOfStreamException();pos+=n;}
        body=Encoding.ASCII.GetString(bytes);
      }
      Http(s,"200 OK",name.StartsWith("voyage")?Voyage(name=="voyage6"?6:7,body):Ledger(name,body));
    }catch{Http(s,"400 Bad Request","save failed");}
  }
  public static void RunSolo(bool practice){soloOnly=true;startPage=practice?"practice":"solo";Run(false);}
  static string startPage="";
  static string page,solo,code,home;
  static int port;
  static object gate=new object();
  static Peer[] seats=new Peer[2];
  static Semaphore permits=new Semaphore(16,16);
  static List<string> ips=new List<string>();
  static string Token(){byte[] b=new byte[5];using(var r=RandomNumberGenerator.Create())r.GetBytes(b);return BitConverter.ToString(b).Replace("-","").ToLowerInvariant();}
  static bool Local(IPAddress ip){
    if(IPAddress.IsLoopback(ip))return true;
    byte[] a=ip.GetAddressBytes();if(a.Length!=4)return false;
    return a[0]==10 || (a[0]==172&&a[1]>=16&&a[1]<32) || (a[0]==192&&a[1]==168) || (a[0]==169&&a[1]==254) || (a[0]==100&&a[1]>=64&&a[1]<128);
  }
  public static void Run(bool test){
    FileStream lease;
    try{lease=File.Open(".starbunny-lock",FileMode.OpenOrCreate,FileAccess.Read,FileShare.Read);}
    catch(IOException){throw new IOException("正在更新或目录无法写入，请稍后再启动游戏。");}
    using(lease){
      if(File.Exists(".starbunny-pending"))throw new IOException("上次更新中断，请先运行一键更新恢复。");
      Serve(test);
    }
  }
#if STARBUNNY_PREVIEW
  const string saveProfile="StarBunny-Preview";
  const int roomPort=18731;
#else
  const string saveProfile="StarBunny";
  const int roomPort=8731;
#endif
  static void Serve(bool test){
    saveDir=test?Path.GetFullPath("test-saves"):Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData),saveProfile,"scores");
    aiPage=File.ReadAllText("极夜疾驰-AI对战.html");
    page=File.ReadAllText("星际兔兔快递.html");solo=File.ReadAllText("经典单人.html");code="/"+Token()+"/";
    if(!test&&!soloOnly)foreach(NetworkInterface n in NetworkInterface.GetAllNetworkInterfaces()){
      if(n.OperationalStatus!=OperationalStatus.Up||n.NetworkInterfaceType==NetworkInterfaceType.Loopback)continue;
      var info=n.GetIPProperties();foreach(var u in info.UnicastAddresses){
        var ip=u.Address;if(!Local(ip)||IPAddress.IsLoopback(ip)||ip.AddressFamily!=AddressFamily.InterNetwork)continue;
        if(info.GatewayAddresses.Count>0&&n.NetworkInterfaceType==NetworkInterfaceType.Wireless80211)ips.Insert(0,ip.ToString());else if(info.GatewayAddresses.Count>0)ips.Insert(Math.Min(1,ips.Count),ip.ToString());else ips.Add(ip.ToString());
      }
    }
    var bind=(test||soloOnly)?IPAddress.Loopback:IPAddress.Any;
    TcpListener server=new TcpListener(bind,test?0:(soloOnly?roomPort+1:roomPort));
    try{server.Start();}catch(SocketException){server=new TcpListener(bind,0);server.Start();}
    port=((IPEndPoint)server.LocalEndpoint).Port;home="http://127.0.0.1:"+port+code+"host/"+startPage;
    if(!soloOnly){
    Console.WriteLine("\n    星际兔兔   /   双人对抗 / 多人对抗 / 深空远征（最多四人）\n\n    房主浏览器："+home+"\n");
    foreach(var ip in ips)Console.WriteLine("    发给室友：  http://"+ip+":"+port+code);
    if(ips.Count==0)Console.WriteLine("    没找到局域网地址。请连接同一个 Wi-Fi 或手机热点后重新开房。");
    Console.WriteLine("\n    对战时保持本窗口开启。关闭窗口即结束房间。\n");
    }else Console.WriteLine("\n    单人对战 · 自动存档\n    "+home+"\n    请在游戏期间保持本窗口开启。结束后可关闭窗口。\n");
    Console.WriteLine("    战绩目录："+saveDir);
    if(test)File.WriteAllText("test-url.txt",home);else try{Process.Start(new ProcessStartInfo(home){UseShellExecute=true});}catch{Console.WriteLine("    请在浏览器打开上面的房主地址。");}
    while(true){var c=server.AcceptTcpClient();if(!permits.WaitOne(0)){c.Close();continue;} ThreadPool.QueueUserWorkItem(Handle,c);}
  }
  static void Write(NetworkStream s,string text){var b=Encoding.UTF8.GetBytes(text);s.Write(b,0,b.Length);}
  static void Http(NetworkStream s,string status,string body){Write(s,"HTTP/1.1 "+status+"\r\nContent-Type: text/html; charset=utf-8\r\nCache-Control: no-store\r\nX-Frame-Options: DENY\r\nReferrer-Policy: no-referrer\r\nConnection: close\r\nContent-Length: "+Encoding.UTF8.GetByteCount(body)+"\r\n\r\n"+body);}
  static void Handle(object state){
    TcpClient c=(TcpClient)state;Peer self=null;int i=0;
    try{
      IPAddress ip=((IPEndPoint)c.Client.RemoteEndPoint).Address;
      if(!Local(ip))return;
      c.ReceiveTimeout=4500;c.SendTimeout=1600;c.NoDelay=true;NetworkStream s=c.GetStream();
      var b=new byte[8192];int len=0;
      while(len<b.Length){int x=s.ReadByte();if(x<0)return;b[len++]=(byte)x;if(len>=4&&x==10&&b[len-2]==13&&b[len-3]==10&&b[len-4]==13)break;}
      if(len==b.Length)return;
      var lines=Encoding.ASCII.GetString(b,0,len).Split(new string[]{"\r\n"},StringSplitOptions.None);
      var parts=lines[0].Split(' ');if(parts.Length!=3||(parts[0]!="GET"&&parts[0]!="POST"))return;
      string path=parts[1].Split('?')[0];var h=new Dictionary<string,string>(StringComparer.OrdinalIgnoreCase);
      foreach(string line in lines){int k=line.IndexOf(':');if(k>0)h[line.Substring(0,k).Trim()]=line.Substring(k+1).Trim();}
      bool host=path.StartsWith(code+"host/",StringComparison.Ordinal);i=host?0:1;
      string root=code+(host?"host/":"");
      if(!path.StartsWith(root,StringComparison.Ordinal)||(host&&!IPAddress.IsLoopback(ip))){Http(s,"404 Not Found","房间地址无效，请向房主索取最新邀请链接。");return;}
      if(host&&(path==root+"records/voyage6"||path==root+"records/voyage7")){SaveEndpoint(s,h,parts[0],path.EndsWith("6")?"voyage6":"voyage7");return;}
      if(host&&path==root+"records/party"){SaveEndpoint(s,h,parts[0],"party-practice");return;}
      if(host&&(path==root+"records/lan"||path==root+"records/solo"||path==root+"records/practice")){
        SaveEndpoint(s,h,parts[0],path.Substring((root+"records/").Length));return;
      }
      if(parts[0]!="GET")return;
      if(host&&path==root+"solo"){Http(s,"200 OK",aiPage);return;}
      if(host&&path==root+"practice"){Http(s,"200 OK",page.Replace("__ROOM_ROLE__","practice").Replace("极夜疾驰-AI对战.html","solo"));return;}
      if(soloOnly && path!=root+"经典单人.html"&&path!=root+Uri.EscapeDataString("经典单人.html"))return;
      if(path==root){var links=new List<string>();if(host)foreach(string addr in ips)links.Add("http://"+addr+":"+port+code);
        Http(s,"200 OK",page.Replace("__ROOM_ROLE__",host?"host":"guest").Replace("__ROOM_LINKS__",string.Join("|",links.ToArray())));return;}
      if(path==root+"经典单人.html"||path==root+Uri.EscapeDataString("经典单人.html")){Http(s,"200 OK",solo);return;}
      bool isParty=path==root+"party";if((!isParty&&path!=root+"sync")||!h.ContainsKey("Host")||!h.ContainsKey("Origin")||h["Origin"]!="http://"+h["Host"]||!h.ContainsKey("Sec-WebSocket-Key")||!h.ContainsKey("Upgrade")||!h["Upgrade"].Equals("websocket",StringComparison.OrdinalIgnoreCase)){Http(s,"404 Not Found","404");return;}
      string hash;using(var sha=SHA1.Create())hash=Convert.ToBase64String(sha.ComputeHash(Encoding.ASCII.GetBytes(h["Sec-WebSocket-Key"]+"258EAFA5-E914-47DA-95CA-C5AB0DC85B11")));
      Write(s,"HTTP/1.1 101 Switching Protocols\r\nUpgrade: websocket\r\nConnection: Upgrade\r\nSec-WebSocket-Accept: "+hash+"\r\n\r\n");
      c.ReceiveTimeout=11000;self=new Peer(c,s);if(isParty){Party(self,host);return;}
      lock(gate){if(!host&&squad[0]!=null&&seats[0]==null){self.Send("party");return;}if(seats[i]!=null){self.Send("full");return;} seats[i]=self;var other=seats[1-i];self.Send(other==null?"alone":"paired");if(other!=null)other.Send("paired");}
      int nKeys=0,count=0;var watch=Stopwatch.StartNew();
      while(true){string msg=self.Read(host?16384:180);if(msg==null)return;
        if(watch.ElapsedMilliseconds>1000){watch.Restart();count=0;}if(++count>180)return;
        if(msg=="?"){self.Send("!");continue;}
        if(!host&&msg.StartsWith("B")&&nKeys<6&&System.Text.RegularExpressions.Regex.IsMatch(msg,@"\AB[a-f0-9]{16}\z")){
          nKeys++;self.guestId="guest-"+msg.Substring(1);
          try{
            string past=Ledger(self.guestId,null);
            for(int pos=0;pos<past.Length;pos+=20000)self.Send("L"+past.Substring(pos,Math.Min(20000,past.Length-pos)));
            self.Send("B"+msg.Substring(1));
          }catch{self.Send("B!");}continue;
        }
        if(host&&msg.StartsWith("R")&&GoodRow(msg.Substring(1))){
          Peer guest;lock(gate)guest=seats[1];
          if(guest!=null&&guest.guestId!=null)try{Ledger(guest.guestId,msg.Substring(1));guest.Send("V"+msg.Substring(3,24));}catch{guest.Send("B!");}continue;
        }
        if(msg.Length<2||msg[0]!=(host?'S':'I'))continue;
        Peer dest;lock(gate)dest=seats[1-i];if(dest!=null)dest.Send(msg);
      }
    } catch(Exception){} finally{
      lock(gate){if(self!=null&&seats[i]==self){seats[i]=null;var other=seats[1-i];if(other!=null)other.Send("alone");}}
      c.Close();permits.Release();
    }
  }
  // Separate four-seat channel. Only the loopback host owns the simulation.
  static readonly Peer[] squad = new Peer[4];
  static readonly string[] tickets = new string[4];
  static readonly long[] holdUntil = new long[4];
  static readonly int[] generation = new int[4];
  static int nextPilot=1;
  // Keep a disconnected player's ledger only for the same seat generation.
  static readonly string[] partyBooks=new string[4];
  static bool GoodParty(string row){
    return row.Length<96 && System.Text.RegularExpressions.Regex.IsMatch(row,@"\A\[""[a-f0-9]{24}"",[0-9]{1,15},(?:1,[012]|[02345],[01]),[0-9]{1,6},[0-7],[1-4]\]\z");
  }
  static void Roster(){
    // Never send private reconnection tickets or record codes to other clients.
    var ids=new string[4];for(int j=0;j<4;j++)ids[j]=squad[j]==null?"0":generation[j].ToString();
    foreach(var p in squad)if(p!=null)p.Send("M"+string.Join(",",ids));
  }
  static void Party(Peer self,bool host){
    int slot=-1;
    string key=self.Read(32);
    if(key==null||!System.Text.RegularExpressions.Regex.IsMatch(key,@"\AJ[a-f0-9]{24}\z"))return;
    try{
      lock(gate){
        if(host){if(squad[0]==null)slot=0;}
        else{
          for(int j=1;j<4;j++)if(tickets[j]==key&&squad[j]==null)slot=j;
          if(slot<0)for(int j=1;j<4;j++)if(squad[j]==null&&holdUntil[j]<DateTime.UtcNow.Ticks){slot=j;break;}
        }
        if(slot<0){self.Send("full");return;}
        if(tickets[slot]!=key){generation[slot]=host?1:++nextPilot;partyBooks[slot]=host?"party-host":null;}
        tickets[slot]=key;squad[slot]=self;
        self.Send("J"+slot);Roster();
        if(host&&seats[1]!=null)seats[1].Send("party");
      }
      int count=0,requests=0;var watch=Stopwatch.StartNew();
      while(true){
        string msg=self.Read(host?32768:180);if(string.IsNullOrEmpty(msg))return;
        if(watch.ElapsedMilliseconds>1000){watch.Restart();count=0;}if(++count>180)return;
        if(msg=="?"){self.Send("!");continue;}
        if(msg[0]=='B'&&requests++>=6){self.Send("B-");continue;}if(msg[0]=='B'&&(host||System.Text.RegularExpressions.Regex.IsMatch(msg,@"\AB[a-f0-9]{16}\z"))){
          string id=host?"party-host":"party-"+msg.Substring(1);
          try{
            string data=Ledger(id,null);
            if(self.guestId!=null&&self.guestId!=id&&data.Length==0){self.Send("B?");continue;}
            lock(gate){self.guestId=id;partyBooks[slot]=id;}
            for(int k=0;k<data.Length;k+=20000)self.Send("L"+data.Substring(k,Math.Min(20000,data.Length-k)));
            self.Send(host?"B":msg);
          }catch{self.Send("B!");}continue;
        }
        if(!host){
          Peer h;lock(gate)h=squad[0];if(msg[0]=='I'&&h!=null)h.Send("I"+slot+msg.Substring(1));
        }else if(msg[0]=='S'){
          Peer[] copy;lock(gate)copy=(Peer[])squad.Clone();
          for(int j=1;j<4;j++)if(copy[j]!=null)copy[j].Send(msg);
        }else if(msg[0]=='R'){
          int idx=msg.IndexOf(':'),j,id;
          if(idx<3||!int.TryParse(msg.Substring(1,1),out j)||j>3||!int.TryParse(msg.Substring(2,idx-2),out id))continue;
          string row=msg.Substring(idx+1);if(!GoodParty(row))continue;
          Peer p;string ledger;
          lock(gate){if(generation[j]!=id)continue;p=squad[j];ledger=partyBooks[j];}
          if(ledger!=null)try{Ledger(ledger,row);if(p!=null)p.Send("V"+row.Substring(2,24));}catch{if(p!=null)p.Send("B!");}
        }
      }
    }finally{
      lock(gate){if(slot>=0&&squad[slot]==self){squad[slot]=null;holdUntil[slot]=DateTime.UtcNow.AddSeconds(8).Ticks;Roster();}}
    }
  }

  sealed class Peer{
    internal volatile string guestId;TcpClient client;NetworkStream s;
    internal Peer(TcpClient c,NetworkStream stream){client=c;s=stream;}
    internal void Send(string msg){Frame(1,Encoding.UTF8.GetBytes(msg));}
    void Frame(byte opcode,byte[] data){lock(this){try{int n=data.Length,p=n<126?2:4;var buf=new byte[n+p];buf[0]=(byte)(128|opcode);buf[1]=(byte)(p==2?n:126);if(p==4){buf[2]=(byte)(n>>8);buf[3]=(byte)n;}Buffer.BlockCopy(data,0,buf,p,n);s.Write(buf,0,buf.Length);}catch{client.Close();}}}
    int Byte(){int x=s.ReadByte();if(x<0)throw new EndOfStreamException();return x;}
    internal string Read(int max){while(true){int op=Byte(),header=Byte();if((op&240)!=128||(header&128)==0)return null;op&=15;int n=header&127;if(n==127)return null;if(n==126)n=Byte()*256+Byte();if(n>max||(op>7&&n>125))return null;
      byte[] key=new byte[4],data=new byte[n];for(int j=0;j<4;j++)key[j]=(byte)Byte();int p=0;while(p<n){int size=s.Read(data,p,n-p);if(size==0)return null;p+=size;}for(int j=0;j<n;j++)data[j]^=key[j%4];
      if(op==8){Frame(8,new byte[0]);return null;}if(op==9){Frame(10,data);continue;}if(op==10)continue;if(op!=1)return null;return Encoding.UTF8.GetString(data);
    }}
  }
}