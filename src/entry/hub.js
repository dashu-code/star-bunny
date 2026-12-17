document.head.querySelector('style').remove();
document.body.replaceChildren(document.getElementById('hubPage').content.cloneNode(true));
const $=id=>document.getElementById(id),vectorGame=false,TAU=2*Math.PI;
let g;
