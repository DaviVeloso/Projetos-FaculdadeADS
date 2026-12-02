package testes;

import estruturas.FilaSenhas;
import estruturas.ListaSenhas;
import estruturas.PilhaSenhas;
import modelos.Senha;
import modelos.StatusSenha;
import modelos.TipoSenha;
import util.Atendimento;
import util.GerenciadorSenhas;

/**
 * Testes básicos de cada estrutura, executados no console.
 * Cada linha mostra OK ou FALHOU.
 */
public class TesteEstruturas {
    private static int falhas = 0;

    public static void main(String[] args) {
        testarArray();
        testarPilha();
        testarFila();
        testarLista();
        testarRecursao();
        testarFluxoCompleto();

        System.out.println();
        if (falhas == 0) {
            System.out.println("TODOS OS TESTES PASSARAM.");
        } else {
            System.out.println(falhas + " TESTE(S) FALHARAM.");
        }
    }

    private static void verificar(String descricao, boolean condicao) {
        if (condicao) {
            System.out.println("[OK]     " + descricao);
        } else {
            System.out.println("[FALHOU] " + descricao);
            falhas++;
        }
    }

    private static void testarArray() {
        System.out.println("\n== Array (GerenciadorSenhas) ==");
        GerenciadorSenhas g = new GerenciadorSenhas();
        Senha a = g.emitir(TipoSenha.NORMAL);
        Senha b = g.emitir(TipoSenha.PRIORITARIA);
        verificar("emitir numera em sequência (1 e 2)", a.getNumero() == 1 && b.getNumero() == 2);
        verificar("senha nasce AGUARDANDO", a.getStatus() == StatusSenha.AGUARDANDO);
        verificar("buscar senha existente", g.buscarPorNumero(2) == b);
        verificar("buscar senha inexistente devolve null", g.buscarPorNumero(99) == null);

        GerenciadorSenhas cheio = new GerenciadorSenhas();
        for (int i = 0; i < 100; i++) {
            cheio.emitir(TipoSenha.NORMAL);
        }
        verificar("array cheio devolve null ao emitir", cheio.emitir(TipoSenha.NORMAL) == null);
    }

    private static void testarPilha() {
        System.out.println("\n== Pilha (LIFO) ==");
        PilhaSenhas p = new PilhaSenhas(2);
        Senha s1 = new Senha(1, TipoSenha.NORMAL);
        Senha s2 = new Senha(2, TipoSenha.NORMAL);
        Senha s3 = new Senha(3, TipoSenha.NORMAL);
        verificar("pilha nova está vazia", p.estaVazia());
        p.empilhar(s1);
        p.empilhar(s2);
        verificar("empilhar em pilha cheia devolve false", !p.empilhar(s3));
        verificar("consultar topo devolve a última empilhada", p.consultarTopo() == s2);
        verificar("desempilhar devolve s2 (LIFO)", p.desempilhar() == s2);
        verificar("desempilhar devolve s1", p.desempilhar() == s1);
        verificar("desempilhar em pilha vazia devolve null", p.desempilhar() == null);
    }

    private static void testarFila() {
        System.out.println("\n== Fila (FIFO) ==");
        FilaSenhas f = new FilaSenhas();
        Senha s1 = new Senha(1, TipoSenha.NORMAL);
        Senha s2 = new Senha(2, TipoSenha.NORMAL);
        verificar("fila nova está vazia", f.estaVazia());
        f.enfileirar(s1);
        f.enfileirar(s2);
        verificar("tamanho é 2", f.tamanho() == 2);
        verificar("primeiro devolve s1 sem tirar", f.primeiro() == s1 && f.tamanho() == 2);
        verificar("desenfileirar devolve s1 (FIFO)", f.desenfileirar() == s1);
        verificar("desenfileirar devolve s2", f.desenfileirar() == s2);
        verificar("fila esvaziada", f.estaVazia());
        verificar("desenfileirar em fila vazia devolve null", f.desenfileirar() == null);
        f.enfileirar(s1);
        verificar("fila reutilizável depois de esvaziar", f.desenfileirar() == s1);
    }

