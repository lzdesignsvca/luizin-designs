const cursor = document.querySelector('.cursor');
let mouseX = window.innerWidth / 2;
let mouseY = window.innerHeight / 2;
let cursorX = mouseX;
let cursorY = mouseY;

window.addEventListener('mousemove', e => {
  mouseX = e.clientX;
  mouseY = e.clientY;
});

function animateCursor(){
  cursorX += (mouseX - cursorX) * 0.16;
  cursorY += (mouseY - cursorY) * 0.16;
  if(cursor){
    cursor.style.left = cursorX + 'px';
    cursor.style.top = cursorY + 'px';
  }
  requestAnimationFrame(animateCursor);
}
animateCursor();

document.querySelectorAll('a,.case,.service-card,.logo-orbit,.premium-logo').forEach(el=>{
  el.addEventListener('mouseenter',()=>cursor?.classList.add('big'));
  el.addEventListener('mouseleave',()=>cursor?.classList.remove('big'));
});

const logo = document.querySelector('.logo-orbit');
let targetRX = 0, targetRY = 0, targetTX = 0, targetTY = 0;
let currentRX = 0, currentRY = 0, currentTX = 0, currentTY = 0;
let logoHovering = false;

function animateLogo(){
  currentRX += (targetRX - currentRX) * 0.095;
  currentRY += (targetRY - currentRY) * 0.095;
  currentTX += (targetTX - currentTX) * 0.095;
  currentTY += (targetTY - currentTY) * 0.095;

  if(logo){
    logo.style.transform = `translate3d(${currentTX}px, ${currentTY}px, 0) rotateX(${currentRX}deg) rotateY(${currentRY}deg)`;
  }
  requestAnimationFrame(animateLogo);
}
animateLogo();

logo?.addEventListener('mousemove', e => {
  logoHovering = true;
  const r = logo.getBoundingClientRect();
  const x = (e.clientX - r.left) / r.width - .5;
  const y = (e.clientY - r.top) / r.height - .5;

  targetRY = x * 22;
  targetRX = -y * 22;
  targetTX = x * 12;
  targetTY = y * 12;

  logo.style.setProperty('--mx', `${(x + .5) * 100}%`);
  logo.style.setProperty('--my', `${(y + .5) * 100}%`);
});

logo?.addEventListener('mouseenter', () => {
  logoHovering = true;
  logo.classList.add('is-active');
});

logo?.addEventListener('mouseleave', () => {
  logoHovering = false;
  logo.classList.remove('is-active');
  targetRX = 0;
  targetRY = 0;
  targetTX = 0;
  targetTY = 0;
  logo.style.setProperty('--mx', '50%');
  logo.style.setProperty('--my', '50%');
});

const io=new IntersectionObserver(entries=>{entries.forEach(entry=>{if(entry.isIntersecting){entry.target.classList.add('show');if(entry.target.classList.contains('stats')) animateCounters();}})},{threshold:.16});
document.querySelectorAll('.reveal').forEach(el=>io.observe(el));
let counted=false;function animateCounters(){if(counted)return;counted=true;document.querySelectorAll('[data-count]').forEach(el=>{let target=+el.dataset.count;let current=0;let step=Math.max(1,Math.ceil(target/70));let t=setInterval(()=>{current+=step;if(current>=target){current=target;clearInterval(t)}el.textContent=target===5?current+'★':'+'+current},22)})}
const track=document.querySelector('.track');if(track){track.innerHTML+=track.innerHTML;}

// Sistema de autenticação local premium — versão estável
const AUTH_USERS_KEY = 'lzdesigns_users_v2';
const AUTH_SESSION_KEY = 'lzdesigns_session_v2';
const AUTH_BRIEFING_KEY = 'lzdesigns_briefing_v2';
const LEGACY_USERS_KEY = 'lzdesigns_users_v1';
const LEGACY_SESSION_KEY = 'lzdesigns_session_v1';
const LEGACY_BRIEFING_KEY = 'lzdesigns_briefing_v1';

