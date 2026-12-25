'use client';
import './suggest-horizon.css';
import './suggest-horizon-reference.css';
import './suggest-horizon-polish.css';
import './suggest-horizon-autofill.css';
import './suggest-horizon-feedback.css';
import './suggest-horizon-riter.css';
import './library-dark.css';
import './suggest-tuning.css';
import './interaction-polish.css';
import './heading-consistency.css';
import {useEffect,useRef,useState,type SyntheticEvent} from 'react';
import {Search,ArrowUpRight,Bookmark,Grid2X2,Plus,ArrowRight,ArrowLeft,BookOpen,SlidersHorizontal,Check,Info,ExternalLink,Trash2,FileText,AlertCircle,X,Palette,Sparkles,Image,Heart,Link2,Hand,Flame} from 'lucide-react';
import {Button} from '@/components/ui/button';
import {Input} from '@/components/ui/input';
import {NativeSelect,NativeSelectOption} from '@/components/ui/native-select';
import {Textarea} from '@/components/ui/textarea';
import {Label} from '@/components/ui/label';
import {ResourceTabs} from '@/components/ui/resource-tabs';
import {FlowButton} from '@/components/ui/flow-button';
import {ShinyButton} from '@/components/ui/shiny-button';
import {SplitText} from '@/components/ui/split-text';
import GlowHorizon from '@/components/ui/glow-horizon';
import {getFlameProgress} from '@/lib/suggestion-progress';
import {Select,SelectContent,SelectItem,SelectTrigger,SelectValue} from '@/components/ui/select';
import {Dialog,DialogContent,DialogTitle,DialogDescription} from '@/components/ui/dialog';
import {resources,filterResources,sortResources,safeResourceUrl,type Resource,type ResourceSort} from '@/lib/catalog';
import {readSavedIds,saveId,removeId} from '@/lib/local-state';
import {SavedPage} from '@/components/saved-page';

const knownIds=resources.map(r=>r.id);
const storeKey='resource-index-prototype-saves-v1';
const likeStoreKey='resource-index-prototype-likes-v1';
const collectionKey='resource-index-prototype-collection-v1';
const categories=['All resources','Icons','Colors','Inspiration'];
const categoryMeta={
 'All resources':{label:'All',icon:Grid2X2},
 Icons:{label:'Icons',icon:Sparkles},
 Colors:{label:'Colors',icon:Palette},
 Inspiration:{label:'Inspiration',icon:Image}
};

