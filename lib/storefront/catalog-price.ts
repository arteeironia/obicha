export function parseCatalogPrice(value: string): string | null {
 const raw=(value||'').trim().replace(/^R\$\s*/i,'').replace(/\s/g,'');
 let normalized: string;
 if (/^\d{1,3}(?:\.\d{3})+,\d{1,2}$/.test(raw)) normalized=raw.replace(/\./g,'').replace(',','.');
 else if (/^\d+(?:[,.]\d{1,2})?$/.test(raw)) normalized=raw.replace(',','.');
 else return null;
 const n=Number(normalized);
 return Number.isFinite(n)&&n>0?n.toFixed(2):null;
}