const authModal = document.getElementById('authModal');
const openAuthBtn = document.getElementById('openAuth');
const clientArea = document.getElementById('area-cliente');
const clientName = document.getElementById('clientName');
const loginForm = document.getElementById('loginForm');
const registerForm = document.getElementById('registerForm');
const briefingForm = document.getElementById('briefingForm');
const briefingNote = document.getElementById('briefingNote');

function safeJSON(value, fallback){
  try{return JSON.parse(value) ?? fallback}catch{return fallback}
}
function readStore(key, fallback){ return safeJSON(localStorage.getItem(key), fallback); }
function writeStore(key, value){ localStorage.setItem(key, JSON.stringify(value)); }

function migrateOldData(){
  if(!localStorage.getItem(AUTH_USERS_KEY) && localStorage.getItem(LEGACY_USERS_KEY)){
    localStorage.setItem(AUTH_USERS_KEY, localStorage.getItem(LEGACY_USERS_KEY));
  }
  if(!localStorage.getItem(AUTH_SESSION_KEY) && localStorage.getItem(LEGACY_SESSION_KEY)){
    localStorage.setItem(AUTH_SESSION_KEY, localStorage.getItem(LEGACY_SESSION_KEY));
  }
  if(!localStorage.getItem(AUTH_BRIEFING_KEY) && localStorage.getItem(LEGACY_BRIEFING_KEY)){
    localStorage.setItem(AUTH_BRIEFING_KEY, localStorage.getItem(LEGACY_BRIEFING_KEY));
  }
}
migrateOldData();

function getUsers(){ return readStore(AUTH_USERS_KEY, []); }
function setUsers(users){ writeStore(AUTH_USERS_KEY, users); }
function getSession(){ return readStore(AUTH_SESSION_KEY, null); }
function setSession(session){ writeStore(AUTH_SESSION_KEY, session); }
function clearSession(){ localStorage.removeItem(AUTH_SESSION_KEY); }
function getBriefings(){ return readStore(AUTH_BRIEFING_KEY, {}); }
function saveBriefings(data){ writeStore(AUTH_BRIEFING_KEY, data); }
function generateId(){
  if(window.crypto?.randomUUID) return crypto.randomUUID();
  return 'id-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2);
}
function emailValid(email){ return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email); }
function normalizeEmail(email){ return String(email || '').trim().toLowerCase(); }
async function hashPassword(password, salt){
  const raw = `${salt}:${password}`;
  if(window.crypto?.subtle){
    const data = new TextEncoder().encode(raw);
    const digest = await crypto.subtle.digest('SHA-256', data);
    return Array.from(new Uint8Array(digest)).map(b=>b.toString(16).padStart(2,'0')).join('');
  }
  // fallback estável para abrir por arquivo local caso o navegador bloqueie crypto.subtle
  let hash = 0x811c9dc5;
  for(let i=0;i<raw.length;i++){
    hash ^= raw.charCodeAt(i);
    hash += (hash << 1) + (hash << 4) + (hash << 7) + (hash << 8) + (hash << 24);
  }
  return ('fallback-' + (hash >>> 0).toString(16));
}
function setLoading(form, loading){
  if(!form) return;
  form.querySelectorAll('button,input,select,textarea').forEach(el=>{
    if(el.classList.contains('toggle-password')) return;
    el.disabled = loading;
  });
  const submit = form.querySelector('button[type="submit"]');
  if(submit){
    if(!submit.dataset.originalText) submit.dataset.originalText = submit.textContent;
    submit.textContent = loading ? 'Processando...' : submit.dataset.originalText;
  }
}
function showMessage(id, text, type='info'){
  const el = document.getElementById(id);
  if(!el) return;
  el.textContent = text;
  el.className = `auth-message ${type}`;
}
function clearMessages(){
  showMessage('loginMessage','');
  showMessage('registerMessage','');
}
function setActiveTab(tab){
  document.querySelectorAll('[data-auth-tab]').forEach(btn=>btn.classList.toggle('active', btn.dataset.authTab===tab));
  loginForm?.classList.toggle('active', tab==='login');
  registerForm?.classList.toggle('active', tab==='register');
  const title = document.getElementById('authTitle');
  if(title) title.textContent = tab === 'login' ? 'Entre na sua conta' : 'Crie sua conta';
  clearMessages();
}
function openAuth(tab='login'){
  setActiveTab(tab);
  authModal?.classList.add('open');
  authModal?.setAttribute('aria-hidden','false');
  document.body.classList.add('auth-open');
  setTimeout(()=>{
    const input = (tab === 'login' ? loginForm : registerForm)?.querySelector('input');
    input?.focus();
  },120);
}
function closeAuth(){
  authModal?.classList.remove('open');
  authModal?.setAttribute('aria-hidden','true');
  document.body.classList.remove('auth-open');
}
function currentUser(){
  const session = getSession();
  if(!session?.userId) return null;
  return getUsers().find(u=>u.id === session.userId) || null;
}
function applyAuthState(){
  const user = currentUser();
  if(user){
    clientArea?.classList.add('is-authenticated');
    clientArea?.classList.remove('is-locked');
    if(clientName) clientName.textContent = user.name || 'Cliente';
    if(openAuthBtn) openAuthBtn.textContent = 'Minha área';
    loadBriefing(user.id);
  }else{
    clientArea?.classList.remove('is-authenticated');
    clientArea?.classList.add('is-locked');
    if(clientName) clientName.textContent = 'Cliente';
    if(openAuthBtn) openAuthBtn.textContent = 'Entrar';
    briefingForm?.reset();
  }
}
function loadBriefing(userId){
  const data = getBriefings()[userId];
  if(!briefingForm) return;
  briefingForm.reset();
  if(data){
    Array.from(briefingForm.elements).forEach(el=>{
      if(el.name && data[el.name] !== undefined) el.value = data[el.name];
    });
  }
  if(briefingNote){
    briefingNote.textContent = data?.updatedAt ? 'Último briefing salvo nesta Área do Cliente.' : 'Preencha todos os dados principais para iniciar seu projeto.';
    briefingNote.classList.remove('success','error');
  }
  setTimeout(calculateBudget, 0);
}

