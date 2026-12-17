const cars = [];
 (async function startApp(){
const grid=document.querySelector('#car-grid');
const fleetState=document.createElement('p');fleetState.className='fleet-state';fleetState.setAttribute('role','status');fleetState.setAttribute('aria-live','polite');grid.before(fleetState);fleetState.textContent='Loading available vehicles…';
try { const response=await window.MusafirVehicles.list(); cars.push(...response.data); }
catch(error){ fleetState.textContent=`${error.message} Refresh to try again.`;fleetState.classList.add('is-error'); }
if(!cars.length&&!fleetState.classList.contains('is-error'))fleetState.textContent='No vehicles are available right now.';else if(cars.length)fleetState.hidden=true;
document.querySelector('.demo-note').hidden=!window.MUSAFIR_CONFIG.seedData.enabled;
document.querySelector('.filters').hidden=!cars.length;
const formatPrice=n=>new Intl.NumberFormat('en-IN').format(n);
let activeFilter='All',activeSort='featured';
const escapeHTML=value=>String(value??'').replace(/[&<>"']/g,char=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
const savedKey='safar-saved-vehicles';
let savedNames=[];
try{const stored=JSON.parse(localStorage.getItem(savedKey)||'[]');if(Array.isArray(stored))savedNames=stored.filter(name=>cars.some(car=>car.name===name))}catch{}
function sortCars(list,sort=activeSort){
  const sorted=list.slice();
  if(sort==='price-low')sorted.sort((a,b)=>a.price-b.price||a.index-b.index);
  if(sort==='price-high')sorted.sort((a,b)=>b.price-a.price||a.index-b.index);
  if(sort==='seats')sorted.sort((a,b)=>b.seats-a.seats||a.index-b.index);
  if(sort==='name')sorted.sort((a,b)=>`${a.brand} ${a.name}`.localeCompare(`${b.brand} ${b.name}`));
  return sorted;
}
function drawCars(filter=activeFilter,sort=activeSort,animate=false){
  activeFilter=filter;activeSort=sort;
  const first=new Map([...grid.children].map(card=>[card.dataset.carName,card.getBoundingClientRect()]));
  const list=sortCars(cars.map((car,index)=>({...car,index})).filter(car=>filter==='All'||car.category===filter),sort);
  grid.replaceChildren();
  list.forEach(car=>{
    const card=document.createElement('article');card.className='car-card';card.dataset.carName=car.name;
    const saved=savedNames.includes(car.name);
    card.innerHTML=`<div class="car-image-wrap"><img class="car-photo" src="${car.image}" alt="${car.alt}" loading="${car.index<3?'eager':'lazy'}" onerror="this.onerror=null;this.src='https://images.unsplash.com/photo-1519641471654-76ce0107ad1b?auto=format&fit=crop&w=1200&q=80'"><span class="car-category">${car.category.toUpperCase()}</span><button class="save-vehicle${saved?' is-saved':''}" type="button" data-save="${car.name}" aria-pressed="${saved}" aria-label="${saved?'Remove':'Save'} ${car.brand} ${car.name}">${saved?'★':'☆'}</button></div><div class="car-info"><div class="car-topline"><div><span class="car-brand">${car.brand}</span><h3>${car.name}</h3></div><div class="car-price">₹${formatPrice(car.price)}<small>PER DAY*</small></div></div><button class="car-expand" type="button" data-expand aria-expanded="false">VIEW SPECS <span>＋</span></button><div class="car-specs"><span>${car.gear}</span><span>${car.fuel}</span><span>${car.seats} seats</span></div><div class="car-actions"><button type="button" data-details="${car.index}">VIEW DETAILS <span>↗</span></button><a class="book-car" href="#booking" data-book="${car.name}">BOOK NOW <span>↗</span></a></div></div>`;
    grid.append(card);
  });
  if(animate&&window.gsap){
    [...grid.children].forEach((card,index)=>{
      const rect=first.get(card.dataset.carName);
      if(rect){const next=card.getBoundingClientRect();window.gsap.fromTo(card,{x:rect.left-next.left,y:rect.top-next.top},{x:0,y:0,duration:.52,ease:'power3.out',clearProps:'transform',overwrite:'auto'})}
      else window.gsap.fromTo(card,{opacity:0,y:10},{opacity:1,y:0,duration:.28,delay:index*.018,ease:'power2.out',clearProps:'transform'});
    });
  }
  const count=document.querySelector('[data-fleet-count]');if(count)count.dataset.countTo=String(cars.length);
}
drawCars();
const filters=document.querySelector('.filters');
const fleetTools=document.createElement('div');fleetTools.className='fleet-tools';fleetTools.innerHTML='<label class="fleet-sort"><span>SORT BY</span><select id="fleet-sort" aria-label="Sort vehicles"><option value="featured">Featured</option><option value="price-low">Price: low to high</option><option value="price-high">Price: high to low</option><option value="seats">Most seats</option><option value="name">Name: A to Z</option></select></label><button class="shortlist-toggle" type="button" aria-expanded="false" aria-controls="saved-shortlist">SAVED <span data-shortlist-count>0</span></button>';
const fleetToolbar=document.createElement('div');fleetToolbar.className='fleet-toolbar';filters.before(fleetToolbar);fleetToolbar.append(filters,fleetTools);
const fleetSection=grid.closest('.fleet');
const shortlist=document.createElement('section');shortlist.className='saved-shortlist';shortlist.id='saved-shortlist';shortlist.setAttribute('aria-label','Saved vehicles');shortlist.hidden=true;
shortlist.innerHTML='<div class="saved-shortlist-heading"><div><span class="eyebrow">YOUR SHORTLIST</span><h3>Keep a few in mind.</h3><p>Drag to arrange, or use the move buttons.</p></div><button class="shortlist-close" type="button" aria-label="Close saved vehicles">×</button></div><ol class="shortlist-list" id="shortlist-list"></ol><p class="shortlist-empty">No saved cars yet. Use the bookmark on a vehicle to add one.</p>';
grid.before(shortlist);
const undoNotice=document.createElement('div');undoNotice.className='shortlist-undo';undoNotice.setAttribute('role','status');undoNotice.setAttribute('aria-live','polite');undoNotice.hidden=true;undoNotice.innerHTML='<span>Vehicle removed from shortlist.</span><button type="button" data-shortlist-undo>UNDO</button>';
shortlist.after(undoNotice);
const brandStrip=document.createElement('section');brandStrip.className='brand-strip';brandStrip.setAttribute('aria-label','Manufacturers represented in the MUSAFIR sample fleet');
brandStrip.innerHTML='<span class="brand-strip-label">IN THE SAMPLE FLEET</span><div class="brand-track"><div class="brand-track-group"><span>MAHINDRA</span><span>HYUNDAI</span><span>TOYOTA</span><span>HONDA</span><span>MARUTI SUZUKI</span></div><div class="brand-track-group" aria-hidden="true"><span>MAHINDRA</span><span>HYUNDAI</span><span>TOYOTA</span><span>HONDA</span><span>MARUTI SUZUKI</span></div></div>';
fleetSection.after(brandStrip);brandStrip.hidden=!window.MUSAFIR_CONFIG.seedData.enabled;
const savedList=shortlist.querySelector('.shortlist-list');
const emptyShortlist=shortlist.querySelector('.shortlist-empty');
const shortlistToggle=fleetTools.querySelector('.shortlist-toggle');
let shortlistOpen=false,removedSaved=null,undoTimer=0;
const persistSaved=()=>{try{localStorage.setItem(savedKey,JSON.stringify(savedNames))}catch{}};
const updateSavedButtons=()=>{
  grid.querySelectorAll('[data-save]').forEach(button=>{const saved=savedNames.includes(button.dataset.save);button.classList.toggle('is-saved',saved);button.setAttribute('aria-pressed',String(saved));button.setAttribute('aria-label',`${saved?'Remove':'Save'} ${button.dataset.save} ${saved?'from':'to'} shortlist`);button.textContent=saved?'★':'☆'});
  fleetTools.querySelector('[data-shortlist-count]').textContent=String(savedNames.length);
};
function drawShortlist(animate=false){
  const before=new Map([...savedList.children].map(row=>[row.dataset.savedName,row.getBoundingClientRect()]));savedList.replaceChildren();
  savedNames.forEach((name,index)=>{
    const car=cars.find(item=>item.name===name);if(!car)return;
    const row=document.createElement('li');row.className='shortlist-item';row.dataset.savedName=name;row.draggable=true;row.tabIndex=0;row.setAttribute('aria-label',`${car.brand} ${car.name}, position ${index+1} of ${savedNames.length}`);
    const image=document.createElement('img');image.src=car.image;image.alt='';image.loading='lazy';image.onerror=()=>{image.onerror=null;image.src='/assets/black-sedan.svg'};
    const info=document.createElement('div');info.className='shortlist-item-info';info.innerHTML=`<span>${car.brand} · ${car.category}</span><strong>${car.name}</strong><small>₹${formatPrice(car.price)} / day</small>`;
    const controls=document.createElement('div');controls.className='shortlist-item-controls';
    const up=document.createElement('button');up.type='button';up.textContent='↑';up.disabled=index===0;up.setAttribute('aria-label',`Move ${car.name} up`);up.addEventListener('click',()=>moveSaved(index,index-1));
    const down=document.createElement('button');down.type='button';down.textContent='↓';down.disabled=index===savedNames.length-1;down.setAttribute('aria-label',`Move ${car.name} down`);down.addEventListener('click',()=>moveSaved(index,index+1));
    const remove=document.createElement('button');remove.type='button';remove.textContent='×';remove.setAttribute('aria-label',`Remove ${car.name} from shortlist`);remove.addEventListener('click',()=>removeSaved(index,row));
    controls.append(up,down,remove);row.append(image,info,controls);savedList.append(row);
  });
  emptyShortlist.hidden=savedNames.length>0;shortlist.hidden=!shortlistOpen;shortlistToggle.setAttribute('aria-expanded',String(shortlistOpen));updateSavedButtons();
  if(animate&&window.gsap)[...savedList.children].forEach(row=>{const rect=before.get(row.dataset.savedName);if(rect){const next=row.getBoundingClientRect();window.gsap.fromTo(row,{x:rect.left-next.left,y:rect.top-next.top},{x:0,y:0,duration:.4,ease:'power3.out',clearProps:'transform'})}});
}
function moveSaved(from,to){if(from<0||to<0||from>=savedNames.length||to>=savedNames.length)return;const [name]=savedNames.splice(from,1);savedNames.splice(to,0,name);persistSaved();drawShortlist(true)}
function showUndo(){window.clearTimeout(undoTimer);undoNotice.hidden=false;undoNotice.classList.remove('is-visible');requestAnimationFrame(()=>undoNotice.classList.add('is-visible'));undoTimer=window.setTimeout(()=>{removedSaved=null;undoNotice.classList.remove('is-visible');window.setTimeout(()=>undoNotice.hidden=true,220)},6500)}
function removeSaved(index,row){const name=savedNames[index];if(!name)return;const finish=()=>{savedNames.splice(index,1);persistSaved();drawShortlist(true);removedSaved={name,index};showUndo()};if(window.gsap)window.gsap.to(row,{height:0,opacity:0,y:-8,marginBottom:0,duration:.24,ease:'power2.in',onComplete:finish});else finish()}
function toggleSaved(name){const index=savedNames.indexOf(name);if(index>=0){removeSaved(index,[...savedList.children].find(row=>row.dataset.savedName===name));return}savedNames.push(name);persistSaved();shortlistOpen=true;drawShortlist(true)}
shortlistToggle.addEventListener('click',()=>{shortlistOpen=!shortlistOpen;drawShortlist();if(shortlistOpen)shortlist.scrollIntoView({behavior:'smooth',block:'nearest'})});
shortlist.querySelector('.shortlist-close').addEventListener('click',()=>{shortlistOpen=false;drawShortlist()});
undoNotice.querySelector('[data-shortlist-undo]').addEventListener('click',()=>{if(!removedSaved)return;window.clearTimeout(undoTimer);savedNames.splice(Math.min(removedSaved.index,savedNames.length),0,removedSaved.name);removedSaved=null;persistSaved();drawShortlist(true);undoNotice.classList.remove('is-visible');window.setTimeout(()=>undoNotice.hidden=true,220)});
let draggingName=null;
savedList.addEventListener('dragstart',event=>{const row=event.target.closest('.shortlist-item');if(!row)return;draggingName=row.dataset.savedName;event.dataTransfer.effectAllowed='move';event.dataTransfer.setData('text/plain',draggingName);requestAnimationFrame(()=>row.classList.add('is-dragging'))});
savedList.addEventListener('dragover',event=>{event.preventDefault();const row=event.target.closest('.shortlist-item');savedList.querySelectorAll('.drop-before,.drop-after').forEach(item=>item.classList.remove('drop-before','drop-after'));if(row&&row.dataset.savedName!==draggingName)row.classList.add(event.clientY>row.getBoundingClientRect().top+row.offsetHeight/2?'drop-after':'drop-before')});
savedList.addEventListener('drop',event=>{event.preventDefault();const row=event.target.closest('.shortlist-item');const from=savedNames.indexOf(draggingName);if(row&&from>=0){let to=savedNames.indexOf(row.dataset.savedName);if(event.clientY>row.getBoundingClientRect().top+row.offsetHeight/2)to++;if(from<to)to--;if(from!==to)moveSaved(from,to)}draggingName=null;savedList.querySelectorAll('.drop-before,.drop-after,.is-dragging').forEach(item=>item.classList.remove('drop-before','drop-after','is-dragging'))});
savedList.addEventListener('dragend',()=>{draggingName=null;savedList.querySelectorAll('.drop-before,.drop-after,.is-dragging').forEach(item=>item.classList.remove('drop-before','drop-after','is-dragging'))});
drawShortlist();
fleetTools.querySelector('#fleet-sort').addEventListener('change',event=>drawCars(activeFilter,event.target.value,true));
document.querySelectorAll('.filter').forEach(button=>button.addEventListener('click',()=>{document.querySelector('.filter.active')?.classList.remove('active');button.classList.add('active');drawCars(button.dataset.filter,activeSort,true)}));
const dialog=document.querySelector('#car-dialog');
grid.addEventListener('click',event=>{
  const bookLink=event.target.closest('[data-book]');
  if(bookLink){event.preventDefault();startBooking(bookLink.dataset.book);return}
  const saveButton=event.target.closest('[data-save]');
  if(saveButton){toggleSaved(saveButton.dataset.save);return}
  const expandButton=event.target.closest('[data-expand]');
  if(expandButton){
    const card=expandButton.closest('.car-card');const expand=!card.classList.contains('is-expanded');
    grid.querySelectorAll('.car-card.is-expanded').forEach(item=>{item.classList.remove('is-expanded');item.querySelector('[data-expand]')?.setAttribute('aria-expanded','false')});
    card.classList.toggle('is-expanded',expand);expandButton.setAttribute('aria-expanded',String(expand));expandButton.querySelector('span').textContent=expand?'−':'＋';return;
  }
  const button=event.target.closest('[data-details]');
  if(!button)return;
  const car=cars[Number(button.dataset.details)];
  dialog.querySelector('.dialog-image').style.backgroundImage=`url("${car.image}")`;
  dialog.querySelector('.dialog-body').innerHTML=`<span class="eyebrow">${car.brand.toUpperCase()} · ${car.category.toUpperCase()}</span><h2>${car.name}</h2><p>${car.gear} · ${car.fuel} · ${car.seats} seats</p><p>Sample demo rate: ₹${formatPrice(car.price)} per day. Availability, final pricing and rental terms are confirmed by the rental provider.</p><a class="button button-gold" href="#booking" data-book="${car.name}">CHECK YOUR DATES ↗</a>`;
  dialog.showModal();
});
dialog.querySelector('.dialog-close').addEventListener('click',()=>dialog.close());dialog.addEventListener('click',e=>{if(e.target===dialog)dialog.close()});
dialog.querySelector('.dialog-body').addEventListener('click',event=>{
  const link=event.target.closest('[data-book]');if(!link)return;
  event.preventDefault();dialog.close();startBooking(link.dataset.book);
});
const header=document.querySelector('.site-header');window.addEventListener('scroll',()=>header.classList.toggle('scrolled',window.scrollY>35),{passive:true});
const menu=document.querySelector('.menu-toggle'),nav=document.querySelector('.nav');
const closeNav=()=>{nav.classList.remove('open');menu.setAttribute('aria-expanded','false');menu.setAttribute('aria-label','Open menu')};
menu.addEventListener('click',()=>{const open=nav.classList.toggle('open');menu.setAttribute('aria-expanded',String(open));menu.setAttribute('aria-label',open?'Close menu':'Open menu')});
nav.querySelectorAll('a').forEach(link=>link.addEventListener('click',closeNav));

const accountDialog=document.querySelector('#account-dialog');
const accountForm=document.querySelector('#account-form');
const accountNote=document.querySelector('#account-note');
const googleSignInNote=document.querySelector('#google-signin-note');
let googleLibraryPromise=null,googleButtonRendered=false;
async function renderGoogleSignIn(){
  if(document.querySelector('#google-signin-section').hidden)return;
  const clientId=window.MUSAFIR_CONFIG.googleClientId;
  if(!clientId){googleSignInNote.textContent='Google sign-in is not configured. Set VITE_GOOGLE_CLIENT_ID and rebuild/restart.';return;}
  if(googleButtonRendered)return;
  googleSignInNote.textContent='Loading Google sign-in…';
  try{
    if(!window.google?.accounts?.id){
      if(!googleLibraryPromise)googleLibraryPromise=new Promise((resolve,reject)=>{
        const script=document.createElement('script');script.src='https://accounts.google.com/gsi/client';script.async=true;script.defer=true;
        script.onload=resolve;script.onerror=()=>reject(new Error('Google sign-in could not load. Check your network connection.'));
        document.head.append(script);
      });
      await googleLibraryPromise;
    }
    window.google.accounts.id.initialize({client_id:clientId,callback:async credentialResponse=>{
      if(!credentialResponse.credential)return;
      if(window.MUSAFIR_CONFIG.seedData.enabled){googleSignInNote.textContent='Google credentials were not sent. Set VITE_ENABLE_SEED_DATA=false and connect the backend Google verification endpoint to finish sign-in.';return;}
      googleSignInNote.textContent='Verifying your Google account…';
      try{
        const response=await window.MusafirAuth.googleLogin(credentialResponse.credential);
        const token=response.accessToken||response.token;if(!token)throw new Error('The authentication service did not return an application access token.');
        const user=response.user||response;window.MusafirAuth.setSession(token);
        demoAccount={name:user.name||user.fullName||user.email||'MUSAFIR member',email:user.email||''};
        googleSignInNote.textContent='Google sign-in successful.';accountNote.textContent='Your account is connected.';accountNote.classList.add('is-success');
        renderDemoAccount();continueAfterSignIn();
      }catch(error){googleSignInNote.textContent=error.message;}
    }});
    const holder=document.querySelector('#google-signin-button');holder.replaceChildren();
    window.google.accounts.id.renderButton(holder,{type:'standard',theme:'outline',size:'large',text:'continue_with',shape:'rectangular',width:Math.min(360,Math.floor(holder.parentElement.clientWidth))});
    googleButtonRendered=true;googleSignInNote.textContent='';
  }catch(error){googleSignInNote.textContent=error.message;}
}
const accountSession=document.querySelector('#account-session');
const accountName=accountForm.elements.name;
const accountEmail=accountForm.elements.email;
const accountPassword=accountForm.elements.password;
let accountMode='login';
let pendingBookingCar=null;
const readDemoAccount=()=>{try{return JSON.parse(localStorage.getItem('safar-demo-account')||'null')}catch{return null}};
const readDemoProfile=()=>{try{return JSON.parse(localStorage.getItem('safar-demo-profile')||'null')}catch{return null}};
const readDemoBookings=()=>{try{const bookings=JSON.parse(localStorage.getItem('safar-demo-bookings')||'[]');return Array.isArray(bookings)?bookings:[]}catch{return []}};
let demoAccount=window.MUSAFIR_CONFIG.seedData.enabled?readDemoAccount():null;
let demoProfile=window.MUSAFIR_CONFIG.seedData.enabled?(readDemoProfile()||demoAccount):null;
function renderMyBookings(){
  const panel=document.querySelector('#my-bookings');
  const list=document.querySelector('#my-bookings-list');
  panel.hidden=!demoAccount||!window.MUSAFIR_CONFIG.seedData.enabled;
  list.replaceChildren();
  if(!demoAccount||!window.MUSAFIR_CONFIG.seedData.enabled)return;
  const bookings=readDemoBookings().filter(booking=>booking.email===demoAccount.email).slice().reverse();
  if(!bookings.length){
    const empty=document.createElement('p');empty.className='my-bookings-empty';
    empty.textContent='No demo trips yet. Search the fleet and confirm a booking to see it here.';
    list.append(empty);return;
  }
  bookings.forEach(booking=>{
    const car=cars.find(item=>item.name===booking.car?.name||booking.vehicle===`${item.brand} ${item.name}`||booking.vehicle===item.name);
    const card=document.createElement('article');card.className='my-booking-card';
    if(car){
      const imageWrap=document.createElement('div');imageWrap.className='my-booking-image';
      const image=document.createElement('img');image.src='/assets/black-sedan.svg';image.alt='Black premium sedan';image.loading='lazy';
      image.onerror=()=>{image.onerror=null;imageWrap.remove()};imageWrap.append(image);card.append(imageWrap);
    }
    const details=document.createElement('div');details.className='my-booking-details';
    const state=document.createElement('span');state.className='my-booking-state';state.textContent='DEMO CONFIRMED';
    const title=document.createElement('h4');title.textContent=booking.vehicle||`${booking.car?.brand||''} ${booking.car?.name||'Vehicle'}`.trim();
    const trip=document.createElement('p');trip.textContent=`${booking.city} · ${booking.pickup} to ${booking.returnDate}`;
    const reference=document.createElement('span');reference.className='my-booking-reference';reference.textContent=`REFERENCE ${booking.reference}`;
    const total=document.createElement('strong');total.className='my-booking-total';total.textContent=`INR ${formatPrice(booking.total)}`;
    details.append(state,title,trip,reference,total);card.append(details);list.append(card);
  });
}
function renderDemoAccount(){
  const accountLink=nav.querySelector('[data-account-open]');
  accountLink.textContent=demoAccount?`Hi, ${demoAccount.name.split(' ')[0].slice(0,12)}`:'Login / Sign up';
  accountSession.replaceChildren();
  accountSession.hidden=!demoAccount;
  accountForm.hidden=Boolean(demoAccount);
  document.querySelector('.account-tabs').hidden=Boolean(demoAccount);
  document.querySelector('#google-signin-section').hidden=Boolean(demoAccount);
  renderMyBookings();
  if(!demoAccount)return;
  const detail=document.createElement('div');
  detail.textContent=`Signed in as ${demoAccount.name} (${demoAccount.email}).`;
  const historyTitle=document.createElement('p');
  historyTitle.className='account-bookings-title';historyTitle.textContent='YOUR DEMO BOOKINGS';
  const bookings=readDemoBookings().filter(booking=>booking.email===demoAccount.email);
  const history=document.createElement('div');history.className='account-booking-list';
  if(bookings.length){
    bookings.slice().reverse().forEach(booking=>{
      const item=document.createElement('article');item.className='account-booking-item';
      const name=document.createElement('strong');name.textContent=`${booking.vehicle} · ${booking.city}`;
      const details=document.createElement('span');details.textContent=`${booking.pickup} to ${booking.returnDate} · ${booking.reference}`;
      item.append(name,details);history.append(item);
    });
  }else{
    const empty=document.createElement('p');empty.className='account-bookings-empty';empty.textContent='Your confirmed demo trips will appear here.';history.append(empty);
  }
  const continueButton=document.createElement('button');
  continueButton.type='button';continueButton.className='account-continue button button-gold';continueButton.textContent='START A BOOKING';
  continueButton.addEventListener('click',()=>{accountDialog.close();scrollToBooking()});
  const viewBookings=document.createElement('button');
  viewBookings.type='button';viewBookings.className='account-view-bookings';viewBookings.textContent=`VIEW MY BOOKINGS (${bookings.length})`;
  historyTitle.hidden=!window.MUSAFIR_CONFIG.seedData.enabled;history.hidden=!window.MUSAFIR_CONFIG.seedData.enabled;viewBookings.hidden=!window.MUSAFIR_CONFIG.seedData.enabled;
  viewBookings.addEventListener('click',()=>{accountDialog.close();document.querySelector('#my-bookings').scrollIntoView({behavior:'smooth',block:'start'})});
  const logout=document.createElement('button');
  logout.type='button';logout.className='account-logout';logout.textContent='SIGN OUT';
  logout.addEventListener('click',()=>{
    window.MusafirAuth.setSession(null);
    demoAccount=null;localStorage.removeItem('safar-demo-account');
    accountNote.textContent='You are signed out of this demo.';accountNote.classList.remove('is-success');
    renderDemoAccount();setAccountMode('login');renderGoogleSignIn();
  });
  accountSession.append(detail,historyTitle,history,continueButton,viewBookings,logout);
}
function setAccountMode(mode){
  accountMode=mode;
  const signup=mode==='signup';
  document.querySelectorAll('[data-account-mode]').forEach(tab=>{
    const active=tab.dataset.accountMode===mode;tab.classList.toggle('is-active',active);tab.setAttribute('aria-selected',String(active));
  });
  document.querySelector('.account-name-field').hidden=!signup;
  accountName.required=signup;
  accountName.autocomplete=signup?'name':'off';
  accountPassword.autocomplete=signup?'new-password':'current-password';
  accountForm.querySelector('.account-submit').innerHTML=signup?'CREATE DEMO ACCOUNT <span>↗</span>':'LOG IN <span>↗</span>';
  document.querySelector('#account-title').textContent=signup?'Create your MUSAFIR profile.':'Your next journey starts here.';
  accountNote.textContent='Demo only. Your password is never saved.';accountNote.classList.remove('is-success');
}
document.querySelectorAll('[data-account-mode]').forEach(tab=>tab.addEventListener('click',()=>setAccountMode(tab.dataset.accountMode)));
nav.querySelector('[data-account-open]').addEventListener('click',event=>{
  event.preventDefault();closeNav();
  if(demoAccount){
    accountNote.textContent=`Welcome back, ${demoAccount.name.split(' ')[0]}. Your demo account is ready.`;
    accountNote.classList.add('is-success');
  }else setAccountMode('login');
  if(demoAccount)accountEmail.value=demoAccount.email;
  if(!accountDialog.open){accountDialog.showModal();renderGoogleSignIn();}
});
accountDialog.querySelector('[data-dialog-close]').addEventListener('click',()=>accountDialog.close());
accountDialog.addEventListener('click',event=>{if(event.target===accountDialog)accountDialog.close()});
accountForm.addEventListener('submit',async event=>{
  event.preventDefault();if(!accountForm.reportValidity())return;
  if(!window.MUSAFIR_CONFIG.seedData.enabled){
    const submit=accountForm.querySelector('.account-submit');submit.disabled=true;accountNote.textContent='Connecting to your account…';
    try {
      const payload=accountMode==='signup'?{name:accountName.value.trim(),email:accountEmail.value.trim().toLowerCase(),password:accountPassword.value}:{email:accountEmail.value.trim().toLowerCase(),password:accountPassword.value};
      const response=accountMode==='signup'?await window.MusafirAuth.register(payload):await window.MusafirAuth.login(payload);
      const user=response.user||response;window.MusafirAuth.setSession(response.accessToken||response.token);
      demoAccount={name:user.name||user.fullName||payload.email,email:user.email||payload.email};accountNote.textContent='Signed in. Your account service is connected.';accountNote.classList.add('is-success');renderDemoAccount();continueAfterSignIn();
    } catch(error) { accountNote.textContent=error.message;accountNote.classList.remove('is-success'); }
    finally { submit.disabled=false; }
    return;
  }
  const email=accountEmail.value.trim().toLowerCase();
  if(accountMode==='signup'){
    demoAccount={name:accountName.value.trim(),email};
    demoProfile=demoAccount;
    localStorage.setItem('safar-demo-profile',JSON.stringify(demoProfile));
    localStorage.setItem('safar-demo-account',JSON.stringify(demoAccount));
    accountNote.textContent=`Demo profile created for ${email}. Taking you to your trip details...`;
  }else{
    if(!demoProfile||demoProfile.email!==email){
      accountNote.textContent='No demo profile matches that email on this device. Choose SIGN UP to create one.';
      accountNote.classList.remove('is-success');return;
    }
    demoAccount=demoProfile;localStorage.setItem('safar-demo-account',JSON.stringify(demoAccount));
    accountNote.textContent=`Welcome back, ${demoAccount.name.split(' ')[0]}. Taking you to your trip details...`;
  }
  accountNote.classList.add('is-success');renderDemoAccount();continueAfterSignIn();
});
renderDemoAccount();
const searchForm=document.querySelector('#search-form');
const searchNote=document.querySelector('#search-note');
const pickup=document.querySelector('[name="pickup"]');
const ret=document.querySelector('[name="return"]');
const citySelect=searchForm.elements.city;
const categorySelect=searchForm.elements.category;
const bookingDialog=document.querySelector('#booking-dialog');
const bookingSummary=document.querySelector('#booking-summary');
const bookingNote=document.querySelector('#booking-note');
const confirmBooking=document.querySelector('#confirm-booking');
const bookingViewAccount=document.querySelector('#booking-view-account');
function scrollToBooking(){
  closeNav();document.querySelector('#booking').scrollIntoView({behavior:'smooth',block:'start'});
  window.setTimeout(()=>citySelect.focus({preventScroll:true}),450);
}
nav.querySelector('[data-booking-open]').addEventListener('click',event=>{
  event.preventDefault();scrollToBooking();
});
let selectedVehicle=null;
let activeBooking=null;
function showBookingConfirmation(car){
  if(!citySelect.value||!pickup.value||!ret.value){
    searchNote.textContent=`Choose a city and dates to check the ${car.name}.`;
    document.querySelector('#booking').scrollIntoView({behavior:'smooth'});
    return;
  }
  if(ret.value<=pickup.value){searchNote.textContent='Choose a return date after your pick-up date.';return}
  if(!demoAccount){
    pendingBookingCar=car;setAccountMode('signup');
    accountNote.textContent='Create a demo account or log in to continue with this trip.';
    if(!accountDialog.open){accountDialog.showModal();renderGoogleSignIn();}
    return;
  }
  const days=Math.round((Date.parse(ret.value)-Date.parse(pickup.value))/86400000);
  activeBooking={car,vehicle:`${car.brand} ${car.name}`,city:citySelect.value,pickup:pickup.value,returnDate:ret.value,days,total:car.price*days};
  const rows=[
    ['Vehicle',`${car.brand} ${car.name}`],
    ['Pick-up city',activeBooking.city],
    ['Pick-up',activeBooking.pickup],
    ['Return',activeBooking.returnDate],
    ['Duration',`${days} ${days===1?'day':'days'}`],
    ['Rate per day',`INR ${formatPrice(car.price)}`],
    [window.MUSAFIR_CONFIG.seedData.enabled?'Estimated demo total':'Estimated total',`INR ${formatPrice(activeBooking.total)}`,'booking-total'],
  ];
  bookingSummary.replaceChildren();
  rows.forEach(([label,value,className])=>{
    const term=document.createElement('dt');term.textContent=label;
    const detail=document.createElement('dd');detail.textContent=value;if(className)detail.className=className;
    bookingSummary.append(term,detail);
  });
  bookingNote.textContent=window.MUSAFIR_CONFIG.seedData.enabled?'Demo only. No real reservation or payment will be made.':'Your request will be sent to the rental provider when confirmed.';
  bookingNote.classList.remove('is-success');
  document.querySelector('#booking-dialog-title').textContent='Review your trip.';
  document.querySelector('.booking-dialog-intro').textContent=window.MUSAFIR_CONFIG.seedData.enabled?'Check the details before confirming this demo request.':'Check your trip details before sending the booking request.';
  bookingViewAccount.hidden=true;
  confirmBooking.disabled=false;confirmBooking.textContent=window.MUSAFIR_CONFIG.seedData.enabled?'CONFIRM DEMO BOOKING':'SEND BOOKING REQUEST';
  bookingDialog.showModal();
}
function continueAfterSignIn(){
  const car=pendingBookingCar;pendingBookingCar=null;
  window.setTimeout(()=>{
    if(accountDialog.open)accountDialog.close();
    if(car){showBookingConfirmation(car);return}
    searchNote.textContent=`Welcome, ${demoAccount.name.split(' ')[0]}. Choose your city and dates to begin a demo booking.`;
    scrollToBooking();
  },650);
}
function startBooking(name){
  const car=cars.find(item=>item.name===name);if(!car)return;
  selectedVehicle=car;categorySelect.value=car.category;
  const ready=citySelect.value&&pickup.value&&ret.value&&ret.value>pickup.value;
  if(ready){showBookingConfirmation(car);return}
  searchNote.textContent=`${car.name} selected. Choose your city and dates to review a demo booking.`;
  document.querySelector('#booking').scrollIntoView({behavior:'smooth'});
}
searchForm.addEventListener('submit',event=>{
  event.preventDefault();
  if(!searchForm.reportValidity())return;
  if(ret.value<=pickup.value){searchNote.textContent='Choose a return date after your pick-up date.';return}
  const form=new FormData(searchForm);const category=form.get('category');
  const matches=cars.filter(car=>category==='Any vehicle'||car.category===category);
  searchNote.textContent=`${matches.length} ${window.MUSAFIR_CONFIG.seedData.enabled?'demo ':''}${category==='Any vehicle'?'vehicles':category+'s'} for ${form.get('city')}. Choose a car to review your trip; no reservation has been made.`;
  document.querySelector('#fleet').scrollIntoView({behavior:'smooth'});
  document.querySelector(`.filter[data-filter="${category==='Any vehicle'?'All':category}"]`)?.click();
});
confirmBooking.addEventListener('click',async()=>{
  if(!activeBooking)return;
  if(!window.MUSAFIR_CONFIG.seedData.enabled){confirmBooking.disabled=true;bookingNote.textContent='Sending your booking request…';try{await window.MusafirBookings.create({vehicleId:activeBooking.car.id||activeBooking.car.name,city:activeBooking.city,pickup:activeBooking.pickup,returnDate:activeBooking.returnDate});bookingNote.textContent='Your booking request was sent to the rental provider.';bookingNote.classList.add('is-success');confirmBooking.textContent='REQUEST SENT';}catch(error){bookingNote.textContent=error.message;confirmBooking.disabled=false;}return;}
  const reference=`MUSAFIR-${Date.now().toString(36).toUpperCase()}`;
  activeBooking.reference=reference;activeBooking.email=demoAccount.email;
  const bookings=readDemoBookings();bookings.push(activeBooking);
  localStorage.setItem('safar-demo-bookings',JSON.stringify(bookings));renderDemoAccount();
  bookingNote.textContent=`Demo request ${reference} is confirmed for ${activeBooking.car.name} in ${activeBooking.city}. No provider was contacted and no payment was taken.`;
  bookingNote.classList.add('is-success');confirmBooking.disabled=true;confirmBooking.textContent='DEMO REQUEST RECORDED';
  document.querySelector('#booking-dialog-title').textContent='Your demo trip is confirmed.';
  document.querySelector('.booking-dialog-intro').textContent='Your confirmation is saved in this browser under My demo bookings.';
  bookingViewAccount.hidden=false;
});
bookingViewAccount.addEventListener('click',()=>{
  bookingDialog.close();renderDemoAccount();
  document.querySelector('#my-bookings').scrollIntoView({behavior:'smooth',block:'start'});
});
bookingDialog.querySelectorAll('[data-booking-close]').forEach(button=>button.addEventListener('click',()=>bookingDialog.close()));
bookingDialog.addEventListener('click',event=>{if(event.target===bookingDialog)bookingDialog.close()});
const today=new Date();
const localIso=date=>{const localDate=new Date(date.getTime()-date.getTimezoneOffset()*60000);return localDate.toISOString().slice(0,10)};
pickup.min=localIso(today);ret.min=localIso(today);
pickup.addEventListener('change',()=>{ret.min=pickup.value;if(ret.value&&ret.value<=pickup.value)ret.value=''});

// Small editorial reveals and image drift give the page a sense of movement as you travel down it.
const reducedMotion=matchMedia('(prefers-reduced-motion: reduce)').matches;
const revealTargets=document.querySelectorAll('.booking-intro,.booking-form,.section-heading,.car-card,.story-content,.comfort-image,.comfort-copy,.road-copy,.why-grid article,.how>.eyebrow,.how>h2,.steps article,.quote blockquote,.quote-credit,.faq>div,.faq-list details,.final-cta>*');
revealTargets.forEach((element,index)=>{element.classList.add('scroll-reveal');if(element.matches('.car-card,.why-grid article,.steps article'))element.style.setProperty('--reveal-delay',`${(index%3)*90}ms`)});
if(!reducedMotion&&'IntersectionObserver'in window){
  const revealObserver=new IntersectionObserver(entries=>entries.forEach(entry=>{if(entry.isIntersecting){entry.target.classList.add('is-visible');revealObserver.unobserve(entry.target)}}),{threshold:.14,rootMargin:'0px 0px -35px 0px'});
  document.querySelectorAll('.scroll-reveal').forEach(element=>revealObserver.observe(element));
}else{document.querySelectorAll('.scroll-reveal').forEach(element=>element.classList.add('is-visible'))}

if(!reducedMotion){
  const parallaxItems=[...document.querySelectorAll('.story-bg,.road-image')];let ticking=false;
  const moveImages=()=>{const viewHeight=window.innerHeight;parallaxItems.forEach(image=>{const bounds=image.parentElement.getBoundingClientRect();if(bounds.bottom>0&&bounds.top<viewHeight){const progress=(viewHeight-bounds.top)/(viewHeight+bounds.height);image.style.setProperty('--scroll-shift',`${(progress-.5)*34}px`)}});ticking=false};
  window.addEventListener('scroll',()=>{if(!ticking){requestAnimationFrame(moveImages);ticking=true}},{passive:true});moveImages();
}
})();
