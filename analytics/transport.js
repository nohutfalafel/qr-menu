/* Nohut QR analytics transport — not connected to the public menu.
 * Activation requires a separate reviewed integration and consent gate.
 */
(function(root){
  'use strict';
  const endpoint='https://eu.i.posthog.com/i/v0/e/';
  const languages=new Set(['tr','en','ar']);
  const categories=new Set(['all','plate','wrap','fatte','meze','salad','side','dessert','drink']);
  const platforms=new Set(['trendyol_go','yemeksepeti','migros_yemek']);
  function createTransport({enabled=false,projectToken='',productIds=[],send,randomId}={}){
    const products=new Set(productIds);
    const transport=send||((url,options)=>fetch(url,options));
    const generateId=randomId||(()=>globalThis.crypto.randomUUID());
    let consent=false,sessionId=null,count=0;
    const limit=150;
    function grant(){
      if(!enabled||!/^phc_[A-Za-z0-9]+$/.test(projectToken))return false;
      if(consent)return true;
      try{sessionId=generateId();}catch(_){return false;}
      consent=true; count=0; return true;
    }
    function revoke(){consent=false;sessionId=null;count=0;}
    function capture(event,fields={}){
      if(!enabled||!consent||!sessionId||count>=limit)return false;
      if(!fields||typeof fields!=='object'||!languages.has(fields.language))return false;
      const properties={language:fields.language,$process_person_profile:false,$geoip_disable:true};
      switch(event){
        case 'menu_open':
        case 'category_view':
          if(!categories.has(fields.category))return false;
          properties.category=fields.category;break;
        case 'language_change':
          if(!languages.has(fields.previous_language)||fields.previous_language===fields.language)return false;
          properties.previous_language=fields.previous_language;break;
        case 'product_view':
          if(!products.has(fields.product_id)||!categories.has(fields.category))return false;
          properties.product_id=fields.product_id;properties.category=fields.category;break;
        case 'delivery_click':
          if(!platforms.has(fields.platform)||!Number.isFinite(fields.active_seconds)||fields.active_seconds<0||fields.active_seconds>14400)return false;
          properties.platform=fields.platform;properties.active_seconds=Math.floor(fields.active_seconds);break;
        case 'menu_active_time':
          if(!Number.isFinite(fields.active_seconds)||fields.active_seconds<0||fields.active_seconds>14400)return false;
          properties.active_seconds=Math.floor(fields.active_seconds);break;
        default:return false;
      }
      const payload={api_key:projectToken,event,properties:{...properties,distinct_id:sessionId}};
      count++;
      try{
        Promise.resolve(transport(endpoint,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(payload),credentials:'omit',referrerPolicy:'no-referrer',keepalive:true})).catch(()=>{});
      }catch(_){/* Analytics must never interrupt menu use. */}
      return true;
    }
    return Object.freeze({grant,revoke,capture});
  }
  const api=Object.freeze({createTransport});
  if(typeof module==='object'&&module.exports)module.exports=api;
  else root.NohutAnalyticsTransport=api;
})(typeof globalThis==='object'?globalThis:this);
