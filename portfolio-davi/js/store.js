/*
 * store.js — "banco de dados" do portfólio, feito no navegador (localStorage).
 *
 * O site é de UM artista só:
 *   • o artista tem uma conta (e-mail + senha) para entrar no Painel e editar tudo;
 *   • os visitantes (clientes) só veem o portfólio e mandam pedidos de comissão.
 *
 * Os pedidos são enviados para o e-mail do artista pelo serviço gratuito FormSubmit
 * (https://formsubmit.co), que funciona sem servidor próprio. Uma cópia do pedido
 * também fica guardada no Painel → Pedidos.
 *
 * Nenhuma função daqui mexe no HTML: as páginas só chamam Arte.Store.*
 */
(function (global) {
  'use strict';

  var CHAVES = {
    artista: 'arte.artista',
    obras: 'arte.obras',
    pedidos: 'arte.pedidos',
    sessao: 'arte.sessao',
    estado: 'arte.estado', // 'vazio' = o artista apagou tudo e quer começar do zero
    versaoBase: 'arte.versaoBase',  // de qual versão do dados-base.js vieram os dados deste navegador
    modificadoEm: 'arte.modificadoEm' // última vez que o artista editou algo pelo Painel
  };

  var LIMITES = {
    nome: 60,
    titulo: 80,
    bio: 1500,
    descricao: 1500,
    mensagem: 1500,
    tags: 6,
    etapas: 4,
    tiposComissao: 6,
    arquivoMB: 20,
    armazenamentoChars: 5000000 // ~5 MB: tamanho típico do localStorage
  };

  var ID_ARTISTA = 'artista';

  /* ---------------------------------------------------------------- acesso ao localStorage */

  function ler(chave, padrao) {
    try {
      var texto = global.localStorage.getItem(chave);
      return texto ? JSON.parse(texto) : padrao;
    } catch (e) {
      return padrao;
    }
  }

  function gravar(chave, valor) {
    try {
      global.localStorage.setItem(chave, JSON.stringify(valor));
    } catch (e) {
      var erro = new Error('Sem espaço no navegador para salvar. Exclua obras antigas ou use imagens menores.');
      erro.codigo = 'QUOTA';
      throw erro;
    }
  }

  function apagar(chave) {
    try { global.localStorage.removeItem(chave); } catch (e) { /* nada a fazer */ }
  }

  function novoId(prefixo) {
    return prefixo + Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
  }

  function agora() {
    return Date.now();
  }

  function copiar(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  /* ---------------------------------------------------------------- validações */

  var V = {
    email: function (s) {
      return /^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/.test(s) && s.length <= 120;
    },
    telefone: function (s) {
      var d = String(s).replace(/\D/g, '');
      return d.length === 10 || d.length === 11;
    },
    senha: function (s) {
      return typeof s === 'string' && s.length >= 8 && /[A-Za-z]/.test(s) && /\d/.test(s);
    },
    url: function (s) {
      if (!s) { return true; }
      return /^https?:\/\/[^\s]+$/i.test(s);
    }
  };

  function limparTexto(s, max) {
    return String(s == null ? '' : s).replace(/\s+/g, ' ').trim().slice(0, max);
  }

  function limparMultilinha(s, max) {
    return String(s == null ? '' : s).replace(/\r\n/g, '\n').replace(/\n{3,}/g, '\n\n').trim().slice(0, max);
  }

  function erroValidacao(campo, mensagem) {
    var e = new Error(mensagem);
    e.campo = campo;
    e.codigo = 'VALIDACAO';
    return e;
  }

  /* ---------------------------------------------------------------- senhas (hash) */
  // A senha NUNCA é guardada em texto puro. Guardamos um "hash" com sal (salt).
  // Usa PBKDF2 (Web Crypto) quando o navegador permite; senão, SHA-256 repetido em JavaScript.

  function sha256Hex(texto) {
    var K = [
      0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5,
      0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174,
      0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da,
      0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967,
      0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85,
      0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
      0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3,
      0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2
    ];
    var H = [0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a, 0x510e527f, 0x9b05688c, 0x1f83d9ab, 0x5be0cd19];
    var bytes = unescape(encodeURIComponent(texto));
    var tam = bytes.length;
    var palavras = [];
    var i, j;
    for (i = 0; i < tam; i++) {
      palavras[i >> 2] |= bytes.charCodeAt(i) << (24 - (i % 4) * 8);
    }
    palavras[tam >> 2] |= 0x80 << (24 - (tam % 4) * 8);
    var fim = (((tam + 8) >> 6) + 1) * 16;
    for (i = 0; i < fim; i++) { palavras[i] = palavras[i] | 0; }
    palavras[fim - 1] = tam * 8;

    function rot(x, n) { return (x >>> n) | (x << (32 - n)); }

    for (var bloco = 0; bloco < fim; bloco += 16) {
      var w = [];
      for (j = 0; j < 64; j++) {
        if (j < 16) {
          w[j] = palavras[bloco + j];
        } else {
          var s0 = rot(w[j - 15], 7) ^ rot(w[j - 15], 18) ^ (w[j - 15] >>> 3);
          var s1 = rot(w[j - 2], 17) ^ rot(w[j - 2], 19) ^ (w[j - 2] >>> 10);
          w[j] = (w[j - 16] + s0 + w[j - 7] + s1) | 0;
        }
      }
      var a = H[0], b = H[1], c = H[2], d = H[3], e = H[4], f = H[5], g = H[6], h = H[7];
      for (j = 0; j < 64; j++) {
        var S1 = rot(e, 6) ^ rot(e, 11) ^ rot(e, 25);
        var ch = (e & f) ^ (~e & g);
        var t1 = (h + S1 + ch + K[j] + w[j]) | 0;
        var S0 = rot(a, 2) ^ rot(a, 13) ^ rot(a, 22);
        var mj = (a & b) ^ (a & c) ^ (b & c);
        var t2 = (S0 + mj) | 0;
        h = g; g = f; f = e; e = (d + t1) | 0; d = c; c = b; b = a; a = (t1 + t2) | 0;
      }
      H[0] = (H[0] + a) | 0; H[1] = (H[1] + b) | 0; H[2] = (H[2] + c) | 0; H[3] = (H[3] + d) | 0;
      H[4] = (H[4] + e) | 0; H[5] = (H[5] + f) | 0; H[6] = (H[6] + g) | 0; H[7] = (H[7] + h) | 0;
    }
    var hex = '';
    for (i = 0; i < 8; i++) {
      hex += ('00000000' + (H[i] >>> 0).toString(16)).slice(-8);
    }
    return hex;
  }

  function temCrypto() {
    return !!(global.crypto && global.crypto.subtle && global.crypto.getRandomValues && global.TextEncoder);
  }

  function paraHex(buffer) {
    return Array.prototype.map.call(new Uint8Array(buffer), function (b) {
      return ('0' + b.toString(16)).slice(-2);
    }).join('');
  }

  function gerarSal() {
    if (global.crypto && global.crypto.getRandomValues) {
      var v = new Uint8Array(16);
      global.crypto.getRandomValues(v);
      return paraHex(v);
    }
    return novoId('s') + Math.random().toString(16).slice(2);
  }

  function calcularHash(senha, sal, algoritmo) {
    if (algoritmo === 'pbkdf2') {
      if (!temCrypto()) {
        return Promise.reject(new Error('Este navegador não permite verificar a senha neste endereço.'));
      }
      var enc = new TextEncoder();
      return global.crypto.subtle.importKey('raw', enc.encode(senha), 'PBKDF2', false, ['deriveBits'])
        .then(function (chave) {
          return global.crypto.subtle.deriveBits(
            { name: 'PBKDF2', salt: enc.encode(sal), iterations: 100000, hash: 'SHA-256' }, chave, 256);
        })
        .then(paraHex);
    }
    var h = sal + ':' + senha;
    for (var i = 0; i < 2000; i++) { h = sha256Hex(h + sal); }
    return Promise.resolve(h);
  }

  function criarCredencial(senha) {
    var sal = gerarSal();
    var algoritmo = temCrypto() ? 'pbkdf2' : 'sha256';
    return calcularHash(senha, sal, algoritmo).then(function (hash) {
      return { sal: sal, algoritmo: algoritmo, hash: hash };
    });
  }

  /* ---------------------------------------------------------------- dados de exemplo */

  // Copia o conteúdo do js/dados-base.js para este navegador.
  // manterPedidos: true quando é só uma atualização do arquivo publicado (não apaga os pedidos guardados).
  function semearExemplo(manterPedidos) {
    var base = global.ARTE_BASE;
    if (!base || !base.artista) { return; }
    var a = copiar(base.artista);
    var cred = a.credencial;
    delete a.credencial;
    a.id = ID_ARTISTA;
    a.sal = cred.sal;
    a.algoritmo = cred.algoritmo;
    a.hash = cred.hash;
    a.criadoEm = agora();

    var t = agora();
    var obras = (base.obras || []).map(function (o, i) {
      var c = copiar(o);
      c.criadoEm = c.criadoEm || (t - i * 86400000); // sem data? espaça as datas, só para a ficha da obra
      return c;
    });
    gravar(CHAVES.artista, a);
    gravar(CHAVES.obras, obras);
    if (!manterPedidos || !ler(CHAVES.pedidos, null)) { gravar(CHAVES.pedidos, []); }
    apagar(CHAVES.estado);
    apagar(CHAVES.modificadoEm);
    gravar(CHAVES.versaoBase, String(base.versao || ''));
  }

  function garantirDados() {
    var base = global.ARTE_BASE;
    try {
      if (ler(CHAVES.artista, null)) {
        // O dados-base.js publicado foi atualizado (exportado de novo)?
        // Então este navegador recebe a versão nova, A MENOS que o artista tenha editado algo
        // aqui depois daquela exportação (aí as edições locais são mais novas e ficam).
        var versao = base && base.versao ? String(base.versao) : '';
        if (versao && versao !== String(ler(CHAVES.versaoBase, ''))) {
          var editado = Number(ler(CHAVES.modificadoEm, 0)) || 0;
          if (editado <= Number(versao)) { semearExemplo(true); }
        }
        return;
      }
      if (ler(CHAVES.estado, '') === 'vazio') { return; }
      semearExemplo();
    } catch (e) { /* sem armazenamento: o site mostra o que puder */ }
  }

  function marcarModificado() {
    try { gravar(CHAVES.modificadoEm, agora()); } catch (e) { /* ignora */ }
  }

  function restaurarExemplo() {
    exigirDono();
    apagar(CHAVES.artista);
    apagar(CHAVES.obras);
    apagar(CHAVES.pedidos);
    semearExemplo();
    encerrarSessao();
  }

  function apagarTudo() {
    exigirDono();
    apagar(CHAVES.artista);
    apagar(CHAVES.obras);
    apagar(CHAVES.pedidos);
    encerrarSessao();
    gravar(CHAVES.estado, 'vazio');
  }

  /* ---------------------------------------------------------------- artista, conta e sessão */

  function lerArtista() {
    return ler(CHAVES.artista, null);
  }

  function temArtista() {
    return !!lerArtista();
  }

  // O que qualquer visitante pode ver (sem senha; e-mail/telefone só se o artista permitir).
  function artistaPublico() {
    var a = lerArtista();
    if (!a) { return null; }
    return {
      id: a.id,
      nome: a.nome,
      titulo: a.titulo || '',
      cidade: a.cidade || '',
      bio: a.bio || '',
      banner: a.banner || '',
      avatar: a.avatar || '',
      artstation: a.artstation || '',
      instagram: a.instagram || '',
      site: a.site || '',
      ferramentas: a.ferramentas || '',
      email: a.mostrarEmail ? a.email : '',
      telefone: a.mostrarTelefone ? a.telefone : '',
      comissoesAbertas: !!a.comissoesAbertas,
      tiposComissao: copiar(a.tiposComissao || [])
    };
  }

  function sessaoId() {
    try {
      return global.sessionStorage.getItem(CHAVES.sessao) || global.localStorage.getItem(CHAVES.sessao) || null;
    } catch (e) {
      return null;
    }
  }

  // Devolve o artista completo SE ele estiver logado; senão, null.
  function usuarioAtual() {
    var a = lerArtista();
    return a && sessaoId() === a.id ? a : null;
  }

  function iniciarSessao(id, lembrar) {
    try {
      global.sessionStorage.removeItem(CHAVES.sessao);
      global.localStorage.removeItem(CHAVES.sessao);
      (lembrar ? global.localStorage : global.sessionStorage).setItem(CHAVES.sessao, id);
    } catch (e) { /* sem armazenamento: a sessão não persiste */ }
  }

  function encerrarSessao() {
    try {
      global.sessionStorage.removeItem(CHAVES.sessao);
      global.localStorage.removeItem(CHAVES.sessao);
    } catch (e) { /* nada a fazer */ }
  }

  function exigirDono() {
    var a = usuarioAtual();
    if (!a) {
      var e = new Error('Entre na sua conta para fazer isso.');
      e.codigo = 'SEM_LOGIN';
      throw e;
    }
    return a;
  }

  // Cria a conta do artista. Só é permitido quando o site ainda não tem artista.
  function cadastrar(dados) {
    if (temArtista()) {
      return Promise.reject(new Error('Este portfólio já tem um artista cadastrado. Entre na conta.'));
    }
    var nome = limparTexto(dados.nome, LIMITES.nome);
    var email = limparTexto(dados.email, 120).toLowerCase();
    var telefone = String(dados.telefone || '').replace(/\D/g, '');
    var senha = dados.senha || '';

    if (nome.length < 2) { return Promise.reject(erroValidacao('nome', 'Informe seu nome (mínimo 2 letras).')); }
    if (!V.email(email)) { return Promise.reject(erroValidacao('email', 'Informe um e-mail válido.')); }
    if (telefone && !V.telefone(telefone)) { return Promise.reject(erroValidacao('telefone', 'Informe o telefone com DDD.')); }
    if (!V.senha(senha)) { return Promise.reject(erroValidacao('senha', 'A senha precisa de 8 ou mais caracteres, com letras e números.')); }

    return criarCredencial(senha).then(function (cred) {
      var a = {
        id: ID_ARTISTA,
        nome: nome,
        titulo: '',
        cidade: '',
        bio: '',
        email: email,
        telefone: telefone,
        banner: '',
        avatar: '',
        artstation: '',
        instagram: '',
        site: '',
        ferramentas: '',
        mostrarEmail: false,
        mostrarTelefone: false,
        comissoesAbertas: true,
        envioEmail: true,
        tiposComissao: [{ nome: 'Ilustração', preco: '', descricao: '' }],
        sal: cred.sal,
        algoritmo: cred.algoritmo,
        hash: cred.hash,
        criadoEm: agora()
      };
      gravar(CHAVES.artista, a);
      if (!ler(CHAVES.obras, null)) { gravar(CHAVES.obras, []); }
      if (!ler(CHAVES.pedidos, null)) { gravar(CHAVES.pedidos, []); }
      apagar(CHAVES.estado);
      iniciarSessao(a.id, true);
      return a;
    });
  }

  function entrar(email, senha, lembrar) {
    var a = lerArtista();
    var falha = new Error('E-mail ou senha incorretos.');
    falha.codigo = 'CREDENCIAIS';
    if (!a || limparTexto(email, 120).toLowerCase() !== a.email) { return Promise.reject(falha); }
    return calcularHash(senha || '', a.sal, a.algoritmo).then(function (hash) {
      if (hash !== a.hash) { throw falha; }
      iniciarSessao(a.id, !!lembrar);
      // A conta de exemplo vem com SHA-256; no primeiro login refazemos com PBKDF2.
      if (a.algoritmo !== 'pbkdf2' && temCrypto()) {
        return criarCredencial(senha).then(function (cred) {
          var atual = lerArtista();
          atual.sal = cred.sal; atual.algoritmo = cred.algoritmo; atual.hash = cred.hash;
          gravar(CHAVES.artista, atual);
          return atual;
        }).catch(function () { return a; });
      }
      return a;
    });
  }

  function atualizarPerfil(campos) {
    var a = exigirDono();
    if (campos.nome !== undefined) {
      var nome = limparTexto(campos.nome, LIMITES.nome);
      if (nome.length < 2) { throw erroValidacao('nome', 'Informe seu nome (mínimo 2 letras).'); }
      a.nome = nome;
    }
    if (campos.email !== undefined) {
      var email = limparTexto(campos.email, 120).toLowerCase();
      if (!V.email(email)) { throw erroValidacao('email', 'Informe um e-mail válido. É nele que você entra e recebe os pedidos.'); }
      a.email = email;
    }
    if (campos.telefone !== undefined) {
      var tel = String(campos.telefone).replace(/\D/g, '');
      if (tel && !V.telefone(tel)) { throw erroValidacao('telefone', 'Informe o telefone com DDD, ou deixe em branco.'); }
      a.telefone = tel;
    }
    if (campos.titulo !== undefined) { a.titulo = limparTexto(campos.titulo, LIMITES.titulo); }
    if (campos.cidade !== undefined) { a.cidade = limparTexto(campos.cidade, 60); }
    if (campos.ferramentas !== undefined) { a.ferramentas = limparTexto(campos.ferramentas, 100); }
    if (campos.bio !== undefined) { a.bio = limparMultilinha(campos.bio, LIMITES.bio); }
    ['artstation', 'instagram', 'site'].forEach(function (k) {
      if (campos[k] !== undefined) {
        var url = limparTexto(campos[k], 200);
        if (!V.url(url)) { throw erroValidacao(k, 'Use um link completo, começando com https://'); }
        a[k] = url;
      }
    });
    if (campos.mostrarEmail !== undefined) { a.mostrarEmail = !!campos.mostrarEmail; }
    if (campos.mostrarTelefone !== undefined) { a.mostrarTelefone = !!campos.mostrarTelefone; }
    if (campos.banner !== undefined) { a.banner = validarImagem(campos.banner, 'banner'); }
    if (campos.avatar !== undefined) { a.avatar = validarImagem(campos.avatar, 'avatar'); }
    gravar(CHAVES.artista, a);
    marcarModificado();
    return a;
  }

  function atualizarComissoes(campos) {
    var a = exigirDono();
    if (campos.comissoesAbertas !== undefined) { a.comissoesAbertas = !!campos.comissoesAbertas; }
    if (campos.envioEmail !== undefined) { a.envioEmail = !!campos.envioEmail; }
    if (campos.tipos !== undefined) {
      var tipos = [];
      (campos.tipos || []).forEach(function (t) {
        var nome = limparTexto(t.nome, 40);
        if (!nome || tipos.length >= LIMITES.tiposComissao) { return; }
        tipos.push({ nome: nome, preco: limparTexto(t.preco, 30), descricao: limparMultilinha(t.descricao, 300) });
      });
      if (!tipos.length) { throw erroValidacao('tipos', 'Cadastre pelo menos um tipo de comissão.'); }
      a.tiposComissao = tipos;
    }
    gravar(CHAVES.artista, a);
    marcarModificado();
    return a;
  }

  function alterarSenha(senhaAtual, senhaNova) {
    var a;
    try { a = exigirDono(); } catch (e) { return Promise.reject(e); }
    if (!V.senha(senhaNova)) {
      return Promise.reject(erroValidacao('senhaNova', 'A nova senha precisa de 8 ou mais caracteres, com letras e números.'));
    }
    return calcularHash(senhaAtual || '', a.sal, a.algoritmo).then(function (hash) {
      if (hash !== a.hash) { throw erroValidacao('senhaAtual', 'A senha atual está incorreta.'); }
      return criarCredencial(senhaNova);
    }).then(function (cred) {
      var atual = lerArtista();
      atual.sal = cred.sal; atual.algoritmo = cred.algoritmo; atual.hash = cred.hash;
      gravar(CHAVES.artista, atual);
      marcarModificado();
      return true;
    });
  }

  // Aceita imagens enviadas pelo site (data URL) ou arquivos da pasta img/ do projeto.
  function validarImagem(valor, campo) {
    if (!valor) { return ''; }
    if (typeof valor === 'string' &&
        (/^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(valor) ||
         /^img\/[A-Za-z0-9_-]+\.(jpe?g|png|webp|gif)$/i.test(valor))) {
      return valor;
    }
    throw erroValidacao(campo || 'imagem', 'Imagem inválida.');
  }

  /* ---------------------------------------------------------------- obras */

  function obras() {
    return ler(CHAVES.obras, []);
  }

  function obra(id) {
    var lista = obras();
    for (var i = 0; i < lista.length; i++) {
      if (lista[i].id === id) { return lista[i]; }
    }
    return null;
  }

  function vizinhas(id) {
    var lista = obras();
    for (var i = 0; i < lista.length; i++) {
      if (lista[i].id === id) {
        return { anterior: lista[i - 1] || null, proxima: lista[i + 1] || null, posicao: i + 1, total: lista.length };
      }
    }
    return { anterior: null, proxima: null, posicao: 0, total: lista.length };
  }

  function categorias() {
    return ['Ilustração', 'Retrato', 'Fan art', 'Conceito', 'Estudo', 'Outro'];
  }

  function normalizarTags(entrada) {
    var lista = Array.isArray(entrada) ? entrada : String(entrada || '').split(',');
    var vistos = {};
    var saida = [];
    lista.forEach(function (t) {
      var tag = limparTexto(t, 24).toLowerCase().replace(/^#/, '');
      if (tag && !vistos[tag] && saida.length < LIMITES.tags) {
        vistos[tag] = true;
        saida.push(tag);
      }
    });
    return saida;
  }

  // Retorna {tipo:'youtube'|'tiktok'|'vimeo'|'arquivo', id|url, vertical} ou null se o link não for aceito.
  function dadosVideo(url) {
    if (!url) { return null; }
    var m;
    if ((m = url.match(/^https?:\/\/(?:www\.|m\.)?youtube\.com\/shorts\/([A-Za-z0-9_-]{11})/i))) {
      return { tipo: 'youtube', id: m[1], vertical: true };
    }
    if ((m = url.match(/^https?:\/\/(?:www\.|m\.)?youtube\.com\/watch\?(?:[^#]*&)?v=([A-Za-z0-9_-]{11})/i)) ||
        (m = url.match(/^https?:\/\/youtu\.be\/([A-Za-z0-9_-]{11})/i)) ||
        (m = url.match(/^https?:\/\/(?:www\.|m\.)?youtube\.com\/(?:embed|live)\/([A-Za-z0-9_-]{11})/i))) {
      return { tipo: 'youtube', id: m[1] };
    }
    // TikTok: precisa do link completo, com o número do vídeo (tiktok.com/@usuario/video/123...)
    if ((m = url.match(/^https?:\/\/(?:www\.|m\.)?tiktok\.com\/@[A-Za-z0-9_.-]+\/video\/(\d{8,25})/i)) ||
        (m = url.match(/^https?:\/\/(?:www\.)?tiktok\.com\/(?:embed\/v2|player\/v1)\/(\d{8,25})/i))) {
      return { tipo: 'tiktok', id: m[1], vertical: true };
    }
    if ((m = url.match(/^https?:\/\/(?:www\.)?vimeo\.com\/(\d{6,12})/i))) {
      return { tipo: 'vimeo', id: m[1] };
    }
    if (/^https?:\/\/[^\s?#]+\.(mp4|webm|ogg)(\?[^\s]*)?$/i.test(url)) {
      return { tipo: 'arquivo', url: url };
    }
    return null;
  }

  // Links curtos do TikTok (vm.tiktok.com/..., tiktok.com/t/...) não trazem o número do vídeo.
  function ehLinkCurtoTikTok(url) {
    return /^https?:\/\/(?:vm|vt)\.tiktok\.com\//i.test(url || '') ||
      /^https?:\/\/(?:www\.)?tiktok\.com\/t\//i.test(url || '');
  }

  function mensagemLinkVideo(url) {
    if (ehLinkCurtoTikTok(url)) {
      return 'Esse é o link curto do TikTok. Abra o vídeo no navegador e copie o endereço completo, no formato tiktok.com/@usuario/video/123...';
    }
    return 'Esse link não foi reconhecido. Use o endereço de um vídeo do YouTube ou do TikTok.';
  }

  function salvarObra(dados) {
    exigirDono();
    var titulo = limparTexto(dados.titulo, LIMITES.titulo);
    if (titulo.length < 2) { throw erroValidacao('titulo', 'Dê um título para a obra.'); }
    if (categorias().indexOf(dados.categoria) === -1) { throw erroValidacao('categoria', 'Escolha uma categoria.'); }
    var video = limparTexto(dados.video, 300);
    if (video && !dadosVideo(video)) {
      throw erroValidacao('video', mensagemLinkVideo(video));
    }
    var etapas = (dados.etapas || []).slice(0, LIMITES.etapas).map(function (e) { return validarImagem(e, 'etapas'); }).filter(Boolean);

    var lista = obras();
    var posicao = -1;
    if (dados.id) {
      for (var i = 0; i < lista.length; i++) {
        if (lista[i].id === dados.id) { posicao = i; break; }
      }
      if (posicao === -1) { throw new Error('Obra não encontrada.'); }
    }
    var existente = posicao >= 0 ? lista[posicao] : null;

    var imagem = validarImagem(dados.imagem || (existente && existente.imagem), 'imagem');
    if (!imagem) { throw erroValidacao('imagem', 'Escolha a imagem da obra.'); }

    var registro = {
      id: existente ? existente.id : novoId('o_'),
      titulo: titulo,
      categoria: dados.categoria,
      descricao: limparMultilinha(dados.descricao, LIMITES.descricao),
      ferramentas: limparTexto(dados.ferramentas, 100),
      tags: normalizarTags(dados.tags),
      imagem: imagem,
      w: Number(dados.w || (existente && existente.w)) || 0,
      h: Number(dados.h || (existente && existente.h)) || 0,
      alt: limparTexto(dados.alt, 200) || titulo,
      video: video,
      etapas: etapas,
      criadoEm: existente ? existente.criadoEm : agora()
    };

    if (existente) { lista[posicao] = registro; } else { lista.unshift(registro); } // novas aparecem primeiro
    gravar(CHAVES.obras, lista);
    marcarModificado();
    return registro;
  }

  function excluirObra(id) {
    exigirDono();
    var lista = obras();
    var restante = lista.filter(function (o) { return o.id !== id; });
    if (restante.length === lista.length) { throw new Error('Obra não encontrada.'); }
    gravar(CHAVES.obras, restante);
    marcarModificado();
    return true;
  }

  // Muda a ordem da obra na galeria (direcao: -1 sobe, +1 desce).
  function moverObra(id, direcao) {
    exigirDono();
    var lista = obras();
    for (var i = 0; i < lista.length; i++) {
      if (lista[i].id === id) {
        var j = i + direcao;
        if (j < 0 || j >= lista.length) { return false; }
        var tmp = lista[i]; lista[i] = lista[j]; lista[j] = tmp;
        gravar(CHAVES.obras, lista);
        marcarModificado();
        return true;
      }
    }
    return false;
  }

  /* ---------------------------------------------------------------- pedidos de comissão */

  function pedidos() {
    return ler(CHAVES.pedidos, []).slice().sort(function (a, b) { return b.criadoEm - a.criadoEm; });
  }

  function validarPedido(dados) {
    var p = {
      nome: limparTexto(dados.nome, LIMITES.nome),
      email: limparTexto(dados.email, 120).toLowerCase(),
      tipo: limparTexto(dados.tipo, 60) || 'Contato',
      referencia: limparTexto(dados.referencia, 120),
      texto: limparMultilinha(dados.texto, LIMITES.mensagem)
    };
    var erros = {};
    if (p.nome.length < 2) { erros.nome = 'Informe seu nome.'; }
    if (!V.email(p.email)) { erros.email = 'Informe um e-mail válido, para o artista poder responder.'; }
    if (p.texto.length < 10) { erros.texto = 'Descreva o pedido (mínimo 10 caracteres).'; }
    return { pedido: p, erros: erros };
  }

  // Guarda o pedido (o artista vê no Painel → Pedidos) e devolve o registro salvo.
  function registrarPedido(dados) {
    var v = validarPedido(dados);
    var campos = Object.keys(v.erros);
    if (campos.length) { throw erroValidacao(campos[0], v.erros[campos[0]]); }
    var p = v.pedido;
    p.id = novoId('p_');
    p.criadoEm = agora();
    p.lido = false;
    p.enviadoEmail = false;
    var lista = ler(CHAVES.pedidos, []);
    lista.push(p);
    try {
      gravar(CHAVES.pedidos, lista);
    } catch (e) {
      // sem espaço: o pedido ainda pode ser enviado por e-mail
    }
    return p;
  }

  function atualizarPedido(id, campos) {
    var lista = ler(CHAVES.pedidos, []);
    lista.forEach(function (p) {
      if (p.id === id) {
        if (campos.lido !== undefined) { p.lido = !!campos.lido; }
        if (campos.enviadoEmail !== undefined) { p.enviadoEmail = !!campos.enviadoEmail; }
      }
    });
    gravar(CHAVES.pedidos, lista);
  }

  function marcarPedidoLido(id) {
    exigirDono();
    atualizarPedido(id, { lido: true });
  }

  function excluirPedido(id) {
    exigirDono();
    gravar(CHAVES.pedidos, ler(CHAVES.pedidos, []).filter(function (p) { return p.id !== id; }));
  }

  function pedidosNaoLidos() {
    return ler(CHAVES.pedidos, []).filter(function (p) { return !p.lido; }).length;
  }

  function assuntoDoPedido(p) {
    return (p.tipo === 'Contato' ? 'Contato pelo portfólio' : 'Pedido de comissão: ' + p.tipo) + ' — ' + p.nome;
  }

  function corpoDoPedido(p) {
    var linhas = [
      'Nome: ' + p.nome,
      'E-mail: ' + p.email,
      'Tipo de pedido: ' + p.tipo
    ];
    if (p.referencia) { linhas.push('Obra de referência: ' + p.referencia); }
    linhas.push('', p.texto);
    return linhas.join('\n');
  }

  // Link "mailto:" com o pedido pronto — plano B quando o envio automático não é possível.
  function linkMailto(p) {
    var a = lerArtista();
    if (!a) { return ''; }
    return 'mailto:' + a.email +
      '?subject=' + encodeURIComponent(assuntoDoPedido(p)) +
      '&body=' + encodeURIComponent(corpoDoPedido(p));
  }

  function linkResposta(p) {
    return 'mailto:' + p.email + '?subject=' + encodeURIComponent('Re: ' + assuntoDoPedido(p));
  }

  /*
   * Envia o pedido para o e-mail do artista pelo FormSubmit.
   * Resolve sempre (nunca rejeita) com { enviado: true|false, motivo, mensagem }.
   *   motivo: 'desativado' | 'arquivo-local' | 'ativacao' | 'servico' | 'rede'
   */
  function enviarPorEmail(p) {
    var a = lerArtista();
    if (!a) { return Promise.resolve({ enviado: false, motivo: 'servico' }); }
    if (!a.envioEmail) { return Promise.resolve({ enviado: false, motivo: 'desativado' }); }
    if (global.location.protocol === 'file:') {
      // O FormSubmit só aceita formulários abertos por um endereço http(s), não por arquivo.
      return Promise.resolve({ enviado: false, motivo: 'arquivo-local' });
    }
    if (!global.fetch || !V.email(a.email)) { return Promise.resolve({ enviado: false, motivo: 'servico' }); }

    var corpo = {
      name: p.nome,
      email: p.email,
      'Tipo de pedido': p.tipo,
      'Obra de referência': p.referencia || '—',
      Mensagem: p.texto,
      _subject: assuntoDoPedido(p),
      _replyto: p.email,
      _template: 'table',
      _captcha: 'false'
    };

    var controle = global.AbortController ? new global.AbortController() : null;
    var relogio = controle ? global.setTimeout(function () { controle.abort(); }, 15000) : null;

    return global.fetch('https://formsubmit.co/ajax/' + a.email, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify(corpo),
      signal: controle ? controle.signal : undefined
    }).then(function (r) {
      return r.json();
    }).then(function (d) {
      var ok = !!d && (d.success === true || d.success === 'true');
      var mensagem = d && d.message ? String(d.message) : '';
      if (ok && p.id) { try { atualizarPedido(p.id, { enviadoEmail: true }); } catch (e) { /* ignora */ } }
      return {
        enviado: ok,
        motivo: ok ? '' : (/activat/i.test(mensagem) ? 'ativacao' : 'servico'),
        mensagem: mensagem
      };
    }).catch(function () {
      return { enviado: false, motivo: 'rede' };
    }).then(function (res) {
      if (relogio) { global.clearTimeout(relogio); }
      return res;
    });
  }

  /* ---------------------------------------------------------------- exportar para publicar */

  /*
   * Gera o texto de um novo js/dados-base.js com tudo o que está neste navegador
   * (perfil, imagens, obras, tipos de comissão). Os pedidos NÃO entram (são particulares).
   * Pede a senha para gerar a credencial: ela é salva só como hash SHA-256 com sal,
   * que funciona em qualquer endereço (http ou https). No primeiro login vira PBKDF2.
   */
  function exportarBase(senha) {
    var a;
    try { a = exigirDono(); } catch (e) { return Promise.reject(e); }
    return calcularHash(senha || '', a.sal, a.algoritmo).then(function (hash) {
      if (hash !== a.hash) { throw erroValidacao('senhaExportar', 'Senha incorreta.'); }
      var sal = gerarSal();
      return calcularHash(senha, sal, 'sha256').then(function (hashPortatil) {
        var artista = copiar(a);
        ['id', 'sal', 'algoritmo', 'hash', 'criadoEm'].forEach(function (k) { delete artista[k]; });
        artista.credencial = { sal: sal, algoritmo: 'sha256', hash: hashPortatil };
        var versao = agora();
        var dados = { versao: String(versao), artista: artista, obras: obras() };
        var quando = new Date(versao).toLocaleString('pt-BR');
        var texto = [
          '/*',
          ' * dados-base.js — conteúdo publicado do portfólio.',
          ' * Gerado pelo Painel do artista (Conta → Exportar para publicar) em ' + quando + '.',
          ' *',
          ' * Quando alguém abre o site, estes dados são copiados para o navegador da pessoa.',
          ' * Para atualizar o site publicado: edite pelo Painel, exporte de novo e substitua este arquivo.',
          ' *',
          ' * Login do Painel: o e-mail do campo "email" abaixo e a senha da conta no momento da exportação.',
          ' * (A senha não fica escrita aqui: só o hash dela, que não dá para reverter.)',
          ' * As imagens enviadas pelo Painel ficam dentro deste arquivo, como texto (data URL).',
          ' */',
          '(function (global) {',
          "  'use strict';",
          '',
          '  global.ARTE_BASE = ' + JSON.stringify(dados, null, 2).replace(/\n/g, '\n  ') + ';',
          '})(window);',
          ''
        ].join('\n');
        return { texto: texto, versao: versao, obras: dados.obras.length, bytes: texto.length };
      });
    });
  }

  /* ---------------------------------------------------------------- imagens (upload) */

  // Lê um arquivo de imagem, reduz o tamanho e devolve um data URL JPEG.
  // Reduzir é necessário porque o localStorage tem só ~5 MB.
  function processarImagem(arquivo, opcoes) {
    var op = opcoes || {};
    var maxLado = op.maxLado || 1600;
    var qualidade = op.qualidade || 0.82;
    var quadrado = !!op.quadrado;

    return new Promise(function (resolve, reject) {
      if (!arquivo) { return reject(new Error('Nenhum arquivo selecionado.')); }
      if (!/^image\/(jpeg|png|webp|gif)$/.test(arquivo.type)) {
        return reject(new Error('Formato não aceito. Use JPG, PNG, WEBP ou GIF.'));
      }
      if (arquivo.size > LIMITES.arquivoMB * 1024 * 1024) {
        return reject(new Error('Arquivo muito grande (máximo ' + LIMITES.arquivoMB + ' MB).'));
      }
      var url = global.URL.createObjectURL(arquivo);
      var img = new global.Image();
      img.onload = function () {
        global.URL.revokeObjectURL(url);
        var sw = img.naturalWidth, sh = img.naturalHeight;
        if (!sw || !sh) { return reject(new Error('Não foi possível ler a imagem.')); }
        var sx = 0, sy = 0, cw = sw, ch = sh;
        if (quadrado) {
          var lado = Math.min(sw, sh);
          sx = Math.floor((sw - lado) / 2);
          sy = Math.floor((sh - lado) / 2);
          cw = lado; ch = lado;
        }
        var escala = Math.min(1, maxLado / Math.max(cw, ch));
        var w = Math.max(1, Math.round(cw * escala));
        var h = Math.max(1, Math.round(ch * escala));
        var canvas = global.document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        var ctx = canvas.getContext('2d');
        ctx.fillStyle = '#ffffff'; // JPEG não tem transparência
        ctx.fillRect(0, 0, w, h);
        ctx.drawImage(img, sx, sy, cw, ch, 0, 0, w, h);
        resolve({ dataUrl: canvas.toDataURL('image/jpeg', qualidade), w: w, h: h });
      };
      img.onerror = function () {
        global.URL.revokeObjectURL(url);
        reject(new Error('Não foi possível abrir a imagem. O arquivo pode estar corrompido.'));
      };
      img.src = url;
    });
  }

  function usoDoArmazenamento() {
    var total = 0;
    try {
      Object.keys(CHAVES).forEach(function (k) {
        var v = global.localStorage.getItem(CHAVES[k]);
        if (v) { total += v.length; }
      });
    } catch (e) { /* ignora */ }
    return { usado: total, limite: LIMITES.armazenamentoChars, fracao: Math.min(1, total / LIMITES.armazenamentoChars) };
  }

  /* ---------------------------------------------------------------- exporta */

  garantirDados();

  global.Arte = global.Arte || {};
  global.Arte.Store = {
    LIMITES: LIMITES,
    validar: V,
    sha256Hex: sha256Hex,
    // artista e conta
    temArtista: temArtista,
    artista: artistaPublico,
    usuarioAtual: usuarioAtual,
    cadastrar: cadastrar,
    entrar: entrar,
    sair: encerrarSessao,
    atualizarPerfil: atualizarPerfil,
    atualizarComissoes: atualizarComissoes,
    alterarSenha: alterarSenha,
    restaurarExemplo: restaurarExemplo,
    exportarBase: exportarBase,
    apagarTudo: apagarTudo,
    // obras
    obras: obras,
    obra: obra,
    vizinhas: vizinhas,
    categorias: categorias,
    dadosVideo: dadosVideo,
    mensagemLinkVideo: mensagemLinkVideo,
    salvarObra: salvarObra,
    excluirObra: excluirObra,
    moverObra: moverObra,
    // pedidos
    pedidos: pedidos,
    validarPedido: validarPedido,
    registrarPedido: registrarPedido,
    enviarPorEmail: enviarPorEmail,
    linkMailto: linkMailto,
    linkResposta: linkResposta,
    marcarPedidoLido: marcarPedidoLido,
    excluirPedido: excluirPedido,
    pedidosNaoLidos: pedidosNaoLidos,
    // imagens e espaço
    processarImagem: processarImagem,
    usoDoArmazenamento: usoDoArmazenamento
  };
})(window);
