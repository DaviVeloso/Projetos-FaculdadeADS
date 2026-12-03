/*
 * auth.js — telas "Criar a conta do artista" e "Área do artista" (login).
 * O site tem UM artista: o cadastro só fica disponível quando ainda não existe conta.
 */
(function (global, $) {
  'use strict';

  var Store = global.Arte.Store;
  var UI = global.Arte.UI;

  function forcaDaSenha(s) {
    var pontos = 0;
    if (s.length >= 8) { pontos++; }
    if (s.length >= 12) { pontos++; }
    if (/[a-z]/.test(s) && /[A-Z]/.test(s)) { pontos++; }
    if (/\d/.test(s)) { pontos++; }
    if (/[^A-Za-z0-9]/.test(s)) { pontos++; }
    return pontos; // 0 a 5
  }

  /* ---------------------------------------------------------------- cadastro */

  function iniciarCadastro() {
    var $form = $('#formCadastro');
    if (Store.temArtista()) {
      $form.prop('hidden', true);
      $('#jaExiste').prop('hidden', false);
      return;
    }
    UI.mascaraTelefone($('#telefone'));
    UI.alternarSenha($('#verSenha'), $('#senha'));

    $('#senha').on('input', function () {
      var valor = $(this).val();
      var f = valor ? forcaDaSenha(valor) : 0;
      var rotulos = ['', 'Muito fraca', 'Fraca', 'Média', 'Boa', 'Forte'];
      var cores = ['transparent', '#d9534f', '#e0803f', '#d9b13f', '#7fb85a', '#4fae7a'];
      $('#medidorSenha').css({ width: (f * 20) + '%', background: cores[f] });
      $('#medidorTexto').text(valor ? 'Força da senha: ' + rotulos[f] : '');
    });

    $form.on('submit', function (ev) {
      ev.preventDefault();
      var dados = {
        nome: $('#nome').val(),
        email: $('#email').val(),
        telefone: $('#telefone').val(),
        senha: $('#senha').val()
      };
      var erros = {};
      if ($.trim(dados.nome).length < 2) { erros.nome = 'Informe seu nome (mínimo 2 letras).'; }
      if (!Store.validar.email($.trim(dados.email).toLowerCase())) { erros.email = 'Informe um e-mail válido, como nome@gmail.com.'; }
      if ($.trim(dados.telefone) && !Store.validar.telefone(dados.telefone)) { erros.telefone = 'Informe o telefone com DDD, como (62) 99999-0000, ou deixe em branco.'; }
      if (!Store.validar.senha(dados.senha)) { erros.senha = 'A senha precisa de 8 ou mais caracteres, com letras e números.'; }
      else if (dados.senha !== $('#senha2').val()) { erros.senha2 = 'As senhas não são iguais.'; }
      if (!$('#autoria').is(':checked')) { erros.autoria = 'Confirme a autoria das obras.'; }

      if (!UI.mostrarErros($form, erros)) { return; }

      var $botao = $('#botaoCadastro');
      UI.ocupado($botao, true, 'Criando conta...');
      Store.cadastrar(dados).then(function () {
        global.location.href = 'painel.html?bemvindo=1';
      }).catch(function (e) {
        UI.ocupado($botao, false);
        UI.erroUnico($form, e);
      });
    });
  }

  /* ---------------------------------------------------------------- login */

  function iniciarLogin() {
    var $form = $('#formLogin');
    var $aviso = $('#avisoLogin');
    UI.alternarSenha($('#verSenha'), $('#senha'));

    if (!Store.temArtista()) {
      $form.prop('hidden', true);
      $('#semConta').prop('hidden', false);
      return;
    }
    if (UI.param('restaurado')) {
      var emailExemplo = global.ARTE_BASE && global.ARTE_BASE.artista ? global.ARTE_BASE.artista.email : '';
      $('#avisoInfo').text('Dados do arquivo restaurados. Entre com ' + emailExemplo + ' e a senha da conta.').prop('hidden', false);
    } else if (UI.param('voltar')) {
      $('#avisoInfo').text('Entre na sua conta para continuar.').prop('hidden', false);
    }

    $form.on('submit', function (ev) {
      ev.preventDefault();
      $aviso.prop('hidden', true);
      var erros = {};
      if (!$.trim($('#email').val())) { erros.email = 'Informe seu e-mail.'; }
      if (!$('#senha').val()) { erros.senha = 'Informe sua senha.'; }
      if (!UI.mostrarErros($form, erros)) { return; }

      var $botao = $('#botaoLogin');
      UI.ocupado($botao, true, 'Entrando...');
      Store.entrar($('#email').val(), $('#senha').val(), $('#lembrar').is(':checked')).then(function () {
        global.location.href = UI.destinoSeguro(UI.param('voltar'), 'painel.html');
      }).catch(function (e) {
        UI.ocupado($botao, false);
        $aviso.text(e.message || 'Não foi possível entrar.').prop('hidden', false);
        $('#senha').val('').trigger('focus');
      });
    });
  }

  $(function () {
    // o artista já logado não precisa ver estas telas
    if (Store.usuarioAtual() && $('#formCadastro, #formLogin').length) {
      global.location.replace('painel.html');
      return;
    }
    if ($('#formCadastro').length) { iniciarCadastro(); }
    if ($('#formLogin').length) { iniciarLogin(); }
  });
})(window, jQuery);
