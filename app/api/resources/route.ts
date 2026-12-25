import { resourceFromPublishedSuggestion } from '@/lib/community-resource';
import { suggestionDatabase } from '@/lib/suggestion-server';

type Row={id:string;source_url:string;resource_name:string;category:'Icons'|'Colors'|'Inspiration';reason:string;created_at:number};

export async function GET(){
 try{
  const rows=await suggestionDatabase().prepare('SELECT id, source_url, resource_name, category, reason, created_at FROM suggestions WHERE status = ? ORDER BY created_at DESC LIMIT 100').bind('approved').all<Row>();
  return Response.json({resources:rows.results.map(row=>resourceFromPublishedSuggestion({id:row.id,sourceUrl:row.source_url,resourceName:row.resource_name,category:row.category,reason:row.reason,createdAt:row.created_at}))},{headers:{'Cache-Control':'public, max-age=30, stale-while-revalidate=120'}});
 }catch(error){console.error('Published resources query failed',error);return Response.json({resources:[]},{headers:{'Cache-Control':'no-store'}});}
}
