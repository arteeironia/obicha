"use strict";
const vitrineCampanhas = (() => {
  let choices = [], items = [], base;
  function setup(data) {
    choices = data.choices;
    items = data.products;
    base = data.original;
    return data.config;
  }
  const original = () => structuredClone(base);
  const selected = (config,now) => config.jobs.find(job => job.from <= now && now < job.to);
  const product = id => items.find(p => p.id === id);
  const name = value => choices.find(c => c.value === value)?.name || 'Todas as estampas';
  function image(id) {
    return id === 'sereios' ? '/obicha-ui/sereios.webp' :
      typeof id === 'number' ? product(id)?.image || '/Logo_-_O_Bicha.png' : id;
  }
  function collectionItems(value) {
    const ids = new Set(choices.find(c => c.value === value)?.ids || []);
    return items.filter(p => ids.has(p.id)).sort((a,b) => Number(b.look)-Number(a.look));
  }
  function suggest(value) {
    if(value === base.collection) return original();
    const matches = collectionItems(value);
    const ids = [...new Set([...matches.map(p=>p.id),...base.products])].slice(0,4);
    return {...original(),collection:value,title:name(value).slice(0,50),phrase:'',button:value?'Ver coleção':'Ver catálogo',
      image:matches[0]?.id ?? base.image,x:50,y:32,products:ids};
  }
  return {setup,original,selected,product,image,suggest,collectionItems,name,
    get choices(){return choices;},get items(){return items;}};
})();
