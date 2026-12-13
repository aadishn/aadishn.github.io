const menuButton=document.querySelector('.menu-toggle');
const nav=document.querySelector('#site-nav');
function closeMenu(restore=false){nav.classList.remove('is-open');menuButton.setAttribute('aria-expanded','false');menuButton.querySelector('span').textContent='+';if(restore)menuButton.focus();}
menuButton.addEventListener('click',()=>{const open=menuButton.getAttribute('aria-expanded')!=='true';menuButton.setAttribute('aria-expanded',String(open));nav.classList.toggle('is-open',open);menuButton.querySelector('span').textContent=open?'×':'+';});
nav.addEventListener('click',event=>{if(event.target.closest('a'))closeMenu();});
document.addEventListener('keydown',event=>{if(event.key==='Escape'&&menuButton.getAttribute('aria-expanded')==='true')closeMenu(true);});
document.addEventListener('click',event=>{if(!event.target.closest('.site-header'))closeMenu();});
const desktopQuery=matchMedia('(min-width:851px)');desktopQuery.addEventListener('change',()=>closeMenu());
const sectionLinks=[...nav.querySelectorAll('a[href^="#"]')];
const sections=sectionLinks.map(a=>document.querySelector(a.getAttribute('href'))).filter(Boolean);
let scrollPending=false;
function updateCurrentSection(){scrollPending=false;let active=sections[0];for(const section of sections){if(section.getBoundingClientRect().top<=150)active=section;}if(innerHeight+scrollY>=document.documentElement.scrollHeight-10)active=sections.at(-1);for(const link of sectionLinks){if(link.getAttribute('href')===`#${active.id}`)link.setAttribute('aria-current','location');else link.removeAttribute('aria-current');}}
addEventListener('scroll',()=>{if(!scrollPending){scrollPending=true;requestAnimationFrame(updateCurrentSection);}}, {passive:true});addEventListener('resize',updateCurrentSection);addEventListener('load',updateCurrentSection);updateCurrentSection();
const contentPromise=fetch(new URL('./portfolio-content.json?v=44dee03b7d9c', import.meta.url)).then(response=>{if(!response.ok)throw new Error('Content unavailable');return response.json();});
const projectDialog=document.querySelector('#project-dialog');
const certificateDialog=document.querySelector('#certificate-dialog');
let dialogTrigger;
for(const dialog of [projectDialog,certificateDialog]){
 dialog.querySelector('.dialog-close').addEventListener('click',()=>dialog.close());
 dialog.addEventListener('close',()=>{document.body.classList.remove('dialog-open');if(dialogTrigger?.isConnected)dialogTrigger.focus({preventScroll:true});});
 dialog.addEventListener('click',event=>{if(event.target!==dialog)return;const rect=dialog.getBoundingClientRect();if(event.clientX<rect.left||event.clientX>rect.right||event.clientY<rect.top||event.clientY>rect.bottom)dialog.close();});
}
function openDialog(dialog,trigger){dialogTrigger=trigger;document.body.classList.add('dialog-open');dialog.showModal();dialog.scrollTop=0;dialog.querySelector('.dialog-close').focus({preventScroll:true});}
function link(label,url){const a=document.createElement('a');a.textContent=label;a.href=url;a.target='_blank';a.rel='noopener noreferrer';a.className='button secondary';a.setAttribute('aria-label',label+' (opens in a new tab)');return a;}
document.querySelectorAll('[data-project]').forEach(button=>button.addEventListener('click',async()=>{
 try{const data=await contentPromise;const project=data.projects.find(p=>p.id===button.dataset.project);if(!project)return;
 document.querySelector('#project-category').textContent=project.eyebrow;
 document.querySelector('#project-title').textContent=project.name;
 document.querySelector('#project-summary').textContent=project.description;
 const tags=document.querySelector('#project-stack');tags.replaceChildren();for(const skill of project.stack){const span=document.createElement('span');span.textContent=skill;tags.append(span);}
 const body=document.querySelector('#project-body');body.replaceChildren();for(const section of project.caseStudy){const article=document.createElement('section');const title=document.createElement('h3');title.textContent=section.title;const text=document.createElement('p');text.textContent=section.text;article.append(title,text);body.append(article);}
 const links=document.querySelector('#project-links');links.replaceChildren();if(project.demoUrl)links.append(link('Open live app',project.demoUrl));if(project.publicRepo&&project.repoUrl)links.append(link('View source on GitHub',project.repoUrl));links.hidden=!links.childElementCount;
 openDialog(projectDialog,button);
 }catch{const fallback=document.createElement('p');fallback.textContent='Project details could not load. Please refresh and try again.';projectDialog.querySelector('#project-title').textContent='Project details';projectDialog.querySelector('#project-summary').textContent='';projectDialog.querySelector('#project-stack').replaceChildren();projectDialog.querySelector('#project-body').replaceChildren(fallback);projectDialog.querySelector('#project-links').replaceChildren();openDialog(projectDialog,button);}
}));
document.querySelectorAll('[data-certificate]').forEach(button=>button.addEventListener('click',async()=>{
 try{const data=await contentPromise;const certificate=data.certifications.find(c=>c.id===button.dataset.certificate);if(!certificate)return;
 document.querySelector('#certificate-title').textContent=certificate.title;
 document.querySelector('#certificate-context').textContent=`${certificate.displayIssuer} · ${certificate.type} · ${new Intl.DateTimeFormat('en-GB',{day:'numeric',month:'long',year:'numeric',timeZone:'UTC'}).format(new Date(certificate.date+'T12:00:00Z'))}`;
 const image=document.querySelector('#certificate-image');image.src=certificate.preview;image.alt=`${certificate.title} — actual certificate awarded to Aadish N`;
 document.querySelector('#certificate-summary').textContent=certificate.summary;
 document.querySelector('#certificate-links').replaceChildren(link('Open original certificate',certificate.original),link('View credential source',certificate.credentialURL));
 openDialog(certificateDialog,button);
 }catch{window.open(button.closest('.certificate-card').querySelector('a').href,'_blank','noopener,noreferrer');}
}));