export default function ResourceWorkspace(){
 const [route,setRoute]=useState('/');
 const [communityResources,setCommunityResources]=useState<Resource[]>([]);
 const [query,setQuery]=useState('');const [category,setCategory]=useState('All resources');const [price,setPrice]=useState('Any price');const [sort,setSort]=useState<ResourceSort>('relevance');
 const [savedQuery,setSavedQuery]=useState('');const [saved,setSaved]=useState<string[]>([]);const [likes,setLikes]=useState<string[]>([]);const [likeBursts,setLikeBursts]=useState<Record<string,number>>({});const [collection,setCollection]=useState('My shortlist');
 const [storageWarning,setStorageWarning]=useState('');const [ready,setReady]=useState(false);const [communityLoaded,setCommunityLoaded]=useState(false);const [notice,setNotice]=useState('');const [undoId,setUndoId]=useState<string|null>(null);
 const [saveTarget,setSaveTarget]=useState<Resource|null>(null);const [collectionDraft,setCollectionDraft]=useState('');const [renameOpen,setRenameOpen]=useState(false);const [dialogError,setDialogError]=useState('');
 const [lastList,setLastList]=useState('/');const mainRef=useRef<HTMLElement>(null);const allResources=[...resources,...communityResources];const liveKnownIds=allResources.map(resource=>resource.id);
 useEffect(()=>{const update=()=>{setRoute(window.location.hash.slice(1)||'/');};window.addEventListener('hashchange',update);queueMicrotask(()=>{update();try{setSaved(readSavedIds(localStorage.getItem(storeKey),knownIds,true));setLikes(readSavedIds(localStorage.getItem(likeStoreKey),knownIds));const name=localStorage.getItem(collectionKey);if(name?.trim())setCollection(name.slice(0,60));}catch{setStorageWarning('Browser storage is unavailable. Changes will last only until you reload.');}setReady(true);});return()=>window.removeEventListener('hashchange',update);},[]);
 useEffect(()=>{let cancelled=false;const load=async()=>{try{const response=await fetch('/api/resources');const body=await response.json() as {resources?:Resource[]};if(!cancelled&&response.ok&&Array.isArray(body.resources))setCommunityResources(body.resources);}catch{/* The curated catalog remains available if the live feed is unavailable. */}finally{if(!cancelled)setCommunityLoaded(true);}};const receive=(event:Event)=>{const resource=(event as CustomEvent<Resource>).detail;if(resource?.id)setCommunityResources(current=>current.some(item=>item.id===resource.id)?current:[resource,...current]);};void load();window.addEventListener('resource-index:published',receive);return()=>{cancelled=true;window.removeEventListener('resource-index:published',receive);};},[]);
 useEffect(()=>{if(ready){window.scrollTo({top:0,behavior:'instant'});mainRef.current?.focus({preventScroll:true});}},[route,ready]);
 function persist(next:string[],name=collection){setSaved(next);setCollection(name);try{localStorage.setItem(storeKey,JSON.stringify(next));localStorage.setItem(collectionKey,name);}catch{setStorageWarning('Could not save to this browser. Your changes are temporary and will be lost on reload.');}}
 function openSave(r:Resource){setCollectionDraft(collection);setDialogError('');setSaveTarget(r);}
 function confirmSave(e:SyntheticEvent<HTMLFormElement>){e.preventDefault();const name=collectionDraft.trim();if(!name){setDialogError('Give your collection a name.');return;}if(saveTarget){persist(saveId(saved,saveTarget.id,liveKnownIds),name);setNotice(`${saveTarget.name} added to ${name} — on this device only.`);setUndoId(null);}else{persist(saved,name);setNotice('Collection renamed on this device.');}setSaveTarget(null);setRenameOpen(false);}
 function remove(r:Resource){persist(removeId(saved,r.id));setUndoId(r.id);setNotice(`${r.name} removed from your saved resources.`);}
 function toggleLike(r:Resource){const next=likes.includes(r.id)?removeId(likes,r.id):saveId(likes,r.id,liveKnownIds);setLikes(next);setLikeBursts(current=>({...current,[r.id]:(current[r.id]||0)+1}));try{localStorage.setItem(likeStoreKey,JSON.stringify(next));}catch{setStorageWarning('Could not save likes to this browser. Your changes are temporary and will be lost on reload.');}}
 function clear(){setQuery('');setCategory('All resources');setPrice('Any price');setSort('relevance');}
 const isSaved=route==='/saved';const detailId=route.startsWith('/resource/')?route.slice('/resource/'.length):null;const detail=allResources.find(r=>r.id===detailId);
 const filteredResults=filterResources(allResources,query,category,price);
 const results=sortResources(filteredResults,sort);
 const resultKey=results.map(resource=>resource.id).join('|');
 const breadcrumb=detail?.name||(isSaved?'Saved':route==='/submit'?'Suggest':route==='/brief'?'Project brief':'Explore');
 useEffect(()=>{const root=mainRef.current;if(!root)return;const cards=Array.from(root.querySelectorAll<HTMLElement>('[data-scroll-reveal]'));if(window.matchMedia('(prefers-reduced-motion: reduce)').matches){cards.forEach(card=>card.classList.add('is-revealed'));return;}const observer=new IntersectionObserver(entries=>{entries.forEach(entry=>{if(entry.isIntersecting){entry.target.classList.add('is-revealed');observer.unobserve(entry.target);}});},{threshold:.16,rootMargin:'0px 0px -24px'});cards.forEach(card=>{card.classList.remove('is-revealed');observer.observe(card);});return()=>observer.disconnect();},[route,resultKey]);
 function resourcePreview(r:Resource){if(r.category==='Colors'){const palettes:Record<string,string[]>={'color-hunt':['#A8DADC','#457B9D','#1D3557','#F1FAEE'],'happy-hues':['#F9BC60','#E16162','#004643','#ABD1C6'],'realtime-colors':['#0D90F1','#101828','#F2F4F7','#D0D5DD']};return <div className="resource-preview palette-preview" aria-label={`${r.name} color preview`}>{(palettes[r.id]||palettes['realtime-colors']).map(color=><span key={color} style={{background:color}}/>)}</div>}if(r.category==='Icons'){return <div className="resource-preview icon-preview" aria-label={`${r.name} icon preview`}><span>◇</span><span>＋</span><span>○</span><span>↗</span><span>⌁</span><span>□</span></div>}return <div className="resource-preview inspiration-preview" aria-label={`${r.name} interface preview`}><span className="preview-bar"/><span className="preview-title"/><span className="preview-line"/><span className="preview-line short"/><span className="preview-button"/></div>}
 function card(r:Resource,i:number){const focus=r.tags[0];const liked=likes.includes(r.id);return <article className={'resource-card resource-card--'+r.category.toLowerCase()} data-scroll-reveal key={r.id}><div className="card-hero"><div className="preview-crop">{resourcePreview(r)}<img className="site-preview" src={r.previewImage} alt={`${r.name} website preview`} loading={i < 3 ? 'eager' : 'lazy'} onError={event=>{event.currentTarget.style.display='none'}}/><button type="button" className={'card-like '+(liked?'is-liked':'')} aria-label={liked?`Unlike ${r.name}`:`Like ${r.name}`} aria-pressed={liked} onClick={()=>toggleLike(r)}><Heart size={18}/>{likeBursts[r.id]?<span className="like-particles" key={likeBursts[r.id]} aria-hidden="true"><i/><i/><i/><i/><i/><i/></span>:null}</button></div><span className="resource-avatar"><img src={`/logos/${r.id}.png`} alt={`${r.name} logo`} loading="lazy" onError={event=>{event.currentTarget.style.display='none'}}/><span className="logo-fallback" aria-hidden="true">{r.mark}</span></span></div><div className="card-content"><div className="title-row"><h2><a href={r.url} target="_blank" rel="noopener noreferrer">{r.name}</a></h2></div><p className="resource-description">{r.description}</p><div className="resource-facts" aria-label={`${r.name} quick details`}><span><b>{r.category}</b><small>Category</small></span><span><b>{focus}</b><small>Focus</small></span></div><div className="card-footer"><Button className="save-footer" variant="outline" aria-label={saved.includes(r.id)?`${r.name} saved — open saved resources`:`Save ${r.name}`} onClick={()=>{if(saved.includes(r.id))window.location.hash='/saved';else openSave(r)}}>{saved.includes(r.id)?<><Check size={17}/>Saved</>:<><Bookmark size={17}/>Save</>}</Button><FlowButton className="explore-link" href={r.url} target="_blank" rel="noopener noreferrer" text="Visit site"/>{isSaved&&<Button variant="ghost" size="icon" aria-label={`Remove ${r.name} from saved resources`} onClick={()=>remove(r)}><Trash2 size={14}/></Button>}</div></div></article>}
 const isSubmit=route==='/submit';
 return <div className={'app-shell '+(isSubmit?'app-shell--suggest':isSaved?'app-shell--saved':'')}><a className="skip-link" href="#main" onClick={e=>{e.preventDefault();mainRef.current?.focus()}}>Skip to content</a>{!isSubmit&&<header className="topbar"><a className="wordmark" href="#/"><span className="brand-symbol">R</span>Resource Index</a>{isSaved&&<nav className="saved-top-actions" aria-label="Saved page navigation"><a href="#/">Browse library</a><a href="#/submit">Suggest a resource</a></nav>}</header>}
 {!isSubmit&&!isSaved&&<aside className="sidebar library-sidebar"><div className="sidebar-stack"><ShinyButton className="nav-suggest" href="#/submit"><Plus size={17}/>Suggest a resource</ShinyButton><div className="nav-label">Library</div><nav aria-label="Main navigation"><a className={'nav-item '+(isSaved?'active':'')} aria-current={isSaved?'page':undefined} href="#/saved"><Bookmark size={18}/>Saved<span>{saved.length}</span></a></nav>{route==='/'&&<section className="sidebar-categories" aria-label="Explore resource categories"><span className="nav-label">Explore</span><ResourceTabs className="resource-category-tabs" items={categories.map(c=>{const meta=categoryMeta[c as keyof typeof categoryMeta];const Icon=meta.icon;return {id:c,label:meta.label,icon:<Icon size={16}/>,count:c==='All resources'?allResources.length:allResources.filter(r=>r.category===c).length}})} value={category} onValueChange={setCategory}/></section>}</div><div className="side-note"><span className="eyebrow">A focused resource library</span><p>Find the right fit for your next project.</p></div><p className="sidebar-foot">Saves stay in this browser.</p></aside>}
 <main id="main" ref={mainRef} tabIndex={-1} className={'workspace '+(isSubmit?'submit-workspace':'')}>{!isSubmit&&!isSaved&&<div className="breadcrumb"><a href="#/">Library</a><span>/</span>{breadcrumb}</div>}
 {storageWarning&&<div role="alert" className="warning"><AlertCircle size={18}/>{storageWarning}</div>}
 {notice&&<div className="notice" aria-live="polite" aria-atomic="true"><Check size={17}/><span>{notice}</span>{undoId&&<Button variant="ghost" onClick={()=>{persist(saveId(saved,undoId,liveKnownIds));setUndoId(null);setNotice('Restored to your saved resources.')}}>Undo</Button>}<Button variant="ghost" size="icon" aria-label="Dismiss notification" onClick={()=>{setNotice('');setUndoId(null)}}><X size={16}/></Button></div>}
 {route==='/'&&<div className="catalog-layout"><section className="catalog-main"><div className="page-heading"><div><SplitText tag="h1" className="page-title-animated" text="Find the right resource." delay={32}/><p className="subheading">A focused collection of tools, references and assets for product work.</p></div></div>
 <div className="discovery-controls"><div className="search-box"><Search size={21}/><Input aria-label="Search resources" placeholder="Search resources, tasks, or formats…" value={query} onChange={e=>setQuery(e.target.value)}/></div><div className="filter-controls"><Select value={price} onValueChange={value=>setPrice(value??'Any price')}><SelectTrigger aria-label="Filter by price" className="filter-select-trigger"><SlidersHorizontal size={15}/><SelectValue/></SelectTrigger><SelectContent className="filter-select-content">{['Any price','Free','Freemium','Check provider'].map(p=><SelectItem key={p} value={p}>{p}</SelectItem>)}</SelectContent></Select><Select value={sort} onValueChange={value=>setSort(value as ResourceSort)}><SelectTrigger aria-label="Sort resources" className="filter-select-trigger"><SelectValue/></SelectTrigger><SelectContent className="filter-select-content"><SelectItem value="relevance">Sort: Relevance</SelectItem><SelectItem value="name-asc">Sort: A–Z</SelectItem><SelectItem value="newest">Sort: Newest</SelectItem></SelectContent></Select></div></div>
 {query||category!=='All resources'||price!=='Any price'?<div className="result-meta"><span/><span><Button variant="link" onClick={clear}>Reset filters</Button></span></div>:null}
 <div className="resource-grid">{results.map(card)}</div>{!results.length&&<div className="empty-state"><Search/><h2>No matches yet.</h2><p>Try a broader search.</p><Button onClick={clear}>Clear search & filters</Button></div>}
 </section></div>}
 {isSaved&&<SavedPage resources={allResources} savedIds={saved} collection={collection} query={savedQuery} loading={!ready||(saved.some(id=>id.startsWith('community-'))&&!communityLoaded)} onQueryChange={setSavedQuery} onRename={()=>{setCollectionDraft(collection);setDialogError('');setRenameOpen(true)}} onRemove={remove} onOpenDetail={()=>setLastList('/saved')}/>}
 {detailId&&(detail?<><a className="back-link" href={'#'+lastList}><ArrowLeft size={16}/>Back to {lastList==='/saved'?'saved resources':'results'}</a><div className="detail-top"><span className="resource-monogram large" aria-hidden="true">{detail.mark}</span><div><p className="eyebrow">{detail.category} / RESOURCE DETAIL</p><SplitText tag="h1" className="page-title-animated" text={detail.name}/><p className="subheading">{detail.description}</p></div></div><div className="detail-layout"><section className="detail-main"><div className="info-block"><span className="eyebrow">01 / WHEN TO USE IT</span><h2>{detail.bestFor}</h2><p className="editorial-caption">Suggested use case — an editorial judgment to test with designers.</p></div><div className="info-block"><span className="eyebrow">02 / KNOW THE TRADE-OFFS</span><p>{detail.caveat}</p></div><div className="info-block"><span className="eyebrow">03 / ACCESS & TERMS</span><dl className="fact-list"><div><dt>Pricing model</dt><dd>{detail.price}</dd></div><div><dt>Access</dt><dd>{detail.access}</dd></div><div><dt>Format / content</dt><dd>{detail.formats.join(', ')}</dd></div><div><dt>License / reuse</dt><dd>{detail.license}</dd></div></dl></div><div className="source-block"><BookOpen size={20}/><div><h3>Go back to the source.</h3><p>Public source checked 31 Aug 2026. This is a desk-review snapshot, not a legal or security certification. Provider terms may change.</p><a href={detail.evidenceUrl} target="_blank" rel="noopener noreferrer">Read the official source <ArrowUpRight size={14}/></a></div></div></section><aside className="decision-panel"><span className="eyebrow">TAKE THE NEXT STEP</span><h2>Does it fit your project?</h2><p>Check the source, then try it in your workflow.</p><a className="primary-link" href={detail.url} target="_blank" rel="noopener noreferrer">Visit {detail.name}<ExternalLink size={16}/></a>{saved.includes(detail.id)?<a className="secondary-link" href="#/saved"><Check size={16}/>Saved · view your shortlist</a>:<Button className="full-width" variant="outline" onClick={()=>openSave(detail)}><Bookmark size={16}/>Save for later</Button>}<span className="fine-print">Opens the provider in a new tab.<br/>Saves stay on this device.</span><div className="related"><h3>Also worth evaluating</h3>{resources.filter(r=>r.category===detail.category&&r.id!==detail.id).map(r=><a key={r.id} href={'#/resource/'+r.id}>{r.name}<ArrowRight size={14}/></a>)}<p>Same category, not necessarily equivalent.</p></div></aside></div></>:<div className="empty-state"><h1>Resource not found.</h1><p>This link is not in the prototype catalog.</p><a className="primary-link" href="#/">Back to resources</a></div>)}
 {route==='/submit'&&<SuggestForm/>}
 {route==='/brief'&&<ProjectBrief/>}
 {route!=='/'&&!isSaved&&!detailId&&route!=='/submit'&&route!=='/brief'&&<div className="empty-state"><h1>Page not found.</h1><a href="#/" className="primary-link">Back to resources</a></div>}
 </main>
 <Dialog open={!!saveTarget||renameOpen} onOpenChange={open=>{if(!open){setSaveTarget(null);setRenameOpen(false)}}}><DialogContent className="save-dialog"><DialogTitle>{saveTarget?`Keep ${saveTarget.name} for later`:'Rename your collection'}</DialogTitle><DialogDescription>This demo has one local collection. Nothing is uploaded or synced. Renaming changes the name for all saved items.</DialogDescription><form onSubmit={confirmSave}><Label htmlFor="collection-name">Collection name</Label><Input id="collection-name" value={collectionDraft} maxLength={60} onChange={e=>setCollectionDraft(e.target.value)} aria-invalid={!!dialogError} aria-describedby={dialogError?'collection-error':undefined}/>{dialogError&&<p className="form-error" id="collection-error" role="alert">{dialogError}</p>}<Button type="submit" className="full-width">{saveTarget?'Save locally':'Rename collection'}<ArrowRight size={16}/></Button></form></DialogContent></Dialog></div>;
}