openAuthBtn?.addEventListener('click', () => {
  if(currentUser()) document.getElementById('area-cliente')?.scrollIntoView({behavior:'smooth'});
  else openAuth('login');
});
document.querySelectorAll('[data-open-auth]').forEach(btn=>btn.addEventListener('click', ()=>openAuth('login')));
document.querySelectorAll('[data-close-auth]').forEach(el=>el.addEventListener('click', closeAuth));
document.addEventListener('keydown', e=>{if(e.key==='Escape') closeAuth()});
document.querySelectorAll('[data-auth-tab]').forEach(btn=>btn.addEventListener('click',()=>setActiveTab(btn.dataset.authTab)));

document.querySelectorAll('.toggle-password').forEach(btn=>{
  btn.addEventListener('click',()=>{
    const input = btn.parentElement?.querySelector('input');
    if(!input) return;
    const visible = input.type === 'text';
    input.type = visible ? 'password' : 'text';
    btn.textContent = visible ? '👁' : '🙈';
    btn.setAttribute('aria-label', visible ? 'Mostrar senha' : 'Ocultar senha');
  });
});

registerForm?.addEventListener('submit', async e => {
  e.preventDefault();
  clearMessages();
  const fd = new FormData(registerForm);
  const name = String(fd.get('name')||'').trim().replace(/\s+/g,' ');
  const email = normalizeEmail(fd.get('email'));
  const phone = String(fd.get('phone')||'').trim();
  const password = String(fd.get('password')||'');
  const confirmPassword = String(fd.get('confirmPassword')||'');

  if(name.length < 3) return showMessage('registerMessage','Digite seu nome completo.','error');
  if(!emailValid(email)) return showMessage('registerMessage','Digite um email válido.','error');
  if(password.length < 6) return showMessage('registerMessage','A senha precisa ter no mínimo 6 caracteres.','error');
  if(password !== confirmPassword) return showMessage('registerMessage','As senhas não estão iguais.','error');

  setLoading(registerForm, true);
  try{
    const users = getUsers();
    if(users.some(u=>normalizeEmail(u.email) === email)){
      showMessage('registerMessage','Este email já possui uma conta. Faça login.','error');
      setActiveTab('login');
      showMessage('loginMessage','Conta encontrada. Digite sua senha para entrar.','info');
      loginForm.elements.email.value = email;
      return;
    }
    const salt = generateId();
    const passwordHash = await hashPassword(password, salt);
    const user = {id: generateId(), name, email, phone, salt, passwordHash, createdAt: new Date().toISOString()};
    setUsers([...users, user]);
    setSession({userId:user.id, startedAt:new Date().toISOString()});
    showMessage('registerMessage','Conta criada com sucesso.','success');
    setTimeout(()=>{closeAuth(); applyAuthState(); document.getElementById('area-cliente')?.scrollIntoView({behavior:'smooth'}); registerForm.reset();},450);
  }catch(err){
    showMessage('registerMessage','Não foi possível criar a conta. Tente novamente.','error');
  }finally{
    setLoading(registerForm, false);
  }
});

