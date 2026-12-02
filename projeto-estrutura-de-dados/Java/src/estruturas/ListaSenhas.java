package estruturas;

import modelos.Senha;
import modelos.TipoSenha;

/**
 * Lista encadeada simples própria, com inserção, remoção e busca.
 * Também tem dois métodos RECURSIVOS (contarPorTipo e buscarRecursivo).
 */
public class ListaSenhas {

    private static class No {
        Senha dado;
        No proximo;

        No(Senha dado) {
            this.dado = dado;
        }
    }

    private No inicio;
    private int tamanho;

    // Insere no fim da lista.
    public void inserir(Senha senha) {
        No novo = new No(senha);
        if (inicio == null) {
            inicio = novo;
        } else {
            No atual = inicio;
            while (atual.proximo != null) {
                atual = atual.proximo;
            }
            atual.proximo = novo;
        }
        tamanho++;
    }

    // Busca iterativa (com while). Devolve null se não achar.
    public Senha buscar(int numero) {
        No atual = inicio;
        while (atual != null) {
            if (atual.dado.getNumero() == numero) {
                return atual.dado;
            }
            atual = atual.proximo;
        }
        return null;
    }

    // Remove a senha de número informado. Devolve false se não existir.
    public boolean remover(int numero) {
        if (inicio == null) {
            return false;
        }
        // caso 1: é o primeiro nó
        if (inicio.dado.getNumero() == numero) {
            inicio = inicio.proximo;
            tamanho--;
            return true;
        }
        // caso 2: está no meio ou no fim; precisamos do nó ANTERIOR para "pular" o removido
        No anterior = inicio;
        while (anterior.proximo != null) {
            if (anterior.proximo.dado.getNumero() == numero) {
                anterior.proximo = anterior.proximo.proximo;
                tamanho--;
                return true;
            }
            anterior = anterior.proximo;
        }
        return false;
    }

    // ---------- RECURSIVIDADE ----------

    // Conta quantas senhas da lista são do tipo informado (método público que inicia a recursão).
    public int contarPorTipo(TipoSenha tipo) {
        return contarPorTipo(inicio, tipo);
    }

    private int contarPorTipo(No atual, TipoSenha tipo) {
        if (atual == null) {
            return 0;   // caso base: acabou a lista
        }
        int esteNo = 0;
        if (atual.dado.getTipo() == tipo) {
            esteNo = 1;
        }
        return esteNo + contarPorTipo(atual.proximo, tipo);   // chamada recursiva no resto da lista
    }

    // Busca recursiva pelo número. Devolve null se não achar.
    public Senha buscarRecursivo(int numero) {
        return buscarRecursivo(inicio, numero);
    }

    private Senha buscarRecursivo(No atual, int numero) {
        if (atual == null) {
            return null;   // caso base 1: chegou ao fim sem achar
        }
        if (atual.dado.getNumero() == numero) {
            return atual.dado;   // caso base 2: achou
        }
        return buscarRecursivo(atual.proximo, numero);
    }

    public int tamanho() {
        return tamanho;
    }

    public void listar() {
        if (inicio == null) {
            System.out.println("(lista vazia)");
            return;
        }
        No atual = inicio;
        while (atual != null) {
            System.out.println(atual.dado);
            atual = atual.proximo;
        }
    }
}
