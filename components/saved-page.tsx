'use client';

import { useState, type CSSProperties } from 'react';
import Image from 'next/image';
import { Bookmark, ExternalLink, FolderOpen, Grid2X2, Images, Palette, PenLine, Search, Sparkles, Trash2, X } from 'lucide-react';
import { SplitText } from '@/components/ui/split-text';
import { filterResources, type Resource, type ResourceCategory } from '@/lib/catalog';
import './saved-page.css';

const folders: { category: ResourceCategory; icon: typeof Sparkles; description: string }[] = [
  { category: 'Icons', icon: Sparkles, description: 'Symbols for your next interface' },
  { category: 'Colors', icon: Palette, description: 'Palettes and visual systems' },
  { category: 'Inspiration', icon: Images, description: 'Ideas worth returning to' },
];

type SavedPageProps = {
  resources: Resource[];
  savedIds: string[];
  collection: string;
  query: string;
  loading: boolean;
  onQueryChange: (value: string) => void;
  onRename: () => void;
  onRemove: (resource: Resource) => void;
  onOpenDetail: () => void;
};

export function SavedPage({ resources, savedIds, collection, query, loading, onQueryChange, onRename, onRemove, onOpenDetail }: SavedPageProps) {
  const [activeCategory, setActiveCategory] = useState<ResourceCategory | 'All'>('All');
  const savedResources = resources.filter(resource => savedIds.includes(resource.id));
  const unavailableCount = savedIds.length - savedResources.length;
  const matches = filterResources(savedResources, query, activeCategory === 'All' ? 'All resources' : activeCategory, 'Any price');

  if (loading) return <section className="saved-page saved-page--loading" aria-busy="true"><div className="saved-kicker">YOUR LIBRARY</div><SplitText tag="h1" className="page-title-animated" text="Saved resources."/><p>Gathering your collection…</p></section>;

  return <section className="saved-page">
    <header className="saved-hero">
      <div><p className="saved-kicker"><Bookmark size={14} /> YOUR LIBRARY</p><SplitText tag="h1" className="page-title-animated" text="Saved resources."/><p className="saved-lead">A thoughtful place for the tools and ideas you want to return to.</p></div>
    </header>

    {savedResources.length === 0 ? <SavedEmptyState unavailableCount={unavailableCount} /> : <>
      <div className="saved-collection-bar">
        <div className="saved-collection-icon"><FolderOpen size={22} strokeWidth={1.7}/></div>
        <div className="saved-collection-copy"><span>COLLECTION</span><strong>{collection}</strong><small>Organized by category · saved in this browser</small></div>
        <button type="button" className="saved-rename" onClick={onRename}><PenLine size={15}/> Rename<span className="sr-only"> collection</span></button>
      </div>
      {unavailableCount > 0 && <output className="saved-unavailable">{unavailableCount} saved {unavailableCount === 1 ? 'resource is' : 'resources are'} temporarily unavailable. Refresh to try loading them again.</output>}
      <div className="saved-section-heading"><div><span className="saved-kicker">ORGANIZED FOR YOU</span><h2>Explore your folders</h2></div><p>Open a folder to focus on its resources.</p></div>
      <div className="saved-folder-grid" aria-label="Saved resource categories">
        {folders.map(folder => {
          const items = savedResources.filter(resource => resource.category === folder.category);
          const Icon = folder.icon;
          return <button type="button" key={folder.category} className={`saved-folder saved-folder--${folder.category.toLowerCase()} ${activeCategory === folder.category ? 'is-active' : ''}`} aria-pressed={activeCategory === folder.category} aria-label={`Open ${folder.category}, ${items.length} saved ${items.length === 1 ? 'resource' : 'resources'}`} onClick={() => setActiveCategory(folder.category)}>
            <span className="saved-folder-stage" aria-hidden="true"><span className="saved-folder-back"/>
              <span className="saved-folder-previews">{items.slice(0, 3).map((item, index) => <span className={`saved-folder-preview saved-folder-preview--${index}`} key={item.id}><span>{item.mark}</span></span>)}{items.length === 0 && <span className="saved-folder-placeholder"><Icon size={34} strokeWidth={1.25}/></span>}</span>
              <span className="saved-folder-front"><span className="saved-folder-topline"><Icon size={17}/><span>{String(items.length).padStart(2, '0')}</span></span><strong>{folder.category}</strong><small>{items.length ? items.slice(0, 3).map(item => item.name).join(' · ') : folder.description}</small><span className="saved-folder-open"><FolderOpen size={15}/> {items.length ? 'Open folder' : 'Explore category'}</span></span>
            </span>
          </button>;
        })}
      </div>
      <div className="saved-items-header"><div><span className="saved-kicker">QUICK ACCESS</span><h2>{activeCategory === 'All' ? 'All saved resources' : activeCategory}</h2><p>{activeCategory === 'All' ? 'Everything you have kept, in one place.' : `${savedResources.filter(item => item.category === activeCategory).length} ${savedResources.filter(item => item.category === activeCategory).length === 1 ? 'resource' : 'resources'} in this folder.`}</p></div><button type="button" className={`saved-all-filter ${activeCategory === 'All' ? 'is-active' : ''}`} onClick={() => setActiveCategory('All')} aria-pressed={activeCategory === 'All'}><Grid2X2 size={15}/> All saved</button></div>
      <div className="saved-search"><Search size={19}/><input type="search" aria-label="Search saved resources" value={query} onChange={event => onQueryChange(event.target.value)} placeholder="Search names, uses, and formats…" />{query && <button type="button" onClick={() => onQueryChange('')} aria-label="Clear saved search"><X size={17}/></button>}</div>
      {matches.length ? <div className="saved-resource-list" aria-live="polite">{matches.map(resource => <article className="saved-resource" key={resource.id}>
        <div className={`saved-resource-mark saved-resource-mark--${resource.category.toLowerCase()}`}><span>{resource.mark}</span><Image src={`/logos/${resource.id}.png`} alt="" width={62} height={62} unoptimized onError={event => { event.currentTarget.style.display = 'none'; }}/></div>
        <div className="saved-resource-info"><span className="saved-resource-category">{resource.category}</span><h3><a href={`#/resource/${resource.id}`} onClick={onOpenDetail}>{resource.name}</a></h3><p>{resource.description}</p></div>
        <div className="saved-resource-actions"><a href={resource.url} target="_blank" rel="noopener noreferrer" aria-label={`Visit ${resource.name} website`}>Visit site <ExternalLink size={15}/></a><button type="button" onClick={() => onRemove(resource)} aria-label={`Remove ${resource.name} from saved resources`} title="Remove from saved"><Trash2 size={17}/></button></div>
      </article>)}</div> : <div className="saved-filter-empty"><Search size={25}/><h3>{query ? 'No saved resources match your search.' : `Nothing in ${activeCategory} yet.`}</h3><p>{query ? 'Try another word or look across all folders.' : 'Find a resource in the library and save it here.'}</p><div>{query && <button type="button" onClick={() => onQueryChange('')}>Clear search</button>}{activeCategory !== 'All' && <button type="button" onClick={() => setActiveCategory('All')}>Show all saved</button>}<a href="#/">Explore library</a></div></div>}
    </>}
  </section>;
}

