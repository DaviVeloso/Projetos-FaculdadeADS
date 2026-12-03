/*
 * ui.js — peças de tela usadas por todas as páginas:
 * menu, rodapé, janela "Pedir comissão", avisos (toast), confirmação, avatar,
 * cartão de obra e utilidades de formulário. Usa jQuery + Bootstrap.
 *
 * REGRA DE SEGURANÇA: texto digitado por alguém só entra na página com .text() / .attr(),
 * nunca concatenado em HTML. Assim ninguém consegue injetar scripts pelo formulário.
 */
(function (global, $) {
  'use strict';

  var Store = global.Arte.Store;
  var BASE = $('body').attr('data-base') || ''; // '' na raiz, '../' dentro de pages/

  /* ---------------------------------------------------------------- caminhos e utilitários */

  function pagina(nome) {
    return BASE + 'pages/' + nome;
  }

  function raiz(ancora) {
    return BASE + 'index.html' + (ancora || '');
  }

  // Imagens do projeto vêm de img/..., as enviadas pelo Painel são data URLs.
  function srcImagem(caminho) {
    if (!caminho) { return ''; }
    return /^data:image\//.test(caminho) ? caminho : BASE + caminho;
  }

  function fundoImagem(caminho) {
    return 'url("' + srcImagem(caminho).replace(/"/g, '%22') + '")';
  }

  function param(nome) {
    return new global.URLSearchParams(global.location.search).get(nome);
  }

  // Só aceita voltar para páginas do próprio site (evita "open redirect").
  function destinoSeguro(destino, padrao) {
    if (destino && /^(\.\.\/)?(pages\/)?[A-Za-z0-9_-]+\.html(\?[A-Za-z0-9_=&%-]*)?$/.test(destino)) {
      return destino;
    }
    return padrao;
  }

  function formatarData(ts) {
    if (!ts) { return ''; }
    return new Date(ts).toLocaleDateString('pt-BR', { day: '2-digit', month: 'short', year: 'numeric' });
  }

  function formatarDataHora(ts) {
    if (!ts) { return ''; }
    return new Date(ts).toLocaleString('pt-BR', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' });
  }

  function formatarTelefone(digitos) {
    var d = String(digitos || '').replace(/\D/g, '').slice(0, 11);
    if (d.length <= 2) { return d.length ? '(' + d : ''; }
    if (d.length <= 6) { return '(' + d.slice(0, 2) + ') ' + d.slice(2); }
    if (d.length <= 10) { return '(' + d.slice(0, 2) + ') ' + d.slice(2, 6) + '-' + d.slice(6); }
    return '(' + d.slice(0, 2) + ') ' + d.slice(2, 7) + '-' + d.slice(7);
  }

  function mascaraTelefone($campo) {
    $campo.on('input', function () {
      $(this).val(formatarTelefone($(this).val()));
    });
  }

  function contador($campo, $saida, max) {
    function atualizar() { $saida.text($campo.val().length + '/' + max); }
    $campo.attr('maxlength', max).on('input', atualizar);
    atualizar();
  }

  function iniciais(nome) {
    var partes = String(nome || '?').trim().split(/\s+/);
    var s = partes[0].charAt(0) + (partes.length > 1 ? partes[partes.length - 1].charAt(0) : '');
    return s.toUpperCase();
  }

  /* ---------------------------------------------------------------- avatar, links e vídeo */

  function avatar(pessoa, tamanho) {
    var px = tamanho || 40;
    var $el;
    if (pessoa && pessoa.avatar) {
      $el = $('<img class="avatar" alt="">').attr('src', srcImagem(pessoa.avatar));
    } else {
      $el = $('<span class="avatar avatar-iniciais" aria-hidden="true"></span>')
        .text(iniciais(pessoa && pessoa.nome))
        .css({ fontSize: Math.round(px * 0.38) + 'px' });
    }
    return $el.css({ width: px + 'px', height: px + 'px' });
  }

  function linkExterno(url, texto) {
    // só cria o link se for http(s) — nada de "javascript:"
    if (!url || !Store.validar.url(url)) { return $(); }
    return $('<a target="_blank" rel="noopener noreferrer"></a>').attr('href', url).text(texto);
  }

  function linkWhatsApp(telefone) {
    var d = String(telefone || '').replace(/\D/g, '');
    return d ? 'https://wa.me/55' + d : '';
  }

  function player(link) {
    var v = Store.dadosVideo(link);
    if (!v) { return null; }
    if (v.tipo === 'youtube') {
      return $('<iframe class="video-quadro" allowfullscreen loading="lazy" title="Vídeo da obra" referrerpolicy="strict-origin-when-cross-origin" allow="accelerometer; encrypted-media; gyroscope; picture-in-picture"></iframe>')
        .attr('src', 'https://www.youtube-nocookie.com/embed/' + v.id);
    }
    if (v.tipo === 'tiktok') {
      // player oficial do TikTok (developers.tiktok.com/doc/embed-player)
      return $('<iframe class="video-quadro" allowfullscreen loading="lazy" title="Vídeo da obra no TikTok" allow="fullscreen; encrypted-media"></iframe>')
        .attr('src', 'https://www.tiktok.com/player/v1/' + v.id + '?rel=0&music_info=0&description=0');
    }
    if (v.tipo === 'vimeo') {
      return $('<iframe class="video-quadro" allowfullscreen loading="lazy" title="Vídeo da obra"></iframe>')
        .attr('src', 'https://player.vimeo.com/video/' + v.id);
    }
    return $('<video class="video-quadro" controls preload="metadata"></video>').attr('src', v.url);
  }

  // Coloca o player dentro da caixa, em pé (TikTok/Shorts) ou deitado (YouTube comum).
  function mostrarVideo($caixa, link) {
    var v = Store.dadosVideo(link);
    var $p = v ? player(link) : null;
    $caixa.empty().toggleClass('video-vertical', !!(v && v.vertical));
    if ($p) { $caixa.append($p); }
    return !!$p;
  }

  /* ---------------------------------------------------------------- cartão de obra (grade estilo ArtStation) */

  function cartaObra(obra) {
    var $item = $('<li class="obra-cartao"></li>').attr('data-categoria', obra.categoria);
    var $link = $('<a class="obra-link"></a>')
      .attr('href', pagina('obra.html') + '?id=' + encodeURIComponent(obra.id));
    $('<img loading="lazy">')
      .attr({ src: srcImagem(obra.imagem), alt: obra.alt || obra.titulo })
      .appendTo($link);
    var $sobre = $('<span class="obra-sobre"></span>');
    $('<span class="obra-titulo"></span>').text(obra.titulo).appendTo($sobre);
    $('<span class="obra-categoria"></span>').text(obra.categoria).appendTo($sobre);
    $link.append($sobre);
    if (obra.video) {
      $('<span class="obra-selo" title="Tem vídeo do processo"><span aria-hidden="true">▶</span> Vídeo</span>').appendTo($link);
    }
    return $item.append($link);
  }

  /* ---------------------------------------------------------------- avisos */

  function garantirToasts() {
    var $c = $('#toasts');
    if (!$c.length) {
      $c = $('<div id="toasts" class="toast-container position-fixed bottom-0 end-0 p-3" aria-live="polite" aria-atomic="true"></div>').appendTo('body');
    }
    return $c;
  }

  function toast(mensagem, tipo) {
    var cor = { sucesso: 'text-bg-success', erro: 'text-bg-danger', info: 'text-bg-secondary' }[tipo || 'info'];
    var $t = $('<div class="toast align-items-center border-0" role="status"></div>').addClass(cor);
    var $corpo = $('<div class="d-flex"></div>');
    $('<div class="toast-body"></div>').text(mensagem).appendTo($corpo);
    $('<button type="button" class="btn-close btn-close-white me-2 m-auto" data-bs-dismiss="toast" aria-label="Fechar"></button>').appendTo($corpo);
    $t.append($corpo).appendTo(garantirToasts());
    var inst = new global.bootstrap.Toast($t[0], { delay: tipo === 'erro' ? 7000 : 4000 });
    $t.on('hidden.bs.toast', function () { $t.remove(); });
    inst.show();
  }

  function confirmar(titulo, texto, rotulo) {
    return new Promise(function (resolve) {
      var resolvido = false;
      var $m = $(
        '<div class="modal fade" tabindex="-1" aria-hidden="true"><div class="modal-dialog modal-dialog-centered"><div class="modal-content">' +
        '<div class="modal-header"><h2 class="modal-title fs-5"></h2><button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Fechar"></button></div>' +
        '<div class="modal-body"></div>' +
        '<div class="modal-footer"><button type="button" class="btn btn-outline-secondary" data-bs-dismiss="modal">Cancelar</button><button type="button" class="btn btn-danger" data-ok>Confirmar</button></div>' +
        '</div></div></div>'
      );
      $m.find('.modal-title').text(titulo);
      $m.find('.modal-body').text(texto);
      $m.find('[data-ok]').text(rotulo || 'Confirmar');
      var modal = new global.bootstrap.Modal($m[0]);
      $m.on('click', '[data-ok]', function () { resolvido = true; resolve(true); modal.hide(); });
      $m.on('hidden.bs.modal', function () { if (!resolvido) { resolve(false); } modal.dispose(); $m.remove(); });
      $m.appendTo('body');
      modal.show();
    });
  }

  /* ---------------------------------------------------------------- formulários */

  function limparErros($form) {
    $form.find('.is-invalid').removeClass('is-invalid');
    $form.find('.invalid-feedback').text('');
  }

  function erroCampo($form, nome, mensagem) {
    var $campo = $form.find('[name="' + nome + '"]').first();
    if (!$campo.length) { toast(mensagem, 'erro'); return $(); }
    $campo.addClass('is-invalid');
    var $fb = $campo.closest('.campo').find('.invalid-feedback').first();
    if (!$fb.length) { $fb = $campo.siblings('.invalid-feedback').first(); }
    $fb.text(mensagem);
    return $campo;
  }

  // Mostra um mapa de erros {campo: mensagem} e leva o foco ao primeiro. Retorna true se não há erros.
  function mostrarErros($form, erros) {
    limparErros($form);
    var primeiro = null;
    $.each(erros, function (campo, msg) {
      var $c = erroCampo($form, campo, msg);
      if (!primeiro && $c.length) { primeiro = $c; }
    });
    if (primeiro) { primeiro.trigger('focus'); }
    return $.isEmptyObject(erros);
  }

  function erroUnico($form, e) {
    if (e && e.campo) {
      var o = {};
      o[e.campo] = e.message;
      mostrarErros($form, o);
    } else {
      toast((e && e.message) || 'Algo deu errado. Tente novamente.', 'erro');
    }
  }

  // Quando a pessoa corrige um campo marcado com erro, o aviso some na hora.
  $(document).on('input change', '.is-invalid', function () {
    var $c = $(this).removeClass('is-invalid');
    $c.closest('.campo').find('.invalid-feedback').first().text('');
  });

  function alternarSenha($botao, $campo) {
    $botao.on('click', function () {
      var mostrando = $campo.attr('type') === 'text';
      $campo.attr('type', mostrando ? 'password' : 'text');
      $botao.text(mostrando ? 'Mostrar' : 'Ocultar').attr('aria-pressed', String(!mostrando));
    });
  }

  function ocupado($botao, ocupadoAgora, textoOcupado) {
    if (ocupadoAgora) {
      $botao.data('texto', $botao.text()).prop('disabled', true).text(textoOcupado || 'Aguarde...');
    } else {
      $botao.prop('disabled', false).text($botao.data('texto') || $botao.text());
    }
  }

  /* ---------------------------------------------------------------- pedidos (comissão e contato) */

  // Registra o pedido e tenta mandar para o e-mail do artista. Lança erro de validação.
  function enviarPedido(dados) {
    var p = Store.registrarPedido(dados);
    return Store.enviarPorEmail(p).then(function (res) {
      return { pedido: p, res: res };
    });
  }

  var MOTIVOS = {
    'arquivo-local': 'O envio automático só funciona com o site publicado na internet (por exemplo, no GitHub Pages).',
    ativacao: 'O e-mail do artista ainda precisa ativar o recebimento de pedidos.',
    rede: 'Não foi possível falar com o serviço de e-mail agora.',
    desativado: '',
    servico: 'O serviço de e-mail não confirmou o envio.'
  };

  // Painel de resultado mostrado depois do envio.
  function resultadoEnvio(r) {
    var artista = Store.artista() || { nome: 'o artista' };
    var $box = $('<div class="resultado-envio" role="status"></div>');
    if (r.res.enviado) {
      $box.addClass('ok');
      $('<p class="resultado-icone" aria-hidden="true">✓</p>').appendTo($box);
      $('<h3 class="h5"></h3>').text('Pedido enviado!').appendTo($box);
      $('<p class="mb-0"></p>').text(artista.nome + ' recebeu o seu pedido por e-mail e vai responder em ' + r.pedido.email + '.').appendTo($box);
      return $box;
    }
    $box.addClass('pendente');
    $('<p class="resultado-icone" aria-hidden="true">✉</p>').appendTo($box);
    $('<h3 class="h5"></h3>').text('Falta só um clique').appendTo($box);
    var motivo = MOTIVOS[r.res.motivo] || '';
    $('<p></p>').text((motivo ? motivo + ' ' : '') + 'Clique no botão abaixo para enviar pelo seu e-mail: a mensagem já vai pronta.').appendTo($box);
    $('<a class="btn botao"></a>').attr('href', Store.linkMailto(r.pedido)).text('Enviar pelo meu e-mail').appendTo($box);
    return $box;
  }

  var modalPedido = null;

  function criarModalPedido() {
    var $m = $(
      '<div class="modal fade" id="modalPedido" tabindex="-1" aria-labelledby="tituloPedido" aria-hidden="true">' +
      '<div class="modal-dialog modal-dialog-centered modal-dialog-scrollable"><div class="modal-content">' +
      '<form id="formPedido" novalidate>' +
      '<div class="modal-header"><h2 class="modal-title fs-5" id="tituloPedido">Pedir uma comissão</h2>' +
      '<button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Fechar"></button></div>' +
      '<div class="modal-body">' +
      '<div class="pedido-campos">' +
      '<div class="alert alert-warning py-2 small" id="pedidoFechadas" hidden>As comissões estão fechadas no momento, mas você pode mandar a sua mensagem mesmo assim.</div>' +
      '<div class="alert alert-info py-2 small" id="pedidoRef" hidden></div>' +
      '<input type="hidden" name="referencia" id="pReferencia">' +
      '<div class="campo mb-3"><label for="pNome" class="form-label">Seu nome</label>' +
      '<input type="text" id="pNome" name="nome" class="form-control" maxlength="60" autocomplete="name" required><div class="invalid-feedback"></div></div>' +
      '<div class="campo mb-3"><label for="pEmail" class="form-label">Seu e-mail</label>' +
      '<input type="email" id="pEmail" name="email" class="form-control" maxlength="120" autocomplete="email" required>' +
      '<div class="form-text">É por ele que o artista vai te responder.</div><div class="invalid-feedback"></div></div>' +
      '<div class="campo mb-3"><label for="pTipo" class="form-label">Tipo de pedido</label>' +
      '<select id="pTipo" name="tipo" class="form-select"></select></div>' +
      '<div class="campo mb-1"><label for="pTexto" class="form-label">Descreva o que você quer</label>' +
      '<textarea id="pTexto" name="texto" class="form-control" rows="5" placeholder="Personagem, cena, tamanho, prazo, referências..." required></textarea>' +
      '<div class="d-flex"><div class="invalid-feedback d-block"></div><small class="texto-suave ms-auto" id="pConta"></small></div></div>' +
      '</div>' +
      '<div class="pedido-resultado" hidden></div>' +
      '</div>' +
      '<div class="modal-footer">' +
      '<button type="button" class="btn btn-outline-secondary" data-bs-dismiss="modal" id="pCancelar">Cancelar</button>' +
      '<button type="submit" class="btn botao" id="pEnviar">Enviar pedido</button>' +
      '</div></form></div></div></div>'
    );
    $m.appendTo('body');
    contador($('#pTexto'), $('#pConta'), Store.LIMITES.mensagem);
    modalPedido = new global.bootstrap.Modal($m[0]);

    $m.on('hidden.bs.modal', function () {
      $m.find('.pedido-campos').prop('hidden', false);
      $m.find('.pedido-resultado').prop('hidden', true).empty();
      $('#pEnviar').prop('hidden', false);
      $('#pCancelar').text('Cancelar');
      limparErros($('#formPedido'));
    });

    $('#formPedido').on('submit', function (ev) {
      ev.preventDefault();
      var $form = $(this);
      var dados = {
        nome: $('#pNome').val(), email: $('#pEmail').val(), tipo: $('#pTipo').val(),
        referencia: $('#pReferencia').val(), texto: $('#pTexto').val()
      };
      var v = Store.validarPedido(dados);
      if (!mostrarErros($form, v.erros)) { return; }

      var $botao = $('#pEnviar');
      ocupado($botao, true, 'Enviando...');
      enviarPedido(dados).then(function (r) {
        ocupado($botao, false);
        $('#pTexto').val('').trigger('input');
        $form.find('.pedido-campos').prop('hidden', true);
        $form.find('.pedido-resultado').empty().append(resultadoEnvio(r)).prop('hidden', false);
        $botao.prop('hidden', true);
        // o botão que tinha o foco sumiu: leva o foco para o resultado (Esc e leitores de tela continuam funcionando)
        $form.find('.resultado-envio').attr('tabindex', '-1').trigger('focus');
        $('#pCancelar').text('Fechar');
      }).catch(function (e) {
        ocupado($botao, false);
        erroUnico($form, e);
      });
    });
  }

  // Abre a janela de pedido. opcoes: { tipo, referencia }
  function abrirPedido(opcoes) {
    var op = opcoes || {};
    var artista = Store.artista();
    if (!artista) { return; }
    if (!modalPedido) { criarModalPedido(); }

    var $tipo = $('#pTipo').empty();
    (artista.tiposComissao || []).forEach(function (t) {
      $('<option></option>').val(t.nome).text(t.nome + (t.preco ? ' — ' + t.preco : '')).appendTo($tipo);
    });
    $('<option value="Contato">Dúvida / outro assunto</option>').appendTo($tipo);
    if (op.tipo) { $tipo.val(op.tipo); }
    if (!$tipo.val()) { $tipo.prop('selectedIndex', 0); }

    $('#tituloPedido').text(artista.comissoesAbertas ? 'Pedir uma comissão para ' + artista.nome : 'Mensagem para ' + artista.nome);
    $('#pedidoFechadas').prop('hidden', artista.comissoesAbertas);
    $('#pReferencia').val(op.referencia || '');
    $('#pedidoRef').text(op.referencia ? 'Obra de referência: ' + op.referencia : '').prop('hidden', !op.referencia);
    modalPedido.show();
  }

  // Qualquer botão com data-pedir abre a janela (data-tipo e data-referencia são opcionais).
  $(document).on('click', '[data-pedir]', function (ev) {
    ev.preventDefault();
    abrirPedido({ tipo: $(this).attr('data-tipo'), referencia: $(this).attr('data-referencia') });
  });

  /* ---------------------------------------------------------------- menu, barra do artista e rodapé */

  function desenharMenu() {
    var artista = Store.artista();
    var dono = Store.usuarioAtual();
    var $nav = $(
      '<nav class="navbar navbar-expand-lg topo sticky-top" data-bs-theme="dark" aria-label="Menu principal"><div class="container-xl">' +
      '<a class="navbar-brand logo d-flex align-items-center gap-2"></a>' +
      '<button class="navbar-toggler" type="button" data-bs-toggle="collapse" data-bs-target="#menuPrincipal" aria-controls="menuPrincipal" aria-expanded="false" aria-label="Abrir menu"><span class="navbar-toggler-icon"></span></button>' +
      '<div class="collapse navbar-collapse" id="menuPrincipal"><ul class="navbar-nav menu me-auto mb-2 mb-lg-0"></ul><div class="area-conta d-flex flex-wrap align-items-lg-center gap-2 pb-2 pb-lg-0"></div></div>' +
      '</div></nav>'
    );
    var $logo = $nav.find('.logo').attr('href', raiz('#inicio'));
    if (artista) {
      $logo.append(avatar(artista, 30), $('<span></span>').text(artista.nome));
    } else {
      $logo.text('Portfólio');
    }

    if (artista) {
      var $lista = $nav.find('.menu');
      [['Portfólio', '#portfolio'], ['Sobre', '#sobre'], ['Comissões', '#comissoes'], ['Contato', '#contato']]
        .forEach(function (item) {
          $('<li class="nav-item"></li>')
            .append($('<a class="nav-link"></a>').attr('href', raiz(item[1])).text(item[0]))
            .appendTo($lista);
        });
    }

    var $conta = $nav.find('.area-conta');
    if (dono) {
      var naoLidos = Store.pedidosNaoLidos();
      var $drop = $(
        '<div class="dropdown"><button class="btn botao-conta dropdown-toggle" type="button" data-bs-toggle="dropdown" aria-expanded="false">Painel do artista</button>' +
        '<ul class="dropdown-menu dropdown-menu-end"></ul></div>'
      );
      if (naoLidos) {
        $drop.find('button').append(' ', $('<span class="badge text-bg-danger"></span>').text(naoLidos).attr('title', 'Pedidos novos'));
      }
      var $itens = $drop.find('ul');
      [
        ['Editar perfil', pagina('painel.html')],
        ['Minhas obras', pagina('painel.html') + '?aba=obras'],
        ['Enviar nova obra', pagina('painel.html') + '?nova=1'],
        ['Comissões', pagina('painel.html') + '?aba=comissoes'],
        ['Pedidos recebidos' + (naoLidos ? ' (' + naoLidos + ')' : ''), pagina('painel.html') + '?aba=pedidos']
      ].forEach(function (i) {
        $('<li></li>').append($('<a class="dropdown-item"></a>').attr('href', i[1]).text(i[0])).appendTo($itens);
      });
      $('<li><hr class="dropdown-divider"></li>').appendTo($itens);
      $('<li></li>').append($('<button type="button" class="dropdown-item" id="botaoSair">Sair</button>')).appendTo($itens);
      $conta.append($drop);
    } else if (artista) {
      $conta.append($('<button type="button" class="btn botao btn-sm" data-pedir></button>')
        .text(artista.comissoesAbertas ? 'Pedir comissão' : 'Enviar mensagem'));
    }

    $('#topo').empty().append($nav);

    $('#botaoSair').on('click', function () {
      Store.sair();
      global.location.href = raiz();
    });
  }

  function desenharRodape() {
    var artista = Store.artista();
    var dono = Store.usuarioAtual();
    var $f = $(
      '<footer class="rodape"><div class="container-xl d-flex justify-content-between align-items-center flex-wrap gap-2">' +
      '<p class="mb-0"></p><div class="d-flex gap-3 links-rodape"></div>' +
      '</div></footer>'
    );
    $f.find('p').text('© ' + new Date().getFullYear() + ' ' + (artista ? artista.nome : 'Portfólio') + '. Todas as obras pertencem ao artista.');
    var $links = $f.find('.links-rodape');
    if (artista) { $links.append(linkExterno(artista.artstation, 'ArtStation'), linkExterno(artista.instagram, 'Instagram')); }
    $links.append($('<a class="link-artista"></a>')
      .attr('href', dono ? pagina('painel.html') : pagina('login.html'))
      .text(dono ? 'Painel do artista' : 'Área do artista'));
    $('#rodape').empty().append($f);
  }

  function exigirLogin() {
    var dono = Store.usuarioAtual();
    if (dono) { return dono; }
    var atual = global.location.pathname.split('/').pop() + global.location.search;
    global.location.replace(pagina('login.html') + '?voltar=' + encodeURIComponent(atual));
    return null;
  }

  $(function () {
    desenharMenu();
    desenharRodape();
  });

  global.Arte.UI = {
    base: BASE,
    pagina: pagina,
    raiz: raiz,
    srcImagem: srcImagem,
    fundoImagem: fundoImagem,
    param: param,
    destinoSeguro: destinoSeguro,
    formatarData: formatarData,
    formatarDataHora: formatarDataHora,
    formatarTelefone: formatarTelefone,
    mascaraTelefone: mascaraTelefone,
    contador: contador,
    avatar: avatar,
    linkExterno: linkExterno,
    linkWhatsApp: linkWhatsApp,
    player: player,
    mostrarVideo: mostrarVideo,
    cartaObra: cartaObra,
    atualizarMenu: function () { desenharMenu(); desenharRodape(); },
    toast: toast,
    confirmar: confirmar,
    limparErros: limparErros,
    mostrarErros: mostrarErros,
    erroUnico: erroUnico,
    alternarSenha: alternarSenha,
    ocupado: ocupado,
    exigirLogin: exigirLogin,
    enviarPedido: enviarPedido,
    resultadoEnvio: resultadoEnvio,
    abrirPedido: abrirPedido
  };
})(window, jQuery);
