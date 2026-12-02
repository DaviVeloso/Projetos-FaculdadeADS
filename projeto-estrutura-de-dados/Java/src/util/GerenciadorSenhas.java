package util;

import modelos.Senha;
import modelos.TipoSenha;

/**
 * Parte da N1: guarda TODAS as senhas emitidas em um ARRAY e oferece
 * criação, percurso, busca e ordenação simples.
 */
public class GerenciadorSenhas {
    private Senha[] senhas = new Senha[100];
    private int quantidade = 0;
    private int proximoNumero = 1;

    // Cria a senha e guarda no array. Devolve null se o array estiver cheio.
    public Senha emitir(TipoSenha tipo) {
        if (quantidade == senhas.length) {
            return null;
        }
        senhas[quantidade] = new Senha(proximoNumero, tipo);
        quantidade++;
        proximoNumero++;
        return senhas[quantidade - 1];
    }

    // Percurso: mostra todas as senhas na ordem de chegada.
    public void listarTodas() {
        if (quantidade == 0) {
            System.out.println("Nenhuma senha emitida.");
            return;
        }
        for (int i = 0; i < quantidade; i++) {
            System.out.println(senhas[i]);
        }
    }

    // Busca sequencial pelo número. Devolve null se não achar.
    public Senha buscarPorNumero(int numero) {
        for (int i = 0; i < quantidade; i++) {
            if (senhas[i].getNumero() == numero) {
                return senhas[i];
            }
        }
        return null;
    }

    // Ordenação simples (bubble sort) numa CÓPIA: prioritárias primeiro, depois por número.
    public void listarOrdenadas() {
        if (quantidade == 0) {
            System.out.println("Nenhuma senha emitida.");
            return;
        }

        // 1) copia para não perder a ordem de chegada do array original
        Senha[] copia = new Senha[quantidade];
        for (int i = 0; i < quantidade; i++) {
            copia[i] = senhas[i];
        }

        // 2) bubble sort: compara vizinhos e troca quando estão na ordem errada
        for (int i = 0; i < copia.length - 1; i++) {
            for (int j = 0; j < copia.length - 1 - i; j++) {
                if (deveVirDepois(copia[j], copia[j + 1])) {
                    Senha temp = copia[j];
                    copia[j] = copia[j + 1];
                    copia[j + 1] = temp;
                }
            }
        }

        // 3) imprime a cópia ordenada
        for (int i = 0; i < copia.length; i++) {
            System.out.println(copia[i]);
        }
    }

    // Devolve true se 'a' deve ficar DEPOIS de 'b' na lista ordenada.
    private boolean deveVirDepois(Senha a, Senha b) {
        boolean aPrioritaria = a.getTipo() == TipoSenha.PRIORITARIA;
        boolean bPrioritaria = b.getTipo() == TipoSenha.PRIORITARIA;

        if (aPrioritaria != bPrioritaria) {
            return !aPrioritaria;   // 'a' normal e 'b' prioritária: 'a' vai depois
        }
        return a.getNumero() > b.getNumero();   // mesmo tipo: ordem crescente de número
    }

    public int getQuantidade() {
        return quantidade;
    }
}
