import { useEffect, useMemo, useRef, useState } from "react";
import {
  Home, Images, BookOpen, Library, Heart, Settings, Search, Plus, FolderOpen,
  Import, Tag, Sparkles, ChevronRight, Play, FileText, Grid2X2, X, SlidersHorizontal,
  MoreHorizontal, Trash2, ArrowLeft, ArrowRight, MonitorPlay, Clock3, Check, Upload
} from "lucide-react";

type Page = "home"|"media"|"fanfics"|"comics"|"favorites"|"collections"|"tags"|"settings";
type Item = QiQiItem;
type Collection = {id:string;name:string;itemIds:string[]};
const initialTags = ["Art","Character","Video","Read later"];
const nav = [
  {id:"home",label:"Home",icon:Home},{id:"media",label:"Hentai / R34",icon:Images},
  {id:"fanfics",label:"Fanfics",icon:BookOpen},{id:"comics",label:"Manga / Comics",icon:Library},
  {id:"favorites",label:"Favorites",icon:Heart},{id:"collections",label:"Collections",icon:Grid2X2},
  {id:"tags",label:"Tags",icon:Tag},{id:"settings",label:"Settings",icon:Settings}
] as const;

function formatDate(value:number) {
  return new Intl.DateTimeFormat("de-DE",{day:"2-digit",month:"2-digit",year:"numeric"}).format(new Date(value));
}
function isVisual(item:Item) { return item.type==="image"||item.type==="gif"||item.type==="video"; }
function fileUrl(path:string) { return `file:///${path.replace(/\\/g,"/").replace(/#/g,"%23").replace(/\?/g,"%3F")}`; }

