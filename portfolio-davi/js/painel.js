/*
 * painel.js — Painel do artista (só ele, logado, acessa):
 *   • Perfil: nome, título, descrição, banner, foto, contato e redes
 *   • Obras: enviar, editar, excluir e reordenar (com vídeo do YouTube e etapas)
 *   • Comissões: abrir/fechar, tipos de comissão e envio dos pedidos ao e-mail
 *   • Pedidos: ler, marcar como lido, responder e excluir
 *   • Conta: senha, espaço usado, restaurar exemplo / começar do zero
 */
(function (global, $) {
  'use strict';

  var Store = global.Arte.Store;
  var UI = global.Arte.UI;
  var bootstrap = global.bootstrap;

  var dono = null;
  // Imagens escolhidas e ainda não salvas. undefined = sem mudança, '' = remover, texto = nova imagem.
  var pendente = { banner: undefined, avatar: undefined };
  var obraEdicao = null;
  var processando = 0; // quantas imagens ainda estão sendo reduzidas
  var modalObra = null;

  function recarregarDono() {
    dono = Store.usuarioAtual();
    return dono;
  }

  function mostrarAba(nome) {
    var $b = $('#aba-' + nome);
    if ($b.length) { bootstrap.Tab.getOrCreateInstance($b[0]).show(); }
  }

  /* ================================================================ PERFIL */

  function valorEfetivo(campo) {
    return pendente[campo] !== undefined ? pendente[campo] : dono[campo];
  }

  function desenharCapa() {
    var banner = valorEfetivo('banner');
    var $b = $('#prevBanner');
    if (banner) { $b.css('background-image', UI.fundoImagem(banner)).removeClass('sem-banner'); }
    else { $b.css('background-image', '').addClass('sem-banner'); }
    var nome = $.trim($('#fNome').val()) || dono.nome;
    $('#prevNome').text(nome);
    $('#prevTitulo').text($.trim($('#fTitulo').val()));
    $('#prevAvatar').empty().append(UI.avatar({ nome: nome, avatar: valorEfetivo('avatar') }, 112));
    atualizarBotoesAjuste();
  }

  function preencherPerfil() {
    $('#fNome').val(dono.nome);
    $('#fTitulo').val(dono.titulo || '');
    $('#fCidade').val(dono.cidade || '');
    $('#fFerramentas').val(dono.ferramentas || '');
    $('#fBio').val(dono.bio || '').trigger('input');
    $('#fEmail').val(dono.email);
    $('#fTelefone').val(UI.formatarTelefone(dono.telefone));
    $('#fMostrarEmail').prop('checked', !!dono.mostrarEmail);
    $('#fMostrarTelefone').prop('checked', !!dono.mostrarTelefone);
    $('#fArtstation').val(dono.artstation || '');
    $('#fInstagram').val(dono.instagram || '');
    $('#fSite').val(dono.site || '');
    desenharCapa();
  }

  // Como cada imagem do perfil é recortada (janela de recorte estilo WhatsApp).
  var RECORTES = {
    avatar: { titulo: 'Ajustar foto de perfil', proporcao: 1, redondo: true, largura: 320, altura: 320, qualidade: 0.85 },
    banner: { titulo: 'Ajustar banner', proporcao: 4, redondo: false, largura: 1920, altura: 480, qualidade: 0.8 }
  };

  // Arquivo original escolhido nesta visita ao Painel (fica só na memória, não é salvo).
  // Com ele, "Ajustar enquadramento" recorta de novo a partir da imagem inteira.
  var originais = { avatar: null, banner: null };

  // origem: o arquivo escolhido ou a imagem atual (para reajustar o enquadramento)
  function recortarImagemDePerfil(origem, campo) {
    processando++;
    return global.Arte.Recorte.abrir(origem, RECORTES[campo]).then(function (r) {
      if (!r) { return; } // cancelou
      if (origem && typeof origem === 'object') { originais[campo] = origem; }
      pendente[campo] = r.dataUrl;
      desenharCapa();
      UI.toast('Imagem pronta. Clique em "Salvar perfil" para guardar.', 'info');
    }).catch(function (e) {
      UI.toast(e.message, 'erro');
    }).then(function () {
      processando--;
    });
  }

  function escolherImagemDePerfil($input, campo) {
    var arquivo = $input[0].files[0];
    $input.val(''); // permite escolher o mesmo arquivo de novo
    if (arquivo) { recortarImagemDePerfil(arquivo, campo); }
  }

  // "Ajustar enquadramento" só aparece para imagens enviadas pelo Painel.
  // (As imagens da pasta img/ abertas como arquivo local não podem ser recortadas pelo navegador.)
  function atualizarBotoesAjuste() {
    ['avatar', 'banner'].forEach(function (campo) {
      var valor = valorEfetivo(campo);
      var nome = campo.charAt(0).toUpperCase() + campo.slice(1);
      $('#ajustar' + nome).prop('hidden', !/^data:image\//.test(valor || ''));
      $('#remover' + nome).prop('hidden', !valor);
    });
  }

  function iniciarPerfil() {
    UI.mascaraTelefone($('#fTelefone'));
    UI.contador($('#fBio'), $('#contaBio'), Store.LIMITES.bio);
    $('#fNome, #fTitulo').on('input', desenharCapa);

    $('#fBanner').on('change', function () { escolherImagemDePerfil($(this), 'banner'); });
    $('#fAvatar').on('change', function () { escolherImagemDePerfil($(this), 'avatar'); });
    $('#ajustarBanner').on('click', function () { recortarImagemDePerfil(originais.banner || valorEfetivo('banner'), 'banner'); });
    $('#ajustarAvatar').on('click', function () { recortarImagemDePerfil(originais.avatar || valorEfetivo('avatar'), 'avatar'); });
    $('#removerBanner').on('click', function () { pendente.banner = ''; originais.banner = null; desenharCapa(); });
    $('#removerAvatar').on('click', function () { pendente.avatar = ''; originais.avatar = null; desenharCapa(); });

    $('#formPerfil').on('submit', function (ev) {
      ev.preventDefault();
      var $form = $(this);
      if (processando) { UI.toast('Aguarde a imagem terminar de carregar.', 'info'); return; }
      var campos = {
        nome: $('#fNome').val(),
        titulo: $('#fTitulo').val(),
        cidade: $('#fCidade').val(),
        ferramentas: $('#fFerramentas').val(),
        bio: $('#fBio').val(),
        email: $('#fEmail').val(),
        telefone: $('#fTelefone').val(),
        mostrarEmail: $('#fMostrarEmail').is(':checked'),
        mostrarTelefone: $('#fMostrarTelefone').is(':checked'),
        artstation: $('#fArtstation').val(),
        instagram: $('#fInstagram').val(),
        site: $('#fSite').val()
      };
      if (pendente.banner !== undefined) { campos.banner = pendente.banner; }
      if (pendente.avatar !== undefined) { campos.avatar = pendente.avatar; }

      UI.limparErros($form);
      try {
        Store.atualizarPerfil(campos);
        recarregarDono();
        pendente = { banner: undefined, avatar: undefined };
        preencherPerfil();
        $('#kEmailAtual').text(dono.email);
        UI.atualizarMenu();
        UI.toast('Perfil salvo! Já aparece no portfólio.', 'sucesso');
      } catch (e) {
        UI.erroUnico($form, e);
      }
    });
  }

  /* ================================================================ OBRAS */

  function desenharObras() {
    var obras = Store.obras();
    var $lista = $('#listaObras').empty();
    $('#contaObras').text(obras.length);
    $('#obrasVazio').prop('hidden', obras.length > 0);

    obras.forEach(function (o, i) {
      var $li = $('<li class="obra-linha"></li>');
      $('<img loading="lazy">').attr({ src: UI.srcImagem(o.imagem), alt: '' }).appendTo($li);

      var $info = $('<div class="obra-linha-info"></div>');
      $('<h3 class="h6 mb-1"></h3>').text(o.titulo).appendTo($info);
      var $meta = $('<p class="texto-suave small mb-0"></p>').text(o.categoria + ' · ' + UI.formatarData(o.criadoEm));
      if (o.video) { $meta.append(' ', $('<span class="badge selo-mini">Vídeo</span>')); }
      if (o.etapas && o.etapas.length) { $meta.append(' ', $('<span class="badge selo-mini"></span>').text(o.etapas.length + ' etapa' + (o.etapas.length > 1 ? 's' : ''))); }
      $info.append($meta);
      $li.append($info);

      var $acoes = $('<div class="obra-linha-acoes"></div>');
      $('<button type="button" class="btn btn-sm btn-outline-secondary" data-acao="subir" aria-label="Subir na galeria">↑</button>')
        .attr('data-id', o.id).prop('disabled', i === 0).appendTo($acoes);
      $('<button type="button" class="btn btn-sm btn-outline-secondary" data-acao="descer" aria-label="Descer na galeria">↓</button>')
        .attr('data-id', o.id).prop('disabled', i === obras.length - 1).appendTo($acoes);
      $('<a class="btn btn-sm btn-outline-secondary">Ver</a>').attr('href', UI.pagina('obra.html') + '?id=' + encodeURIComponent(o.id)).appendTo($acoes);
      $('<button type="button" class="btn btn-sm btn-outline-light" data-acao="editar">Editar</button>').attr('data-id', o.id).appendTo($acoes);
      $('<button type="button" class="btn btn-sm btn-outline-danger" data-acao="excluir">Excluir</button>').attr('data-id', o.id).appendTo($acoes);
      $li.append($acoes);
      $lista.append($li);
    });
  }

  function atualizarAposObras() {
    desenharObras();
    atualizarEspaco();
  }

  $('#listaObras').on('click', '[data-acao]', function () {
    var id = $(this).attr('data-id');
    var acao = $(this).attr('data-acao');
    var obra = Store.obra(id);
    if (!obra) { return; }
    try {
      if (acao === 'editar') { abrirModalObra(obra); return; }
      if (acao === 'subir' || acao === 'descer') {
        Store.moverObra(id, acao === 'subir' ? -1 : 1);
        desenharObras();
        return;
      }
    } catch (e) {
      UI.toast(e.message, 'erro');
      return;
    }
    UI.confirmar('Excluir obra', 'Excluir "' + obra.titulo + '" do portfólio? Isso não pode ser desfeito.', 'Excluir').then(function (ok) {
      if (!ok) { return; }
      try {
        Store.excluirObra(id);
        atualizarAposObras();
        UI.toast('Obra excluída.', 'sucesso');
      } catch (e) {
        UI.toast(e.message, 'erro');
      }
    });
  });

  function desenharPreviaObra() {
    var $p = $('#oPrevia').empty();
    if (obraEdicao.imagem) {
      $('<img alt="Prévia da obra">').attr('src', UI.srcImagem(obraEdicao.imagem)).appendTo($p);
    } else {
      $('<span class="texto-suave small">A prévia aparece aqui</span>').appendTo($p);
    }
  }

  function desenharEtapasEdicao() {
    var $l = $('#oEtapasLista').empty();
    obraEdicao.etapas.forEach(function (src, i) {
      var $item = $('<div class="etapa-edicao"></div>');
      $('<img alt="">').attr('src', UI.srcImagem(src)).appendTo($item);
      $('<span class="etapa-num"></span>').text(i + 1).appendTo($item);
      $('<button type="button" class="btn-close btn-close-white" data-remover></button>')
        .attr({ 'data-i': i, 'aria-label': 'Remover etapa ' + (i + 1) }).appendTo($item);
      $l.append($item);
    });
    $('#oEtapas').prop('disabled', obraEdicao.etapas.length >= Store.LIMITES.etapas);
  }

  function desenharPreviaVideo() {
    var link = $.trim($('#oVideo').val());
    var ok = link ? UI.mostrarVideo($('#oVideoPrevia'), link) : false;
    $('#oVideoPrevia').prop('hidden', !ok);
    if (!ok) { $('#oVideoPrevia').empty(); }
  }

  function abrirModalObra(obra) {
    var $form = $('#formObra');
    UI.limparErros($form);
    $form[0].reset();
    var $cat = $('#oCategoria').empty();
    Store.categorias().forEach(function (c) { $('<option></option>').text(c).val(c).appendTo($cat); });

    obraEdicao = {
      id: obra ? obra.id : null,
      imagem: obra ? obra.imagem : '',
      w: obra ? obra.w : 0,
      h: obra ? obra.h : 0,
      alt: obra ? obra.alt : '',
      etapas: obra ? (obra.etapas || []).slice() : []
    };

    $('#tituloModalObra').text(obra ? 'Editar obra' : 'Nova obra');
    $('#rotuloImagem').text(obra ? 'Trocar a imagem (opcional)' : 'Imagem da obra');
    $('#botaoSalvarObra').text(obra ? 'Salvar alterações' : 'Publicar obra');
    $('#oTitulo').val(obra ? obra.titulo : '');
    $('#oCategoria').val(obra ? obra.categoria : Store.categorias()[0]);
    $('#oFerramentas').val(obra ? obra.ferramentas : (dono.ferramentas || ''));
    $('#oDescricao').val(obra ? obra.descricao : '').trigger('input');
    $('#oTags').val(obra ? (obra.tags || []).join(', ') : '');
    $('#oVideo').val(obra ? (obra.video || '') : '');
    desenharPreviaObra();
    desenharEtapasEdicao();
    desenharPreviaVideo();
    modalObra.show();
  }

  function iniciarModalObra() {
    modalObra = new bootstrap.Modal($('#modalObra')[0]);
    UI.contador($('#oDescricao'), $('#contaDescricao'), Store.LIMITES.descricao);

    $('#botaoNovaObra, #botaoNovaObra2, #botaoNovaObra3').on('click', function () { abrirModalObra(null); });

    // A prévia aparece enquanto a pessoa digita/cola o link (e não ao sair do campo):
    // assim o botão "Publicar" não muda de lugar no momento do clique.
    var esperaVideo = null;
    $('#oVideo').on('input', function () {
      global.clearTimeout(esperaVideo);
      esperaVideo = global.setTimeout(desenharPreviaVideo, 300);
    });

    $('#oImagem').on('change', function () {
      var $input = $(this);
      var arquivo = this.files[0];
      if (!arquivo) { return; }
      processando++;
      Store.processarImagem(arquivo, { maxLado: 1600, qualidade: 0.82 }).then(function (r) {
        var trocou = obraEdicao.imagem && obraEdicao.id;
        obraEdicao.imagem = r.dataUrl;
        obraEdicao.w = r.w;
        obraEdicao.h = r.h;
        if (trocou) { obraEdicao.alt = ''; } // imagem nova: o texto alternativo antigo não vale mais
        $input.removeClass('is-invalid');
        desenharPreviaObra();
      }).catch(function (e) {
        UI.toast(e.message, 'erro');
      }).then(function () {
        processando--;
        $input.val('');
      });
    });

    $('#oEtapas').on('change', function () {
      var $input = $(this);
      var arquivos = Array.prototype.slice.call(this.files);
      var vagas = Store.LIMITES.etapas - obraEdicao.etapas.length;
      if (arquivos.length > vagas) {
        UI.toast('Só cabem ' + Store.LIMITES.etapas + ' etapas. As que passaram do limite foram ignoradas.', 'info');
        arquivos = arquivos.slice(0, Math.max(0, vagas));
      }
      processando++;
      // uma imagem de cada vez, para não pesar na memória do celular
      arquivos.reduce(function (cadeia, arquivo) {
        return cadeia.then(function () {
          return Store.processarImagem(arquivo, { maxLado: 1100, qualidade: 0.75 }).then(function (r) {
            obraEdicao.etapas.push(r.dataUrl);
            desenharEtapasEdicao();
          }).catch(function (e) {
            UI.toast(e.message, 'erro');
          });
        });
      }, Promise.resolve()).then(function () {
        processando--;
        $input.val('');
      });
    });

    $('#oEtapasLista').on('click', '[data-remover]', function () {
      obraEdicao.etapas.splice(Number($(this).attr('data-i')), 1);
      desenharEtapasEdicao();
    });

    $('#formObra').on('submit', function (ev) {
      ev.preventDefault();
      var $form = $(this);
      if (processando) { UI.toast('Aguarde as imagens terminarem de carregar.', 'info'); return; }

      var erros = {};
      if ($.trim($('#oTitulo').val()).length < 2) { erros.titulo = 'Dê um título para a obra.'; }
      if (!obraEdicao.imagem) { erros.imagem = 'Escolha a imagem da obra.'; }
      var link = $.trim($('#oVideo').val());
      if (link && !Store.dadosVideo(link)) { erros.video = Store.mensagemLinkVideo(link); }
      if (!UI.mostrarErros($form, erros)) { return; }

      var editando = !!obraEdicao.id;
      try {
        var salva = Store.salvarObra({
          id: obraEdicao.id,
          titulo: $('#oTitulo').val(),
          categoria: $('#oCategoria').val(),
          ferramentas: $('#oFerramentas').val(),
          descricao: $('#oDescricao').val(),
          tags: $('#oTags').val(),
          imagem: obraEdicao.imagem,
          w: obraEdicao.w,
          h: obraEdicao.h,
          alt: obraEdicao.alt,
          video: link,
          etapas: obraEdicao.etapas
        });
        modalObra.hide();
        atualizarAposObras();
        mostrarAba('obras');
        UI.toast(editando ? 'Obra "' + salva.titulo + '" atualizada!' : 'Obra publicada! Ela já aparece no portfólio.', 'sucesso');
      } catch (e) {
        UI.erroUnico($form, e);
      }
    });
  }

  /* ================================================================ COMISSÕES */

  function linhaTipo(t) {
    var $l = $('<div class="tipo-linha"></div>');
    var $g = $('<div class="row g-2 flex-grow-1"></div>');
    $('<div class="col-sm-5"></div>').append(
      $('<label class="form-label small mb-1">Nome</label>'),
      $('<input type="text" class="form-control form-control-sm" data-campo="nome" maxlength="40" placeholder="Ex.: Retrato">').val(t.nome || '')
    ).appendTo($g);
    $('<div class="col-sm-7"></div>').append(
      $('<label class="form-label small mb-1">Preço (opcional)</label>'),
      $('<input type="text" class="form-control form-control-sm" data-campo="preco" maxlength="30" placeholder="Ex.: a partir de R$ 80">').val(t.preco || '')
    ).appendTo($g);
    $('<div class="col-12"></div>').append(
      $('<label class="form-label small mb-1">Descrição</label>'),
      $('<textarea class="form-control form-control-sm" rows="2" data-campo="descricao" maxlength="300"></textarea>').val(t.descricao || '')
    ).appendTo($g);
    // os rótulos precisam apontar para os campos (acessibilidade)
    $g.find('input, textarea').each(function () {
      var id = 'tipo_' + Math.random().toString(36).slice(2, 9);
      $(this).attr('id', id).prev('label').attr('for', id);
    });
    $l.append($g);
    $('<button type="button" class="btn btn-sm btn-outline-danger align-self-start" data-remover-tipo>Remover</button>').appendTo($l);
    return $l;
  }

  function preencherComissoes() {
    $('#kAbertas').prop('checked', !!dono.comissoesAbertas);
    $('#kEnvioEmail').prop('checked', dono.envioEmail !== false);
    $('#kEmailAtual').text(dono.email);
    var $l = $('#listaTipos').empty();
    (dono.tiposComissao || []).forEach(function (t) { $l.append(linhaTipo(t)); });
    atualizarBotaoTipos();
  }

  function atualizarBotaoTipos() {
    $('#botaoAddTipo').prop('disabled', $('#listaTipos .tipo-linha').length >= Store.LIMITES.tiposComissao);
  }

  function iniciarComissoes() {
    $('#botaoAddTipo').on('click', function () {
      var $nova = linhaTipo({});
      $('#listaTipos').append($nova);
      $nova.find('input').first().trigger('focus');
      atualizarBotaoTipos();
    });
    $('#listaTipos').on('click', '[data-remover-tipo]', function () {
      $(this).closest('.tipo-linha').remove();
      atualizarBotaoTipos();
    });

    $('#formComissoes').on('submit', function (ev) {
      ev.preventDefault();
      var $form = $(this);
      var tipos = $('#listaTipos .tipo-linha').map(function () {
        return {
          nome: $(this).find('[data-campo=nome]').val(),
          preco: $(this).find('[data-campo=preco]').val(),
          descricao: $(this).find('[data-campo=descricao]').val()
        };
      }).get();
      UI.limparErros($form);
      try {
        Store.atualizarComissoes({
          comissoesAbertas: $('#kAbertas').is(':checked'),
          envioEmail: $('#kEnvioEmail').is(':checked'),
          tipos: tipos
        });
        recarregarDono();
        preencherComissoes();
        UI.toast('Comissões salvas!', 'sucesso');
      } catch (e) {
        UI.erroUnico($form, e);
      }
    });

    $('#botaoTesteEmail').on('click', function () {
      var $b = $(this);
      var $r = $('#resultadoTeste').text('');
      UI.ocupado($b, true, 'Enviando teste...');
      var teste = {
        nome: 'Teste do portfólio',
        email: dono.email,
        tipo: 'Contato',
        referencia: '',
        texto: 'Este é um pedido de teste enviado pelo Painel do artista para conferir (ou ativar) o recebimento no seu e-mail.'
      };
      Store.enviarPorEmail(teste).then(function (res) {
        UI.ocupado($b, false);
        var textos = {
          'arquivo-local': 'O site está aberto como arquivo no computador. Publique-o (ex.: GitHub Pages) ou use o Live Server para o envio funcionar.',
          ativacao: 'Quase lá: abra o seu e-mail (' + dono.email + ') e clique em "Activate Form" na mensagem do FormSubmit.',
          desativado: 'O envio por e-mail está desligado. Ligue a opção acima e salve.',
          rede: 'Não foi possível falar com o FormSubmit. Verifique a internet.',
          servico: 'O FormSubmit não confirmou o envio. ' + (res.mensagem || '')
        };
        $r.text(res.enviado ? 'Enviado! Confira a caixa de entrada (e o spam) de ' + dono.email + '.' : textos[res.motivo] || 'Não foi possível enviar.');
      });
    });
  }

  /* ================================================================ PEDIDOS */

  function desenharPedidos() {
    var lista = Store.pedidos();
    var naoLidos = lista.filter(function (p) { return !p.lido; }).length;
    $('#contaPedidos').text(naoLidos).prop('hidden', naoLidos === 0);
    $('#pedidosVazio').prop('hidden', lista.length > 0);

    var $l = $('#listaPedidos').empty();
    lista.forEach(function (p) {
      var $c = $('<article class="pedido"></article>').toggleClass('nao-lido', !p.lido);
      var $topo = $('<div class="d-flex flex-wrap justify-content-between gap-2 mb-1"></div>');
      var $quem = $('<div></div>');
      $('<strong></strong>').text(p.nome).appendTo($quem);
      if (!p.lido) { $quem.append(' ', $('<span class="badge text-bg-danger">Novo</span>')); }
      $quem.append(' ', $('<span class="badge selo-mini"></span>').text(p.tipo === 'Contato' ? 'Mensagem' : 'Comissão: ' + p.tipo));
      $quem.append(' ', $('<span class="badge"></span>')
        .addClass(p.enviadoEmail ? 'text-bg-success' : 'text-bg-secondary')
        .text(p.enviadoEmail ? 'Chegou no e-mail' : 'Só salvo aqui'));
      $topo.append($quem, $('<small class="texto-suave"></small>').text(UI.formatarDataHora(p.criadoEm)));
      $c.append($topo);

      $('<p class="small mb-1"></p>').append($('<a></a>').attr('href', 'mailto:' + p.email).text(p.email)).appendTo($c);
      if (p.referencia) { $('<p class="small texto-suave mb-1"></p>').text('Obra de referência: ' + p.referencia).appendTo($c); }
      $('<p class="mb-2 texto-quebra"></p>').text(p.texto).appendTo($c);

      var $acoes = $('<div class="d-flex flex-wrap gap-2"></div>');
      $('<a class="btn btn-sm botao">Responder por e-mail</a>').attr('href', Store.linkResposta(p)).appendTo($acoes);
      if (!p.lido) {
        $('<button type="button" class="btn btn-sm btn-outline-secondary" data-acao="lido">Marcar como lido</button>').attr('data-id', p.id).appendTo($acoes);
      }
      $('<button type="button" class="btn btn-sm btn-outline-danger" data-acao="apagar">Excluir</button>').attr('data-id', p.id).appendTo($acoes);
      $l.append($c.append($acoes));
    });
  }

  $('#listaPedidos').on('click', '[data-acao]', function () {
    var id = $(this).attr('data-id');
    var acao = $(this).attr('data-acao');
    function feito() { desenharPedidos(); atualizarEspaco(); UI.atualizarMenu(); }
    try {
      if (acao === 'lido') { Store.marcarPedidoLido(id); feito(); return; }
    } catch (e) { UI.toast(e.message, 'erro'); return; }
    UI.confirmar('Excluir pedido', 'Excluir este pedido da lista? (O e-mail que você recebeu não é apagado.)', 'Excluir').then(function (ok) {
      if (!ok) { return; }
      try { Store.excluirPedido(id); feito(); } catch (e) { UI.toast(e.message, 'erro'); }
    });
  });

  /* ================================================================ CONTA */

  function atualizarEspaco() {
    var u = Store.usoDoArmazenamento();
    var pct = Math.round(u.fracao * 100);
    $('#barraEspacoValor').css('width', pct + '%').toggleClass('bg-warning', pct >= 70).toggleClass('bg-danger', pct >= 90);
    $('#barraEspaco').attr('aria-valuenow', pct);
    $('#textoEspaco').text(pct + '% usado (aprox. ' + (u.usado / 1000000).toFixed(1) + ' MB de 5 MB).');
  }

  function iniciarConta() {
    $('#formSenha').on('submit', function (ev) {
      ev.preventDefault();
      var $form = $(this);
      var erros = {};
      if (!$('#sAtual').val()) { erros.senhaAtual = 'Informe a senha atual.'; }
      if (!Store.validar.senha($('#sNova').val())) { erros.senhaNova = 'A nova senha precisa de 8 ou mais caracteres, com letras e números.'; }
      if (!UI.mostrarErros($form, erros)) { return; }

      var $botao = $('#botaoSenha');
      UI.ocupado($botao, true, 'Alterando...');
      Store.alterarSenha($('#sAtual').val(), $('#sNova').val()).then(function () {
        $form[0].reset();
        UI.toast('Senha alterada com sucesso.', 'sucesso');
      }).catch(function (e) {
        UI.erroUnico($form, e);
      }).then(function () {
        UI.ocupado($botao, false);
      });
    });

    $('#formExportar').on('submit', function (ev) {
      ev.preventDefault();
      var $form = $(this);
      if (!$('#eSenha').val()) { UI.mostrarErros($form, { senhaExportar: 'Digite a sua senha para exportar.' }); return; }
      var $botao = $('#botaoExportar');
      UI.ocupado($botao, true, 'Gerando arquivo...');
      Store.exportarBase($('#eSenha').val()).then(function (r) {
        baixarArquivo('dados-base.js', r.texto, 'text/javascript');
        $form[0].reset();
        $('#exportarResumo').text(r.obras + (r.obras === 1 ? ' obra' : ' obras') + ', ' + (r.bytes / 1000000).toFixed(1) + ' MB');
        $('#resultadoExportar').prop('hidden', false);
        UI.toast('Arquivo exportado! Veja os próximos passos logo abaixo do botão.', 'sucesso');
      }).catch(function (e) {
        UI.erroUnico($form, e);
      }).then(function () {
        UI.ocupado($botao, false);
      });
    });

    $('#botaoRestaurar').on('click', function () {
      UI.confirmar('Restaurar dados do arquivo',
        'O perfil, as obras e os pedidos deste navegador serão trocados pelo conteúdo do arquivo js/dados-base.js (o que não foi exportado se perde), e você sairá da conta. Continuar?',
        'Restaurar').then(function (ok) {
        if (!ok) { return; }
        Store.restaurarExemplo();
        global.location.href = UI.pagina('login.html') + '?restaurado=1';
      });
    });

    $('#botaoApagarTudo').on('click', function () {
      UI.confirmar('Apagar tudo',
        'Isso apaga a conta, todas as obras e os pedidos deste navegador. Depois você cria a sua conta do zero. Continuar?',
        'Apagar tudo').then(function (ok) {
        if (!ok) { return; }
        Store.apagarTudo();
        global.location.href = UI.pagina('cadastro.html');
      });
    });
  }

  // Faz o navegador baixar um arquivo gerado aqui mesmo (sem servidor).
  function baixarArquivo(nome, texto, tipo) {
    var blob = new global.Blob([texto], { type: (tipo || 'text/plain') + ';charset=utf-8' });
    var url = global.URL.createObjectURL(blob);
    var $a = $('<a hidden></a>').attr({ href: url, download: nome }).appendTo('body');
    $a[0].click();
    $a.remove();
    global.setTimeout(function () { global.URL.revokeObjectURL(url); }, 5000);
  }

  /* ================================================================ INÍCIO */

  $(function () {
    if (!UI.exigirLogin()) { return; }
    recarregarDono();

    iniciarPerfil();
    iniciarModalObra();
    iniciarComissoes();
    iniciarConta();

    preencherPerfil();
    desenharObras();
    preencherComissoes();
    desenharPedidos();
    atualizarEspaco();

    $('#emailExemplo').text(global.ARTE_BASE && global.ARTE_BASE.artista ? global.ARTE_BASE.artista.email : '');
    if (UI.param('bemvindo')) { $('#boasVindas').prop('hidden', false); }
    var aba = UI.param('aba');
    if (aba) { mostrarAba(aba); }
    if (UI.param('nova')) { mostrarAba('obras'); abrirModalObra(null); }
    var editar = UI.param('editar');
    if (editar) {
      var obra = Store.obra(editar);
      if (obra) { mostrarAba('obras'); abrirModalObra(obra); }
    }
  });
})(window, jQuery);