function SuggestForm(){
 const [url,setUrl]=useState('');
 const [name,setName]=useState('');
 const [category,setCategory]=useState('Inspiration');
 const [reason,setReason]=useState('');
 const [pageTitle,setPageTitle]=useState('');
 const [pageDescription,setPageDescription]=useState('');
 const [phase,setPhase]=useState<'idle'|'analyzing'|'ready'|'submitting'|'success'>('idle');
 const [reviewOpen,setReviewOpen]=useState(false);
 const [message,setMessage]=useState('');
 const [publishedId,setPublishedId]=useState('');
 const requestId=useRef(0);
 const busy=phase==='analyzing'||phase==='submitting';
 const flameProgress=getFlameProgress(url);

 useEffect(()=>{
  if(!message||phase==='analyzing'||phase==='submitting'||phase==='success'||reviewOpen)return;
  const timeout=window.setTimeout(()=>setMessage(''),4200);
  return()=>window.clearTimeout(timeout);
 },[message,phase,reviewOpen]);

 async function analyze(){
  if(phase==='ready'){setReviewOpen(true);return;}
  const candidate=url.trim();
  if(!safeResourceUrl(candidate)){setPhase('idle');setMessage('Enter a complete public http or https URL.');return;}
  const id=++requestId.current;
  setPhase('analyzing');
  setMessage('Checking the link and preparing suggestions…');
  try{
   const response=await fetch('/api/suggestions/analyze',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({url:candidate})});
   const body=await response.json() as {error?:string;analysis?:{resourceName:string;category:'Icons'|'Colors'|'Inspiration';reason:string;pageTitle:string;description:string}};
   if(id!==requestId.current)return;
   if(!response.ok||!body.analysis){setPhase('idle');setMessage(body.error||'We could not analyze this link.');return;}
   setName(body.analysis.resourceName);
   setCategory(body.analysis.category);
   setReason(body.analysis.reason);
   setPageTitle(body.analysis.pageTitle);
   setPageDescription(body.analysis.description);
   setPhase('ready');
   setMessage('');
   setReviewOpen(true);
  }catch{
   if(id===requestId.current){setPhase('idle');setMessage('We could not analyze this link. Please try again.');}
  }
 }

 async function submit(e:SyntheticEvent<HTMLFormElement>){
  e.preventDefault();
  if(phase!=='ready')return;
  if(!name.trim()||!reason.trim()){setMessage('Add a name and a reason before publishing.');return;}
  setPhase('submitting');
  setMessage('');
  try{
   const response=await fetch('/api/suggestions',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({url,resourceName:name,category,reason,pageTitle,pageDescription})});
   const body=await response.json() as {error?:string;message?:string;resource?:Resource};
   if(!response.ok){setPhase('ready');setMessage(body.error||'We could not publish your resource.');return;}
   if(body.resource){setPublishedId(body.resource.id);window.dispatchEvent(new CustomEvent('resource-index:published',{detail:body.resource}));}
   setPhase('success');
   setMessage(body.message||'Your resource is now live in the library.');
  }catch{
   setPhase('ready');
   setMessage('We could not publish your resource. Please try again.');
  }
 }

 function reset(){
  requestId.current++;
  setReviewOpen(false);
  setUrl('');setName('');setCategory('Inspiration');setReason('');
  setPageTitle('');setPageDescription('');setMessage('');setPublishedId('');setPhase('idle');
 }
 function closeReview(open:boolean){
  if(open){setReviewOpen(true);return;}
  if(busy)return;
  if(phase==='success'){reset();return;}
  setReviewOpen(false);setMessage('');
 }

 return <section className="suggestion-page suggestion-page--smart suggestion-page--horizon">
  <GlowHorizon/>
  <div className="suggestion-atmosphere" aria-hidden="true"><i/><i/><i/><i/><i/></div>
  <header className="suggestion-hero-nav"><a className="suggestion-brand" href="#/"><span>R</span>Resource Index</a><a className="suggestion-browse-link" href="#/">Browse library</a></header>
  <div className="suggestion-hero-content">
   <div className="suggestion-minimal-heading">
    <p className="suggestion-intro-pill"><span className="suggestion-flame" data-active={flameProgress>0} aria-hidden="true"><Flame className="suggestion-flame-outline" size={22} strokeWidth={1.8}/><Flame className="suggestion-flame-fill" size={22} strokeWidth={1.8} style={{clipPath:'inset('+(100-flameProgress)+'% 0 0 0)'}}/></span> One link, ready for the library</p>
    <h1><span className="suggestion-title-text"><SplitText tag="span" text="Let’s add a resource" delay={32}/></span> <span className="suggestion-title-hand" aria-hidden="true"><Hand size={40} strokeWidth={1.8}/></span></h1>
    <p>Share a link. We’ll prepare the details so you can publish it in one step.</p>
   </div>
   <div className="suggestion-flow smart-suggestion-flow">
    <div className="form-field suggestion-url-field"><Label htmlFor="suggest-url">Resource link</Label><div className="suggestion-url-control"><Link2 size={19}/><Input id="suggest-url" type="url" inputMode="url" placeholder="https://example.com" maxLength={2048} value={url} onChange={e=>{requestId.current++;setUrl(e.target.value);setPhase('idle');setReviewOpen(false);setMessage('');}} disabled={busy} required/><span className="analyze-button-wrap" tabIndex={!url.trim()?0:undefined} aria-describedby={!url.trim()?'analyze-link-tip':undefined}><Button type="button" onClick={()=>void analyze()} disabled={busy||!url.trim()}>{phase==='analyzing'?'Analyzing…':phase==='ready'?'Review details':'Analyze link'}</Button>{!url.trim()&&<span className="analyze-tooltip" id="analyze-link-tip" role="tooltip">Enter a resource link first.</span>}</span></div></div>
    {message&&!reviewOpen&&<div className={'suggestion-status '+(phase==='idle'?'is-error':'')} role="status" aria-live="polite">{busy?<span className="status-spinner" aria-hidden="true"/>:<Info size={16}/>}<span>{message}</span></div>}
   </div>
  </div>
  <Dialog open={reviewOpen} onOpenChange={closeReview}>
   <DialogContent className="suggestion-review-dialog" showCloseButton={!busy}>
    {phase==='success'?<div className="suggestion-review-success" aria-live="polite">
     <span className="suggestion-success-icon"><Check size={26}/></span>
     <DialogTitle>Resource published</DialogTitle>
     <DialogDescription>{message}</DialogDescription>
     <div className="suggestion-success-actions">{publishedId&&<a href={'#/resource/'+publishedId} onClick={()=>setReviewOpen(false)}>View resource <ArrowRight size={16}/></a>}<Button type="button" onClick={reset}>Add another resource</Button></div>
    </div>:<>
     <div className="suggestion-review-heading"><span className="suggestion-review-kicker">READY TO PUBLISH</span><DialogTitle>Review your resource</DialogTitle><DialogDescription>We prepared these details from the link. Edit anything before publishing.</DialogDescription><span className="suggestion-review-url" title={url}>{url}</span></div>
     <form className="suggestion-review-form" onSubmit={submit} noValidate>
      <div className="suggestion-details"><div className="suggestion-fields-row"><div className="form-field"><Label htmlFor="suggest-name">Name</Label><Input id="suggest-name" maxLength={120} value={name} onChange={e=>setName(e.target.value)} disabled={busy} required/></div><div className="form-field"><Label htmlFor="suggest-category">Category</Label><NativeSelect id="suggest-category" value={category} onChange={e=>setCategory(e.target.value)} disabled={busy}>{['Icons','Colors','Inspiration'].map(c=><NativeSelectOption key={c} value={c}>{c}</NativeSelectOption>)}</NativeSelect></div></div><div className="form-field"><Label htmlFor="suggest-reason">Why save it?</Label><Textarea id="suggest-reason" maxLength={500} value={reason} onChange={e=>setReason(e.target.value)} disabled={busy} required/></div></div>
      {message&&<p className="suggestion-review-error" role="alert">{message}</p>}
      <div className="suggestion-next"><Button type="submit" disabled={busy}>{phase==='submitting'?'Publishing…':'Publish resource'}</Button></div>
     </form>
    </>}
   </DialogContent>
  </Dialog>
 </section>;
}

