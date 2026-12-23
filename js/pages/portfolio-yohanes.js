(function(){
  var btn=document.getElementById('menuBtn'),nav=document.getElementById('nav');
  btn.addEventListener('click',function(){
    var o=nav.classList.toggle('open');btn.setAttribute('aria-expanded',o);
  });
  nav.addEventListener('click',function(e){
    if(e.target.tagName==='A'){nav.classList.remove('open');btn.setAttribute('aria-expanded','false');}
  });

  document.querySelectorAll('.toggle').forEach(function(b){
    b.addEventListener('click',function(){
      var d=b.parentNode.querySelector('.detail'),o=d.classList.toggle('open');
      b.setAttribute('aria-expanded',o);
      b.textContent=o?'Hide details':'Show details';
    });
  });

  // Dark/Light Mode Toggle
  var themeToggle=document.getElementById('themeToggle');
  var htmlEl=document.documentElement;
  
  // Load saved theme preference or default to dark
  var savedTheme=localStorage.getItem('theme')||'dark';
  htmlEl.setAttribute('data-theme',savedTheme);
  
  themeToggle.addEventListener('click',function(){
    var currentTheme=htmlEl.getAttribute('data-theme');
    var newTheme=currentTheme==='dark'?'light':'dark';
    htmlEl.setAttribute('data-theme',newTheme);
    localStorage.setItem('theme',newTheme);
  });

  // Replace with your real email address
  var EMAIL='your@email.com';
  var form=document.getElementById('form'),msg=document.getElementById('msg');
  form.addEventListener('submit',function(e){
    e.preventDefault();
    var f=form.elements;
    if(!f.name.value.trim()||!/^\S+@\S+\.\S+$/.test(f.email.value)||!f.message.value.trim()){
      msg.textContent='Please fill in your name, a valid email and a message.';return;
    }
    var body=f.message.value+'\n\nFrom: '+f.name.value+' ('+f.email.value+')';
    location.href='mailto:'+EMAIL+'?subject='+encodeURIComponent('Portfolio message from '+f.name.value)+'&body='+encodeURIComponent(body);
    msg.textContent='Opening your email app to send the message.';
  });

  document.getElementById('year').textContent=new Date().getFullYear();
})();