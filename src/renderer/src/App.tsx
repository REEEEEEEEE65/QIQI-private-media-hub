import {useEffect,useMemo,useRef,useState} from "react";
import {Home,Images,BookOpen,Library,Heart,Settings,Search,Plus,FolderOpen,Import,Tag,Sparkles,ChevronRight,Play,FileText,Grid2X2,X} from "lucide-react";
type Page="home"|"media"|"fanfics"|"comics"|"favorites"|"collections"|"tags"|"settings";
type Media=MediaEntry&{tags:string[];favorite:boolean};
const tagsDefault=["Art","Character","Video","Read later"];
const nav=[{id:"home",label:"Home",icon:Home},{id:"media",label:"Hentai / R34",icon:Images},{id:"fanfics",label:"Fanfics",icon:BookOpen},{id:"comics",label:"Manga / Comics",icon:Library},{id:"favorites",label:"Favorites",icon:Heart},{id:"collections",label:"Collections",icon:Grid2X2},{id:"tags",label:"Tags",icon:Tag},{id:"settings",label:"Settings",icon:Settings}] as const;
export default function App(){
 const [page,setPage]=useState<Page>("home"),[items,setItems]=useState<Media[]>([]),[tags,setTags]=useState(tagsDefault),[query,setQuery]=useState(""),[activeTag,setActiveTag]=useState(""),[notice,setNotice]=useState("Your private library is ready."),[showPin,setShowPin]=useState(false),[newTag,setNewTag]=useState("");
 const loaded = useRef(false);
 useEffect(() => {
   let alive = true;
   window.qiqi.loadState().then(state => {
     if (!alive) return;
     setItems(state.items as Media[]);
     setTags(state.tags.length ? state.tags : tagsDefault);
     loaded.current = true;
     setNotice("Library loaded from this device.");
   }).catch(() => { loaded.current = true; setNotice("Could not load saved library state."); });
   return () => { alive = false; };
 }, []);
 useEffect(() => {
   if (!loaded.current) return;
   const state: LibraryState = { items: items.map(({id,name,path,type,source,tags,favorite}) => ({id,name,path,type,source,tags,favorite})), tags };
   window.qiqi.saveState(state).catch(() => setNotice("Could not save library changes."));
 }, [items,tags]);
 const add=(entries:MediaEntry[])=>{setItems(old=>[...old,...entries.filter(e=>!old.some(x=>x.path===e.path)).map(e=>({...e,tags:[],favorite:false}))]);setNotice(`${entries.length} file(s) added.`);};
 const pick=async(mode:"pickFiles"|"pickFolder"|"importFiles")=>{try{add(await window.qiqi[mode]());}catch{setNotice("Could not access selected files.");}};
 const filtered=useMemo(()=>items.filter(x=>(page==="fanfics"?x.type==="epub":page==="comics"?x.type==="comic":page==="favorites"?x.favorite:page==="media"?["image","gif","video"].includes(x.type):true)&&(!query||x.name.toLowerCase().includes(query.toLowerCase()))&&(!activeTag||x.tags.includes(activeTag))),[items,page,query,activeTag]);
 return <div className="shell"><aside className="sidebar"><div className="logo">QiQi<span>♡</span></div><div className="sublogo">PRIVATE MEDIA HUB</div><nav>{nav.map(n=>{const I=n.icon;return <button key={n.id} className={page===n.id?"active":""} onClick={()=>{setPage(n.id);setActiveTag("");}}><I size={18}/>{n.label}</button>;})}</nav><div className="side-foot">● LOCAL LIBRARY<small>Version 0.1 · Preview</small></div></aside>
 <main><header><span>QI QI　/　{page.toUpperCase()}</span><label><Search size={15}/><input placeholder="Search your library..." value={query} onChange={e=>setQuery(e.target.value)}/></label><button className="outline" onClick={()=>setShowPin(true)}><Settings size={16}/></button></header>
 {page==="home"?<section className="home"><div className="eyebrow"><Sparkles size={14}/> YOUR PRIVATE SPACE</div><h1>Welcome back <em>♡</em></h1><p>What are we in the mood for today?</p><div className="categories"><button onClick={()=>setPage("media")}><div className="art">▧</div><b>HENTAI / R34</b><small>IMAGES · GIFS · VIDEOS</small><ChevronRight/></button><button onClick={()=>setPage("fanfics")}><div className="art books">▤</div><b>FANFICS</b><small>EPUB LIBRARY</small><ChevronRight/></button><button onClick={()=>setPage("comics")}><div className="art comic">▦</div><b>MANGA / WEBCOMICS</b><small>CBZ · CBR · COLLECTIONS</small><ChevronRight/></button></div><div className="quick">{["favorites","collections","tags","media"].map((p,i)=><button onClick={()=>setPage(p as Page)}>{[<Heart size={15}/>,<Grid2X2 size={15}/>,<Tag size={15}/>,<FolderOpen size={15}/>][i]} {p[0].toUpperCase()+p.slice(1)}</button>)}</div><div className="qiqi"><div className="avatar">Q</div><div className="bubble"><b>QiQi</b><br/>Back again? Make yourself comfortable. ♡</div></div></section>:
 <section className="library"><div className="heading"><div><div className="eyebrow">YOUR COLLECTION</div><h1>{nav.find(n=>n.id===page)?.label}</h1><p>Manage your private library.</p></div><div className="actions"><button className="outline" onClick={()=>pick("pickFolder")}><FolderOpen size={16}/> Link folder</button><button className="primary" onClick={()=>pick("importFiles")}><Import size={16}/> Import files</button></div></div>
 {page==="tags"&&<div className="tagbox"><input value={newTag} onChange={e=>setNewTag(e.target.value)} placeholder="New tag name"/><button className="primary" onClick={()=>{if(newTag.trim()&&!tags.includes(newTag.trim()))setTags([...tags,newTag.trim()]);setNewTag("");}}><Plus size={15}/> Add tag</button><div className="taglist">{tags.map(t=><button key={t} onClick={()=>setActiveTag(activeTag===t?"":t)} className={activeTag===t?"chosen":""}>#{t}</button>)}</div></div>}
 {page!=="tags"&&<div className="filters"><span>{filtered.length} ITEMS</span>{tags.map(t=><button key={t} className={activeTag===t?"chosen":""} onClick={()=>setActiveTag(activeTag===t?"":t)}>#{t}</button>)}</div>}
 {page==="collections"?<div className="empty"><Grid2X2/><h3>Your collections</h3><p>Collection management is planned for the next iteration.</p></div>:filtered.length===0?<div className="empty"><FolderOpen size={32}/><h3>Your library is waiting</h3><p>Import files or link a folder to see your media here.</p><div className="actions"><button className="outline" onClick={()=>pick("pickFolder")}>Link folder</button><button className="primary" onClick={()=>pick("importFiles")}>Import files</button></div></div>:<div className="grid">{filtered.map(item=><article key={item.id}><div className="preview" onClick={()=>void window.qiqi.openPath(item.path)}>{item.type==="image"||item.type==="gif"?<img src={`file://${item.path.replace(/\\/g,"/")}`}/>:<div className="file"><Play/><small>{item.type.toUpperCase()}</small></div>}</div><div className="meta"><span title={item.name}>{item.name}</span><button onClick={()=>setItems(old=>old.map(x=>x.id===item.id?{...x,favorite:!x.favorite}:x))} className={item.favorite?"liked":""}><Heart size={16}/></button></div><div className="tile-tags">{item.tags.map(t=><span key={t}>#{t}</span>)}<select value="" onChange={e=>setItems(old=>old.map(x=>x.id===item.id?{...x,tags:x.tags.includes(e.target.value)?x.tags:[...x.tags,e.target.value]}:x))}><option value="" disabled>+ tag</option>{tags.map(t=><option key={t}>{t}</option>)}</select></div></article>)}</div>}
 {page==="settings"&&<div className="empty"><Settings/><h3>Settings</h3><p>Imported files are copied into the app data folder. Linked files remain at their original paths.</p><p className="warning">Security reminder: this preview does not encrypt media.</p></div>}</section>}
 <footer><span>● {notice}</span><span>{items.length} LIBRARY ITEMS · LOCAL</span></footer></main>
 {showPin&&<div className="modal"><div><button className="x" onClick={()=>setShowPin(false)}><X/></button><div className="logo">QiQi♡</div><h2>Private access</h2><p>PIN protection is not active in this preview.</p><button className="primary" onClick={()=>setShowPin(false)}>Continue preview</button></div></div>}</div>;
}