export default function App() {
  const [page,setPage]=useState<Page>("home");
  const [items,setItems]=useState<Item[]>([]);
  const [tags,setTags]=useState<string[]>(initialTags);
  const [collections,setCollections]=useState<Collection[]>([]);
  const [query,setQuery]=useState("");
  const [activeTag,setActiveTag]=useState("");
  const [notice,setNotice]=useState("Deine Bibliothek ist bereit.");
  const [busy,setBusy]=useState(false);
  const [selected,setSelected]=useState<Item|null>(null);
  const [newTag,setNewTag]=useState("");
  const [newCollection,setNewCollection]=useState("");
  const [collectionTarget,setCollectionTarget]=useState("");
  const [filter,setFilter]=useState<"all"|"image"|"gif"|"video">("all");
  const [sort,setSort]=useState<"newest"|"name"|"oldest">("newest");
  const [showSettings,setShowSettings]=useState(false);
  const loaded=useRef(false);
  const saveTimer=useRef<ReturnType<typeof setTimeout>|null>(null);

  useEffect(()=>{
    let active=true;
    window.qiqi.load().then(state=>{
      if(!active)return;
      setItems(state.items);setTags(state.tags.length?state.tags:initialTags);setCollections(state.collections||[]);
      loaded.current=true;setNotice(`${state.items.length} Medien geladen.`);
    }).catch(()=>{loaded.current=true;setNotice("Bibliothek konnte nicht geladen werden.");});
    return ()=>{active=false;};
  },[]);

  useEffect(()=>{
    if(!loaded.current)return;
    if(saveTimer.current)clearTimeout(saveTimer.current);
    saveTimer.current=setTimeout(()=>{
      window.qiqi.save({items,tags,collections}).then(()=>setNotice("Änderungen gespeichert.")).catch(()=>setNotice("Speichern fehlgeschlagen."));
    },350);
    return ()=>{if(saveTimer.current)clearTimeout(saveTimer.current);};
  },[items,tags,collections]);

  const addItems=(incoming:Item[])=>{
    let added=0;
    setItems(old=>{
      const paths=new Set(old.map(x=>x.path.toLowerCase()));
      const next=[...old];
      for(const item of incoming){if(paths.has(item.path.toLowerCase()))continue;paths.add(item.path.toLowerCase());next.push(item);added++;}
      return next;
    });
    setNotice(added?`${added} neue Datei(en) hinzugefügt.`:"Keine neuen Dateien gefunden.");
  };
  const runPicker=async(mode:"chooseFiles"|"chooseFolder"|"importFiles")=>{
    setBusy(true);
    try{const result=await window.qiqi[mode]();addItems(result);}
    catch(error){setNotice(`Aktion fehlgeschlagen: ${String(error)}`);}
    finally{setBusy(false);}
  };
  const toggleFavorite=(id:string)=>setItems(old=>old.map(x=>x.id===id?{...x,favorite:!x.favorite}:x));
  const toggleTag=(id:string,tag:string)=>setItems(old=>old.map(x=>x.id===id?{...x,tags:x.tags.includes(tag)?x.tags.filter(t=>t!==tag):[...x.tags,tag]}:x));
  const removeItem=(id:string)=>{setItems(old=>old.filter(x=>x.id!==id));setCollections(old=>old.map(c=>({...c,itemIds:c.itemIds.filter(x=>x!==id)})));setSelected(null);};
  const visible=useMemo(()=>{
    let list=items.filter(item=>{
      if(page==="fanfics"&&item.type!=="epub")return false;
      if(page==="comics"&&item.type!=="comic")return false;
      if(page==="favorites"&&!item.favorite)return false;
      if(page==="media"&&!isVisual(item))return false;
      if(page==="collections"&&collectionTarget&&!collections.find(c=>c.id===collectionTarget)?.itemIds.includes(item.id))return false;
      if(query&&!item.name.toLocaleLowerCase().includes(query.toLocaleLowerCase()))return false;
      if(activeTag&&!item.tags.includes(activeTag))return false;
      if(filter!=="all"&&item.type!==filter)return false;
      return true;
    });
    if(sort==="name")list=[...list].sort((a,b)=>a.name.localeCompare(b.name));
    if(sort==="newest")list=[...list].sort((a,b)=>b.addedAt-a.addedAt);
    if(sort==="oldest")list=[...list].sort((a,b)=>a.addedAt-b.addedAt);
    return list;
  },[items,page,query,activeTag,filter,sort,collectionTarget,collections]);

  const currentTitle=page==="collections"&&collectionTarget?collections.find(c=>c.id===collectionTarget)?.name:"";
  const addCollection=()=>{
    const name=newCollection.trim();if(!name)return;
    setCollections(old=>[...old,{id:crypto.randomUUID(),name,itemIds:[]}]);setNewCollection("");
    setNotice(`Collection „${name}“ erstellt.`);
  };
  const toggleCollectionItem=(collectionId:string,itemId:string)=>{
    setCollections(old=>old.map(c=>c.id===collectionId?{...c,itemIds:c.itemIds.includes(itemId)?c.itemIds.filter(x=>x!==itemId):[...c.itemIds,itemId]}:c));
  };
  const pageItems=page==="fanfics"?"EPUB-Dateien und deine Lesesammlung.":page==="comics"?"Manga, CBZ und Webcomics an einem Ort.":page==="favorites"?"Deine gespeicherten Favoriten.":page==="media"?"Bilder, GIFs und Videos in deiner Bibliothek.":"Organisiere deine private Sammlung.";

  return <div className="app-shell">
    <aside className="sidebar">
      <div className="brand"><div className="brand-symbol">Q<span>♡</span></div><div className="brand-copy">QiQi<small>PRIVATE MEDIA HUB</small></div></div>
      <div className="nav-caption">LIBRARY</div>
      <nav className="nav-list">{nav.map(n=>{const Icon=n.icon;return <button key={n.id} className={`nav-item ${page===n.id?"active":""}`} onClick={()=>{setPage(n.id);setActiveTag("");setCollectionTarget("");}}><Icon size={17}/><span>{n.label}</span>{n.id==="media"&&items.filter(isVisual).length>0&&<small>{items.filter(isVisual).length}</small>}</button>;})}</nav>
      <div className="sidebar-spacer"/>
      <div className="sidebar-quote"><span>♡</span><p>A little space<br/>just for you.</p><small>QI QI · YOUR COMPANION</small></div>
      <div className="profile"><div className="profile-avatar">Q</div><div><b>Private Library</b><small>Local collection</small></div><button onClick={()=>setShowSettings(true)} aria-label="Settings"><MoreHorizontal size={17}/></button></div>
    </aside>

    <main className="main">
      <header className="topbar">
        <div className="breadcrumb"><span>QI QI</span><i>/</i>{page.toUpperCase()}</div>
        <div className="topbar-actions"><label className="searchbox"><Search size={16}/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Search your library"/><kbd>Ctrl K</kbd></label><button className="round-btn" onClick={()=>setShowSettings(true)} aria-label="Settings"><Settings size={17}/></button></div>
      </header>

      {page==="home"?<section className="home-page">
        <div className="home-intro"><div className="eyebrow"><Sparkles size={13}/> YOUR PRIVATE SPACE</div><h1>Welcome back<span> ♡</span></h1><p>Your collection, your little world. What would you like to explore?</p></div>
        <div className="hero-strip"><div className="hero-copy"><span className="hero-kicker">A PRIVATE LITTLE UNIVERSE</span><h2>Everything you love,<br/><em>in one place.</em></h2><p>Keep your stories, art and favorite worlds close.</p><button className="hero-button" onClick={()=>setPage("media")}>Explore library <ArrowRight size={15}/></button></div><div className="hero-orb orb-one"/><div className="hero-orb orb-two"/><div className="hero-decoration">Q<span>♡</span></div></div>
        <div className="section-head"><div><span className="section-kicker">YOUR LIBRARIES</span><h2>Choose your mood</h2></div><span className="section-count">{items.length} ITEMS IN LIBRARY</span></div>
        <div className="category-grid">
          <button className="category-card" onClick={()=>setPage("media")}><div className="category-art art-gallery"><Images size={31}/><span className="art-glow"/></div><div className="category-info"><div><b>Hentai / R34</b><small>Images · GIFs · Videos</small></div><span className="category-count">{items.filter(isVisual).length.toString().padStart(2,"0")}</span></div><ChevronRight className="category-arrow" size={17}/></button>
          <button className="category-card" onClick={()=>setPage("fanfics")}><div className="category-art art-books"><BookOpen size={31}/><span className="art-glow"/></div><div className="category-info"><div><b>Fanfics</b><small>EPUB reading shelf</small></div><span className="category-count">{items.filter(x=>x.type==="epub").length.toString().padStart(2,"0")}</span></div><ChevronRight className="category-arrow" size={17}/></button>
          <button className="category-card" onClick={()=>setPage("comics")}><div className="category-art art-comics"><Library size={31}/><span className="art-glow"/></div><div className="category-info"><div><b>Manga / Webcomics</b><small>CBZ · CBR · Collections</small></div><span className="category-count">{items.filter(x=>x.type==="comic").length.toString().padStart(2,"0")}</span></div><ChevronRight className="category-arrow" size={17}/></button>
        </div>
        <div className="home-bottom"><div className="recent-panel"><div className="section-head compact"><div><span className="section-kicker">FRESHLY ADDED</span><h2>Recently in your library</h2></div><button className="text-button" onClick={()=>setPage("media")}>View all <ArrowRight size={14}/></button></div>
          {items.length===0?<div className="recent-empty"><FolderOpen size={20}/><span>Your library is waiting for its first addition.</span><button onClick={()=>runPicker("importFiles")}>Import files</button></div>:<div className="recent-list">{[...items].sort((a,b)=>b.addedAt-a.addedAt).slice(0,4).map(item=><button key={item.id} className="recent-item" onClick={()=>setSelected(item)}><span className="recent-icon">{item.type==="video"?<Play size={14}/>:item.type==="epub"?<BookOpen size={14}/>:item.type==="comic"?<Library size={14}/>:<Images size={14}/>}</span><span className="recent-name">{item.name}</span><small>{formatDate(item.addedAt)}</small></button>)}</div>}
        </div><div className="companion-card"><div className="companion-glow"/><div className="companion-letter">Q</div><div><span className="section-kicker">A LITTLE COMPANY</span><h3>QiQi is here.</h3><p>Take your time. Make yourself at home.</p></div><span className="companion-heart">♡</span></div></div>
      </section>:<section className="library-page">
        <div className="page-heading"><div><div className="eyebrow left"><span/> YOUR COLLECTION</div><h1>{currentTitle||nav.find(n=>n.id===page)?.label}</h1><p>{pageItems}</p></div><div className="heading-actions"><button className="secondary-button" disabled={busy} onClick={()=>runPicker("chooseFolder")}><FolderOpen size={15}/> Link folder</button><button className="primary-button" disabled={busy} onClick={()=>runPicker("importFiles")}><Upload size={15}/> Import files</button></div></div>
        {page==="tags"&&<div className="management-panel"><div className="panel-title"><div><span className="section-kicker">ORGANIZATION</span><h2>Your tags</h2></div><div className="inline-create"><input value={newTag} onChange={e=>setNewTag(e.target.value)} onKeyDown={e=>{if(e.key==="Enter"&&newTag.trim()&&!tags.includes(newTag.trim())){setTags(old=>[...old,newTag.trim()]);setNewTag("");}}} placeholder="Create a tag"/><button className="primary-button" onClick={()=>{if(newTag.trim()&&!tags.includes(newTag.trim()))setTags(old=>[...old,newTag.trim()]);setNewTag("");}}><Plus size={14}/> Add tag</button></div></div><div className="tag-cloud">{tags.map(tag=><button key={tag} className={`tag-chip ${activeTag===tag?"selected":""}`} onClick={()=>setActiveTag(activeTag===tag?"":tag)}>#{tag}<span>{items.filter(x=>x.tags.includes(tag)).length}</span><i onClick={e=>{e.stopPropagation();setTags(old=>old.filter(t=>t!==tag));setItems(old=>old.map(x=>({...x,tags:x.tags.filter(t=>t!==tag)})));}}>×</i></button>)}</div></div>}
        {page==="collections"&&<div className="management-panel"><div className="panel-title"><div><span className="section-kicker">CURATED SHELVES</span><h2>Your collections</h2></div><div className="inline-create"><input value={newCollection} onChange={e=>setNewCollection(e.target.value)} onKeyDown={e=>{if(e.key==="Enter")addCollection();}} placeholder="New collection"/><button className="primary-button" onClick={addCollection}><Plus size={14}/> Create</button></div></div><div className="collection-grid">{collections.map(c=><div key={c.id} className={`collection-tile ${collectionTarget===c.id?"selected":""}`}><button className="collection-open" onClick={()=>setCollectionTarget(collectionTarget===c.id?"":c.id)}><Grid2X2 size={20}/><b>{c.name}</b><small>{c.itemIds.length} items</small></button><button className="collection-delete" aria-label={`Delete ${c.name}`} onClick={()=>{setCollections(old=>old.filter(x=>x.id!==c.id));if(collectionTarget===c.id)setCollectionTarget("");}}><Trash2 size={14}/></button></div>)}</div></div>}
        {page!=="tags"&&page!=="collections"&&<div className="toolbar"><div className="toolbar-left"><span className="result-count">{visible.length} ITEMS</span>{page==="media"&&<div className="segmented">{(["all","image","gif","video"] as const).map(f=><button key={f} className={filter===f?"active":""} onClick={()=>setFilter(f)}>{f==="all"?"All":f==="image"?"Images":f==="gif"?"GIFs":"Videos"}</button>)}</div>}{tags.length>0&&<select className="filter-select" value={activeTag} onChange={e=>setActiveTag(e.target.value)}><option value="">All tags</option>{tags.map(t=><option key={t} value={t}>{t}</option>)}</select>}</div><label className="sort-select"><SlidersHorizontal size={14}/><select value={sort} onChange={e=>setSort(e.target.value as typeof sort)}><option value="newest">Newest first</option><option value="oldest">Oldest first</option><option value="name">Name A–Z</option></select></label></div>}
        {(page==="tags"&&!activeTag)||(page==="collections"&&!collectionTarget)?<div className="helper-note"><Sparkles size={15}/>{page==="tags"?"Select a tag above to filter the library.":"Choose a collection to view its items. Add items from each media card."}</div>:visible.length===0?<div className="empty-library"><div className="empty-icon"><FolderOpen size={28}/></div><h2>{items.length===0?"Your library is waiting.":"No matching media found."}</h2><p>{items.length===0?"Import files or link an existing folder to begin building your collection.":"Try another search or remove one of the active filters."}</p>{items.length===0&&<div className="empty-actions"><button className="secondary-button" onClick={()=>runPicker("chooseFolder")}><FolderOpen size={15}/> Link folder</button><button className="primary-button" onClick={()=>runPicker("importFiles")}><Upload size={15}/> Import files</button></div>}</div>:<div className="media-grid">{visible.map(item=><article key={item.id} className="media-card"><button className="media-thumb" onClick={()=>setSelected(item)}>{item.type==="image"||item.type==="gif"?<img src={fileUrl(item.path)} alt={item.name}/>:item.type==="video"?<div className="type-placeholder video"><Play size={27}/><span>VIDEO</span></div>:item.type==="epub"?<div className="type-placeholder book"><BookOpen size={27}/><span>EPUB</span></div>:item.type==="comic"?<div className="type-placeholder comic"><Library size={27}/><span>COMIC</span></div>:<div className="type-placeholder"><FileText size={27}/></div>}<span className="thumb-open">Open <ArrowRight size={13}/></span></button><div className="media-card-info"><div className="media-name" title={item.name}>{item.name}</div><div className="media-card-actions"><button className={item.favorite?"favorite active": "favorite"} onClick={()=>toggleFavorite(item.id)} aria-label="Toggle favorite"><Heart size={16}/></button><button className="more-action" onClick={()=>setSelected(item)} aria-label="Open details"><MoreHorizontal size={17}/></button></div></div><div className="media-card-foot"><span>{item.type.toUpperCase()}</span><select aria-label={`Add ${item.name} to collection`} value={collections.find(c=>c.itemIds.includes(item.id))?.id||""} onChange={e=>{const next=e.target.value;setCollections(old=>old.map(c=>({...c,itemIds:c.id===next?(c.itemIds.includes(item.id)?c.itemIds:[...c.itemIds,item.id]):c.itemIds.filter(id=>id!==item.id)})));}}><option value="">+ Collection</option>{collections.map(c=><option key={c.id} value={c.id}>{c.name}</option>)}</select></div><div className="card-tag-row">{item.tags.slice(0,2).map(t=><span key={t}>#{t}</span>)}{item.tags.length>2&&<span>+{item.tags.length-2}</span>}</div></article>)}</div>}
      </section>}
      <footer className="statusbar"><span><i className="status-dot"/> {notice}</span><span>{items.length} ITEMS · LOCAL LIBRARY</span></footer>
    </main>

    {selected&&<div className="viewer-backdrop" onMouseDown={e=>{if(e.target===e.currentTarget)setSelected(null);}}><div className="viewer"><div className="viewer-top"><div><span className="section-kicker">MEDIA DETAILS</span><h2 title={selected.name}>{selected.name}</h2></div><button className="close-button" onClick={()=>setSelected(null)}><X size={19}/></button></div><div className="viewer-content">{selected.type==="image"||selected.type==="gif"?<img src={fileUrl(selected.path)} alt={selected.name}/>:selected.type==="video"?<video src={fileUrl(selected.path)} controls autoPlay loop/>:<div className="document-preview">{selected.type==="epub"?<BookOpen size={42}/>:<Library size={42}/>}<h3>{selected.type==="epub"?"EPUB file":"Comic archive"}</h3><p>The integrated reader is planned for a later milestone.</p><button className="secondary-button" onClick={()=>void window.qiqi.openPath(selected.path)}>Open with Windows</button></div>}</div><div className="viewer-bottom"><div className="viewer-tags"><b>Tags</b>{tags.map(t=><button key={t} className={selected.tags.includes(t)?"selected":""} onClick={()=>{toggleTag(selected.id,t);setSelected(old=>old?{...old,tags:old.tags.includes(t)?old.tags.filter(x=>x!==t):[...old.tags,t]}:null);}}>#{t}</button>)}</div><div className="viewer-actions"><button className={selected.favorite?"favorite active":"favorite"} onClick={()=>{toggleFavorite(selected.id);setSelected(old=>old?{...old,favorite:!old.favorite}:null);}}><Heart size={16}/> Favorite</button><button className="danger-button" onClick={()=>removeItem(selected.id)}><Trash2 size={15}/> Remove</button></div></div></div></div>}

    {showSettings&&<div className="viewer-backdrop" onMouseDown={e=>{if(e.target===e.currentTarget)setShowSettings(false);}}><div className="settings-modal"><div className="viewer-top"><div><span className="section-kicker">PREFERENCES</span><h2>Settings</h2></div><button className="close-button" onClick={()=>setShowSettings(false)}><X size={19}/></button></div><div className="settings-content"><div><b>Library storage</b><p>Imported files are copied into the app's local data folder. Linked files stay at their original locations.</p></div><div><b>Privacy status</b><p className="warning-text">This preview does not encrypt media. The future vault will add authenticated encryption and key recovery.</p></div><div><b>Library overview</b><p>{items.length} files · {tags.length} tags · {collections.length} collections</p></div></div><button className="primary-button full" onClick={()=>setShowSettings(false)}>Done</button></div></div>}
  </div>;
}