loginForm?.addEventListener('submit', async e => {
  e.preventDefault();
  clearMessages();
  const fd = new FormData(loginForm);
  const email = normalizeEmail(fd.get('email'));
  const password = String(fd.get('password')||'');
  if(!emailValid(email)) return showMessage('loginMessage','Digite um email válido.','error');
  if(!password) return showMessage('loginMessage','Digite sua senha.','error');

  setLoading(loginForm, true);
  try{
    const user = getUsers().find(u=>normalizeEmail(u.email) === email);
    if(!user){
      showMessage('loginMessage','Conta não encontrada. Crie uma conta primeiro.','error');
      return;
    }
    const passwordHash = await hashPassword(password, user.salt);
    if(passwordHash !== user.passwordHash){
      showMessage('loginMessage','Senha incorreta. Tente novamente.','error');
      return;
    }
    setSession({userId:user.id, startedAt:new Date().toISOString()});
    showMessage('loginMessage','Login realizado com sucesso.','success');
    setTimeout(()=>{closeAuth(); applyAuthState(); document.getElementById('area-cliente')?.scrollIntoView({behavior:'smooth'}); loginForm.reset();},350);
  }catch(err){
    showMessage('loginMessage','Erro ao entrar. Tente novamente.','error');
  }finally{
    setLoading(loginForm, false);
  }
});

document.getElementById('logoutBtn')?.addEventListener('click',()=>{
  clearSession();
  applyAuthState();
  document.getElementById('area-cliente')?.scrollIntoView({behavior:'smooth'});
});

const FORMSUBMIT_ENDPOINT = 'https://formsubmit.co/ajax/luizrodrigo5009@gmail.com';

