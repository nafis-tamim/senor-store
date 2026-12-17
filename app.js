'use strict';
const $=s=>document.querySelector(s),$$=s=>Array.from(document.querySelectorAll(s));
const asset=name=>'assets/'+name;
const icon=(name)=>'<svg aria-hidden="true"><use href="#i-'+name+'"/></svg>';
const products=[
 {id:'barcelona',name:'Barcelona Home',type:'club',price:1490,image:'front-barcelona.webp',front:true,desc:'The unmistakable red and blue stripes, with gold details.'},
 {id:'madrid',name:'Madrid Emerald',type:'club',price:1490,image:'front-madrid.webp',front:true,desc:'Deep emerald with crisp white accents and classic football details.'},
 {id:'argentina',name:'Argentina Heritage',type:'national',price:1390,image:'front-argentina.webp',front:true,desc:'Sky blue, white and navy arranged in a striking striped design.'},
 {id:'brazil',name:'Brazil Night Blue',type:'national',price:1390,image:'brazil.webp',desc:'Deep navy with electric blue graphic details.'},
 {id:'germany',name:'Germany Retro',type:'national',price:1490,image:'germany.webp',desc:'A white classic with bold heritage chevrons.'},
 {id:'england',name:'England Heritage',type:'national',price:1290,image:'england.webp',desc:'Clean white with navy and red accents.'},
 {id:'spain',name:'Spain Midnight',type:'national',price:1390,image:'spain.webp',desc:'Midnight blue with golden and red details.'}
];
const get=id=>products.find(p=>p.id===id);
const money=n=>'৳'+Number(n).toLocaleString('en-BD');
const category=p=>p.type==='club'?'Club collection':'National collection';
const read=(k,d)=>{try{let v=JSON.parse(localStorage.getItem(k));return Array.isArray(v)?v:d}catch{return d}};
const write=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch{}};
let bag=read('senor-bag',[]).filter(x=>get(x.id)&&['S','M','L','XL','XXL'].includes(x.size)&&Number.isFinite(x.qty)&&x.qty>0).map(x=>({...x,qty:Math.min(99,Math.trunc(x.qty))}));
let saved=read('senor-wishlist',[]).filter(id=>get(id));
let filter='all',selected=null,selectedSize='M',selectedQty=1,toastTimer,priorFocus;
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
function sync(){write('senor-bag',bag);write('senor-wishlist',saved);$('#bagCount').textContent=bag.reduce((n,x)=>n+x.qty,0);$('#wishCount').textContent=saved.length;$('#wishCount').hidden=!saved.length}
function notify(message){$('#toast').innerHTML=icon('check')+'<span></span>';$('#toast span').textContent=message;$('#toast').classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('#toast').classList.remove('show'),2600)}
function heart(id,extra=''){const active=saved.includes(id);return '<button class="icon-btn heart '+extra+(active?' saved':'')+'" data-save="'+id+'" aria-label="'+(active?'Remove from':'Add to')+' wishlist" aria-pressed="'+active+'">'+icon('heart')+'</button>'}
let cardObserver=null;
function renderProducts(){
 const q=$('#searchInput').value.trim().toLowerCase(),max=Number($('#maxPrice').value);
 let list=products.filter(p=>(filter==='all'||p.type===filter||(filter==='saved'&&saved.includes(p.id)))&&p.price<=max&&[p.name,p.type,p.desc].join(' ').toLowerCase().includes(q));
 const sort=$('#sort').value;if(sort==='low')list.sort((a,b)=>a.price-b.price);if(sort==='high')list.sort((a,b)=>b.price-a.price);
 $('#priceLabel').textContent=money(max);
 $('#resultsCount').textContent=list.length+' '+(list.length===1?'jersey':'jerseys');
 $('#productGrid').innerHTML=list.length?list.map((p,i)=>'<article class="product-card" style="--delay:'+Math.min(i,6)*35+'ms"><div class="product-image" data-open="'+p.id+'"><img '+(p.front?'class="cutout" ':'')+'src="'+asset(p.image)+'" alt="'+p.name+' jersey" loading="lazy">'+heart(p.id)+'<button class="shop-quick" data-open="'+p.id+'">Choose size</button></div><div class="product-info"><button class="product-name" data-open="'+p.id+'">'+p.name+'</button><span class="product-price">'+money(p.price)+'</span></div><div class="product-category">'+category(p)+'</div></article>').join(''):'<p class="empty-results">No jerseys match your selection.</p>';
 if(!reduce&&'IntersectionObserver' in window){cardObserver?.disconnect();cardObserver=new IntersectionObserver(entries=>{entries.forEach(entry=>{if(entry.isIntersecting){entry.target.classList.add('in-view');cardObserver.unobserve(entry.target)}})},{threshold:.12});$$('.product-card').forEach(c=>{c.classList.add('await-view');cardObserver.observe(c)})}
}
function setFilter(f){filter=f;$$('#filterTabs button').forEach(b=>{b.classList.toggle('selected',b.dataset.filter===f);b.setAttribute('aria-pressed',String(b.dataset.filter===f))});renderProducts()}
function goCollection(){ $('#collection').scrollIntoView({behavior:reduce?'auto':'smooth'}); }
function reset(){ $('#searchInput').value='';$('#sort').value='featured';$('#maxPrice').value='2000';setFilter('all') }
function save(id){saved=saved.includes(id)?saved.filter(x=>x!==id):[...saved,id];sync();renderProducts();if($('#productDialog').open&&selected===id){const b=$('#productDetail [data-save]');if(b){b.classList.toggle('saved',saved.includes(id));b.setAttribute('aria-pressed',String(saved.includes(id)));b.setAttribute('aria-label',(saved.includes(id)?'Remove from':'Add to')+' wishlist')}}notify(saved.includes(id)?'Saved to your wishlist':'Removed from your wishlist')}
function openProduct(id){let p=get(id);if(!p)return;closeDrawer(false);selected=id;selectedSize='M';selectedQty=1;
 $('#productDetail').innerHTML='<div class="modal-image" id="modalImage" tabindex="0" role="button" aria-label="Zoom product image"><img src="'+asset(p.image)+'" alt="'+p.name+' jersey"><span class="zoom-hint">Tap or click to zoom</span></div><div class="modal-info"><div class="product-category">'+category(p)+'</div><h2 id="productTitle">'+p.name+'</h2><div class="modal-price">'+money(p.price)+'</div><p>'+p.desc+'</p><span class="label">Select size</span><div class="sizes">'+['S','M','L','XL','XXL'].map(s=>'<button class="size-btn '+(s==='M'?'selected':'')+'" data-size="'+s+'" aria-pressed="'+(s==='M')+'">'+s+'</button>').join('')+'</div><div class="modal-qty"><span>Quantity</span><div class="qty"><button data-detail-qty="-1" aria-label="Decrease quantity">'+icon('minus')+'</button><span id="selectedQty">1</span><button data-detail-qty="1" aria-label="Increase quantity">'+icon('plus')+'</button></div></div><div class="modal-actions"><button class="button primary" id="addBag">Add to bag</button>'+heart(p.id)+'</div><button class="button secondary buy-now" id="buyNow">Buy now</button><p class="preview-note">Demo catalogue. Sizes and stock availability are illustrative.</p></div>';
 $('#productDialog').showModal();document.body.classList.add('panel-open');
}
function closeProduct(){if($('#productDialog').open)$('#productDialog').close()}
$('#productDialog').addEventListener('close',()=>{if(!$('#drawer').classList.contains('open'))document.body.classList.remove('panel-open')});
$('#productDialog').addEventListener('click',e=>{if(e.target===$('#productDialog'))closeProduct()});
$('#productDetail').addEventListener('keydown',e=>{if(e.target.id==='modalImage'&&['Enter',' '].includes(e.key)){e.preventDefault();e.target.classList.toggle('zoom')}});
function add(buy=false){const existing=bag.find(x=>x.id===selected&&x.size===selectedSize);if(existing)existing.qty=Math.min(99,existing.qty+selectedQty);else bag.push({id:selected,size:selectedSize,qty:selectedQty});sync();closeProduct();if(buy)checkout();else{cart();notify('Added to your bag')}}
function total(){return bag.reduce((s,x)=>s+get(x.id).price*x.qty,0)}
function drawer(title,html){if(!$('#drawer').classList.contains('open'))priorFocus=document.activeElement;$('#drawerTitle').textContent=title;$('#drawerBody').innerHTML=html;$('#drawer').inert=false;$('#drawer').classList.add('open');$('#backdrop').classList.add('open');document.body.classList.add('panel-open');$('#drawerBody').scrollTop=0;$('#closeDrawer').focus()}
function closeDrawer(restore=true){if(!$('#drawer').classList.contains('open'))return;$('#drawer').classList.remove('open');$('#backdrop').classList.remove('open');$('#drawer').inert=true;if(!$('#productDialog').open)document.body.classList.remove('panel-open');if(restore)priorFocus?.focus()}
function cart(){
 const rows=bag.map((x,i)=>{const p=get(x.id);return '<div class="bag-line"><img src="'+asset(p.image)+'" alt="'+p.name+'"><div><div class="bag-item-name">'+p.name+'</div><div class="bag-item-meta">Size '+x.size+' · '+money(p.price)+'</div><div class="qty"><button data-step="'+i+',-1" aria-label="Decrease quantity">'+icon('minus')+'</button><span>'+x.qty+'</span><button data-step="'+i+',1" aria-label="Increase quantity">'+icon('plus')+'</button></div></div><div><div class="bag-price">'+money(p.price*x.qty)+'</div><button class="tiny-remove" data-remove="'+i+'">Remove</button></div></div>'}).join('');
 drawer('Shopping bag',bag.length?rows+'<div class="total-row"><span>Subtotal</span><span>'+money(total())+'</span></div><p>Delivery is calculated at checkout.</p><button class="button primary" id="checkout">Checkout</button><button class="button secondary" id="continueShopping">Continue shopping</button>':'<p>Your bag is empty.</p><button class="button primary" id="continueShopping">Explore collection</button>');
}
function checkout(){
 if(!bag.length){cart();return}
 drawer('Checkout','<p>This is a store preview. Use sample details only. No orders or payments are submitted.</p><form id="orderForm"><label for="customer">Full name</label><input id="customer" placeholder="Sample name" autocomplete="off" required><label for="phone">Phone number</label><input id="phone" type="tel" placeholder="01XXXXXXXXX" autocomplete="off" required><label for="address">Delivery address</label><textarea id="address" rows="3" placeholder="Sample delivery address" required></textarea><label for="region">Delivery area</label><select id="region"><option value="80">Inside Dhaka — ৳80</option><option value="150">Outside Dhaka — ৳150</option></select><label for="payment">Payment method (demo)</label><select id="payment"><option>Cash on delivery</option><option>bKash — demo only</option><option>Nagad — demo only</option></select><div class="total-row"><span>Estimated total</span><span id="orderTotal">'+money(total()+80)+'</span></div><button class="button primary" type="submit">Preview order</button><button class="button secondary" type="button" id="backBag">Back to bag</button></form>');
 $('#region').onchange=()=>$('#orderTotal').textContent=money(total()+Number($('#region').value));
 $('#orderForm').onsubmit=e=>{e.preventDefault();const amount=money(total()+Number($('#region').value));drawer('Order preview','<h3>Your demo order is ready.</h3><div class="total-row"><span>Total</span><span>'+amount+'</span></div><p>No order has been placed and no payment was processed. Your bag is still available.</p><button class="button primary" id="continueShopping">Back to collection</button>')};
}
function menu(){drawer('Explore SEÑOR','<div class="menu-links"><button data-nav="all">All jerseys</button><button data-nav="club">Club collection</button><button data-nav="national">National collection</button><button data-nav="saved">Wishlist</button><button id="menuStory">The details</button></div>')}
document.addEventListener('click',e=>{
 const b=e.target.closest('button,[data-open],a[data-nav]');
 if(!b)return;
 const d=b.dataset;
 if(d.save){e.stopPropagation();save(d.save);return}
 if(d.open){openProduct(d.open);return}
 if(d.filter){setFilter(d.filter);return}
 if(d.nav){e.preventDefault();closeDrawer();reset();setFilter(d.nav);goCollection();return}
 if(d.size){selectedSize=d.size;$$('.size-btn').forEach(x=>{x.classList.toggle('selected',x.dataset.size===selectedSize);x.setAttribute('aria-pressed',String(x.dataset.size===selectedSize))});return}
 if(d.detailQty){selectedQty=Math.max(1,Math.min(10,selectedQty+Number(d.detailQty)));$('#selectedQty').textContent=selectedQty;return}
 if(d.step){const [i,n]=d.step.split(',').map(Number);if(!bag[i])return;bag[i].qty=Math.min(99,bag[i].qty+n);if(bag[i].qty<=0)bag.splice(i,1);sync();cart();return}
 if(d.remove!==undefined){bag.splice(Number(d.remove),1);sync();cart();return}
 if(d.info){drawer(d.info==='delivery'?'Shipping & returns':'Privacy',d.info==='delivery'?'<p>This is a preview store. Shipping and return policies will be provided before launch. The delivery fees shown at checkout are illustrative.</p>':'<p>The shopping bag and wishlist are stored locally in your browser. The preview does not send checkout or newsletter details.</p>');return}
 if(d.spot!==undefined){setSpot(Number(d.spot));return}
 if(d.hero!==undefined){chooseFeatured(Number(d.hero));return}
 switch(b.id){
 case 'cartBtn':cart();break;
 case 'wishBtn':reset();setFilter('saved');goCollection();break;
 case 'searchBtn':reset();goCollection();$('#searchInput').focus({preventScroll:true});break;
 case 'menuToggle':menu();break;
 case 'closeDrawer':closeDrawer();break;
 case 'closeProduct':closeProduct();break;
 case 'addBag':add(false);break;
 case 'buyNow':add(true);break;
 case 'checkout':checkout();break;
 case 'backBag':cart();break;
 case 'continueShopping':closeDrawer();goCollection();break;
 case 'resetFilters':reset();break;
 case 'filterButton':$('#filterPanel').hidden=!$('#filterPanel').hidden;b.classList.toggle('active',!$('#filterPanel').hidden);b.setAttribute('aria-expanded',String(!$('#filterPanel').hidden));break;
 case 'featureShop':openProduct(featured[featureIndex]);break;
 case 'heroPrev':chooseFeatured(featureIndex-1);break;
 case 'heroNext':chooseFeatured(featureIndex+1);break;
 case 'storyShop':openProduct('barcelona');break;
 case 'menuStory':closeDrawer();$('#story').scrollIntoView({behavior:reduce?'auto':'smooth'});break;
 }
});
$('#productDetail').addEventListener('click',e=>{if(e.target.closest('#modalImage'))$('#modalImage').classList.toggle('zoom')});
$('#backdrop').onclick=()=>closeDrawer();
$('#searchInput').addEventListener('input',renderProducts);$('#sort').addEventListener('change',renderProducts);$('#maxPrice').addEventListener('input',renderProducts);
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'&&$('#drawer').classList.contains('open'))closeDrawer();
 if(e.key==='Tab'&&$('#drawer').classList.contains('open')){let els=$$('#drawer button,#drawer input,#drawer select,#drawer textarea,#drawer a').filter(x=>!x.disabled);if(!els.length)return;const a=els[0],z=els[els.length-1];if(e.shiftKey&&document.activeElement===a){e.preventDefault();z.focus()}else if(!e.shiftKey&&document.activeElement===z){e.preventDefault();a.focus()}}
});
$('#newsletter').addEventListener('submit',e=>{e.preventDefault();$('#newsStatus').textContent='Newsletter preview only. No email was sent.';e.target.reset()});
const details=['The crest is where a story of belonging begins. Explore the details of the Barcelona jersey.','Look closely at the color, seams and visible textile details of the supplied jersey image.','The full front design brings the red and blue stripes together.'];
let spot=0;
function setSpot(i){spot=i;$('#detailVisual').dataset.active=String(i);$('#detailCaption').textContent=details[i];$$('[data-spot]').forEach(b=>b.classList.toggle('active',Number(b.dataset.spot)===i))}
const featured=['barcelona','madrid','argentina'];
const glows=['#b8c3d4','#aecbc2','#c7d8e4'];
let featureIndex=0,sceneEngine=null;
function chooseFeatured(index){featureIndex=(index+featured.length)%featured.length;const p=get(featured[featureIndex]);$('#featuredName').textContent=p.name;$('#featuredPrice').textContent=money(p.price);$('#featuredCategory').textContent=category(p);$('#heroFallback').src=asset(p.image);$('#heroFallback').alt=p.name+' jersey';$('#showroom').style.setProperty('--glow',glows[featureIndex]);$('#heroProgress').style.width=((featureIndex+1)/featured.length*100)+'%';$$('[data-hero]').forEach((b,i)=>{b.classList.toggle('active',i===featureIndex);b.setAttribute('aria-pressed',String(i===featureIndex))});if(sceneEngine)sceneEngine.load(p.image);else if(!reduce)$('#heroFallback').animate([{opacity:.4,transform:'translate(-50%,-50%) scale(.9) rotate(-10deg)'},{opacity:1,transform:'translate(-50%,-50%) scale(1) rotate(-6deg)'}],{duration:550,easing:'cubic-bezier(.2,.7,.2,1)'})}
$('#featuredThumbs').innerHTML=featured.map((id,i)=>'<button class="thumb" data-hero="'+i+'" aria-label="Show '+get(id).name+'"><img src="'+asset(get(id).image)+'" alt=""></button>').join('');
sync();renderProducts();setSpot(0);chooseFeatured(0);

