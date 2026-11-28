(() => {
  const KEY = 'athenasAdvantageDraft_v1';
  const defaults = {
    rules: [], customers: [],
    tasks: [
      {id:'products',title:'Confirm product names and delivery files',detail:'Replace placeholders with the final digital products and secure delivery links.',done:false,approval:true},
      {id:'prices',title:'Approve exact amount-to-product rules',detail:'Choose whether each amount must match exactly and what happens to unmatched amounts.',done:false,approval:true},
      {id:'processor',title:'Confirm Stripe account and invoice settings',detail:'Select the live account, currency, tax behavior, invoice terms, and receipt format.',done:false,approval:true},
      {id:'webhook',title:'Connect verified payment events',detail:'Only a successful payment event should create an invoice and release a product.',done:false,approval:true},
      {id:'test',title:'Run a test payment and verify delivery',detail:'Test a low-risk transaction, invoice status, receipt link, and product access before launch.',done:false,approval:true},
      {id:'publish',title:'Approve the public landing page',detail:'Review final copy, checkout, privacy details, and support contact before publishing.',done:false,approval:true},
    ],
    copy:{headline:'Choose the amount that works for you.',subheadline:'Select or enter an amount to see the digital product associated with it. Your selection will be reviewed before checkout is enabled.',button:'See my product match'},
    payment:{provider:'Stripe (placeholder)',notes:''}
  };
  let state;
  try { state = {...defaults,...JSON.parse(localStorage.getItem(KEY)||'{}')}; } catch { state = structuredClone(defaults); }
  state.rules ||= []; state.customers ||= []; state.tasks ||= structuredClone(defaults.tasks); state.copy ||= {...defaults.copy}; state.payment ||= {...defaults.payment};
  const $ = id => document.getElementById(id);
  const esc = value => String(value ?? '').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const amountCents = value => {const n=Number(value);return Number.isFinite(n)&&n>0?Math.round(n*100):null;};
  const money = cents => cents==null?'—':new Intl.NumberFormat('en-US',{style:'currency',currency:'USD'}).format(cents/100);
  const save = () => localStorage.setItem(KEY,JSON.stringify(state));
  const ruleFor = cents => state.rules.find(r=>r.active!==false&&r.amountCents===cents) || null;
  const status = (label,type='slate')=>`<span class="status-tag ${type}">${esc(label)}</span>`;

  function renderRules(){
    const body=$('rules-table'), empty=$('rules-empty');
    body.innerHTML=state.rules.map(r=>`<tr><td><strong>${money(r.amountCents)}</strong><small>Exact match · ${r.approved?'Owner reviewed':'Approval required'}</small></td><td><strong>${esc(r.product)}</strong><small>${esc(r.note||'Delivery details pending')}</small></td><td>${status('Not invoiced','slate')}<small>No successful payment recorded</small></td><td>${status(r.approved?'Ready for test':'Needs approval',r.approved?'green':'amber')}</td><td><div class="rule-actions"><button class="mini-button" data-edit-rule="${esc(r.id)}">Edit</button></div></td></tr>`).join('');
    empty.hidden=state.rules.length>0;
    $('metric-rules').textContent=state.rules.filter(r=>r.active!==false).length;
  }
  function renderCustomers(){
    const body=$('customers-table'), empty=$('customers-empty');
    body.innerHTML=state.customers.slice().reverse().map(c=>`<tr><td><strong>${money(c.amountCents)}</strong><small>${esc(c.product||'No exact product match')}</small></td><td><strong>${esc(c.name)}</strong><small>${esc(c.email)}</small></td><td>${status(c.paymentStatus||'Unconfirmed',c.paymentStatus==='Paid (verified)'?'green':'amber')}<small>Invoice: ${esc(c.invoiceStatus||'Not issued')}</small></td><td>${c.receiptUrl?`<a href="${esc(c.receiptUrl)}" target="_blank" rel="noreferrer">Open receipt</a>`:'<span class="inline-value">Not available</span>'}</td><td><button class="mini-button" data-edit-customer="${esc(c.id)}">Edit</button></td></tr>`).join('');
    empty.hidden=state.customers.length>0;
    $('metric-customers').textContent=state.customers.length;
    $('metric-invoices').textContent=state.customers.filter(c=>c.invoiceStatus==='Issued').length;
  }
  function renderTasks(){
    $('tasks-list').innerHTML=state.tasks.map(t=>`<label class="task-item" data-approval="${t.approval}"><input type="checkbox" data-task="${esc(t.id)}" ${t.done?'checked':''}><span><strong>${esc(t.title)}</strong><p>${esc(t.detail)}</p></span>${status(t.done?'Verified':t.approval?'Approval':'To do',t.done?'green':t.approval?'amber':'slate')}</label>`).join('');
    const complete=state.tasks.filter(t=>t.done).length;
    $('task-count').textContent=`${complete} / ${state.tasks.length} verified`;
    $('metric-approvals').textContent=state.tasks.filter(t=>t.approval&&!t.done).length + state.rules.filter(r=>!r.approved).length;
    $('next-action-title').textContent=state.rules.some(r=>r.approved)?'Review the payment setup tasks':'Add your first price and product';
    $('next-action-copy').textContent=state.rules.some(r=>r.approved)?'Confirm the provider details and payment event before testing an invoice.':'Replace the sample rule with an exact amount and the digital product it should unlock.';
  }
  function renderCopy(){ $('copy-headline').value=state.copy.headline; $('copy-subheadline').value=state.copy.subheadline; $('copy-button').value=state.copy.button; $('landing-title').innerHTML=`${esc(state.copy.headline).replace(/\s+that\s+/i,' that<br><em>').replace(/\.$/,'</em>')}`; $('landing-subheadline').textContent=state.copy.subheadline; $('request-submit').textContent=state.copy.button; }
  function renderPayment(){ $('provider-name').value=state.payment.provider||''; $('payment-notes').value=state.payment.notes||''; }
  function renderChips(){
    const rules=state.rules.filter(r=>r.active!==false); $('suggested-amounts').innerHTML=rules.map(r=>`<button class="amount-chip" type="button" data-amount="${r.amountCents}">${money(r.amountCents)}</button>`).join('');
  }
  function render(){renderRules();renderCustomers();renderTasks();renderCopy();renderPayment();renderChips();}
  function openRule(rule){
    $('rule-id').value=rule?.id||''; $('dialog-title').textContent=rule?'Edit amount rule':'Add amount rule'; $('rule-amount').value=rule?(rule.amountCents/100).toFixed(2):''; $('rule-product').value=rule?.product||''; $('rule-description').value=rule?.note||''; $('rule-approved').checked=!!rule?.approved; $('delete-rule').classList.toggle('visible',!!rule); $('rule-dialog').showModal();
  }
  document.querySelectorAll('[data-view]').forEach(btn=>btn.addEventListener('click',()=>{
    document.querySelectorAll('.view').forEach(v=>v.classList.remove('active'));
    document.querySelectorAll('.nav-link').forEach(v=>v.classList.remove('active'));
    const target=btn.dataset.view; $(`${target}-view`).classList.add('active'); document.querySelector(`.nav-link[data-view="${target}"]`)?.classList.add('active'); window.scrollTo({top:0,behavior:'smooth'});
  }));
  $('add-rule').onclick=()=>openRule(); $('add-rule-empty').onclick=()=>openRule(); $('next-action-button').onclick=()=>openRule(); $('open-landing').onclick=()=>document.querySelector('[data-view="landing"]').click();
  $('cancel-rule').onclick=()=> $('rule-dialog').close();
  $('rule-form').addEventListener('submit',e=>{e.preventDefault();const cents=amountCents($('rule-amount').value);if(!cents){$('rule-amount').focus();return;}const duplicate=state.rules.find(r=>r.amountCents===cents&&r.id!==$('rule-id').value);if(duplicate){alert('An active amount rule already uses this exact amount. Edit that rule to avoid duplicate product matches.');return;}const id=$('rule-id').value||crypto.randomUUID();const rule={id,amountCents:cents,product:$('rule-product').value.trim(),note:$('rule-description').value.trim(),approved:$('rule-approved').checked,active:true};const i=state.rules.findIndex(r=>r.id===id);if(i<0)state.rules.push(rule);else state.rules[i]=rule;save();render();$('rule-dialog').close();});
  $('delete-rule').onclick=()=>{const id=$('rule-id').value;state.rules=state.rules.filter(r=>r.id!==id);save();render();$('rule-dialog').close();};
  $('rules-table').addEventListener('click',e=>{const b=e.target.closest('[data-edit-rule]');if(b)openRule(state.rules.find(r=>r.id===b.dataset.editRule));});
  $('suggested-amounts').addEventListener('click',e=>{const b=e.target.closest('[data-amount]');if(b){$('customer-amount').value=(Number(b.dataset.amount)/100).toFixed(2);previewMatch();}});
  function previewMatch(){const cents=amountCents($('customer-amount').value);const box=$('match-preview');box.className='match-preview';if(!cents){box.innerHTML='<span class="match-icon">✦</span><div><strong>Your digital product match will appear here.</strong><span>Enter an amount to check for an exact match.</span></div>';return null;}const rule=ruleFor(cents);if(rule){box.classList.add('matched');box.innerHTML=`<span class="match-icon">✓</span><div><strong>${esc(rule.product)}</strong><span>Exact amount match for ${money(cents)} · checkout is not yet enabled</span></div>`;}else{box.classList.add('unmatched');box.innerHTML=`<span class="match-icon">!</span><div><strong>No product is set for ${money(cents)} yet.</strong><span>You can still save this as an unmatched draft request.</span></div>`;}return rule;}
  $('customer-amount').addEventListener('input',previewMatch);
  $('customer-form').addEventListener('submit',e=>{e.preventDefault();const cents=amountCents($('customer-amount').value);if(!cents){$('customer-amount').focus();return;}const rule=ruleFor(cents);const customer={id:crypto.randomUUID(),amountCents:cents,product:rule?.product||'',ruleId:rule?.id||null,name:$('customer-name').value.trim(),email:$('customer-email').value.trim(),invoiceStatus:'Not issued',receiptUrl:'',createdAt:new Date().toISOString()};state.customers.push(customer);save();renderCustomers();$('form-result').textContent=rule?`Draft request saved for ${rule.product}. This is not a payment or invoice.`:'Unmatched draft request saved. No invoice or product will be issued.';});
  $('save-copy').onclick=()=>{state.copy={headline:$('copy-headline').value.trim(),subheadline:$('copy-subheadline').value.trim(),button:$('copy-button').value.trim()};save();renderCopy();$('copy-saved').textContent='Saved in this browser';setTimeout(()=>$('copy-saved').textContent='',2200);};
  $('save-payment').onclick=()=>{state.payment={provider:$('provider-name').value.trim(),notes:$('payment-notes').value.trim()};save();$('payment-saved').textContent='Saved in this browser';setTimeout(()=>$('payment-saved').textContent='',2200);};
  $('tasks-list').addEventListener('change',e=>{const id=e.target.dataset.task;if(!id)return;const t=state.tasks.find(x=>x.id===id);if(t){t.done=e.target.checked;save();renderTasks();}});
  function openCustomer(customer){
    $('customer-record-id').value=customer.id;
    $('customer-record-summary').textContent=`${customer.name} · ${customer.email} · ${money(customer.amountCents)} · ${customer.product||'Unmatched amount'}`;
    $('customer-payment-status').value=customer.paymentStatus||'Unconfirmed';
    $('payment-verified').checked=customer.paymentStatus==='Paid (verified)';
    $('customer-invoice-status').value=customer.invoiceStatus||'Not issued';
    $('invoice-link').value=customer.invoiceUrl||''; $('receipt-link').value=customer.receiptUrl||'';
    $('customer-dialog').showModal();
  }
  $('customers-table').addEventListener('click',e=>{const b=e.target.closest('[data-edit-customer]');if(b){const customer=state.customers.find(c=>c.id===b.dataset.editCustomer);if(customer)openCustomer(customer);}});
  $('cancel-customer').onclick=()=> $('customer-dialog').close();
  $('customer-form-editor').addEventListener('submit',e=>{
    e.preventDefault(); const customer=state.customers.find(c=>c.id===$('customer-record-id').value); if(!customer)return;
    const paymentStatus=$('customer-payment-status').value;
    if(paymentStatus==='Paid (verified)'&&!$('payment-verified').checked){alert('Confirm that you checked the successful payment in the provider dashboard before recording it as paid.');return;}
    const secureUrl=value=>{const v=value.trim();if(!v)return '';try{const u=new URL(v);return u.protocol==='https:'?u.href:null;}catch{return null;}};
    const invoiceUrl=secureUrl($('invoice-link').value), receiptUrl=secureUrl($('receipt-link').value);
    if(invoiceUrl===null||receiptUrl===null){alert('Invoice and receipt links must use a valid HTTPS URL.');return;}
    customer.paymentStatus=paymentStatus; customer.invoiceStatus=$('customer-invoice-status').value; customer.invoiceUrl=invoiceUrl; customer.receiptUrl=receiptUrl;
    save();renderCustomers();$('metric-invoices').textContent=state.customers.filter(c=>c.invoiceStatus==='Issued').length;$('customer-dialog').close();
  });
  render();
})();
