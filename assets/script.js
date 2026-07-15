(function(){
  "use strict";
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---- year ---- */
  document.getElementById('year').textContent = new Date().getFullYear();

  /* ---- navbar scroll state ---- */
  var nav = document.getElementById('nav');
  var toTop = document.getElementById('toTop');
  function onScroll(){
    var y = window.scrollY || document.documentElement.scrollTop;
    nav.classList.toggle('scrolled', y > 24);
    toTop.classList.toggle('visible', y > 700);
  }
  document.addEventListener('scroll', onScroll, { passive:true });
  onScroll();
  toTop.addEventListener('click', function(){ window.scrollTo({ top:0, behavior: reduceMotion ? 'auto' : 'smooth' }); });

  /* ---- mobile nav toggle ---- */
  var navToggle = document.getElementById('navToggle');
  var navLinks = document.getElementById('navLinks');
  navToggle.addEventListener('click', function(){
    var open = navLinks.classList.toggle('open');
    navToggle.setAttribute('aria-expanded', open ? 'true' : 'false');
  });
  navLinks.querySelectorAll('a').forEach(function(a){
    a.addEventListener('click', function(){ navLinks.classList.remove('open'); navToggle.setAttribute('aria-expanded','false'); });
  });

  /* ---- scroll reveal ---- */
  var revealEls = document.querySelectorAll('[data-reveal]');
  if(reduceMotion){
    revealEls.forEach(function(el){ el.classList.add('is-visible'); });
  } else {
    var io = new IntersectionObserver(function(entries){
      entries.forEach(function(entry, i){
        if(entry.isIntersecting){
          var el = entry.target;
          var delay = (Array.prototype.indexOf.call(el.parentNode.children, el) % 6) * 70;
          setTimeout(function(){ el.classList.add('is-visible'); }, delay);
          io.unobserve(el);
        }
      });
    }, { threshold: 0.15, rootMargin: '0px 0px -60px 0px' });
    revealEls.forEach(function(el){ io.observe(el); });
  }

  /* ---- animated counters ---- */
  var counters = document.querySelectorAll('.counter');
  function animateCounter(el){
    var target = parseFloat(el.getAttribute('data-target'));
    var decimal = el.getAttribute('data-decimal');
    var duration = 1600;
    var start = null;
    function step(ts){
      if(!start) start = ts;
      var progress = Math.min((ts - start) / duration, 1);
      var eased = 1 - Math.pow(1 - progress, 3);
      var value = target * eased;
      el.textContent = decimal ? value.toFixed(1) : Math.floor(value).toLocaleString('en-US');
      if(progress < 1) requestAnimationFrame(step);
      else el.textContent = decimal ? target.toFixed(1) : target.toLocaleString('en-US');
    }
    requestAnimationFrame(step);
  }
  if(counters.length){
    if(reduceMotion){
      counters.forEach(function(el){
        var t = parseFloat(el.getAttribute('data-target'));
        var d = el.getAttribute('data-decimal');
        el.textContent = d ? t.toFixed(1) : t.toLocaleString('en-US');
      });
    } else {
      var cIo = new IntersectionObserver(function(entries){
        entries.forEach(function(entry){
          if(entry.isIntersecting){ animateCounter(entry.target); cIo.unobserve(entry.target); }
        });
      }, { threshold: 0.6 });
      counters.forEach(function(el){ cIo.observe(el); });
    }
  }

  /* ---- terminal typing sequence ---- */
  var termLines = [
    { html: '<span class="prompt">$</span> alves-techh deploy --project client-app', cls:'' },
    { html: '<span class="comment">// resolving dependencies</span>', cls:'' },
    { html: '<span class="ok">✓</span> architecture reviewed', cls:'' },
    { html: '<span class="ok">✓</span> tests passed <span class="comment">(212/212)</span>', cls:'' },
    { html: '<span class="ok">✓</span> security scan clean', cls:'' },
    { html: '<span class="prompt">$</span> building production bundle…', cls:'' },
    { html: '<span class="ok">✓</span> deployed to production', cls:'' },
    { html: '<span class="comment">// uptime monitoring active</span>', cls:'' }
  ];
  var termBody = document.getElementById('terminalBody');
  function buildTerminal(){
    termBody.innerHTML = '';
    termLines.forEach(function(line, i){
      var div = document.createElement('div');
      div.className = 'terminal-line';
      div.innerHTML = line.html;
      div.style.transitionDelay = (i*0.05)+'s';
      termBody.appendChild(div);
    });
    var cursor = document.createElement('span');
    cursor.className = 'terminal-cursor';
    termBody.appendChild(cursor);
  }
  function playTerminal(){
    buildTerminal();
    var lines = termBody.querySelectorAll('.terminal-line');
    lines.forEach(function(line, i){
      setTimeout(function(){
        line.style.transition = 'opacity .35s ease';
        line.style.opacity = '1';
      }, reduceMotion ? 0 : i * 340 + 250);
    });
  }
  var terminalEl = document.querySelector('.terminal');
  if(termBody && terminalEl){
    var termIo = new IntersectionObserver(function(entries){
      entries.forEach(function(entry){
        if(entry.isIntersecting){ playTerminal(); termIo.unobserve(entry.target); }
      });
    }, { threshold: 0.4 });
    termIo.observe(terminalEl);
  }

  /* ---- FAQ accordion ---- */
  document.querySelectorAll('.faq-item').forEach(function(item){
    var btn = item.querySelector('.faq-q');
    var answer = item.querySelector('.faq-a');
    btn.addEventListener('click', function(){
      var isOpen = item.classList.contains('open');
      document.querySelectorAll('.faq-item.open').forEach(function(openItem){
        if(openItem !== item){
          openItem.classList.remove('open');
          openItem.querySelector('.faq-a').style.maxHeight = null;
          openItem.querySelector('.faq-q').setAttribute('aria-expanded','false');
        }
      });
      if(isOpen){
        item.classList.remove('open');
        answer.style.maxHeight = null;
        btn.setAttribute('aria-expanded','false');
      } else {
        item.classList.add('open');
        answer.style.maxHeight = answer.scrollHeight + 'px';
        btn.setAttribute('aria-expanded','true');
      }
    });
  });

  /* ---- node network canvas (hero signature) ---- */
  var canvas = document.getElementById('node-canvas');
  if(canvas && !reduceMotion){
    var ctx = canvas.getContext('2d');
    var hero = document.querySelector('.hero');
    var W, H, nodes = [];
    var NODE_COUNT = 42;
    var MAX_DIST = 130;

    function resize(){
      W = canvas.width = hero.offsetWidth * window.devicePixelRatio;
      H = canvas.height = hero.offsetHeight * window.devicePixelRatio;
      canvas.style.width = hero.offsetWidth + 'px';
      canvas.style.height = hero.offsetHeight + 'px';
      ctx.setTransform(window.devicePixelRatio,0,0,window.devicePixelRatio,0,0);
    }
    function initNodes(){
      nodes = [];
      var w = hero.offsetWidth, h = hero.offsetHeight;
      for(var i=0;i<NODE_COUNT;i++){
        nodes.push({
          x: Math.random()*w,
          y: Math.random()*h,
          vx: (Math.random()-0.5)*0.25,
          vy: (Math.random()-0.5)*0.25
        });
      }
    }
    function tick(){
      var w = hero.offsetWidth, h = hero.offsetHeight;
      ctx.clearRect(0,0,w,h);
      for(var i=0;i<nodes.length;i++){
        var n = nodes[i];
        n.x += n.vx; n.y += n.vy;
        if(n.x < 0 || n.x > w) n.vx *= -1;
        if(n.y < 0 || n.y > h) n.vy *= -1;
      }
      for(var i=0;i<nodes.length;i++){
        for(var j=i+1;j<nodes.length;j++){
          var a = nodes[i], b = nodes[j];
          var dx = a.x-b.x, dy = a.y-b.y;
          var dist = Math.sqrt(dx*dx+dy*dy);
          if(dist < MAX_DIST){
            ctx.strokeStyle = 'rgba(91,141,239,' + (0.16*(1-dist/MAX_DIST)) + ')';
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(a.x,a.y);
            ctx.lineTo(b.x,b.y);
            ctx.stroke();
          }
        }
      }
      for(var i=0;i<nodes.length;i++){
        ctx.fillStyle = 'rgba(91,141,239,0.55)';
        ctx.beginPath();
        ctx.arc(nodes[i].x, nodes[i].y, 1.6, 0, Math.PI*2);
        ctx.fill();
      }
      requestAnimationFrame(tick);
    }
    resize();
    initNodes();
    requestAnimationFrame(tick);
    window.addEventListener('resize', function(){ resize(); });
  }

  /* ---- contact form (FormSubmit AJAX) ---- */
  var contactForm = document.getElementById('contactForm');
  if(contactForm){
    var statusEl = document.getElementById('contactFormStatus');
    var submitBtn = document.getElementById('contactSubmitBtn');
    var btnLabel = submitBtn.querySelector('.btn-label');

    contactForm.addEventListener('submit', function(e){
      e.preventDefault();

      // honeypot check
      var honey = contactForm.querySelector('input[name="_honey"]');
      if(honey && honey.value){ return; }

      submitBtn.setAttribute('disabled', 'true');
      btnLabel.textContent = 'Sending…';
      statusEl.style.display = 'none';

      var formData = new FormData(contactForm);
      var actionUrl = contactForm.getAttribute('action').replace('formsubmit.co/', 'formsubmit.co/ajax/');

      fetch(actionUrl, {
        method: 'POST',
        headers: { 'Accept': 'application/json' },
        body: formData
      })
      .then(function(res){ return res.json().then(function(data){ return { ok: res.ok, data: data }; }); })
      .then(function(result){
        if(result.ok){
          contactForm.reset();
          btnLabel.textContent = 'Message Sent';
          statusEl.textContent = "Thanks — your message is on its way. We'll reply within 1–2 business days.";
          statusEl.style.color = '#6fce97';
          statusEl.style.display = 'block';
        } else {
          throw new Error('Request failed');
        }
      })
      .catch(function(){
        btnLabel.textContent = 'Send Message';
        statusEl.textContent = "Something went wrong sending your message. Please email us directly at lh.alves214@gmail.com.";
        statusEl.style.color = '#ef5350';
        statusEl.style.display = 'block';
      })
      .finally(function(){
        submitBtn.removeAttribute('disabled');
        setTimeout(function(){
          if(btnLabel.textContent === 'Message Sent') btnLabel.textContent = 'Send Message';
        }, 4000);
      });
    });
  }

})();