// Interactive front-view mesh: a curved textured surface, animated in 3D perspective.
// No unseen back of the shirt is fabricated.
function makeScene(){
 const canvas=$('#productCanvas'),space=$('#productSpace'),hit=$('#sceneHit'),show=$('#showroom');
 const gl=canvas.getContext('webgl',{alpha:true,premultipliedAlpha:false,antialias:true,powerPreference:'low-power'});if(!gl)return null;
 const vertex=`attribute vec2 aUV;uniform float uAspect,uCanvasAspect,uYaw,uPitch,uRoll,uScale,uFloat,uTime,uDepth;varying vec2 vUV;varying float vLight;void main(){vec2 uv=aUV;float x=(uv.x-.5)*2.0;float y=(.5-uv.y)*2.0;float z=uDepth*(1.0-pow(abs(x),1.7))*(.76+.24*cos(y*1.6))+.025*sin(y*7.0+x*4.0+uTime)*sin(x*3.14159);vec3 p=vec3(x,y,z);float cy=cos(uYaw),sy=sin(uYaw);p=vec3(p.x*cy+p.z*sy,p.y,-p.x*sy+p.z*cy);float cp=cos(uPitch),sp=sin(uPitch);p=vec3(p.x,p.y*cp-p.z*sp,p.y*sp+p.z*cp);float cr=cos(uRoll),sr=sin(uRoll);p=vec3(p.x*cr-p.y*sr,p.x*sr+p.y*cr,p.z);float persp=1.0-p.z*.26;gl_Position=vec4(p.x*uScale*uAspect/uCanvasAspect,p.y*uScale+.065+uFloat,0.0,persp);vUV=uv;vLight=.99+.085*cos(x*1.9-uYaw*1.7)-.11*abs(x+uYaw*.4)+.025*sin(y*3.0);}`;
 const fragment=`precision mediump float;uniform sampler2D uImage;uniform float uReveal;uniform float uTime;varying vec2 vUV;varying float vLight;void main(){vec4 c=texture2D(uImage,vUV);if(c.a<.012)discard;float sweep=exp(-pow((vUV.x+.22*vUV.y-uReveal)*5.0,2.0));vec3 color=c.rgb*vLight+vec3(.08,.09,.1)*sweep*.33;gl_FragColor=vec4(clamp(color,0.0,1.0),c.a);}`;
 function shader(type,src){const s=gl.createShader(type);gl.shaderSource(s,src);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));return s}
 let program;try{program=gl.createProgram();gl.attachShader(program,shader(gl.VERTEX_SHADER,vertex));gl.attachShader(program,shader(gl.FRAGMENT_SHADER,fragment));gl.linkProgram(program);if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));}catch(e){console.warn('Product view fallback:',e);return null}
 gl.useProgram(program);
 let verts=[],indices=[],n=48;for(let y=0;y<=n;y++)for(let x=0;x<=n;x++)verts.push(x/n,y/n);
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){let i=y*(n+1)+x;indices.push(i,i+1,i+n+1,i+1,i+n+2,i+n+1)}
 const vb=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,vb);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(verts),gl.STATIC_DRAW);
 const pos=gl.getAttribLocation(program,'aUV');gl.enableVertexAttribArray(pos);gl.vertexAttribPointer(pos,2,gl.FLOAT,false,0,0);
 const ib=gl.createBuffer();gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,ib);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(indices),gl.STATIC_DRAW);
 const u={};['uAspect','uCanvasAspect','uYaw','uPitch','uRoll','uScale','uFloat','uTime','uDepth','uReveal','uImage'].forEach(s=>u[s]=gl.getUniformLocation(program,s));gl.uniform1i(u.uImage,0);gl.clearColor(0,0,0,0);
 const texture=gl.createTexture();gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,texture);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
 let imgAspect=.8,loaded=false,visible=true,raf=0,loadVersion=0,start=0,moveX=0,moveY=0,dead=false,drag=false,dragX=0,dragBase=0,yaw=0,pitch=0,dragOffset=0,sceneScroll=0;
 function resize(){const r=canvas.getBoundingClientRect(),dpr=Math.min(devicePixelRatio||1,1.7);const w=Math.max(1,Math.round(r.width*dpr)),h=Math.max(1,Math.round(r.height*dpr));if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h;gl.viewport(0,0,w,h)}}
 function request(){if(!raf&&!dead&&loaded&&visible)raf=requestAnimationFrame(frame)}
 function load(name){let token=++loadVersion;const img=new Image();img.onload=()=>{if(token!==loadVersion||dead)return;try{gl.bindTexture(gl.TEXTURE_2D,texture);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,img);imgAspect=img.width/img.height;loaded=true;start=performance.now();dragOffset=0;space.classList.add('webgl');request()}catch(e){space.classList.remove('webgl')}};img.onerror=()=>space.classList.remove('webgl');img.src=asset(name)}
 const ease=t=>1-Math.pow(1-Math.max(0,Math.min(1,t)),3);
 function frame(now){raf=0;if(dead||!visible||!loaded)return;resize();let elapsed=(now-start)/1000,enter=reduce?1:ease(elapsed/1.7),t=reduce?0:now/1000;let desired=reduce?0:dragOffset+moveX*.17+.065*Math.sin(t*.82);yaw+=(desired-yaw)*.075;pitch+=((reduce?0:moveY*.09)-pitch)*.075;
  const mobile=innerWidth<760;const entrance=reduce?0:1-enter;
  let angle=yaw-.60*entrance,roll=-.085-.16*entrance+.02*Math.sin(t*.74),sc=(mobile?.76:.81)*(1+.48*entrance)*(1+.12*sceneScroll);if(reduce){angle=0;roll=0}
  const f=(name,val)=>gl.uniform1f(u[name],val);gl.clear(gl.COLOR_BUFFER_BIT);f('uAspect',imgAspect);f('uCanvasAspect',canvas.width/canvas.height);f('uYaw',angle);f('uPitch',pitch+.09*entrance);f('uRoll',roll);f('uScale',sc);f('uFloat',(reduce?0:Math.sin(t*1.05)*.025)-.10*entrance+.02*sceneScroll);f('uTime',t*.8);f('uDepth',.10);f('uReveal',enter*1.45-.2);gl.drawElements(gl.TRIANGLES,indices.length,gl.UNSIGNED_SHORT,0);
  if(!reduce)request();
 }
 const onScroll=()=>{const r=show.getBoundingClientRect();sceneScroll=Math.max(0,Math.min(1,(78-r.top)/Math.max(1,r.height)));show.style.setProperty('--parallax',String(sceneScroll));request()};
 addEventListener('scroll',onScroll,{passive:true});addEventListener('resize',request);
 if('IntersectionObserver' in window)new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;if(visible)request();else if(raf){cancelAnimationFrame(raf);raf=0}},{threshold:0}).observe(space);
 if(!reduce){
  hit.addEventListener('pointermove',e=>{const r=hit.getBoundingClientRect();moveX=((e.clientX-r.left)/r.width-.5)*2;moveY=-((e.clientY-r.top)/r.height-.5)*2;if(drag){dragOffset=Math.max(-.74,Math.min(.74,dragBase+(e.clientX-dragX)/r.width*2.5))}});
  hit.addEventListener('pointerdown',e=>{drag=true;dragX=e.clientX;dragBase=dragOffset;hit.classList.add('is-dragging');try{hit.setPointerCapture(e.pointerId)}catch{}});
  const end=()=>{drag=false;hit.classList.remove('is-dragging')};hit.addEventListener('pointerup',end);hit.addEventListener('pointercancel',end);hit.addEventListener('pointerleave',()=>{if(!drag)moveX=moveY=0});hit.addEventListener('keydown',e=>{if(['ArrowLeft','ArrowRight','Enter',' '].includes(e.key)){e.preventDefault();dragOffset=e.key==='ArrowLeft'?Math.max(-.74,dragOffset-.15):e.key==='ArrowRight'?Math.min(.74,dragOffset+.15):0}});
 }
 canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();dead=true;space.classList.remove('webgl');if(raf)cancelAnimationFrame(raf);raf=0});
 return {load};
}
const launch=()=>{try{sceneEngine=makeScene()}catch(e){console.warn('Interactive view unavailable',e)}if(sceneEngine)sceneEngine.load(get(featured[featureIndex]).image);else if(!reduce){const hit=$('#sceneHit'),im=$('#heroFallback'),show=$('#showroom');hit.addEventListener('pointermove',e=>{let r=hit.getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;im.style.transform='translate(-50%,-50%) rotate('+(-5+x*8)+'deg) rotateY('+(x*26)+'deg) rotateX('+(-y*14)+'deg)'});hit.addEventListener('pointerleave',()=>im.style.transform='translate(-50%,-50%) rotate(-6deg)');addEventListener('scroll',()=>{let r=show.getBoundingClientRect();show.style.setProperty('--parallax',String(Math.max(0,Math.min(1,(78-r.top)/r.height))))},{passive:true})}
 $('#opening').classList.add('done');$('#showroom').classList.add('ready');setTimeout(()=>$('#opening').hidden=true,900)};
setTimeout(launch,reduce?0:850);
if(!reduce){let ticking=false;const storyMotion=()=>{const el=$('#detailVisual');let r=el.getBoundingClientRect();let p=Math.max(-1,Math.min(1,(innerHeight*.6-(r.top+r.height*.5))/innerHeight));el.style.setProperty('--detail-parallax',String(p));ticking=false};addEventListener('scroll',()=>{if(!ticking){ticking=true;requestAnimationFrame(storyMotion)}},{passive:true});storyMotion()}