function SavedEmptyState({ unavailableCount }: { unavailableCount: number }) {
  return <div className="saved-empty" aria-labelledby="saved-empty-title">
    <SavedBeams />
    <div className="saved-empty-art" aria-hidden="true"><div className="saved-art-halo"/><div className="saved-art-card saved-art-card--one"><Sparkles size={25}/></div><div className="saved-art-card saved-art-card--two"><Palette size={25}/></div><div className="saved-art-card saved-art-card--three"><Images size={25}/></div><div className="saved-art-folder"><Bookmark size={34} strokeWidth={1.5}/><span>YOUR FINDS</span></div></div>
    <div className="saved-empty-copy"><SplitText tag="h2" id="saved-empty-title" text="A home for your best finds."/><p>{unavailableCount ? 'Your saved resources could not load right now. Refresh the page to try again.' : 'Save a resource you love, and we’ll keep it organized here by Icons, Colors, and Inspiration.'}</p><a className="saved-empty-cta" href="#/">Explore resources</a></div>
  </div>;
}

const beams = [
  { x: '13%', delay: '-2.1s', duration: '8.8s' },
  { x: '29%', delay: '-5.4s', duration: '7.6s' },
  { x: '46%', delay: '-1.5s', duration: '9.5s' },
  { x: '68%', delay: '-6.2s', duration: '8.2s' },
  { x: '86%', delay: '-3.3s', duration: '10.2s' },
];

function SavedBeams() {
  return <div className="saved-empty-beams" aria-hidden="true">{beams.map(beam => <span className="saved-beam" key={beam.x} style={{ '--beam-x': beam.x, '--beam-delay': beam.delay, '--beam-duration': beam.duration } as CSSProperties}>
    <i className="saved-beam-ray"/><i className="saved-beam-impact"/><i className="saved-beam-sparks">{Array.from({ length: 12 }, (_, index) => <b key={index}/>)}</i>
  </span>)}</div>;
}