// Orçamento automático profissional
const BUDGET_TABLE = {
  logo: { label:'Logo premium', min:350, max:650, desc:'Criação de logo profissional com conceito, refinamento visual e arquivos finais.' },
  identidade: { label:'Identidade visual completa', min:850, max:1500, desc:'Logo, paleta, tipografia, variações e aplicações para marca consistente.' },
  branding: { label:'Branding completo', min:1200, max:2500, desc:'Construção visual estratégica com posicionamento, sistema de marca e apresentação premium.' },
  social: { label:'Social media', min:450, max:900, desc:'Pacote visual para Instagram com artes profissionais e direção estética da marca.' },
  mockups: { label:'Mockups / apresentação', min:300, max:700, desc:'Aplicações realistas para apresentar o projeto com impacto profissional.' },
  site: { label:'Site / landing page', min:900, max:1800, desc:'Página profissional com visual premium, responsividade e chamada para orçamento.' }
};
const DEADLINE_MULTIPLIER = { normal:1, rapido:1.18, urgente:1.38 };
const COMPLEXITY_MULTIPLIER = { essencial:.88, premium:1, advanced:1.28 };
function brl(value){ return value.toLocaleString('pt-BR', {style:'currency', currency:'BRL', maximumFractionDigits:0}); }
function calculateBudget(){
  const service = document.getElementById('serviceSelect')?.value || 'logo';
  const deadline = document.getElementById('deadlineSelect')?.value || 'normal';
  const complexity = document.getElementById('complexitySelect')?.value || 'premium';
  const base = BUDGET_TABLE[service] || BUDGET_TABLE.logo;
  let min = base.min;
  let max = base.max;
  const selectedExtras = [];
  document.querySelectorAll('[data-extra-min]:checked').forEach(el=>{
    min += Number(el.dataset.extraMin || 0);
    max += Number(el.dataset.extraMax || 0);
    selectedExtras.push(el.value);
  });
  const multiplier = (DEADLINE_MULTIPLIER[deadline] || 1) * (COMPLEXITY_MULTIPLIER[complexity] || 1);
  min = Math.round((min * multiplier) / 10) * 10;
  max = Math.round((max * multiplier) / 10) * 10;
  const range = `${brl(min)} a ${brl(max)}`;
  const deadlineLabel = document.getElementById('deadlineSelect')?.selectedOptions?.[0]?.textContent || 'Prazo normal';
  const complexityLabel = document.getElementById('complexitySelect')?.selectedOptions?.[0]?.textContent || 'Premium';
  const summary = `${base.label} | ${complexityLabel} | ${deadlineLabel}${selectedExtras.length ? ' | Extras: ' + selectedExtras.join(', ') : ' | Sem extras'} | Estimativa: ${range}`;
  const rangeEl = document.getElementById('budgetRange');
  const descEl = document.getElementById('budgetDescription');
  const hidden = document.getElementById('budgetHidden');
  const summaryHidden = document.getElementById('budgetSummaryHidden');
  if(rangeEl) rangeEl.textContent = range;
  if(descEl) descEl.textContent = base.desc;
  if(hidden) hidden.value = range;
  if(summaryHidden) summaryHidden.value = summary;
  const paymentTitle = document.getElementById('paymentTitle');
  const paymentText = document.getElementById('paymentText');
  if(paymentTitle && !paymentTitle.dataset.locked) paymentTitle.textContent = range;
  if(paymentText) paymentText.textContent = 'Estimativa atual baseada no briefing. O valor final será confirmado pelo WhatsApp após análise.';
  return {min,max,range,summary};
}
document.getElementById('briefingForm')?.addEventListener('input', calculateBudget);
document.getElementById('briefingForm')?.addEventListener('change', calculateBudget);
calculateBudget();


function fillClientHiddenFields(user){
  const now = new Date();
  const fields = {
    briefingClientName: user?.name || '',
    briefingClientEmail: user?.email || '',
    briefingReplyEmail: user?.email || '',
    briefingClientPhone: user?.phone || '',
    briefingDate: now.toLocaleString('pt-BR')
  };
  Object.entries(fields).forEach(([id, value])=>{
    const el = document.getElementById(id);
    if(el) el.value = value;
  });
}

