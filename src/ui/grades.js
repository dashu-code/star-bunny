// 同一个控件用于开局前选择和客人只读预览；只绑定一次，以免联机刷新抢走焦点。
function gradeControl(node,labels,onChange){
 node.innerHTML='<span class="gradeCaption"></span><div class="grades" role="group"></div><span class="gradeNote" aria-live="polite"></span>';
 const [title,group,note]=node.children;
 labels.forEach((label,i)=>{
  const b=document.createElement('button');b.type='button';b.textContent=label;
  b.onclick=()=>{if(!b.disabled&&b.getAttribute('aria-pressed')!=='true')onChange(i)};
  group.append(b);
 });
 return (caption,n,tip,enabled=true)=>{
  title.textContent=caption;group.setAttribute('aria-label',caption);note.textContent=tip;
  [...group.children].forEach((b,i)=>{b.disabled=!enabled;b.setAttribute('aria-pressed',String(i===n))});
 };
}
