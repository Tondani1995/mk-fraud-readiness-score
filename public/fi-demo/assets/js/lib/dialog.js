// Native modal behaviour provides focus containment and Escape without a separate page.
export function bindDialog(dialog,triggers=[]){
 if(!dialog)return ()=>{};
 const controller=new AbortController(),options={signal:controller.signal},doc=dialog.ownerDocument;
 let opener=null,navigating=false;
 const close=()=>{if(dialog.open)dialog.close();};
 for(const trigger of triggers)trigger?.addEventListener('click',event=>{
  event.preventDefault();if(dialog.open)return;
  opener=trigger;navigating=false;dialog.showModal();doc.documentElement.classList.add('mk-dialog-open');
  dialog.querySelector('[data-dialog-initial]')?.focus();
 },options);
 dialog.querySelectorAll('[data-close-dialog]').forEach(button=>button.addEventListener('click',close,options));
 dialog.querySelectorAll('a[href]').forEach(link=>link.addEventListener('click',()=>{navigating=true;close();},options));
 dialog.addEventListener('click',event=>{
  if(event.target!==dialog)return;
  const box=dialog.getBoundingClientRect();
  if(event.clientX<box.left||event.clientX>box.right||event.clientY<box.top||event.clientY>box.bottom)close();
 },options);
 dialog.addEventListener('close',()=>{
  doc.documentElement.classList.remove('mk-dialog-open');
  if(!navigating&&opener?.isConnected)opener.focus();
 },options);
 return ()=>{close();doc.documentElement.classList.remove('mk-dialog-open');controller.abort();};
}
