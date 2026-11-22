console.log("script.js PRO - Version complete avec livraison, suivi, notifications - FIX COMMANDES + LANGUE + ACCUEIL");
let LIEN_PAYPAL="https://paypal.me/boutiqueart", LIEN_STRIPE="https://buy.stripe.com/test_123456", LIEN_BANCONTACT="https://buy.stripe.com/test_123456", IBAN_BE="BE00 0000 0000 0000", NUM_MOMO="697919116", NUM_ORANGE="697919116", EMAIL_COMMANDE="boutiqueart@gmail.com";
let RESEAUX={}; let GERANTS=[];
let PRIX_LIV = { bruxellesRetrait:0, bruxelles:5, belgique:8, france:12, franceExpress:18, paysbas:12, luxembourg:10, europeStd:15, europeExp:20, yaoundeRetrait:0, yaounde:3, cameroun:7 };
const firebaseConfig={apiKey:"AIzaSyAbZDuxOEFvYuY5_bPG3CMRm2TWlgsreLY",authDomain:"boutique-art-2c5bc.firebaseapp.com",projectId:"boutique-art-2c5bc",storageBucket:"boutique-art-2c5bc.firebasestorage.app",messagingSenderId:"190750822620",appId:"1:190750822620:web:40ab3c1cd2c24458d82419",measurementId:"G-MQ3RCSZHPH"};
if(!firebase.apps.length){firebase.initializeApp(firebaseConfig);}
const db=firebase.firestore();
let allProduits=[],panier=[],currentCat="all",searchText="",fraisLivraison=0,produitModalIndex=0,modalQte=1;
let LANGUE = localStorage.getItem('boutique_langue') || 'fr';
const TEXTES = {
fr:{ top:"🚚 Livraison Europe & Cameroun | 💳 PayPal • Stripe • Bancontact • MoMo", search:"🔍 Rechercher un objet d'art...", panier:"🛒 Ton Panier", etape1:"1. Pays", etape2:"2. Livraison", etape3:"3. Paiement", etape4:"4. Infos", etapePays:"📍 ÉTAPE 1 - Ton pays", etapeLiv:"🚚 ÉTAPE 2 - Livraison", etapePay:"💳 ÉTAPE 3 - Paiement - Suis les étapes", etapeInfos:"👤 ÉTAPE 4 - Tes infos", fermer:"Fermer", suiviTitre:"🔍 Suivre ma commande", suiviDesc:"Mets ton numéro WhatsApp utilisé pour commander, et vois où en est ta commande.", btnSuivi:"🔍 Voir où en est ma commande", totalModal:"Total :", btnAjouter:"🛒 Ajouter au panier", btnPayer:"💳 Payer / Commander cet objet", btnCmd1:"✅ Commander via WhatsApp - 657 48 09 67", btnCmd2:"✅ Commander via WhatsApp - 697 91 91 16", btnEmail:"📧 Commander par Email", footerContact:"📞 Nous contacter", footerLiv:"🚚 Livraison", footerPay:"💳 Paiement", footerSuivez:"📱 Suivez-nous sur TikTok, Instagram, Facebook...", footerSuivezDesc:"Suivez-nous pour voir les nouveaux objets, les vidéos de l'atelier à Yaoundé et les livraisons à Bruxelles.", empty:"Aucun objet trouvé", homeBadge:"🟢 EN LIGNE - BRUXELLES", homeHoraires:"🕐 Lun - Sam : 9h - 20h • Répond en 5 min sur WhatsApp", homeBtn:"💬 Parler au Gérant Bruxelles" },
en:{ top:"🚚 Delivery Europe & Cameroon | 💳 PayPal • Stripe • Bancontact • MoMo", search:"🔍 Search for an art object...", panier:"🛒 Your Cart", etape1:"1. Country", etape2:"2. Delivery", etape3:"3. Payment", etape4:"4. Info", etapePays:"📍 STEP 1 - Your country", etapeLiv:"🚚 STEP 2 - Delivery", etapePay:"💳 STEP 3 - Payment - Follow the steps", etapeInfos:"👤 STEP 4 - Your info", fermer:"Close", suiviTitre:"🔍 Track my order", suiviDesc:"Enter the WhatsApp number you used to order, and see where your order is.", btnSuivi:"🔍 See where my order is", totalModal:"Total:", btnAjouter:"🛒 Add to cart", btnPayer:"💳 Pay / Order this item", btnCmd1:"✅ Order via WhatsApp - 657 48 09 67", btnCmd2:"✅ Order via WhatsApp - 697 91 91 16", btnEmail:"📧 Order by Email", footerContact:"📞 Contact us", footerLiv:"🚚 Delivery", footerPay:"💳 Payment", footerSuivez:"📱 Follow us on TikTok, Instagram, Facebook...", footerSuivezDesc:"Follow us to see new objects, workshop videos in Yaoundé and deliveries in Brussels.", empty:"No object found", homeBadge:"🟢 ONLINE - BRUSSELS", homeHoraires:"🕐 Mon - Sat: 9am - 8pm • Replies in 5 min on WhatsApp", homeBtn:"💬 Talk to Brussels Manager" }
};
function appliquerLangue(){
  let t = TEXTES[LANGUE] || TEXTES.fr;
  const set = (id,txt)=>{ let el=document.getElementById(id); if(el) el.textContent=txt; };
  set('txtTopBar',t.top); set('txtPanier',t.panier); set('txtEtape1',t.etape1); set('txtEtape2',t.etape2); set('txtEtape3',t.etape3); set('txtEtape4',t.etape4); set('txtEtapePays',t.etapePays); set('txtEtapeLiv',t.etapeLiv); set('txtEtapePay',t.etapePay); set('txtEtapeInfos',t.etapeInfos); set('btnFermer',t.fermer); set('txtSuiviTitre',t.suiviTitre); set('txtSuiviDesc',t.suiviDesc); set('btnSuivi',t.btnSuivi); set('txtTotalModal',t.totalModal); set('btnAjouterModal',t.btnAjouter); set('btnPayerModal',t.btnPayer); set('btnCmd1',t.btnCmd1); set('btnCmd2',t.btnCmd2); set('btnCmdEmail',t.btnEmail); set('footerContact',t.footerContact); set('footerLiv',t.footerLiv); set('footerPay',t.footerPay); set('footerSuivez',t.footerSuivez); set('footerSuivezDesc',t.footerSuivezDesc); set('empty',t.empty); set('homeBadge',t.homeBadge); set('homeHoraires',t.homeHoraires); set('homeBtnGerant',t.homeBtn);
  let s=document.getElementById('searchInput'); if(s) s.placeholder=t.search;
  let ls=document.getElementById('langSelect'); if(ls) ls.value=LANGUE;
}
function changerLangue(l){ LANGUE=l; localStorage.setItem('boutique_langue',l); appliquerLangue(); }
async function chargerAccueil(){
  try{
    const doc=await db.collection("config").doc("boutique").get();
    if(doc.exists){
      const c=doc.data();
      if(c.heroTitre && document.getElementById('homeTitre')) document.getElementById('homeTitre').textContent=c.heroTitre;
      if(c.heroSousTitre && document.getElementById('homeSousTitre')) document.getElementById('homeSousTitre').textContent=c.heroSousTitre;
      if(c.heroZones && document.getElementById('homeZones')) document.getElementById('homeZones').textContent=c.heroZones;
      if(c.badge && document.getElementById('homeBadge')) document.getElementById('homeBadge').textContent=c.badge;
      if(c.horaires && document.getElementById('homeHoraires')) document.getElementById('homeHoraires').textContent=c.horaires;
      if(c.footerDesc && document.getElementById('footerDesc')) document.getElementById('footerDesc').textContent=c.footerDesc;
      if(!localStorage.getItem('boutique_langue') && c.langue){ LANGUE=c.langue; localStorage.setItem('boutique_langue',c.langue); }
    }
  }catch(e){}
  appliquerLangue();
}
function showToast(msg){ let t=document.getElementById('toast'); if(!t) return; t.textContent=msg; t.className="toast show"; setTimeout(()=>{ t.className="toast"; },3000); }
function updateCartCount(){ let c=document.getElementById('cartCount'); if(c) c.textContent=panier.length; let cf=document.getElementById('cartCountFloat'); if(cf) cf.textContent=panier.length; }
if(document.getElementById('produits')){loadProduits();chargerConfigBoutique();chargerReseauxBoutique();chargerGerantsBoutique();chargerCategoriesBoutique();chargerPrixLivraison();chargerAccueil();}
if(document.getElementById('zone')){changerZone();}
async function chargerPrixLivraison(){ try{ const doc=await db.collection("config").doc("livraison").get(); if(doc.exists){ PRIX_LIV={...PRIX_LIV, ...doc.data()}; } }catch(e){} changerZone(); }
async function chargerConfigBoutique(){try{const doc=await db.collection("config").doc("paiement").get();if(doc.exists){const c=doc.data();if(c.paypal)LIEN_PAYPAL=c.paypal;if(c.stripe)LIEN_STRIPE=c.stripe;if(c.bancontact)LIEN_BANCONTACT=c.bancontact;if(c.iban)IBAN_BE=c.iban;if(c.momo)NUM_MOMO=c.momo;if(c.orange)NUM_ORANGE=c.orange;if(c.email)EMAIL_COMMANDE=c.email;}}catch(e){} afficherPaiement();}
async function chargerReseauxBoutique(){
  try{const doc=await db.collection("config").doc("reseaux").get(); if(doc.exists) RESEAUX=doc.data();}catch(e){}
  if(!RESEAUX.instagram) RESEAUX.instagram="https://instagram.com/boutiqueart";
  if(!RESEAUX.tiktok) RESEAUX.tiktok="https://tiktok.com/@boutiqueart";
  if(!RESEAUX.facebook) RESEAUX.facebook="https://facebook.com/boutiqueart";
  if(!RESEAUX.youtube) RESEAUX.youtube="https://youtube.com/@boutiqueart";
  let h=`<a href="${RESEAUX.instagram}" target="_blank" class="reseau-btn insta">📸 Instagram</a><a href="${RESEAUX.tiktok}" target="_blank" class="reseau-btn tiktok">🎵 TikTok</a><a href="${RESEAUX.facebook}" target="_blank" class="reseau-btn fb">📘 Facebook</a><a href="${RESEAUX.youtube}" target="_blank" class="reseau-btn yt">▶️ YouTube</a>`;
  if(document.getElementById('reseauxFooter')) document.getElementById('reseauxFooter').innerHTML=h;
}
async function chargerGerantsBoutique(){
  try{const snap=await db.collection("gerants").get(); GERANTS=[]; snap.forEach(d=>GERANTS.push({id:d.id,...d.data()}));}catch(e){}
  if(GERANTS.length===0){ GERANTS=[{nom:"Gérant Bruxelles",zone:"Bruxelles - Europe",whatsapp:"237657480967",itineraire:"Anderlecht → Bruxelles Centre → Livraison"}]; }
  let gEurope=GERANTS.find(x=>x.zone.includes("Bruxelles"))||GERANTS[0];
  if(gEurope){
    if(document.getElementById('posGerantNom')) document.getElementById('posGerantNom').innerHTML=`🇧🇪 <b>${gEurope.nom}</b> - ${gEurope.zone}`;
    if(document.getElementById('posGerantItineraire')) document.getElementById('posGerantItineraire').innerHTML=`🗺️ Itinéraire : ${gEurope.itineraire}`;
    if(document.getElementById('posGerantLieu')) document.getElementById('posGerantLieu').innerHTML=`📍 En ce moment : <b>Bruxelles, Belgique</b>`;
  }
}
async function chargerCategoriesBoutique(){ try{const snap=await db.collection("categories").get(); let cats=[]; snap.forEach(d=>cats.push(d.data())); let cont=document.getElementById('catsContainer'); if(!cont) return; let h=`<button class="active" data-cat="all">Tout</button>`; cats.forEach(c=>{ h+=`<button data-cat="${c.nom}">${c.emoji||'🎨'} ${c.nom}</button>`; }); if(cats.length===0){ h=`<button class="active" data-cat="all">Tout</button><button data-cat="Masques">🎭 Masques</button><button data-cat="Sculptures">🗿 Sculptures</button><button data-cat="Tableaux">🖼️ Tableaux</button><button data-cat="Bijoux">💍 Bijoux</button><button data-cat="Textiles">🧵 Textiles</button><button data-cat="Décoration">🏺 Décoration</button><button data-cat="Instruments">🥁 Instruments</button>`; } cont.innerHTML=h; document.querySelectorAll('.cats button').forEach(b=>{ b.onclick=()=>{ document.querySelectorAll('.cats button').forEach(x=>x.classList.remove('active')); b.classList.add('active'); currentCat=b.dataset.cat; renderProduits(); }; }); }catch(e){} }
async function loadProduits(){ try{const snap=await db.collection("produits").get(); allProduits=[]; snap.forEach(d=>allProduits.push({id:d.id,...d.data()}));}catch(e){} if(allProduits.length===0){ allProduits=[{nom:"Masque Bamoun Royal",prix:25,categorie:"Masques",stock:"Bruxelles",vues:12,description:"Bois sculpté à la main - Ouest Cameroun, motifs royaux Bamoun. Hauteur 35cm.",image:"https://images.unsplash.com/photo-1578926288207-a90a5366759d?w=400"},{nom:"Sculpture Femme Africaine",prix:45,categorie:"Sculptures",stock:"Bruxelles",vues:8,description:"Sculpture en bois d'ébène 40cm, faite à la main à Yaoundé.",image:"https://images.unsplash.com/photo-1547471080-7cc2caa01a7e?w=400"}]; } renderProduits(); }
function prixEnEuro(p){let v=Number(p)||0; if(v>500){v=Math.round(v/655);} return v;}
function renderProduits(){ if(!document.getElementById('produits')) return; let filtered=allProduits.filter(p=>{let okCat=currentCat==="all"||(p.categorie||"").toLowerCase().includes(currentCat.toLowerCase()); let okSearch=(p.nom||"").toLowerCase().includes(searchText.toLowerCase()); return okCat&&okSearch;}); let html=""; filtered.forEach(p=>{let idx=allProduits.indexOf(p); let prixEuro=prixEnEuro(p.prix); let img=p.image||'https://via.placeholder.com/300?text=ART'; let stockLabel=p.stock?(p.stock==="Bruxelles"?"🇧🇪 Bruxelles":"🇨🇲 Yaoundé"):"🇧🇪 Bruxelles"; html+=`<div class="card" onclick="ouvrirModal(${idx})"><img src="${img}" onerror="this.src='https://via.placeholder.com/300?text=ART'"><div class="info"><span class="badge-cat">${p.categorie||''}</span><span class="badge-stock">${stockLabel}</span><b>${p.nom}</b><br><small>👁️ ${p.vues||0} vues • Clique pour voir</small><div class="price">${prixEuro} €</div><div style="text-align:center;color:#1a3a2a;font-weight:bold;font-size:13px">👁️ Voir l'objet →</div></div></div>`;}); document.getElementById('produits').innerHTML=html; document.getElementById('empty').style.display=filtered.length===0?'block':'none'; }
async function ouvrirModal(idx){ produitModalIndex=idx; modalQte=1; let p=allProduits[idx]; let nouvellesVues=(p.vues||0)+1; p.vues=nouvellesVues; try{ if(p.id) await db.collection("produits").doc(p.id).update({vues:nouvellesVues}); }catch(e){} document.getElementById('modalImg').src=p.image; document.getElementById('modalNom').textContent=p.nom; document.getElementById('modalCat').textContent=p.categorie||''; document.getElementById('modalStock').textContent=p.stock?(p.stock==="Bruxelles"?"🇧🇪 Stock Bruxelles":"🇨🇲 Stock Yaoundé"):"🇧🇪 Bruxelles"; document.getElementById('modalVues').textContent=`👁️ ${nouvellesVues} vues`; document.getElementById('modalDesc').textContent=p.description||'Bel objet d\'art africain authentique.'; document.getElementById('modalPrix').textContent=prixEnEuro(p.prix)+" €"; document.getElementById('modalQte').textContent=modalQte; document.getElementById('modalTotal').textContent=prixEnEuro(p.prix)+" €"; document.getElementById('modalProduit').style.display='block'; renderProduits(); }
function fermerModal(){ document.getElementById('modalProduit').style.display='none'; }
function changerQte(d){ modalQte+=d; if(modalQte<1)modalQte=1; if(modalQte>10)modalQte=10; document.getElementById('modalQte').textContent=modalQte; let p=allProduits[produitModalIndex]; document.getElementById('modalTotal').textContent=(prixEnEuro(p.prix)*modalQte)+" €"; }
function ajouterDepuisModal(){ ajouter(produitModalIndex,modalQte); fermerModal(); }
function acheterDirect(){ ajouter(produitModalIndex,modalQte); fermerModal(); document.getElementById('cartBtn').click(); }
function ajouter(index,qte=1){ let prod={...allProduits[index]}; prod.prix=prixEnEuro(prod.prix); for(let i=0;i<qte;i++){panier.push(prod);} updateCartCount(); showToast(`✅ ${prod.nom} x${qte} ajouté au panier`); }
const searchInput=document.getElementById('searchInput'); if(searchInput) searchInput.oninput=(e)=>{searchText=e.target.value; renderProduits();};
function changerZone(){
  let zone=document.getElementById('zone').value;
  let liv=document.getElementById('livraison');
  let pay=document.getElementById('paiement');
  if(!liv||!pay) return;
  if(zone==="europe-belgique"){
    liv.innerHTML=`<option value="${PRIX_LIV.bruxellesRetrait}">📍 Retrait à Bruxelles - ${PRIX_LIV.bruxellesRetrait} €</option><option value="${PRIX_LIV.bruxelles}">🛵 Livraison Bruxelles - ${PRIX_LIV.bruxelles} €</option><option value="${PRIX_LIV.belgique}">📦 Livraison Belgique - ${PRIX_LIV.belgique} €</option>`;
    pay.innerHTML=`<option value="Bancontact">💳 Payer directement avec Bancontact</option><option value="PayPal">💙 Payer directement avec PayPal</option><option value="Stripe">💳 Payer directement par Carte / Stripe</option><option value="Virement Bancaire BE">🏦 Virement Bancaire BE</option><option value="Paiement à la livraison">💵 Paiement à la livraison (Bruxelles)</option>`;
  } else if(zone==="europe-france"){
    liv.innerHTML=`<option value="${PRIX_LIV.france}">📦 Livraison France - ${PRIX_LIV.france} €</option><option value="${PRIX_LIV.franceExpress}">✈️ Express France - ${PRIX_LIV.franceExpress} €</option>`;
    pay.innerHTML=`<option value="PayPal">💙 Payer directement avec PayPal</option><option value="Stripe">💳 Payer directement par Carte / Stripe</option>`;
  } else if(zone==="europe-paysbas"){
    liv.innerHTML=`<option value="${PRIX_LIV.paysbas}">📦 Livraison Pays-Bas - ${PRIX_LIV.paysbas} €</option>`;
    pay.innerHTML=`<option value="PayPal">💙 Payer directement avec PayPal</option><option value="Stripe">💳 Payer directement par Carte / Stripe</option>`;
  } else if(zone==="europe-luxembourg"){
    liv.innerHTML=`<option value="${PRIX_LIV.luxembourg}">📦 Livraison Luxembourg - ${PRIX_LIV.luxembourg} €</option>`;
    pay.innerHTML=`<option value="PayPal">💙 Payer directement avec PayPal</option><option value="Stripe">💳 Payer directement par Carte / Stripe</option><option value="Bancontact">💳 Bancontact</option>`;
  } else if(zone.startsWith("europe")){
    liv.innerHTML=`<option value="${PRIX_LIV.europeStd}">✈️ Livraison Europe Standard - ${PRIX_LIV.europeStd} €</option><option value="${PRIX_LIV.europeExp}">✈️ Livraison Europe Express - ${PRIX_LIV.europeExp} €</option>`;
    pay.innerHTML=`<option value="PayPal">💙 Payer directement avec PayPal</option><option value="Stripe">💳 Payer directement par Carte / Stripe</option>`;
  } else {
    liv.innerHTML=`<option value="${PRIX_LIV.yaoundeRetrait}">📍 Retrait à Yaoundé - Gratuit</option><option value="${PRIX_LIV.yaounde}">🛵 Livraison Yaoundé - ${PRIX_LIV.yaounde} €</option><option value="${PRIX_LIV.cameroun}">🚌 Douala / Cameroun - ${PRIX_LIV.cameroun} €</option>`;
    pay.innerHTML=`<option value="MTN MoMo">📱 Payer avec MTN MoMo</option><option value="Orange Money">🧡 Payer avec Orange Money</option><option value="PayPal">💙 Payer directement avec PayPal</option><option value="Paiement à la livraison">💵 Paiement à la livraison (Yaoundé)</option>`;
  }
  calculerTotal(); afficherPaiement();
}
function afficherPaiement(){
  let pe=document.getElementById('paiement'); if(!pe) return;
  let paiement=pe.value; let box=document.getElementById('zonePaiementDirect'); if(!box||!paiement) return;
  let total=calculerTotal();
  let html="";
  if(paiement==="PayPal"){
    html=`<div class="pay-step"><span class="pay-num">1</span><div><b>💙 Étape 1 - Clique pour payer</b><br><small>Tu vas être redirigé sur PayPal</small><br><a href="${LIEN_PAYPAL}" target="_blank" class="pay-btn paypal">💙 PAYER ${total} € AVEC PAYPAL</a></div></div>
    <div class="pay-step"><span class="pay-num">2</span><div><b>Étape 2 - Paie sur PayPal</b><br><small>Connecte-toi et valide le paiement de ${total} €</small></div></div>
    <div class="pay-step"><span class="pay-num">3</span><div><b>Étape 3 - Commande</b><br><small>Reviens ici et clique sur <b>Commander via WhatsApp</b> pour envoyer ta commande</small></div></div>`;
  } else if(paiement==="Stripe"){
    html=`<div class="pay-step"><span class="pay-num">1</span><div><b>💳 Étape 1 - Clique pour payer par carte</b><br><a href="${LIEN_STRIPE}" target="_blank" class="pay-btn stripe">💳 PAYER ${total} € PAR CARTE</a></div></div>
    <div class="pay-step"><span class="pay-num">2</span><div><b>Étape 2 - Entre ta carte</b><br><small>Visa / Mastercard - Paiement sécurisé Stripe - ${total} €</small></div></div>
    <div class="pay-step"><span class="pay-num">3</span><div><b>Étape 3 - Commande</b><br><small>Clique sur <b>Commander via WhatsApp</b> pour envoyer ta commande</small></div></div>`;
  } else if(paiement==="Bancontact"){
    html=`<div class="pay-step"><span class="pay-num">1</span><div><b>💳 Étape 1 - Clique pour payer avec Bancontact</b><br><a href="${LIEN_BANCONTACT}" target="_blank" class="pay-btn bancontact">💳 PAYER ${total} € AVEC BANCONTACT</a></div></div>
    <div class="pay-step"><span class="pay-num">2</span><div><b>Étape 2 - Valide avec ton appli bancaire</b><br><small>Pour la Belgique - ${total} €</small></div></div>
    <div class="pay-step"><span class="pay-num">3</span><div><b>Étape 3 - Commande</b><br><small>Clique sur <b>Commander via WhatsApp</b></small></div></div>`;
  } else if(paiement==="MTN MoMo"){
    html=`<div class="pay-step"><span class="pay-num">1</span><div><b>📱 Étape 1 - Envoie l'argent</b><br><small>Envoie <b>${total} €</b> au <b>${NUM_MOMO}</b> (MTN MoMo)<br>Nom : Boutique Art</small></div></div>
    <div class="pay-step"><span class="pay-num">2</span><div><b>Étape 2 - Fais une capture d'écran</b><br><small>Capture le message de confirmation MoMo</small></div></div>
    <div class="pay-step"><span class="pay-num">3</span><div><b>Étape 3 - Envoie la capture</b><br><a href="https://wa.me/237697919116?text=Jai%20paye%20${total}%20euros%20par%20MoMo" target="_blank" class="pay-btn momo">📱 J'AI PAYÉ - ENVOYER CAPTURE</a></div></div>
    <div class="pay-step"><span class="pay-num">4</span><div><b>Étape 4 - Commande</b><br><small>Clique sur <b>Commander via WhatsApp</b> en bas</small></div></div>`;
  } else if(paiement==="Orange Money"){
    html=`<div class="pay-step"><span class="pay-num">1</span><div><b>🧡 Étape 1 - Envoie l'argent</b><br><small>Envoie <b>${total} €</b> au <b>${NUM_ORANGE}</b> (Orange Money)</small></div></div>
    <div class="pay-step"><span class="pay-num">2</span><div><b>Étape 2 - Fais une capture d'écran</b><br><small>Capture le message Orange Money</small></div></div>
    <div class="pay-step"><span class="pay-num">3</span><div><b>Étape 3 - Envoie la capture</b><br><a href="https://wa.me/237697919116?text=Jai%20paye%20${total}%20euros%20par%20Orange" target="_blank" class="pay-btn orange">🧡 J'AI PAYÉ PAR ORANGE MONEY</a></div></div>
    <div class="pay-step"><span class="pay-num">4</span><div><b>Étape 4 - Commande</b><br><small>Clique sur <b>Commander via WhatsApp</b></small></div></div>`;
  } else if(paiement==="Virement Bancaire BE"){
    html=`<div class="pay-step"><span class="pay-num">1</span><div><b>🏦 Étape 1 - Copie l'IBAN</b><br><small>IBAN : <b>${IBAN_BE}</b><br>Nom : Boutique Art<br>Montant : <b>${total} €</b></small></div></div>
    <div class="pay-step"><span class="pay-num">2</span><div><b>Étape 2 - Fais le virement</b><br><small>Depuis ton appli bancaire, avec la communication : Commande Boutique Art</small></div></div>
    <div class="pay-step"><span class="pay-num">3</span><div><b>Étape 3 - Envoie la preuve</b><br><small>Envoie la capture du virement sur WhatsApp</small></div></div>
    <div class="pay-step"><span class="pay-num">4</span><div><b>Étape 4 - Commande</b><br><small>Clique sur <b>Commander via WhatsApp</b></small></div></div>`;
  } else {
    html=`<div class="pay-step"><span class="pay-num">1</span><div><b>💵 Étape 1 - Commande</b><br><small>Clique sur <b>Commander via WhatsApp</b> en bas</small></div></div>
    <div class="pay-step"><span class="pay-num">2</span><div><b>Étape 2 - On te livre</b><br><small>Le gérant t'apporte ton objet</small></div></div>
    <div class="pay-step"><span class="pay-num">3</span><div><b>Étape 3 - Tu paies en cash</b><br><small>Tu paies <b>${total} €</b> quand tu reçois ton objet</small></div></div>`;
  }
  box.innerHTML=html; box.style.display="block";
}
function calculerTotal(){ let livEl=document.getElementById('livraison'); fraisLivraison=Number(livEl?livEl.value:0); let totalProduits=0; panier.forEach(p=>totalProduits+=prixEnEuro(p.prix)); let totalFinal=totalProduits+fraisLivraison; if(document.getElementById('total')) document.getElementById('total').textContent="Produits: "+totalProduits+" € + Livraison: "+fraisLivraison+" € = Total: "+totalFinal+" €"; return totalFinal; }
const cartBtn=document.getElementById('cartBtn'); if(cartBtn) cartBtn.onclick=()=>{ let h=""; panier.forEach((p,i)=>{ h+=`<p>${p.nom} - ${prixEnEuro(p.prix)} € <button onclick="retirer(${i})">❌</button></p>`; }); document.getElementById('panierList').innerHTML=h||"Panier vide"; document.getElementById('panier').style.display='block'; calculerTotal(); afficherPaiement(); };
function retirer(i){ panier.splice(i,1); updateCartCount(); document.getElementById('cartBtn').click(); showToast("🗑️ Objet retiré"); }
function fermerPanier(){ document.getElementById('panier').style.display='none'; }
function getCommandeText(){ let nom=document.getElementById('nomClient').value.trim(); let tel=document.getElementById('telClient').value.trim(); let adresse=document.getElementById('adresseClient').value.trim(); let zone=document.getElementById('zone').value; let livraisonText=document.getElementById('livraison').options[document.getElementById('livraison').selectedIndex].text; let paiement=document.getElementById('paiement').value; let totalFinal=calculerTotal(); let lignes=panier.map(p=>"- "+p.nom+" "+prixEnEuro(p.prix)+" €").join("\n"); return {nom,tel,adresse,zone,livraisonText,paiement,totalFinal,texte:`Bonjour Boutique Art, NOUVELLE COMMANDE (${zone}) :\n\n${lignes}\n\nLivraison: ${livraisonText}\nPaiement: ${paiement}\nNom: ${nom}\nTel: ${tel}\nAdresse: ${adresse}\nTOTAL: ${totalFinal} €`}; }
function genererNumeroCommande(){ return "CMD-" + Math.floor(10000 + Math.random()*90000); }
async function suivreCommande(){
  let tel = document.getElementById('suiviTel').value.trim().replace(/[^0-9]/g,"");
  let num = document.getElementById('suiviNum').value.trim().toUpperCase();
  let box = document.getElementById('resultatSuivi');
  if(!tel && !num){ box.innerHTML = `<p style="color:red">⚠️ Mets ton WhatsApp ou ton numéro de commande</p>`; return; }
  box.innerHTML = "⏳ Recherche...";
  try{
    const snap = await db.collection("commandes").get();
    let trouvees = [];
    snap.forEach(d=>{
      let c = d.data();
      let telC = (c.tel||"").replace(/[^0-9]/g,"");
      let matchTel = tel && (telC.includes(tel) || tel.includes(telC));
      let matchNum = num && (c.numero||"").toUpperCase() === num;
      if( (tel && !num && matchTel) || (num && matchNum) || (tel && num && matchTel && matchNum) ) trouvees.push(c);
    });
    if(trouvees.length===0){ box.innerHTML = `<p style="color:red">❌ Aucune commande trouvée. Vérifie ton numéro. Essaie juste avec ton WhatsApp sans +.</p>`; return; }
    let h = "";
    trouvees.forEach(c=>{
      let etape = c.statut==="Nouvelle" ? "🆕 Reçue - On prépare ta commande" : c.statut==="Payée" ? "💳 Payée - On prépare l'envoi" : c.statut==="En livraison" ? "🚚 En livraison - Le gérant arrive" : c.statut==="Livrée" ? "✅ Livrée - Merci !" : "❌ Annulée";
      let barre = c.statut==="Livrée" ? "🟢🟢🟢🟢" : c.statut==="En livraison" ? "🟢🟢🟢⚪" : c.statut==="Payée" ? "🟢🟢⚪⚪" : c.statut==="Nouvelle" ? "🟢⚪⚪⚪" : "🔴";
      h += `<div style="background:#f9f9f9;padding:12px;border-radius:12px;margin-top:10px;text-align:left">
      <b>${c.numero||""} - ${c.nom} - ${c.total} €</b><br>
      <div style="font-size:20px;margin:6px 0">${barre}</div>
      <b>${etape}</b><br>
      <small>🚚 ${c.livraison} • 💳 ${c.paiement}</small><br>
      <small>🛒 ${(c.produits||[]).map(p=>p.nom).join(', ')}</small>
      </div>`;
    });
    box.innerHTML = h;
  }catch(e){ box.innerHTML = "❌ Erreur : "+e.message+" - Vérifie tes Règles Firebase"; }
}
async function commander(numeroChoisi){
  if(panier.length===0){ showToast("⚠️ Ton panier est vide"); return; }
  let c = getCommandeText();
  if(!c.nom||!c.tel){ showToast("⚠️ Mets ton nom et ton WhatsApp"); return; }
  let numero = genererNumeroCommande();
  let nomGerant = c.zone==="cameroun" ? "Gérant Yaoundé" : "Gérant Bruxelles";
  let dataCommande = { numero, nom:c.nom, tel:c.tel, adresse:c.adresse, zone:c.zone, gerant:nomGerant, livraison:c.livraisonText, paiement:c.paiement, total:c.totalFinal, numeroCommande:numeroChoisi, produits:panier.map(p=>({nom:p.nom,prix:prixEnEuro(p.prix)})), date:new Date().toISOString(), statut:"Nouvelle" };
  try{
    await db.collection("commandes").add(dataCommande);
    console.log("Commande enregistrée", numero);
    showToast(`✅ Commande ${numero} enregistrée dans la base !`);
  }catch(e){
    console.error("Erreur commande", e);
    alert("❌ Erreur enregistrement commande : "+e.message+" - Va dans Firebase > Firestore > Règles > Mets allow read, write: if true");
    return;
  }
  let texteAvecNumero = c.texte + `\nN° Commande: ${numero}\nSuivi: Mets ton WhatsApp sur la boutique > Suivre ma commande`;
  window.open("https://wa.me/"+numeroChoisi+"?text="+encodeURIComponent(texteAvecNumero),"_blank");
  showToast(`✅ Commande ${numero} envoyée - Garde ce numéro pour suivre`);
  panier = []; updateCartCount(); fermerPanier();
}
async function commanderParEmail(){
  if(panier.length===0){ showToast("⚠️ Ton panier est vide"); return; }
  let c = getCommandeText();
  if(!c.nom||!c.tel){ showToast("⚠️ Mets ton nom et ton WhatsApp"); return; }
  let numero = genererNumeroCommande();
  try{
    await db.collection("commandes").add({ numero, nom:c.nom, tel:c.tel, adresse:c.adresse, zone:c.zone, gerant:c.zone==="cameroun"?"Gérant Yaoundé":"Gérant Bruxelles", livraison:c.livraisonText, paiement:c.paiement, total:c.totalFinal, canal:"Email", produits:panier.map(p=>({nom:p.nom,prix:prixEnEuro(p.prix)})), date:new Date().toISOString(), statut:"Nouvelle" });
  }catch(e){ alert("❌ Erreur : "+e.message); return; }
  let sujet = encodeURIComponent(`Nouvelle Commande ${numero} - ${c.nom} - ${c.totalFinal} €`);
  window.location.href = `mailto:${EMAIL_COMMANDE}?subject=${sujet}&body=${encodeURIComponent(c.texte + `\nN° Commande: ${numero}`)}`;
  showToast(`📧 Commande ${numero} - Ton Email s'ouvre...`);
  panier = []; updateCartCount(); fermerPanier();
}