briefingForm?.addEventListener('submit', async e => {
  e.preventDefault();
  const user = currentUser();
  if(!user) return openAuth('login');

  fillClientHiddenFields(user);
  const submitBtn = briefingForm.querySelector('button[type="submit"]');
  const originalText = submitBtn?.textContent || 'Enviar briefing para o e-mail';
  if(submitBtn){ submitBtn.disabled = true; submitBtn.textContent = 'Enviando briefing...'; }
  if(briefingNote){
    briefingNote.textContent = 'Enviando para o e-mail da LUIZIN DESIGNS...';
    briefingNote.classList.remove('success','error');
  }

  calculateBudget();
  const fd = new FormData(briefingForm);
  const all = getBriefings();
  const savedData = {};
  fd.forEach((value, key)=>{
    const clean = String(value || '').trim();
    if(savedData[key]) savedData[key] = savedData[key] + ', ' + clean;
    else savedData[key] = clean;
  });
  savedData.updatedAt = new Date().toISOString();
  all[user.id] = savedData;
  saveBriefings(all);

  try{
    const response = await fetch(FORMSUBMIT_ENDPOINT, {
      method: 'POST',
      headers: { 'Accept': 'application/json' },
      body: fd
    });

    if(!response.ok) throw new Error('Falha ao enviar');

    if(briefingNote){
      briefingNote.textContent = 'Briefing enviado automaticamente para luizrodrigo5009@gmail.com e salvo na Área do Cliente.';
      briefingNote.classList.add('success');
    }
  }catch(err){
    const subject = encodeURIComponent('Novo briefing recebido pelo site LUIZIN DESIGNS');
    const body = encodeURIComponent(Object.entries(savedData).map(([k,v])=>`${k}: ${v}`).join('\n'));
    if(briefingNote){
      briefingNote.innerHTML = `O briefing foi salvo nesta Área do Cliente. Se a conexão bloquear o envio automático, <a href="mailto:luizrodrigo5009@gmail.com?subject=${subject}&body=${body}">clique aqui para enviar pelo e-mail</a>.`;
      briefingNote.classList.add('error');
    }
  }finally{
    if(submitBtn){ submitBtn.disabled = false; submitBtn.textContent = originalText; }
  }
});

window.addEventListener('storage', applyAuthState);
applyAuthState();

