package estruturas;

import modelos.Senha;

/**
 * Fila (FIFO) própria, implementada com nós encadeados.
 * O primeiro a entrar é o primeiro a sair.
 */
public class FilaSenhas {

    // Cada nó guarda uma senha e aponta para o próximo da fila.
    private static class No {
        Senha dado;
        No proximo;

        No(Senha dado) {
            this.dado = dado;
        }
    }

    private No inicio;   // quem sai primeiro
    private No fim;      // quem entrou por último
    private int tamanho;

    // Coloca a senha no fim da fila.
    public void enfileirar(Senha senha) {
        No novo = new No(senha);
        if (estaVazia()) {
            inicio = novo;
        } else {
            fim.proximo = novo;
        }
        fim = novo;
        tamanho++;
    }

    // Tira e devolve a senha do início. Devolve null se a fila estiver vazia.
    public Senha desenfileirar() {
        if (estaVazia()) {
            return null;
        }
        Senha senha = inicio.dado;
        inicio = inicio.proximo;
        if (inicio == null) {
            fim = null;   // a fila ficou vazia
        }
        tamanho--;
        return senha;
    }

    // Só olha o primeiro, sem tirar.
    public Senha primeiro() {
        if (estaVazia()) {
            return null;
        }
        return inicio.dado;
    }

    public boolean estaVazia() {
        return inicio == null;
    }

    public int tamanho() {
        return tamanho;
    }

    public void listar() {
        if (estaVazia()) {
            System.out.println("(fila vazia)");
            return;
        }
        No atual = inicio;
        while (atual != null) {
            System.out.println(atual.dado);
            atual = atual.proximo;
        }
    }
}
