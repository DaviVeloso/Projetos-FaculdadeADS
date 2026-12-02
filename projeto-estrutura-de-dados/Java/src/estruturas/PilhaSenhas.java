package estruturas;

import modelos.Senha;

/**
 * Pilha (LIFO) própria, implementada com array de tamanho fixo.
 * O último a entrar é o primeiro a sair.
 */
public class PilhaSenhas {
    private Senha[] itens;
    private int quantidade;

    public PilhaSenhas(int capacidade) {
        itens = new Senha[capacidade];
        quantidade = 0;
    }

    // Coloca a senha no topo. Devolve false se a pilha estiver cheia.
    public boolean empilhar(Senha senha) {
        if (quantidade == itens.length) {
            return false;
        }
        itens[quantidade] = senha;
        quantidade++;
        return true;
    }

    // Tira e devolve a senha do topo. Devolve null se a pilha estiver vazia.
    public Senha desempilhar() {
        if (estaVazia()) {
            return null;
        }
        quantidade--;
        Senha topo = itens[quantidade];
        itens[quantidade] = null;   // solta a referência
        return topo;
    }

    // Só olha o topo, sem tirar.
    public Senha consultarTopo() {
        if (estaVazia()) {
            return null;
        }
        return itens[quantidade - 1];
    }

    public boolean estaVazia() {
        return quantidade == 0;
    }

    public int tamanho() {
        return quantidade;
    }

    // Lista do topo para a base.
    public void listar() {
        if (estaVazia()) {
            System.out.println("(pilha vazia)");
            return;
        }
        for (int i = quantidade - 1; i >= 0; i--) {
            System.out.println(itens[i]);
        }
    }
}