// Etapas 100% funcionais no front-end: cliente visualiza e admin atualiza pelo painel LZ
const AUTH_STATUS_KEY = 'lzdesigns_project_status_v1';
const ADMIN_EMAILS = ['luizrodrigo5009@gmail.com'];
const STATUS_STEPS = {
  1: { title:'🟢 Briefing Recebido', project:'Briefing recebido', downloads:'Aguardando desenvolvimento', payment:'A combinar', desc:'Seu briefing foi recebido. A LUIZIN DESIGNS vai analisar as informações e iniciar o planejamento visual.' },
  2: { title:'🟡 Em Desenvolvimento', project:'Projeto em desenvolvimento', downloads:'Arquivos em produção', payment:'Conforme combinado', desc:'Seu projeto já está em desenvolvimento. A identidade visual, mockups ou peças estão sendo criados.' },
  3: { title:'🟠 Revisão', project:'Projeto em revisão', downloads:'Prévia disponível em breve', payment:'Verificar pendências', desc:'O projeto está na etapa de revisão. Esta fase é usada para ajustes, refinamento e aprovação final.' },
  4: { title:'🔵 Finalizado', project:'Projeto finalizado', downloads:'Arquivos sendo organizados', payment:'Finalizar combinado', desc:'O projeto foi finalizado e os arquivos finais estão sendo preparados para entrega.' },
  5: { title:'✅ Entregue', project:'Projeto entregue', downloads:'Entrega concluída', payment:'Concluído', desc:'O projeto foi entregue. Guarde seus arquivos finais e entre em contato caso precise de novos materiais.' }
};
function getStatuses(){ return readStore(AUTH_STATUS_KEY, {}); }
function saveStatuses(statuses){ writeStore(AUTH_STATUS_KEY, statuses); }
function getUserStatus(userId){
  const statuses = getStatuses();
  return statuses[userId] || {step:0, message:'Preencha o briefing para iniciar seu projeto.', updatedAt:null};
}
function setUserStatus(userId, step, message=''){
  const statuses = getStatuses();
  statuses[userId] = { step:Number(step), message:String(message||'').trim(), updatedAt:new Date().toISOString() };
  saveStatuses(statuses);
}
function renderStatusForUser(user){
  const statusTitle = document.getElementById('statusTitle');
  const statusDescription = document.getElementById('statusDescription');
  const projectTitle = document.getElementById('projectTitle');
  const projectSubtitle = document.getElementById('projectSubtitle');
  const downloadsTitle = document.getElementById('downloadsTitle');
  const downloadsText = document.getElementById('downloadsText');
  const paymentTitle = document.getElementById('paymentTitle');
  const paymentText = document.getElementById('paymentText');
  const timeline = document.getElementById('statusTimeline');
  if(!user || !timeline) return;
  const status = getUserStatus(user.id);
  const step = Number(status.step || 0);
  const cfg = STATUS_STEPS[step] || {title:'⚪ Briefing aberto', project:'Projeto em análise', downloads:'Aguardando briefing', payment:'Combinar via WhatsApp', desc:'Envie o briefing para iniciar o acompanhamento do projeto.'};
  if(statusTitle) statusTitle.textContent = cfg.title;
  if(statusDescription) statusDescription.textContent = status.message || cfg.desc;
  if(projectTitle) projectTitle.textContent = cfg.project;
  if(projectSubtitle) projectSubtitle.textContent = step ? `Atualizado em ${new Date(status.updatedAt).toLocaleString('pt-BR')}.` : 'Depois do briefing, o andamento aparece aqui automaticamente.';
  if(downloadsTitle) downloadsTitle.textContent = cfg.downloads;
  if(downloadsText) downloadsText.textContent = step >= 5 ? 'Seu projeto foi entregue. Caso precise, solicite os links e arquivos finais pelo WhatsApp.' : 'Os arquivos finais aparecem quando o projeto chegar na etapa de finalização/entrega.';
  if(paymentTitle) paymentTitle.textContent = cfg.payment;
  if(paymentText) paymentText.textContent = step >= 5 ? 'Projeto concluído. Obrigado por confiar na LUIZIN DESIGNS.' : 'A parte financeira pode ser combinada diretamente pelo WhatsApp.';
  timeline.querySelectorAll('[data-step]').forEach(item=>{
    const n = Number(item.dataset.step);
    item.classList.toggle('done', step && n < step);
    item.classList.toggle('active', n === (step || 1));
  });
}
function isAdmin(user){ return !!user && ADMIN_EMAILS.includes(normalizeEmail(user.email)); }
function populateAdminPanel(user){
  const panel = document.getElementById('adminPanel');
  const clientSelect = document.getElementById('adminClientSelect');
  if(!panel || !clientSelect) return;
  panel.classList.toggle('show', isAdmin(user));
  if(!isAdmin(user)) return;
  const users = getUsers();
  clientSelect.innerHTML = users.map(u=>`<option value="${u.id}">${u.name || 'Cliente'} — ${u.email}</option>`).join('') || '<option>Nenhum cliente cadastrado ainda</option>';
  const current = clientSelect.value || users[0]?.id;
  if(current) loadAdminStatus(current);
}
function loadAdminStatus(userId){
  const status = getUserStatus(userId);
  const select = document.getElementById('adminStatusSelect');
  const msg = document.getElementById('adminStatusMessage');
  if(select) select.value = String(status.step || 1);
  if(msg) msg.value = status.message || '';
  updateNotifyLink();
}
function updateNotifyLink(){
  const users = getUsers();
  const clientId = document.getElementById('adminClientSelect')?.value;
  const step = document.getElementById('adminStatusSelect')?.value || '1';
  const message = document.getElementById('adminStatusMessage')?.value || STATUS_STEPS[step]?.desc || '';
  const client = users.find(u=>u.id === clientId);
  const link = document.getElementById('notifyClientBtn');
  if(!link || !client) return;
  const subject = encodeURIComponent(`Atualização do seu projeto — ${STATUS_STEPS[step]?.title || 'LUIZIN DESIGNS'}`);
  const body = encodeURIComponent(`Olá, ${client.name || 'cliente'}!\n\nSeu projeto na LUIZIN DESIGNS foi atualizado para a etapa:\n${STATUS_STEPS[step]?.title || ''}\n\nMensagem:\n${message}\n\nAtenciosamente,\nLUIZIN DESIGNS`);
  link.href = `mailto:${client.email}?subject=${subject}&body=${body}`;
}
document.getElementById('adminClientSelect')?.addEventListener('change', e=>loadAdminStatus(e.target.value));
document.getElementById('adminStatusSelect')?.addEventListener('change', updateNotifyLink);
document.getElementById('adminStatusMessage')?.addEventListener('input', updateNotifyLink);
document.getElementById('saveStatusBtn')?.addEventListener('click',()=>{
  const clientId = document.getElementById('adminClientSelect')?.value;
  const step = document.getElementById('adminStatusSelect')?.value || 1;
  const message = document.getElementById('adminStatusMessage')?.value || STATUS_STEPS[step]?.desc || '';
  const note = document.getElementById('adminStatusNote');
  if(!clientId){ if(note) note.textContent = 'Nenhum cliente selecionado.'; return; }
  setUserStatus(clientId, step, message);
  const user = currentUser();
  if(user?.id === clientId) renderStatusForUser(user);
  if(note){ note.textContent = 'Etapa salva com sucesso. O cliente verá a atualização ao entrar na Área do Cliente.'; note.classList.add('success'); }
  updateNotifyLink();
});
briefingForm?.addEventListener('submit',()=>{
  const user = currentUser();
  if(user && !getUserStatus(user.id).step){
    setUserStatus(user.id, 1, 'Briefing recebido. A LUIZIN DESIGNS vai analisar as informações e iniciar o planejamento visual.');
    setTimeout(()=>renderStatusForUser(user),100);
  }
});
const originalApplyAuthState = applyAuthState;
applyAuthState = function(){
  originalApplyAuthState();
  const user = currentUser();
  if(user){
    renderStatusForUser(user);
    populateAdminPanel(user);
  }else{
    document.getElementById('adminPanel')?.classList.remove('show');
  }
};
applyAuthState();

