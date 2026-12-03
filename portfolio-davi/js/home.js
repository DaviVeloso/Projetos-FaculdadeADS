/*
 * home.js — página principal (perfil do artista, no estilo ArtStation):
 * capa com banner e foto, grade de obras com filtro e busca, sobre,
 * tipos de comissão e formulário de contato.
 * Tudo vem dos dados que o artista editou no Painel.
 */
(function (global, $) {
  'use strict';

  var Store = global.Arte.Store;
  var UI = global.Arte.UI;

  var estado = { categoria: 'Todas', busca: '' };
  var artista = null;

  /* ---------------------------------------------------------------- capa */

  function desenharCapa() {
    document.title = artista.nome + (artista.titulo ? ' — ' + artista.titulo : ' — Portfólio');

    if (artista.banner) { $('#banner').css('background-image', UI.fundoImagem(artista.banner)); }
    else { $('#banner').addClass('sem-banner'); }

    $('#avatarArtista').empty().append(UI.avatar(artista, 128));
    $('#nomeArtista').text(artista.nome);
    $('#tituloArtista').text(artista.titulo).prop('hidden', !artista.titulo);
    $('#cidadeArtista').text(artista.cidade).prop('hidden', !artista.cidade);

    var aberto = artista.comissoesAbertas;
    $('#seloComissoes, #seloComissoes2')
      .text(aberto ? 'Comissões abertas' : 'Comissões fechadas')
      .toggleClass('aberto', aberto);
    $('#botaoPedir').text(aberto ? 'Pedir comissão' : 'Enviar mensagem');

    var $s = $('#linksSociais').empty();
    [['artstation', 'ArtStation'], ['instagram', 'Instagram'], ['site', 'Site']].forEach(function (par) {
      var $a = UI.linkExterno(artista[par[0]], par[1]);
      if ($a.length) { $('<li></li>').append($a.addClass('btn btn-sm botao-social')).appendTo($s); }
    });
  }

  /* ---------------------------------------------------------------- grade de obras */

  function textoDeBusca(obra) {
    return [obra.titulo, obra.categoria, (obra.tags || []).join(' '), obra.descricao].join(' ').toLowerCase();
  }

  function desenharFiltros(obras) {
    var $f = $('#filtros').empty();
    var presentes = ['Todas'];
    Store.categorias().forEach(function (c) {
      if (obras.some(function (o) { return o.categoria === c; })) { presentes.push(c); }
    });
    $f.prop('hidden', presentes.length <= 2);
    presentes.forEach(function (c) {
      $('<button type="button" class="btn btn-sm filtro"></button>')
        .text(c)
        .attr('data-categoria', c)
        .attr('aria-pressed', String(c === estado.categoria))
        .toggleClass('ativo', c === estado.categoria)
        .appendTo($f);
    });
  }

  function aplicarFiltro() {
    var termo = estado.busca.toLowerCase();
    var visiveis = 0;
    var total = 0;
    $('#grade .obra-cartao').each(function () {
      var $c = $(this);
      total++;
      var okCategoria = estado.categoria === 'Todas' || $c.attr('data-categoria') === estado.categoria;
      var okBusca = !termo || String($c.data('busca')).indexOf(termo) !== -1;
      var mostrar = okCategoria && okBusca;
      $c.prop('hidden', !mostrar);
      if (mostrar) { visiveis++; }
    });
    $('#gradeVazia').prop('hidden', visiveis > 0);
    $('#gradeVaziaTexto').text(total ? 'Nenhuma obra encontrada para esse filtro.' : 'Ainda não há obras publicadas.');
    $('#contagem').text(visiveis === total
      ? total + (total === 1 ? ' obra' : ' obras')
      : visiveis + ' de ' + total + ' obras');
  }

  function desenharGrade() {
    var obras = Store.obras();
    var $grade = $('#grade').empty();
    obras.forEach(function (obra) {
      UI.cartaObra(obra).data('busca', textoDeBusca(obra)).appendTo($grade);
    });
    desenharFiltros(obras);
    aplicarFiltro();
  }

  $('#filtros').on('click', '.filtro', function () {
    estado.categoria = $(this).attr('data-categoria');
    $('#filtros .filtro').each(function () {
      var ativo = $(this).attr('data-categoria') === estado.categoria;
      $(this).toggleClass('ativo', ativo).attr('aria-pressed', String(ativo));
    });
    aplicarFiltro();
  });

  $('#busca').on('input', function () {
    estado.busca = $(this).val().trim();
    aplicarFiltro();
  });

  /* ---------------------------------------------------------------- sobre */

  function desenharSobre() {
    $('#bioArtista').text(artista.bio || 'O artista ainda não escreveu a descrição.');
    var $f = $('#fichaArtista').empty();
    function linha(rotulo, $valor) {
      if (!$valor || !$valor.length) { return; }
      $('<dt></dt>').text(rotulo).appendTo($f);
      $('<dd></dd>').append($valor).appendTo($f);
    }
    if (artista.ferramentas) { linha('Ferramentas', $('<span></span>').text(artista.ferramentas)); }
    if (artista.cidade) { linha('Cidade', $('<span></span>').text(artista.cidade)); }
    linha('Obras', $('<span></span>').text(Store.obras().length));
    linha('Comissões', $('<span></span>').text(artista.comissoesAbertas ? 'Abertas' : 'Fechadas no momento'));
    linha('ArtStation', UI.linkExterno(artista.artstation, 'Ver perfil'));
    linha('Instagram', UI.linkExterno(artista.instagram, 'Ver perfil'));
  }

  /* ---------------------------------------------------------------- comissões */

  function desenharComissoes() {
    $('#textoComissoes').text(artista.comissoesAbertas
      ? 'Escolha um tipo de trabalho e mande o seu pedido. A resposta vem por e-mail, com orçamento e prazo.'
      : 'No momento as comissões estão fechadas, mas você pode mandar uma mensagem e entrar na fila.');
    var $l = $('#tiposComissao').empty();
    (artista.tiposComissao || []).forEach(function (t) {
      var $col = $('<div class="col-md-6 col-lg-4"></div>');
      var $card = $('<article class="cartao-info cartao-comissao h-100"></article>');
      $('<h3 class="h5 mb-1"></h3>').text(t.nome).appendTo($card);
      if (t.preco) { $('<p class="preco mb-2"></p>').text(t.preco).appendTo($card); }
      if (t.descricao) { $('<p class="mb-3"></p>').text(t.descricao).appendTo($card); }
      $('<button type="button" class="btn botao btn-sm mt-auto" data-pedir></button>')
        .attr('data-tipo', t.nome)
        .text(artista.comissoesAbertas ? 'Pedir ' + t.nome.toLowerCase() : 'Perguntar sobre')
        .appendTo($card);
      $l.append($col.append($card));
    });
  }

  /* ---------------------------------------------------------------- contato */

  function desenharCanais() {
    var $c = $('#canais').empty();
    function canal(rotulo, $valor) {
      if (!$valor || !$valor.length) { return; }
      var $li = $('<li></li>');
      $('<span class="canal-rotulo"></span>').text(rotulo).appendTo($li);
      $li.append($valor).appendTo($c);
    }
    if (artista.email) {
      canal('E-mail', $('<a></a>').attr('href', 'mailto:' + artista.email).text(artista.email));
    }
    if (artista.telefone) {
      canal('WhatsApp', $('<a target="_blank" rel="noopener noreferrer"></a>')
        .attr('href', UI.linkWhatsApp(artista.telefone)).text(UI.formatarTelefone(artista.telefone)));
    }
    canal('Instagram', UI.linkExterno(artista.instagram, artista.instagram.replace(/^https?:\/\/(www\.)?/, '')));
    canal('ArtStation', UI.linkExterno(artista.artstation, artista.artstation.replace(/^https?:\/\/(www\.)?/, '')));
    if (!$c.children().length) {
      $('<li class="texto-suave"></li>').text('Use o formulário ao lado: a mensagem vai direto para o e-mail do artista.').appendTo($c);
    }
  }

  function iniciarContato() {
    var $form = $('#formContato');
    var $assunto = $('#cAssunto').empty();
    $('<option value="Contato">Dúvida / outro assunto</option>').appendTo($assunto);
    (artista.tiposComissao || []).forEach(function (t) {
      $('<option></option>').val(t.nome).text('Comissão: ' + t.nome).appendTo($assunto);
    });
    UI.contador($('#cTexto'), $('#cContador'), Store.LIMITES.mensagem);

    $form.on('submit', function (ev) {
      ev.preventDefault();
      var dados = { nome: $('#cNome').val(), email: $('#cEmail').val(), tipo: $('#cAssunto').val(), texto: $('#cTexto').val() };
      var v = Store.validarPedido(dados);
      if (!UI.mostrarErros($form, v.erros)) { return; }

      var $botao = $('#botaoContato');
      UI.ocupado($botao, true, 'Enviando...');
      UI.enviarPedido(dados).then(function (r) {
        UI.ocupado($botao, false);
        $('#cTexto').val('').trigger('input');
        $('#contatoResultado').empty().append(UI.resultadoEnvio(r)).prop('hidden', false)
          .find('.resultado-envio').attr('tabindex', '-1').trigger('focus');
      }).catch(function (e) {
        UI.ocupado($botao, false);
        UI.erroUnico($form, e);
      });
    });
  }

  /* ---------------------------------------------------------------- início */

  $(function () {
    artista = Store.artista();
    if (!artista) {
      $('#semArtista').prop('hidden', false);
      return;
    }
    $('#site').prop('hidden', false);
    $('#barraDono').prop('hidden', !Store.usuarioAtual());

    var buscaInicial = UI.param('busca');
    if (buscaInicial) {
      estado.busca = buscaInicial.slice(0, 60);
      $('#busca').val(estado.busca);
    }
    desenharCapa();
    desenharGrade();
    desenharSobre();
    desenharComissoes();
    desenharCanais();
    iniciarContato();

    // Se a página abriu com #ancora, rola até ela depois de montar o conteúdo.
    if (global.location.hash && global.location.hash.length > 1) {
      var alvo = document.getElementById(global.location.hash.slice(1));
      if (alvo) { alvo.scrollIntoView(); }
    }
  });
})(window, jQuery);