    private static void testarLista() {
        System.out.println("\n== Lista encadeada ==");
        ListaSenhas l = new ListaSenhas();
        Senha s1 = new Senha(1, TipoSenha.NORMAL);
        Senha s2 = new Senha(2, TipoSenha.PRIORITARIA);
        Senha s3 = new Senha(3, TipoSenha.NORMAL);
        l.inserir(s1);
        l.inserir(s2);
        l.inserir(s3);
        verificar("tamanho é 3 após 3 inserções", l.tamanho() == 3);
        verificar("buscar no meio", l.buscar(2) == s2);
        verificar("buscar inexistente devolve null", l.buscar(9) == null);
        verificar("remover do meio", l.remover(2) && l.buscar(2) == null && l.tamanho() == 2);
        verificar("remover o primeiro", l.remover(1) && l.buscar(1) == null);
        verificar("remover o último", l.remover(3) && l.tamanho() == 0);
        verificar("remover inexistente devolve false", !l.remover(7));
    }

    private static void testarRecursao() {
        System.out.println("\n== Recursividade (lista) ==");
        ListaSenhas l = new ListaSenhas();
        l.inserir(new Senha(1, TipoSenha.NORMAL));
        l.inserir(new Senha(2, TipoSenha.PRIORITARIA));
        l.inserir(new Senha(3, TipoSenha.NORMAL));
        verificar("contar NORMAL = 2", l.contarPorTipo(TipoSenha.NORMAL) == 2);
        verificar("contar PRIORITARIA = 1", l.contarPorTipo(TipoSenha.PRIORITARIA) == 1);
        verificar("contar em lista vazia = 0", new ListaSenhas().contarPorTipo(TipoSenha.NORMAL) == 0);
        verificar("busca recursiva acha o número 3", l.buscarRecursivo(3) != null);
        verificar("busca recursiva inexistente devolve null", l.buscarRecursivo(8) == null);
    }

    private static void testarFluxoCompleto() {
        System.out.println("\n== Fluxo completo (Atendimento) ==");
        Atendimento at = new Atendimento();
        Senha n1 = at.emitir(TipoSenha.NORMAL);       // 1
        Senha p2 = at.emitir(TipoSenha.PRIORITARIA);  // 2
        Senha n3 = at.emitir(TipoSenha.NORMAL);       // 3
        Senha p4 = at.emitir(TipoSenha.PRIORITARIA);  // 4

        verificar("1ª chamada: prioritária mais antiga (2)", at.chamarProxima() == p2);
        verificar("2ª chamada: outra prioritária (4)", at.chamarProxima() == p4);
        verificar("3ª chamada: normal mais antiga (1)", at.chamarProxima() == n1);
        verificar("chamada marca EM_ATENDIMENTO", n1.getStatus() == StatusSenha.EM_ATENDIMENTO);

        verificar("desfazer última chamada devolve a senha 1", at.desfazerUltimaChamada() == n1);
        verificar("senha desfeita volta a AGUARDANDO", n1.getStatus() == StatusSenha.AGUARDANDO);

        verificar("cancelar senha aguardando (3)", at.cancelar(3));
        verificar("não cancela senha em atendimento (2)", !at.cancelar(2));
        verificar("próxima chamada ignora a cancelada e pega a 1", at.chamarProxima() == n1);
        verificar("sem ninguém aguardando devolve null", at.chamarProxima() == null);
        verificar("senha cancelada continua CANCELADA", n3.getStatus() == StatusSenha.CANCELADA);

        verificar("finalizar senha em atendimento (2)", at.finalizar(2));
        verificar("finalizar de novo falha", !at.finalizar(2));
        verificar("finalizar senha inexistente falha", !at.finalizar(99));
        at.finalizar(4);
        verificar("histórico acha a senha 2 (recursivo)", at.buscarNoHistorico(2) == p2);
        verificar("atendidas PRIORITARIA = 2", at.contarAtendidasPorTipo(TipoSenha.PRIORITARIA) == 2);
        verificar("remover do histórico", at.removerDoHistorico(2) && at.buscarNoHistorico(2) == null);
    }
}
