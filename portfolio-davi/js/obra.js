/*
 * obra.js — página de uma obra: imagem ampliável, descrição, ficha técnica,
 * processo (vídeo do YouTube + etapas), navegação entre obras e pedido de comissão.
 */
(function (global, $) {
  'use strict';

  var Store = global.Arte.Store;
  var UI = global.Arte.UI;
  var bootstrap = global.bootstrap;

  var obra = null;
  var artista = null;
  var modalZoom = null;

  function linkObra(o) {
    return UI.pagina('obra.html') + '?id=' + encodeURIComponent(o.id);
  }

  function ampliar(src, alt) {
    $('#zoomImagem').attr({ src: src, alt: alt || '' });
    modalZoom.show();
  }

  function desenharInfo() {
    document.title = obra.titulo + ' — ' + artista.nome;
    $('#obraTitulo').text(obra.titulo);
    $('#obraImagem').attr({ src: UI.srcImagem(obra.imagem), alt: obra.alt || obra.titulo });
    if (obra.w && obra.h) { $('#obraImagem').attr({ width: obra.w, height: obra.h }); }

    $('#obraArtista').empty().append(UI.avatar(artista, 36), $('<span></span>').text(artista.nome));

    $('#obraDescricao').text(obra.descricao || '').prop('hidden', !obra.descricao);
    $('#obraCategoria').text(obra.categoria);
    $('#obraFerramentas').text(obra.ferramentas || artista.ferramentas || 'Não informado');
    $('#obraData').text(UI.formatarData(obra.criadoEm));

    var $tags = $('#obraTags').empty();
    (obra.tags || []).forEach(function (t) {
      $('<a class="etiqueta"></a>')
        .attr('href', UI.raiz('?busca=' + encodeURIComponent(t) + '#portfolio'))
        .text('#' + t).appendTo($tags);
    });

    $('#botaoPedirParecida').attr('data-referencia', obra.titulo)
      .text(artista.comissoesAbertas ? 'Pedir comissão parecida' : 'Perguntar sobre esta obra');
    $('#textoPedido').text(artista.comissoesAbertas
      ? 'Gostou? Peça uma arte no mesmo estilo.'
      : 'As comissões estão fechadas, mas você pode mandar uma mensagem.');
  }

  function desenharProcesso() {
    var temAlgo = false;
    if (obra.video && UI.mostrarVideo($('#videoCaixa'), obra.video)) {
      $('#blocoVideo').prop('hidden', false);
      temAlgo = true;
    }
    var etapas = obra.etapas || [];
    if (etapas.length) {
      var $g = $('#etapasGaleria').empty();
      etapas.forEach(function (src, i) {
        var rotulo = 'Etapa ' + (i + 1) + ' de ' + obra.titulo;
        var $b = $('<button type="button" class="etapa-botao"></button>').attr('aria-label', 'Ampliar etapa ' + (i + 1));
        $('<img loading="lazy">').attr({ src: UI.srcImagem(src), alt: rotulo }).appendTo($b);
        $('<span class="etapa-num"></span>').text(i + 1).appendTo($b);
        $b.on('click', function () { ampliar(UI.srcImagem(src), rotulo); });
        $g.append($b);
      });
      $('#blocoEtapas').prop('hidden', false);
      temAlgo = true;
    }
    $('#processo').prop('hidden', !temAlgo);
  }

  function desenharNavegacao() {
    var v = Store.vizinhas(obra.id);
    $('#obraPosicao').text(v.posicao + ' / ' + v.total);
    if (v.anterior) { $('#obraAnterior').attr('href', linkObra(v.anterior)); }
    else { $('#obraAnterior').addClass('disabled').attr('aria-disabled', 'true').removeAttr('href'); }
    if (v.proxima) { $('#obraProxima').attr('href', linkObra(v.proxima)); }
    else { $('#obraProxima').addClass('disabled').attr('aria-disabled', 'true').removeAttr('href'); }

    // setas do teclado também navegam
    $(document).on('keydown', function (ev) {
      if ($('.modal.show').length || $(ev.target).is('input, textarea, select')) { return; }
      if (ev.key === 'ArrowLeft' && v.anterior) { global.location.href = linkObra(v.anterior); }
      if (ev.key === 'ArrowRight' && v.proxima) { global.location.href = linkObra(v.proxima); }
    });
  }

  function iniciarDono() {
    if (!Store.usuarioAtual()) { return; }
    $('#obraDono').prop('hidden', false);
    $('#botaoEditar').attr('href', UI.pagina('painel.html') + '?editar=' + encodeURIComponent(obra.id));
    $('#botaoExcluir').on('click', function () {
      UI.confirmar('Excluir obra', 'Excluir "' + obra.titulo + '" do portfólio? Isso não pode ser desfeito.', 'Excluir').then(function (ok) {
        if (!ok) { return; }
        try {
          Store.excluirObra(obra.id);
          global.location.href = UI.pagina('painel.html') + '?aba=obras';
        } catch (e) {
          UI.toast(e.message, 'erro');
        }
      });
    });
  }

  function desenharMais() {
    var outras = Store.obras().filter(function (o) { return o.id !== obra.id; }).slice(0, 4);
    if (!outras.length) { return; }
    var $l = $('#maisObrasLista').empty();
    outras.forEach(function (o) { $l.append(UI.cartaObra(o)); });
    $('#maisObras').prop('hidden', false);
  }

  $(function () {
    var id = UI.param('id');
    artista = Store.artista();
    obra = id && artista ? Store.obra(id) : null;
    if (!obra) {
      document.title = 'Obra não encontrada';
      $('#obraNaoEncontrada').prop('hidden', false);
      return;
    }
    modalZoom = new bootstrap.Modal($('#modalZoom')[0]);
    $('#obraConteudo').prop('hidden', false);
    desenharInfo();
    desenharProcesso();
    desenharNavegacao();
    iniciarDono();
    desenharMais();
    $('#botaoZoom').on('click', function () { ampliar(UI.srcImagem(obra.imagem), obra.alt || obra.titulo); });
  });
})(window, jQuery);