// Botões principais 100% funcionais
function scrollToSection(sectionId){
  const target = document.getElementById(sectionId);
  if(!target) return;
  const headerOffset = document.querySelector('.header')?.offsetHeight || 0;
  const top = target.getBoundingClientRect().top + window.pageYOffset - headerOffset - 18;
  window.scrollTo({ top, behavior: 'smooth' });
}

function startBudgetFlow(){
  scrollToSection('area-cliente');
  const user = currentUser?.();
  if(user){
    setTimeout(()=>{
      const firstField = document.querySelector('#briefingForm input[name="Nome da marca"]');
      firstField?.focus({preventScroll:true});
      document.getElementById('briefingForm')?.classList.add('attention-pulse');
      setTimeout(()=>document.getElementById('briefingForm')?.classList.remove('attention-pulse'), 1400);
    },650);
  }else{
    setTimeout(()=>{
      openAuth?.('register');
      const registerMessage = document.getElementById('registerMessage');
      if(registerMessage){
        registerMessage.textContent = 'Crie sua conta para solicitar orçamento, enviar o briefing e acompanhar seu projeto.';
        registerMessage.className = 'auth-message info';
      }
    },520);
  }
}

document.getElementById('heroProjectsBtn')?.addEventListener('click', () => scrollToSection('projetos'));
document.getElementById('heroBudgetBtn')?.addEventListener('click', startBudgetFlow);
document.getElementById('floatingBudgetBtn')?.addEventListener('click', startBudgetFlow);

// Melhora o scroll dos links do menu com compensação do header fixo
document.querySelectorAll('a[href^="#"]').forEach(link=>{
  link.addEventListener('click', e=>{
    const id = link.getAttribute('href')?.slice(1);
    if(!id) return;
    const target = document.getElementById(id);
    if(!target) return;
    e.preventDefault();
    scrollToSection(id);
  });
});
