/*
 * recorte.js — janela de recorte de imagem, no estilo do WhatsApp.
 *
 * A pessoa arrasta a imagem para posicionar e usa o zoom (barra, roda do mouse,
 * pinça com dois dedos ou teclas + e -). Só a parte dentro da moldura é salva.
 *
 * Uso:
 *   Arte.Recorte.abrir(arquivoOuEndereco, {
 *     titulo: 'Ajustar foto de perfil',
 *     proporcao: 1,          // largura / altura da moldura (1 = quadrado, 4 = banner largo)
 *     redondo: true,         // mostra a máscara em círculo (foto de perfil)
 *     largura: 320, altura: 320, qualidade: 0.85   // tamanho da imagem final (JPEG)
 *   }).then(function (r) { r ? r.dataUrl : 'cancelado' });
 */
(function (global, $) {
  'use strict';

  var Store = global.Arte.Store;
  var bootstrap = global.bootstrap;

  var ZOOM_MAX = 5;
  var $m = null;        // a janela (criada uma vez só)
  var modal = null;
  var atual = null;     // estado do recorte em andamento

  function criarJanela() {
    $m = $(
      '<div class="modal fade" id="modalRecorte" tabindex="-1" aria-labelledby="tituloRecorte" aria-hidden="true" data-bs-backdrop="static">' +
      '<div class="modal-dialog modal-dialog-centered"><div class="modal-content">' +
      '<div class="modal-header"><h2 class="modal-title fs-5" id="tituloRecorte">Ajustar imagem</h2>' +
      '<button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Cancelar"></button></div>' +
      '<div class="modal-body">' +
      '<div class="recorte-area" tabindex="0" role="application" aria-roledescription="área de recorte" ' +
      'aria-label="Arraste para posicionar. Use as setas para mover e as teclas + e - para o zoom.">' +
      '<img class="recorte-img" alt="" draggable="false"><div class="recorte-mascara" aria-hidden="true"></div></div>' +
      '<div class="recorte-controles">' +
      '<button type="button" class="btn btn-sm btn-outline-secondary" data-zoom="-1" aria-label="Diminuir zoom">−</button>' +
      '<input type="range" class="form-range" min="1" max="' + ZOOM_MAX + '" step="0.01" value="1" aria-label="Zoom">' +
      '<button type="button" class="btn btn-sm btn-outline-secondary" data-zoom="1" aria-label="Aumentar zoom">+</button>' +
      '<button type="button" class="btn btn-sm btn-outline-secondary" data-centralizar>Centralizar</button>' +
      '</div>' +
      '<p class="texto-suave small text-center mb-0 mt-2">Arraste para posicionar · use o zoom para aproximar</p>' +
      '</div>' +
      '<div class="modal-footer">' +
      '<button type="button" class="btn btn-outline-secondary" data-bs-dismiss="modal">Cancelar</button>' +
      '<button type="button" class="btn botao" data-aplicar>Aplicar</button>' +
      '</div></div></div></div>'
    ).appendTo('body');
    modal = new bootstrap.Modal($m[0]);

    var $area = $m.find('.recorte-area');
    var $faixa = $m.find('input[type=range]');

    /* ---------- arrastar e pinça (Pointer Events: mouse, toque e caneta) ---------- */
    var ponteiros = {};
    var inicioPinca = null;

    $area.on('pointerdown', function (ev) {
      if (!atual) { return; }
      var e = ev.originalEvent;
      ponteiros[e.pointerId] = { x: e.clientX, y: e.clientY };
      this.setPointerCapture(e.pointerId);
      $area.addClass('arrastando');
      if (Object.keys(ponteiros).length === 2) { inicioPinca = { dist: distancia(), zoom: atual.zoom }; }
    });

    $area.on('pointermove', function (ev) {
      var e = ev.originalEvent;
      var antes = ponteiros[e.pointerId];
      if (!atual || !antes) { return; }
      var ids = Object.keys(ponteiros);
      ponteiros[e.pointerId] = { x: e.clientX, y: e.clientY };
      if (ids.length === 2 && inicioPinca) {
        definirZoom(inicioPinca.zoom * distancia() / inicioPinca.dist);
      } else if (ids.length === 1) {
        mover(e.clientX - antes.x, e.clientY - antes.y);
      }
    });

    function soltar(ev) {
      delete ponteiros[ev.originalEvent.pointerId];
      if (Object.keys(ponteiros).length < 2) { inicioPinca = null; }
      if (!Object.keys(ponteiros).length) { $area.removeClass('arrastando'); }
    }
    $area.on('pointerup pointercancel', soltar);

    function distancia() {
      var p = Object.keys(ponteiros).map(function (k) { return ponteiros[k]; });
      return Math.max(1, Math.hypot(p[0].x - p[1].x, p[0].y - p[1].y));
    }

    /* ---------- roda do mouse, teclado e botões ---------- */
    $area.on('wheel', function (ev) {
      if (!atual) { return; }
      ev.preventDefault();
      definirZoom(atual.zoom * (ev.originalEvent.deltaY < 0 ? 1.1 : 1 / 1.1));
    });

    $area.on('keydown', function (ev) {
      if (!atual) { return; }
      var passo = ev.shiftKey ? 30 : 8;
      var mapa = { ArrowLeft: [passo, 0], ArrowRight: [-passo, 0], ArrowUp: [0, passo], ArrowDown: [0, -passo] };
      if (mapa[ev.key]) { ev.preventDefault(); mover(mapa[ev.key][0], mapa[ev.key][1]); }
      if (ev.key === '+' || ev.key === '=') { ev.preventDefault(); definirZoom(atual.zoom * 1.1); }
      if (ev.key === '-') { ev.preventDefault(); definirZoom(atual.zoom / 1.1); }
    });

    $faixa.on('input', function () { definirZoom(Number(this.value)); });
    $m.on('click', '[data-zoom]', function () { definirZoom(atual.zoom * (Number($(this).attr('data-zoom')) > 0 ? 1.2 : 1 / 1.2)); });
    $m.on('click', '[data-centralizar]', function () { atual.zoom = 1; atual.cx = 0.5; atual.cy = 0.5; desenhar(); });

    $m.on('click', '[data-aplicar]', function () {
      var r = gerarResultado();
      if (!r) { return; }
      var resolver = atual.resolver;
      atual.resolvido = true;
      modal.hide();
      resolver(r);
    });

    $m.on('shown.bs.modal', function () { if (atual) { desenhar(); $area.trigger('focus'); } });
    $m.on('hidden.bs.modal', function () {
      if (atual && !atual.resolvido) { atual.resolver(null); }
      if (atual && atual.urlTemporaria) { global.URL.revokeObjectURL(atual.urlTemporaria); }
      atual = null;
      ponteiros = {};
      $m.find('.recorte-img').attr('src', '');
    });

    $(global).on('resize', function () { if (atual) { desenhar(); } });
  }

  /* ---------- geometria ----------
   * O estado guarda o zoom e o ponto da imagem que fica no CENTRO da moldura (cx, cy, de 0 a 1).
   * Assim a posição continua certa mesmo se a janela mudar de tamanho.
   */
  function medidas() {
    var $area = $m.find('.recorte-area');
    var W = $area.innerWidth();
    var H = W / atual.proporcao;
    var escalaBase = Math.max(W / atual.iw, H / atual.ih); // a imagem sempre cobre a moldura toda
    var s = escalaBase * atual.zoom;
    return { W: W, H: H, s: s, dw: atual.iw * s, dh: atual.ih * s };
  }

  function limitarCentro(m) {
    // o centro só pode ir até onde a imagem ainda cobre a moldura
    var meioX = m.W / 2 / m.dw;
    var meioY = m.H / 2 / m.dh;
    atual.cx = Math.min(1 - meioX, Math.max(meioX, atual.cx));
    atual.cy = Math.min(1 - meioY, Math.max(meioY, atual.cy));
  }

  function desenhar() {
    var m = medidas();
    limitarCentro(m);
    var x = m.W / 2 - atual.cx * m.dw;
    var y = m.H / 2 - atual.cy * m.dh;
    $m.find('.recorte-area').css('height', m.H + 'px');
    $m.find('.recorte-img').css({
      width: m.dw + 'px',
      height: m.dh + 'px',
      transform: 'translate(' + x + 'px,' + y + 'px)'
    });
    $m.find('input[type=range]').val(atual.zoom);
  }

  function mover(dx, dy) {
    var m = medidas();
    atual.cx -= dx / m.dw;
    atual.cy -= dy / m.dh;
    desenhar();
  }

  function definirZoom(z) {
    atual.zoom = Math.min(ZOOM_MAX, Math.max(1, z));
    desenhar();
  }

  function gerarResultado() {
    var m = medidas();
    limitarCentro(m);
    // parte da imagem original que está dentro da moldura
    var sw = m.W / m.s;
    var sh = m.H / m.s;
    var sx = atual.cx * atual.iw - sw / 2;
    var sy = atual.cy * atual.ih - sh / 2;

    var canvas = global.document.createElement('canvas');
    canvas.width = atual.largura;
    canvas.height = atual.altura;
    var ctx = canvas.getContext('2d');
    ctx.fillStyle = '#ffffff'; // JPEG não tem transparência
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(atual.img, sx, sy, sw, sh, 0, 0, canvas.width, canvas.height);
    try {
      return { dataUrl: canvas.toDataURL('image/jpeg', atual.qualidade), w: canvas.width, h: canvas.height };
    } catch (e) {
      global.Arte.UI.toast('Não foi possível recortar esta imagem. Escolha o arquivo de novo.', 'erro');
      return null;
    }
  }

  /* ---------- abrir ---------- */

  function abrir(origem, opcoes) {
    var op = opcoes || {};
    return new Promise(function (resolve, reject) {
      var arquivo = origem && typeof origem === 'object' ? origem : null;
      if (arquivo) {
        if (!/^image\/(jpeg|png|webp|gif)$/.test(arquivo.type)) {
          return reject(new Error('Formato não aceito. Use JPG, PNG, WEBP ou GIF.'));
        }
        if (arquivo.size > Store.LIMITES.arquivoMB * 1024 * 1024) {
          return reject(new Error('Arquivo muito grande (máximo ' + Store.LIMITES.arquivoMB + ' MB).'));
        }
      }
      if (!$m) { criarJanela(); }
      var url = arquivo ? global.URL.createObjectURL(arquivo) : String(origem || '');
      var img = new global.Image();
      img.onload = function () {
        // se já havia um recorte aberto, ele é encerrado como "cancelado" (nada fica esperando)
        if (atual && !atual.resolvido) {
          atual.resolvido = true;
          atual.resolver(null);
          if (atual.urlTemporaria) { global.URL.revokeObjectURL(atual.urlTemporaria); }
        }
        var jaAberta = $m.hasClass('show');
        atual = {
          img: img,
          iw: img.naturalWidth,
          ih: img.naturalHeight,
          proporcao: op.proporcao || 1,
          largura: op.largura || 320,
          altura: op.altura || Math.round((op.largura || 320) / (op.proporcao || 1)),
          qualidade: op.qualidade || 0.85,
          zoom: 1, cx: 0.5, cy: 0.5,
          resolver: resolve,
          resolvido: false,
          urlTemporaria: arquivo ? url : null
        };
        $m.find('#tituloRecorte').text(op.titulo || 'Ajustar imagem');
        $m.find('.modal-dialog').toggleClass('modal-lg', atual.proporcao > 1.5);
        $m.find('.recorte-area').toggleClass('redondo', !!op.redondo).toggleClass('largo', atual.proporcao > 1.5);
        $m.find('.recorte-img').attr('src', url);
        if (jaAberta) { desenhar(); } else { modal.show(); }
      };
      img.onerror = function () {
        if (arquivo) { global.URL.revokeObjectURL(url); }
        reject(new Error('Não foi possível abrir a imagem. O arquivo pode estar corrompido.'));
      };
      img.src = url;
    });
  }

  global.Arte.Recorte = { abrir: abrir };
})(window, jQuery);