function ProjectBrief(){return <section className="project-brief" lang="fa" dir="rtl"><p className="eyebrow">بسته شروع طراحی · نسخه ۰.۱</p><h1>از فرضیه تا تجربه قابل‌آزمون</h1><p className="brief-lead">محصول انگلیسی و چپ‌به‌راست است؛ این صفحه مدیریتی فارسی و راست‌به‌چپ باقی می‌ماند. نام Resource Index و طراحی بصری فعلی موقت‌اند.</p><div className="brief-banner"><strong>وضعیت شواهد</strong><p>شش رقیب از روی منابع عمومی بررسی شده‌اند. مصاحبه و تست کاربری هنوز اجرا نشده‌اند؛ تعداد شرکت‌کننده واقعی: صفر. این نمونه، محصول لانچ‌شده یا نتیجه اعتبارسنجی نیست.</p></div><h2>۱. تصمیمی که می‌آزماییم</h2><p>آیا طراح محصول با دیدن کاربرد، محدودیت و شاهد اطلاعات، سریع‌تر منبع مناسب پروژه را انتخاب می‌کند و بعداً دوباره آن را پیدا می‌کند؟ وجود جست‌وجو، دسته‌بندی و ذخیره به‌تنهایی مزیت متمایز نیست.</p><h2>۲. مرز نمونه و محصول</h2><div className="brief-grid"><article><h3>همین حالا قابل استفاده</h3><p>جست‌وجو در ۹ منبع، فیلتر، صفحه جزئیات، لینک رسمی، ذخیره محلی، بازیابی و ثبت واقعی پیشنهاد در D1؛ انتشار فعلی بدون صف بازبینی انسانی انجام می‌شود.</p></article><article><h3>هنوز ساخته نشده</h3><p>ورود واقعی، ذخیره ابری، صف بازبینی انسانی، اعلان ایمیل، پرداخت و تحلیل رفتار هنوز ساخته نشده‌اند. اطلاعات نامشخص با «بررسی نزد ارائه‌دهنده» نمایش داده می‌شوند.</p></article></div><h2>۳. بسته کامل تصمیم و اجرا</h2><p>گزارش فارسی، جدول شواهد رقبا، قرارداد قابلیت‌ها و برنامه تست در فایل‌های زیر آماده‌اند. نسخه خواندنی گزارش فارسی، فونت یکان‌بخ و RTL دارد.</p><div className="document-links"><a href="/research/brief-fa.html" target="_blank" rel="noopener noreferrer"><BookOpen/>گزارش کامل فارسی — نسخه خواندنی<ArrowUpRight/></a>{[['01-Design-Kickoff-FA.md','سند شروع طراحی فارسی'],['02-Competitor-Evidence.md','شواهد و مقایسه شش رقیب'],['03-Product-Spec-EN.md','نیازمندی‌ها، ساختار صفحات و قرارداد فنی'],['04-Research-Test-Plan-EN.md','راهنمای مصاحبه و تست انگلیسی']].map(([file,title])=><a key={file} href={'/research/'+file} download><FileText/>{title}<ArrowUpRight/></a>)}</div><h2>۴. نتیجه مقایسه رقبا</h2><div className="competitor-list">{[['TOOOLS.design','دایرکتوری و توزیع محتوا؛ رقابت بر تعداد منابع کافی نیست.','https://www.toools.design/'],['Usetools.Design','اطلاعات کاربرد و قیمت دارد؛ این ویژگی‌ها را تمایز قطعی نمی‌نامیم.','https://www.usetools.design/'],['Curated','کشف، ذخیره و اشتراک حرفه‌ای؛ ذخیره‌سازی ایده جدیدی نیست.','https://curated.design/pricing/'],['Mobbin','عمق مرجع‌های محصول؛ الهام از تمرکز روی کار کاربر، نه کپی محتوا.','https://mobbin.com/pricing'],['Raindrop.io','جایگزین قدرتمند ذخیره و بازیابی؛ نیاز به کالکشن ما باید ثابت شود.','https://raindrop.io/pro'],['Are.na','مجموعه و ارتباط محتوا؛ همکاری تیمی فعلاً خارج از دامنه است.','https://www.are.na/about']].map(([name,note,url])=><article key={name}><a href={url} target="_blank" rel="noopener noreferrer" dir="ltr">{name}<ArrowUpRight size={14}/></a><p>{note}</p></article>)}</div><h2>۵. روش بررسی نمونه</h2><ol><li>برای یک داشبورد، آیکون SVG با دسترسی رایگان پیدا کنید و شرایط استفاده‌اش را بررسی کنید.</li><li>منبع را ذخیره کنید، صفحه را دوباره باز کنید و آن را در ذخیره‌ها پیدا کنید.</li><li>یک منبع رنگ را بررسی کنید و بگویید چه اطلاعاتی هنوز نامشخص است.</li><li>یک منبع جدید پیشنهاد دهید و بررسی کنید که ثبت فعلی واقعاً آن را به فهرست عمومی اضافه می‌کند.</li></ol><p>گام بعد: جذب ۵ تا ۸ طراح انگلیسی‌زبان، ثبت مشاهده‌های واقعی و اصلاح دامنه. انتشار عمومی و تصمیم فناوری نهایی پس از این مرحله و تأیید مالک انجام می‌شود.</p><a href="#/" className="primary-link">بازگشت به وایرفریم انگلیسی<ArrowLeft size={16}/></a></section>}
