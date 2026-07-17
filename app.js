var SM={idea:"灵感",scripting:"脚本中",ready:"待拍摄",published:"已发布",reviewed:"已复盘"};
var PM={douyin:"抖音",xiaohongshu:"小红书",bilibili:"B站",kuaishou:"快手",other:"其他"};
var TM={talk:"口播类",story:"剧情类",tutorial:"教程类",review:"测评类",vlog:"生活Vlog",custom:"空模板"};
var SC={idea:"#8B9D83",scripting:"#B08E8E",ready:"#C4A97D",published:"#7E9FB5",reviewed:"#6B8E7B"};
var DF=[{k:"plays",l:"播放量"},{k:"likes",l:"点赞量"},{k:"shares",l:"转发量"},{k:"comments",l:"评论量"},{k:"favorites",l:"收藏量"},{k:"completionRate",l:"完播率(%)"},{k:"skipRate3s",l:"3秒跳出率(%)"}];
var TABS=[{id:"dashboard",n:"仪表盘",i:"\ud83d\udcca"},{id:"ideas",n:"灵感库",i:"\ud83d\udca1"},{id:"scripts",n:"脚本编辑器",i:"\ud83d\udccd"},{id:"published",n:"发布跳转",i:"\ud83d\udd17"},{id:"review",n:"数据复盘",i:"\ud83d\udcc8"},{id:"trending",n:"爆款观察",i:"\ud83d\udd25"},{id:"kanban",n:"看板",i:"\ud83d\udccb"}];
function gid(){return Date.now().toString(36)+Math.random().toString(36).slice(2,7)}
function fd(s){return s?new Date(s).toLocaleDateString("zh-CN",{year:"numeric",month:"short",day:"numeric"}):"-"}
function fn(n){if(!n)return"-";return n>=10000?(n/10000).toFixed(1)+"万":n.toString()}
function esc(s){if(!s)return"";return String(s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;")}
function lk(k,d){try{var i=localStorage.getItem(k);return i?JSON.parse(i):d}catch(e){return d}}
function sk(k,v){localStorage.setItem(k,JSON.stringify(v))}
var store={
  ideas:lk("vcp_ideas",[]),scripts:lk("vcp_scripts",[]),published:lk("vcp_published",[]),videoData:lk("vcp_video_data",[]),trending:lk("vcp_trending",[]),
  saveAll(){sk("vcp_ideas",this.ideas);sk("vcp_scripts",this.scripts);sk("vcp_published",this.published);sk("vcp_video_data",this.videoData);sk("vcp_trending",this.trending)},
  addIdea(o){o.id=gid();o.createdAt=new Date().toISOString();o.updatedAt=o.createdAt;this.ideas.unshift(o);this.saveAll()},
  updateIdea(id,d){var i=this.ideas.find(function(x){return x.id===id});if(i){Object.assign(i,d,{updatedAt:new Date().toISOString()});this.saveAll()}},
  delIdea(id){this.ideas=this.ideas.filter(function(x){return x.id!==id});this.saveAll()},
  addScript(o){o.id=gid();o.createdAt=new Date().toISOString();o.updatedAt=o.createdAt;this.scripts.unshift(o);this.saveAll()},
  updateScript(id,d){var s=this.scripts.find(function(x){return x.id===id});if(s){Object.assign(s,d,{updatedAt:new Date().toISOString()});this.saveAll()}},
  delScript(id){this.scripts=this.scripts.filter(function(x){return x.id!==id});this.saveAll()},
  addPublished(o){o.id=gid();o.createdAt=new Date().toISOString();this.published.unshift(o);this.saveAll()},
  updatePublished(id,d){var pu=this.published.find(function(x){return x.id===id});if(pu){Object.assign(pu,d);this.saveAll()}},
  delPublished(id){this.published=this.published.filter(function(x){return x.id!==id});this.saveAll()},
  addVideoData(o){o.id=gid();o.recordedAt=new Date().toISOString();this.videoData.push(o);this.saveAll()},
  addTrending(o){o.id=gid();o.createdAt=new Date().toISOString();this.trending.unshift(o);this.saveAll()},
  updateTrending(id,d){var t=this.trending.find(function(x){return x.id===id});if(t){Object.assign(t,d);this.saveAll()}},
  delTrending(id){this.trending=this.trending.filter(function(x){return x.id!==id});this.saveAll()}
};
var curTab="dashboard",mOpen=false,mTitle="",mBody="",mSaveFn="",mEditId=null;
function switchTab(t){curTab=t;renderNav();renderMain();window.location.hash=t}
function renderNav(){
  var n=document.getElementById("navTabs");
  n.innerHTML=TABS.map(function(t){
    return '<a class="nav-tab"+(curTab===t.id?" active":"")+" href="#" onclick="switchTab(\''+t.id+'\')">'+t.i+" "+t.n+"</a>";
  }).join("");
}
function renderMain(){
  var mc=document.getElementById("mainContent");
  switch(curTab){
    case"dashboard":mc.innerHTML=rDash();break;
    case"ideas":mc.innerHTML=rIdeas();break;
    case"scripts":mc.innerHTML=rScripts();break;
    case"published":mc.innerHTML=rPub();break;
    case"review":mc.innerHTML=rRev();break;
    case"trending":mc.innerHTML=rTrend();break;
    case"kanban":mc.innerHTML=rKanban();break;
  }
  setTimeout(bindEvents,10);
}
function openM(title,body,saveFn,editId){mOpen=true;mTitle=title;mBody=body;mSaveFn=saveFn;mEditId=editId;renderModal()}
function closeM(){mOpen=false;renderModal()}
function renderModal(){
  var o=document.getElementById("modalOverlay");
  if(!o){o=document.createElement("div");o.id="modalOverlay";o.className="modal-overlay";o.onclick=function(e){if(e.target===o)closeM()};document.body.appendChild(o)}
  if(!mOpen){o.style.display="none";return}
  o.style.display="flex";
  o.innerHTML='<div class="modal"><h2>'+mTitle+"</h2>"+mBody+'<div class="modal-footer"><button class="btn btn-outline" onclick="closeM()">取消</button><button class="btn btn-primary" onclick="'+mSaveFn+'">'+(mEditId?"保存修改":"保存")+"</button></div></div>";
}function rDash(){
  var stats=[
    {t:"灵感总数",v:store.ideas.length,i:"\ud83d\udca1",cl:"#8B9D83"},
    {t:"脚本数量",v:store.scripts.length,i:"\ud83d\udccd",cl:"#B08E8E"},
    {t:"已发布",v:store.published.length,i:"\ud83d\ude80",cl:"#7E9FB5"},
    {t:"已录入数据",v:store.videoData.length,i:"\ud83d\udcc8",cl:"#6B8E7B"},
    {t:"爆款收录",v:store.trending.length,i:"\ud83d\udd25",cl:"#C4A97D"}
  ];
  var h='<div class="page"><h1 class="page-title">欢迎回来 \ud83d\udc4b</h1><p class="page-sub">这是你的创作数据概览</p><div class="stats-grid">';
  stats.forEach(function(s){
    h+='<div class="stat-card"><div class="stat-icon" style="background:'+s.cl+'20">'+s.i+'</div><div>';
    h+='<p class="stat-label">'+s.t+'</p>';
    h+='<p class="stat-value" style="color:'+s.cl+'">'+s.v+'</p></div></div>';
  });
  h+='</div><div class="card"><h3>快捷操作</h3><div class="quick-actions">';
  h+='<button class="btn btn-primary" onclick="switchTab(\'ideas\')">记录灵感</button>';
  h+='<button class="btn btn-outline" onclick="switchTab(\'scripts\')">新建脚本</button>';
  h+='<button class="btn btn-outline" onclick="switchTab(\'review\')">录入数据</button>';
  h+='<button class="btn btn-outline" onclick="switchTab(\'trending\')">记录爆款</button>';
  h+='</div></div><div class="card"><h3>使用提示</h3><ul class="tips-list">';
  h+='<li><strong>灵感库</strong> — 快速记录创意</li>';
  h+='<li><strong>脚本编辑器</strong> — 选择模板填写拍摄脚本</li>';
  h+='<li><strong>发布跳转</strong> — 记录发布链接一键直达</li>';
  h+='<li><strong>数据复盘</strong> — 录入数据后自动生成图表</li>';
  h+='<li><strong>爆款观察</strong> — 记录同赛道爆款分析</li>';
  h+='<li><strong>看板视图</strong> — 拖拽卡片管理流程</li>';
  h+='</ul></div></div>';
  return h;
}function rIdeas(){
  var sq=document.getElementById("iSrch")?document.getElementById("iSrch").value:"";
  var items=store.ideas.slice();
  if(sq)items=items.filter(function(i){return i.title.toLowerCase().indexOf(sq)>=0||i.description.toLowerCase().indexOf(sq)>=0});
  var h='<div class="page"><div class="page-header" style="display:flex;justify-content:space-between;align-items:center"><h1 class="page-title">\ud83d\udca1 灵感库</h1><button class="btn btn-primary" onclick="openIdeaM()">+ 新建灵感</button></div>';
  h+='<div class="filters card"><input id="iSrch" class="input" placeholder="搜索灵感..." oninput="renderMain()"></div>';
  h+='<div class="list">';
  if(items.length===0){
    h+='<div class="empty card">暂无灵感，点击上方按钮添加</div>';
  } else {
    items.forEach(function(i){
      h+='<div class="card idea-item"><div class="idea-main"><div class="idea-header"><h3>'+esc(i.title)+'</h3></div>';
      h+='<p class="idea-desc">'+esc(i.description)+'</p>';
      if(i.tags&&i.tags.length)h+='<div class="tags">'+i.tags.map(function(t){return '<span class="tag">'+esc(t)+'</span>'}).join('')+'</div>';
      h+='</div><div class="idea-actions"><span class="time">'+fd(i.createdAt)+'</span>';
      h+='<button class="btn-sm" onclick="openIdeaM(null,\''+i.id+'\')">编辑</button>';
      h+='<button class="btn-sm btn-danger" onclick="delI(\''+i.id+'\')">删除</button>';
      h+='<button class="btn-sm btn-accent" onclick="convertIdeaToScript(\''+i.id+'\')" title="一键转脚本">转脚本</button>';
      h+='</div></div>';
    });
  }
  h+='</div></div>';
  return h;
}
function openIdeaM(ed,editId){
  var d=ed?store.ideas.find(function(x){return x.id===editId}):{title:"",description:"",tags:[],platform:"douyin",status:"idea"};
  var ed=!!editId;
  var tagsHtml=(d.tags||[]).map(function(t){return '<span class="tag tag-active">'+esc(t)+'<button onclick="removeTag(this)">&times;</button></span>'}).join('');
  var body='<div class="form-group"><label>标题 *</label><input id="mf_t" class="input" value="'+esc(d.title)+'"></div>';
  body+='<div class="form-group"><label>描述</label><textarea id="mf_d" class="input" rows="3">'+esc(d.description)+'</textarea></div>';
  body+='<div class="form-group"><label>标签</label><div id="mf_tags" class="tags">'+tagsHtml+'</div>';
  body+='<div style="display:flex;gap:8px;margin-top:8px"><input id="mf_tag_input" class="input w-36" placeholder="添加标签"><button class="btn btn-outline" onclick="addTag()" type="button">+</button></div></div>';
  openM(ed?"编辑灵感":"新建灵感",body,"saveI("+(ed?"'"+editId+"'":"")+")",editId);
}
function addTag(){
  var inp=document.getElementById("mf_tag_input");
  if(inp&&inp.value.trim()){
    var span=document.createElement("span");
    span.className="tag tag-active";
    span.innerHTML=esc(inp.value.trim())+'<button onclick="removeTag(this)">&times;</button>';
    document.getElementById("mf_tags").appendChild(span);
    inp.value="";
  }
}
function removeTag(btn){btn.parentElement.remove()}
function saveI(editId){
  var tags=[];
  document.querySelectorAll("#mf_tags .tag").forEach(function(t){
    var txt=t.childNodes[0];
    if(txt&&txt.nodeType===3)tags.push(txt.textContent.trim());
  });
  var d={title:document.getElementById("mf_t").value,description:document.getElementById("mf_d").value,tags:tags};
  if(!d.title.trim()){alert("请输入标题");return}
  if(editId)store.updateIdea(editId,d);else store.addIdea(d);
  closeM();
}
function delI(id){if(confirm("确定删除？")){store.delIdea(id);renderMain()}}
function convertIdeaToScript(ideaId){
  var idea=store.ideas.find(function(x){return x.id===ideaId});
  if(!idea){alert("未找到该灵感");return}
  var d={title:idea.title,templateType:"talk",platform:idea.platform||"douyin",description:idea.description,status:"scripting",openingHook:"",corePoint:"",goldenQuote:""};
  store.addScript(d);
  store.delIdea(ideaId);
  curTab="scripts";renderNav();renderMain();
}function rScripts(){
  var sq=document.getElementById("sSrch")?document.getElementById("sSrch").value:"";
  var items=store.scripts.slice();
  if(sq)items=items.filter(function(s){return s.title.toLowerCase().indexOf(sq)>=0});
  var h='<div class="page"><div class="page-header" style="display:flex;justify-content:space-between;align-items:center"><h1 class="page-title">\ud83d\udccd 脚本编辑器</h1><button class="btn btn-primary" onclick="openScriptM()">+ 新建脚本</button></div>';
  h+='<div class="filters card"><input id="sSrch" class="input" placeholder="搜索脚本..." oninput="renderMain()"></div>';
  h+='<div class="list">';
  if(items.length===0){
    h+='<div class="empty card">暂无脚本，点击上方按钮或从灵感库转换</div>';
  } else {
    items.forEach(function(s){
      h+='<div class="card script-item"><div class="idea-main"><div class="idea-header"><h3>'+esc(s.title)+'</h3>';
      h+='<span class="badge badge-accent">'+(TM[s.templateType]||"")+'</span>';
      h+='<span class="badge badge-accent">'+(PM[s.platform]||"")+'</span></div>';
      h+='<p class="idea-desc">'+esc(s.description||"")+'</p>';
      h+='<div style="display:flex;gap:8px;margin-top:4px"><span class="tag" style="background:'+SC[s.status]||'#8B9D83'+'20;color:'+SC[s.status]||'#8B9D83'+'">'+SM[s.status]+'</span></div>';
      h+='</div><div class="idea-actions"><span class="time">'+fd(s.updatedAt||s.createdAt)+'</span>';
      h+='<button class="btn-sm" onclick="openScriptM(null,\''+s.id+'\')">编辑</button>';
      h+='<button class="btn-sm btn-danger" onclick="delSc(\''+s.id+'\')">删除</button>';
      h+='</div></div>';
    });
  }
  h+='</div></div>';
  return h;
}
function openScriptM(ed,editId){
  var d=ed?store.scripts.find(function(x){return x.id===editId}):{title:"",templateType:"talk",platform:"douyin",description:"",status:"idea",planPublishDate:"",notes:"",openingHook:"",corePoint:"",goldenQuote:"",characters:"",scene:"",conflict:"",twist:"",location:"",timeline:"",emotionalTone:"",bgmSuggestion:""};
  var ed=!!editId;
  var dyn="";
  if(d.templateType==="talk")dyn+='<div class="form-group"><label>开场钩子</label><textarea id="mf_oh" class="input" rows="2">'+esc(d.openingHook)+'</textarea></div><div class="form-group"><label>核心观点</label><textarea id="mf_cp" class="input" rows="2">'+esc(d.corePoint)+'</textarea></div><div class="form-group"><label>金句/总结</label><input id="mf_gq" class="input" value="'+esc(d.goldenQuote)+'"></div>';
  if(d.templateType==="story")dyn+='<div class="form-group"><label>角色设定</label><textarea id="mf_ch" class="input" rows="2">'+esc(d.characters)+'</textarea></div><div class="form-group"><label>场景</label><input id="mf_sc" class="input" value="'+esc(d.scene)+'"></div><div class="form-group"><label>冲突点</label><textarea id="mf_cf" class="input" rows="2">'+esc(d.conflict)+'</textarea></div><div class="form-group"><label>反转设计</label><textarea id="mf_tw" class="input" rows="2">'+esc(d.twist)+'</textarea></div>';
  if(d.templateType==="vlog")dyn+='<div class="form-group"><label>拍摄地点</label><input id="mf_loc" class="input" value="'+esc(d.location)+'"></div><div class="form-group"><label>时间线/日程</label><textarea id="mf_tl" class="input" rows="2">'+esc(d.timeline)+'</textarea></div><div class="form-group"><label>情感基调</label><input id="mf_et" class="input" value="'+esc(d.emotionalTone)+'" placeholder="轻松/治愈/搞笑"></div><div class="form-group"><label>BGM建议</label><input id="mf_bgm" class="input" value="'+esc(d.bgmSuggestion)+'"></div>';
  var tmplOpt=Object.entries(TM).map(function(x){return '<option value="'+x[0]+'"'+(d.templateType===x[0]?' selected':"")+">"+x[1]+"</option>";}).join("");
  var stOpt=Object.entries(SM).map(function(x){return '<option value="'+x[0]+'"'+(d.status===x[0]?' selected':"")+">"+x[1]+"</option>";}).join("");
  var body='<div class="form-row"><div class="form-group"><label>模板</label><select id="mf_tt" class="input" onchange="updSF()">'+tmplOpt+'</select></div>';
  body+='<div class="form-group"><label>平台</label><select id="mf_p" class="input"><option value="douyin"'+(d.platform==="douyin"?' selected':"")+'>抖音</option><option value="xiaohongshu"'+(d.platform==="xiaohongshu"?' selected':"")+'>小红书</option><option value="bilibili"'+(d.platform==="bilibili"?' selected':"")+'>B站</option></select></div></div>';
  body+='<div class="form-group"><label>标题 *</label><input id="mf_t" class="input" value="'+esc(d.title)+'"></div>';
  body+='<div class="form-group"><label>文案/分镜</label><textarea id="mf_ds" class="input" rows="3">'+esc(d.description)+'</textarea></div>';
  body+='<div id="mf_dyn">'+dyn+'</div>';
  body+='<div class="form-row"><div class="form-group"><label>计划发布时间</label><input type="date" id="mf_pd" class="input" value="'+esc(d.planPublishDate)+'"></div>';
  body+='<div class="form-group"><label>状态</label><select id="mf_st" class="input">'+stOpt+'</select></div></div>';
  body+='<div class="form-group"><label>备注</label><textarea id="mf_nt" class="input" rows="2">'+esc(d.notes||"")+'</textarea></div>';
  openM(ed?"编辑脚本":"新建脚本",body,"saveSc("+(ed?"'"+editId+"'":"")+")",editId);
}
function updSF(){
  var tt=document.getElementById("mf_tt").value;
  var c=document.getElementById("mf_dyn");
  if(tt==="talk")c.innerHTML='<div class="form-group"><label>开场钩子</label><textarea id="mf_oh" class="input" rows="2"></textarea></div><div class="form-group"><label>核心观点</label><textarea id="mf_cp" class="input" rows="2"></textarea></div><div class="form-group"><label>金句/总结</label><input id="mf_gq" class="input"></div>';
  else if(tt==="story")c.innerHTML='<div class="form-group"><label>角色设定</label><textarea id="mf_ch" class="input" rows="2"></textarea></div><div class="form-group"><label>场景</label><input id="mf_sc" class="input"></div><div class="form-group"><label>冲突点</label><textarea id="mf_cf" class="input" rows="2"></textarea></div><div class="form-group"><label>反转设计</label><textarea id="mf_tw" class="input" rows="2"></textarea></div>';
  else if(tt==="vlog")c.innerHTML='<div class="form-group"><label>拍摄地点</label><input id="mf_loc" class="input"></div><div class="form-group"><label>时间线/日程</label><textarea id="mf_tl" class="input" rows="2"></textarea></div><div class="form-group"><label>情感基调</label><input id="mf_et" class="input" placeholder="轻松/治愈/搞笑"></div><div class="form-group"><label>BGM建议</label><input id="mf_bgm" class="input"></div>';
  else c.innerHTML='';
}
function saveSc(editId){
  var d={title:document.getElementById("mf_t").value,templateType:document.getElementById("mf_tt").value,platform:document.getElementById("mf_p").value,description:document.getElementById("mf_ds").value,status:document.getElementById("mf_st").value,planPublishDate:document.getElementById("mf_pd").value,notes:document.getElementById("mf_nt").value};
  var fk={oh:"openingHook",cp:"corePoint",gq:"goldenQuote",ch:"characters",sc:"scene",cf:"conflict",tw:"twist",loc:"location",tl:"timeline",et:"emotionalTone",bgm:"bgmSuggestion"};
  Object.keys(fk).forEach(function(f){var el=document.getElementById("mf_"+f);if(el)d[fk[f]]=el.value});
  if(!d.title.trim()){alert("请输入标题");return}
  if(editId)store.updateScript(editId,d);else store.addScript(d);
  closeM();
}
function delSc(id){if(confirm("确定删除？")){store.delScript(id);renderMain()}}function rPub(){
  var sq=document.getElementById("pSrch")?document.getElementById("pSrch").value:"";
  var items=store.published.slice();
  if(sq)items=items.filter(function(v){return v.title.toLowerCase().indexOf(sq)>=0});
  var h='<div class="page"><div class="page-header" style="display:flex;justify-content:space-between;align-items:center"><h1 class="page-title">\ud83d\udd17 发布跳转</h1><button class="btn btn-primary" onclick="openPubM()">+ 添加发布记录</button></div>';
  h+='<div class="filters card"><input id="pSrch" class="input" placeholder="搜索已发布视频..." oninput="renderMain()"></div>';
  h+='<div class="grid-2">';
  if(items.length===0){
    h+='<div class="empty card" style="grid-column:1/-1">暂无发布记录，点击上方按钮添加</div>';
  } else {
    items.forEach(function(v){
      h+='<div class="card"><div class="flex-between"><h3>'+esc(v.title)+'</h3><div>';
      h+='<button class="btn-sm" onclick="openPubM(null,\''+v.id+'\')">编辑</button>';
      h+='<button class="btn-sm btn-danger" onclick="delPu(\''+v.id+'\')">删除</button></div></div>';
      h+='<p class="text-light">'+fd(v.publishDate||v.createdAt)+'</p>';
      if(v.url)h+='<a href="'+esc(v.url)+'" target="_blank" class="btn btn-accent w-full" style="margin-top:12px">\ud83d\udd17 打开发布页面</a>';
      h+='</div>';
    });
  }
  h+='</div></div>';
  return h;
}
function openPubM(ed,editId){
  var d=ed?store.published.find(function(x){return x.id===editId}):{title:"",url:"",publishDate:"",notes:""};
  var ed=!!editId;
  var body='<div class="form-group"><label>视频标题 *</label><input id="mf_t" class="input" value="'+esc(d.title)+'"></div>';
  body+='<div class="form-group"><label>发布链接 *</label><input id="mf_url" class="input" value="'+esc(d.url)+'" placeholder="https://"></div>';
  body+='<div class="form-group"><label>发布日期</label><input type="date" id="mf_pd" class="input" value="'+esc(d.publishDate)+'"></div>';
  body+='<div class="form-group"><label>备注</label><textarea id="mf_nt" class="input" rows="2">'+esc(d.notes||"")+'</textarea></div>';
  openM(ed?"编辑发布记录":"添加发布记录",body,"savePu("+(ed?"'"+editId+"'":"")+")",editId);
}
function savePu(editId){
  var d={title:document.getElementById("mf_t").value,url:document.getElementById("mf_url").value,publishDate:document.getElementById("mf_pd").value,notes:document.getElementById("mf_nt").value};
  if(!d.title.trim()||!d.url.trim()){alert("请填写标题和链接");return}
  if(editId)store.updatePublished(editId,d);else store.addPublished(d);
  closeM();
}
function delPu(id){if(confirm("确定删除？")){store.delPublished(id);renderMain()}}function drawRC(containerId,data){
  var c=document.getElementById(containerId);
  if(!c||!data||data.length===0){c.innerHTML='<p class="text-light" style="padding:20px;text-align:center">暂无数据</p>';return}
  var maxVal=1;
  data.forEach(function(d){[d.likes||0,d.shares||0,d.comments||0,d.completionRate||0].forEach(function(v){if(v>maxVal)maxVal=v})});
  var w=400,h=300,radius=100,cx=w/2,cy=h/2+20;
  var angles=[0,Math.PI/2,Math.PI,Math.PI*1.5];
  var keys=["likes","shares","comments","completionRate"];
  var labels=["点赞","转发","评论","完播率"];
  var svg='<svg width="100%" viewBox="0 0 '+w+' '+h+'" style="max-width:'+w+'px;margin:0 auto;display:block">';
  angles.forEach(function(a,i){
    var x2=cx+Math.cos(a)*radius,y2=cy+Math.sin(a)*radius;
    svg+='<line x1="'+cx+'" y1="'+cy+'" x2="'+x2+'" y2="'+y2+'" stroke="#DDD8D2" stroke-width="1"/>';
    svg+='<text x="'+(cx+Math.cos(a)*(radius+20))+'" y="'+(cy+Math.sin(a)*(radius+20))+'" text-anchor="middle" font-size="11" fill="#8A8A8A">'+labels[i]+'</text>';
  });
  [0.25,0.5,0.75,1].forEach(function(scale){svg+='<circle cx="'+cx+'" cy="'+cy+'" r="'+(radius*scale)+'" fill="none" stroke="#EEE" stroke-width="1"/>'});
  var latest=data[data.length-1],pts=[];
  keys.forEach(function(k,i){var val=(latest[k]||0)/maxVal;pts.push((cx+Math.cos(angles[i])*radius*val)+","+(cy+Math.sin(angles[i])*radius*val))});
  svg+='<polygon points="'+pts.join(" ")+'" fill="rgba(139,157,131,0.2)" stroke="#8B9D83" stroke-width="2"/>';
  if(data.length>1){
    var prev=data[data.length-2],pts2=[];
    keys.forEach(function(k,i){var val=(prev[k]||0)/maxVal;pts2.push((cx+Math.cos(angles[i])*radius*val)+","+(cy+Math.sin(angles[i])*radius*val))});
    svg+='<polygon points="'+pts2.join(" ")+'" fill="rgba(176,142,142,0.15)" stroke="#B08E8E" stroke-width="2" stroke-dasharray="4"/>';
  }
  svg+='</svg>';
  c.innerHTML=svg;
}
function rRev(){
  var items=store.videoData;
  var hasCompare=items.length>=2;
  var latest=items.length>0?items[items.length-1]:null;
  var prev=items.length>=2?items[items.length-2]:null;
  var h='<div class="page"><div class="page-header" style="display:flex;justify-content:space-between;align-items:center"><h1 class="page-title">\ud83d\udcc8 数据复盘</h1><button class="btn btn-primary" onclick="openRevM()">+ 录入数据</button></div>';
  h+='<div class="grid-2">';
  if(items.length===0){
    h+='<div class="empty card" style="grid-column:1/-1">暂无复盘数据，点击按钮录入第一条视频数据</div>';
  } else {
    h+='<div class="card"><h3>最近录入</h3><p class="text-light">视频: '+esc(latest.title)+'</p><p class="text-light">日期: '+fd(latest.recordedAt)+'</p>';
    h+='<div style="margin-top:12px"><span class="badge badge-accent">点赞: '+fn(latest.likes||0)+'</span> <span class="badge badge-accent">转发: '+fn(latest.shares||0)+'</span>';
    h+='<span class="badge badge-accent">评论: '+fn(latest.comments||0)+'</span> <span class="badge badge-accent">完播: '+(latest.completionRate||"-")+'%</span></div></div>';
    if(hasCompare){
      h+='<div class="card"><h3>与上次对比</h3><div class="grid-4">';
      h+=compareBar("点赞",prev.likes||0,latest.likes||0);
      h+=compareBar("转发",prev.shares||0,latest.shares||0);
      h+=compareBar("评论",prev.comments||0,latest.comments||0);
      h+=compareBar("完播率",prev.completionRate||0,latest.completionRate||0);
      h+='</div></div>';
    }
  }
  h+='</div>';
  h+='<div class="card"><h3>雷达图</h3><div id="radarChart" style="text-align:center;padding:20px"></div>';
  if(hasCompare)h+='<div style="text-align:center;margin-top:8px"><span style="color:#8B9D83">&#9632;</span> 本次 <span style="color:#B08E8E">---</span> 上次</div>';
  h+='</div>';
  if(items.length>0){
    h+='<div class="card"><h3>历史数据</h3><div class="list">';
    items.slice().reverse().forEach(function(d){
      h+='<div style="display:flex;justify-content:space-between;align-items:center;padding:8px 0;border-bottom:1px solid var(--border)">';
      h+='<div><strong>'+esc(d.title)+'</strong> <span class="time">'+fd(d.recordedAt)+'</span></div>';
      h+='<div><span class="badge badge-accent">赞 '+fn(d.likes||0)+'</span> <span class="badge badge-accent">评 '+fn(d.comments||0)+'</span></div>';
      h+='<button class="btn-sm btn-danger" onclick="delRevData(\''+d.id+'\')">删除</button></div>';
    });
    h+='</div></div>';
  }
  h+='</div>';
  setTimeout(function(){drawRC("radarChart",items)},50);
  return h;
}
function compareBar(label,prevVal,latestVal){
  var pct=prevVal>0?((latestVal-prevVal)/prevVal*100).toFixed(0):0;
  var chg=pct>=0?"\u2191":"\u2193";
  var col=pct>=0?"var(--success)":"var(--danger)";
  return '<div><label>'+label+'</label><p style="font-size:16px;font-weight:700">'+latestVal+'</p><p style="font-size:11px;color:'+col+'">'+chg+' '+Math.abs(pct)+'%</p></div>';
}
function openRevM(ed,editId){
  var d=ed?store.videoData.find(function(x){return x.id===editId}):{title:"",plays:0,likes:0,shares:0,comments:0,favorites:0,completionRate:0,skipRate3s:0};
  var ed=!!editId;
  var body='<div class="form-group"><label>视频标题 *</label><input id="mf_t" class="input" value="'+esc(d.title)+'"></div>';
  body+='<div class="form-group"><label>记录日期</label><input type="date" id="mf_rd" class="input" value="'+(d.recordedAt?d.recordedAt.split("T")[0]:'")+'"></div>';
  body+='<div class="grid-4">';
  DF.forEach(function(f){body+='<div><label>'+f.l+'</label><input id="mf_'+f.k+'" class="input" type="number" value="'+esc(d[f.k])+'" placeholder="0"></div>'});
  body+='</div><div class="form-group"><label>复盘笔记</label><textarea id="mf_nb" class="input" rows="3" placeholder="亮点、不足、改进方向"></textarea></div>';
  openM(ed?"编辑复盘数据":"录入复盘数据",body,"saveRevData("+(ed?"'"+editId+"'":"")+")",editId);
}
function saveRevData(editId){
  var d={title:document.getElementById("mf_t").value,recordedAt:document.getElementById("mf_rd").value||new Date().toISOString(),plays:+(document.getElementById("mf_plays").value||0),likes:+(document.getElementById("mf_likes").value||0),shares:+(document.getElementById("mf_shares").value||0),comments:+(document.getElementById("mf_comments").value||0),favorites:+(document.getElementById("mf_favorites").value||0),completionRate:+(document.getElementById("mf_completionRate").value||0),skipRate3s:+(document.getElementById("mf_skipRate3s").value||0),notes:document.getElementById("mf_nb").value};
  if(!d.title.trim()){alert("请输入标题");return}
  if(editId){var idx=store.videoData.findIndex(function(x){return x.id===editId});if(idx>=0){Object.assign(store.videoData[idx],d);store.saveAll()}}else{store.addVideoData(d)}
  closeM();renderMain();
}
function delRevData(id){if(confirm("确定删除？")){store.videoData=store.videoData.filter(function(x){return x.id!==id});store.saveAll();renderMain()}}function rTrend(){
  var items=store.trending;
  var h='<div class="page"><div class="page-header" style="display:flex;justify-content:space-between;align-items:center"><h1 class="page-title">\ud83d\udd25 爆款观察</h1><button class="btn btn-primary" onclick="openTrM()">+ 记录爆款</button></div>';
  h+='<div class="list">';
  if(items.length===0){
    h+='<div class="empty card">暂无爆款记录，点击按钮记录你观察到的爆款内容</div>';
  } else {
    items.forEach(function(t){
      h+='<div class="card"><div class="flex-between"><h3>'+esc(t.title)+'</h3><div>';
      h+='<button class="btn-sm" onclick="openTrM(null,\''+t.id+'\')">编辑</button>';
      h+='<button class="btn-sm btn-danger" onclick="delTr(\''+t.id+'\')">删除</button></div></div>';
      h+='<p class="text-light">点赞: '+fn(t.likes||0)+' | 封面特点: '+esc(t.coverFeature||"-")+'</p>';
      h+='<p class="text-light">开头钩子: '+esc(t.openingHook||"-")+'</p>';
      h+='<p class="text-light">可学习: '+esc(t.learnings||"-")+'</p>';
      if(t.url)h+='<a href="'+esc(t.url)+'" target="_blank" class="text-link">\ud83d\udd17 查看原视频</a>';
      h+='</div>';
    });
  }
  h+='</div></div>';
  return h;
}
function openTrM(ed,editId){
  var d=ed?store.trending.find(function(x){return x.id===editId}):{title:"",url:"",likes:0,plays:0,coverFeature:"",strengths:"",openingHook:"",learnings:""};
  var ed=!!editId;
  var body='<div class="form-group"><label>视频标题 *</label><input id="mf_t" class="input" value="'+esc(d.title)+'"></div>';
  body+='<div class="form-group"><label>视频链接</label><input id="mf_url" class="input" value="'+esc(d.url)+'" placeholder="https://"></div>';
  body+='<div class="form-row"><div class="form-group"><label>点赞量</label><input id="mf_likes" class="input" type="number" value="'+esc(d.likes)+'"></div>';
  body+='<div class="form-group"><label>播放量</label><input id="mf_plays" class="input" type="number" value="'+esc(d.plays||0)+'"></div></div>';
  body+='<div class="form-group"><label>封面特点</label><textarea id="mf_cf" class="input" rows="2">'+esc(d.coverFeature)+'</textarea></div>';
  body+='<div class="form-group"><label>内容优点</label><textarea id="mf_st" class="input" rows="2">'+esc(d.strengths)+'</textarea></div>';
  body+='<div class="form-group"><label>开头钩子</label><textarea id="mf_oh" class="input" rows="2">'+esc(d.openingHook)+'</textarea></div>';
  body+='<div class="form-group"><label>可学习部分</label><textarea id="mf_lr" class="input" rows="2">'+esc(d.learnings)+'</textarea></div>';
  openM(ed?"编辑爆款记录":"记录爆款内容",body,"saveTr("+(ed?"'"+editId+"'":"")+")",editId);
}
function saveTr(editId){
  var d={title:document.getElementById("mf_t").value,url:document.getElementById("mf_url").value,likes:+(document.getElementById("mf_likes").value||0),plays:+(document.getElementById("mf_plays").value||0),coverFeature:document.getElementById("mf_cf").value,strengths:document.getElementById("mf_st").value,openingHook:document.getElementById("mf_oh").value,learnings:document.getElementById("mf_lr").value};
  if(!d.title.trim()){alert("请输入标题");return}
  if(editId)store.updateTrending(editId,d);else store.addTrending(d);
  closeM();
}
function delTr(id){if(confirm("确定删除？")){store.delTrending(id);renderMain()}}function rKanban(){
  var statuses=["idea","scripting","ready","published","reviewed"];
  var labels=["灵感","脚本中","待拍摄","已发布","已复盘"];
  var cardsByStatus={};
  statuses.forEach(function(s){cardsByStatus[s]=[]});
  store.scripts.forEach(function(s){if(cardsByStatus[s.status])cardsByStatus[s.status].push(s)});
  var h='<div class="page"><h1 class="page-title">\ud83d\udccb 看板视图</h1><p class="page-sub">拖拽卡片调整状态</p><div class="kanban-board">';
  statuses.forEach(function(s,i){
    h+='<div class="kanban-column"><div class="kanban-header" style="border-color:'+SC[s]+'">'+labels[i]+' ('+cardsByStatus[s].length+')</div>';
    h+='<div class="kanban-cards" data-status="'+s+'" ondragover="event.preventDefault()" ondrop="hDrop(event,\''+s+'\')">';
    cardsByStatus[s].forEach(function(card){
      h+='<div class="kanban-card" draggable="true" ondragstart="hDragStart(event,\''+card.id+'\')" data-id="'+card.id+'">';
      h+='<div class="kanban-card-type">'+(TM[card.templateType]||"\ud83d\udccd")+'</div>';
      h+='<h4>'+esc(card.title)+'</h4><p class="text-light">'+(PM[card.platform]||"")+'</p></div>';
    });
    h+='</div></div>';
  });
  h+='</div></div>';
  return h;
}
function hDragStart(e,id){e.dataTransfer.setData("text/plain",id)}
function hDrop(e,status){
  var id=e.dataTransfer.getData("text/plain");
  var s=store.scripts.find(function(x){return x.id===id});
  if(s){s.status=status;s.updatedAt=new Date().toISOString();store.saveAll();renderMain()}
}
function bindEvents(){}
function init(){
  var hash=window.location.hash.slice(1);
  if(hash&&TABS.find(function(t){return t.id===hash}))curTab=hash;
  renderNav();
  renderMain();
  window.addEventListener("hashchange",function(){var h=window.location.hash.slice(1);if(h)switchTab(h)});
}
init();