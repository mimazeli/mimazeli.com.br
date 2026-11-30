/* MIMAZELI — interações (JavaScript puro, sem bibliotecas) */
(function () {
  'use strict';
  var raiz = document.documentElement;
  var calmo = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var toque = window.matchMedia('(hover: none), (pointer: coarse)').matches;

  // ano no rodapé
  var ano = document.querySelector('[data-ano]');
  if (ano) ano.textContent = new Date().getFullYear();

  // entrada: aguarda as fontes (no máximo 600 ms) para evitar salto de texto
  function iniciar() {
    requestAnimationFrame(function () {
      raiz.classList.add('pronto');
      // o conteúdo do topo aparece logo na entrada, sem depender da rolagem
      document.querySelectorAll('.hero .revela').forEach(function (el) { el.classList.add('visivel'); });
    });
  }
  if (document.fonts && document.fonts.ready) {
    var feito = false, ok = function () { if (!feito) { feito = true; iniciar(); } };
    document.fonts.ready.then(ok); setTimeout(ok, 600);
  } else { iniciar(); }

  // revelação progressiva durante a rolagem
  var itens = document.querySelectorAll('.revela');
  if ('IntersectionObserver' in window && !calmo) {
    var io = new IntersectionObserver(function (entradas) {
      entradas.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('visivel'); io.unobserve(e.target); }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.12 });
    itens.forEach(function (el) { io.observe(el); });
  } else {
    itens.forEach(function (el) { el.classList.add('visivel'); });
  }

  if (calmo) return;

  // cartão: inclinação suave seguindo o cursor (somente desktop)
  var visual = document.querySelector('[data-parallax]');
  if (visual && !toque) {
    var alvo = { x: 0, y: 0 }, quadro = null;
    var aplicar = function () {
      visual.style.setProperty('--ry', (alvo.x * 10).toFixed(2) + 'deg');
      visual.style.setProperty('--rx', (-alvo.y * 8).toFixed(2) + 'deg');
      quadro = null;
    };
    document.querySelector('.hero').addEventListener('pointermove', function (ev) {
      var r = visual.getBoundingClientRect();
      alvo.x = Math.max(-1, Math.min(1, (ev.clientX - (r.left + r.width / 2)) / (r.width)));
      alvo.y = Math.max(-1, Math.min(1, (ev.clientY - (r.top + r.height / 2)) / (r.height)));
      visual.classList.add('ativo');
      if (!quadro) quadro = requestAnimationFrame(aplicar);
    });
    document.querySelector('.hero').addEventListener('pointerleave', function () {
      alvo.x = 0; alvo.y = 0; if (!quadro) quadro = requestAnimationFrame(aplicar);
    });
  }

  // rolagem: leve profundidade no cartão, faixa do manifesto e botão flutuante (celular)
  var faixa = document.querySelector('[data-deriva]');
  var manifesto = document.querySelector('.manifesto');
  var flutuante = document.querySelector('.ig-flutuante');
  var hero = document.querySelector('.hero');
  var convite = document.querySelector('.convite');
  var agendado = false;
  function rolagem() {
    agendado = false;
    var y = window.scrollY, vh = window.innerHeight;
    if (visual && y < vh * 1.2) visual.style.setProperty('--ty', (y * -0.08).toFixed(1) + 'px');
    if (faixa && manifesto) {
      var r = manifesto.getBoundingClientRect();
      if (r.bottom > 0 && r.top < vh) faixa.style.setProperty('--deriva', ((r.top - vh) * 0.35).toFixed(1) + 'px');
    }
    if (flutuante) {
      var passouHero = hero.getBoundingClientRect().bottom < vh * 0.35;
      var noConvite = convite.getBoundingClientRect().top < vh * 0.9;
      flutuante.classList.toggle('mostra', passouHero && !noConvite);
    }
  }
  window.addEventListener('scroll', function () { if (!agendado) { agendado = true; requestAnimationFrame(rolagem); } }, { passive: true });
  rolagem();
})();
