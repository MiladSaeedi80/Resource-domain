import type { Resource, ResourceCategory } from './catalog';

export type PublishedSuggestion={id:string;sourceUrl:string;resourceName:string;category:ResourceCategory;reason:string;createdAt:number};

function mark(name:string){return name.trim().split(/\s+/).slice(0,2).map(part=>part[0]||'').join('').toUpperCase().slice(0,2)||'R';}

export function resourceFromPublishedSuggestion(item:PublishedSuggestion):Resource{
 const category=item.category;
 return {id:`community-${item.id}`,name:item.resourceName,mark:mark(item.resourceName),category,price:'Check provider',description:item.reason,bestFor:item.reason,caveat:'Community-submitted resource. Confirm provider terms and suitability before use.',formats:['Website'],url:item.sourceUrl,previewImage:'',evidenceUrl:item.sourceUrl,license:'Check the provider’s current terms.',access:'Availability and pricing are set by the provider.',tags:[category.toLowerCase(),'community'],reviewStatus:'verified',lastVerified:new Date(item.createdAt).toISOString().slice(0,10)};
}
