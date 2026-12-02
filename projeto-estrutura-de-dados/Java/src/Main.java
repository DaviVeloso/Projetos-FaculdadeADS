import java.util.Scanner;
import modelos.Senha;
import modelos.TipoSenha;
import util.Atendimento;

/**
 * Menu de console do Sistema de Senhas de Atendimento (N1 + N2).
 */
public class Main {

    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        Atendimento atendimento = new Atendimento();
        int opcao;

        do {
            exibirMenu();
            opcao = lerInteiro(sc, "Opção: ");

            switch (opcao) {
                case 1:
                    opcaoEmitir(sc, atendimento);
                    break;
                case 2:
                    opcaoChamarProxima(atendimento);
                    break;
                case 3:
                    opcaoFinalizar(sc, atendimento);
                    break;
                case 4:
                    opcaoCancelar(sc, atendimento);
                    break;
                case 5:
                    opcaoDesfazerChamada(atendimento);
                    break;
                case 6:
                    atendimento.listarTodas();
                    break;
                case 7:
                    atendimento.listarOrdenadas();
                    break;
                case 8:
                    opcaoBuscar(sc, atendimento);
                    break;
                case 9:
                    atendimento.mostrarFilas();
                    break;
                case 10:
                    atendimento.mostrarUltimasChamadas();
                    break;
                case 11:
                    atendimento.mostrarHistorico();
                    break;
                case 12:
                    opcaoBuscarHistorico(sc, atendimento);
                    break;
                case 13:
                    opcaoRemoverHistorico(sc, atendimento);
                    break;
                case 14:
                    opcaoContarAtendidas(sc, atendimento);
                    break;
                case 0:
                    System.out.println("Encerrando...");
                    break;
                default:
                    System.out.println("Opção inválida.");
            }
        } while (opcao != 0);

        sc.close();
    }

    // ---------- menu ----------

    private static void exibirMenu() {
        System.out.println("\n=== SISTEMA DE SENHAS DE ATENDIMENTO ===");
        System.out.println("-- Atendimento --");
        System.out.println(" 1 - Emitir senha");
        System.out.println(" 2 - Chamar próxima (prioritárias primeiro)");
        System.out.println(" 3 - Finalizar atendimento");
        System.out.println(" 4 - Cancelar senha");
        System.out.println(" 5 - Desfazer última chamada (pilha)");
        System.out.println("-- Registro geral (array) --");
        System.out.println(" 6 - Listar todas");
        System.out.println(" 7 - Listar ordenadas (prioritárias primeiro)");
        System.out.println(" 8 - Buscar por número");
        System.out.println("-- Estruturas --");
        System.out.println(" 9 - Ver filas (normal e prioritária)");
        System.out.println("10 - Ver últimas chamadas (pilha)");
        System.out.println("11 - Ver histórico de atendidas (lista)");
        System.out.println("12 - Buscar no histórico (recursivo)");
        System.out.println("13 - Remover do histórico");
        System.out.println("14 - Contar atendidas por tipo (recursivo)");
        System.out.println(" 0 - Sair");
    }

    // ---------- uma opção por método ----------

    private static void opcaoEmitir(Scanner sc, Atendimento atendimento) {
        TipoSenha tipo = lerTipo(sc);
        Senha nova = atendimento.emitir(tipo);
        if (nova != null) {
            System.out.println("Senha emitida: " + nova.getNumero() + " (" + nova.getTipo() + ")");
        } else {
            System.out.println("Não foi possível emitir: limite de senhas atingido.");
        }
    }

    private static void opcaoChamarProxima(Atendimento atendimento) {
        Senha chamada = atendimento.chamarProxima();
        if (chamada != null) {
            System.out.println("Chamando: " + chamada);
        } else {
            System.out.println("Ninguém aguardando.");
        }
    }

    private static void opcaoFinalizar(Scanner sc, Atendimento atendimento) {
        int numero = lerInteiro(sc, "Número da senha: ");
        if (atendimento.finalizar(numero)) {
            System.out.println("Atendimento finalizado.");
        } else {
            System.out.println("Não foi possível finalizar (a senha não existe ou não está em atendimento).");
        }
    }

    private static void opcaoCancelar(Scanner sc, Atendimento atendimento) {
        int numero = lerInteiro(sc, "Número da senha: ");
        if (atendimento.cancelar(numero)) {
            System.out.println("Senha cancelada.");
        } else {
            System.out.println("Não foi possível cancelar (a senha não existe ou não está aguardando).");
        }
    }

    private static void opcaoDesfazerChamada(Atendimento atendimento) {
        Senha desfeita = atendimento.desfazerUltimaChamada();
        if (desfeita != null) {
            System.out.println("Chamada desfeita; voltou para a fila: " + desfeita);
        } else {
            System.out.println("Nada para desfazer (a última chamada precisa estar em atendimento).");
        }
    }

    private static void opcaoBuscar(Scanner sc, Atendimento atendimento) {
        int numero = lerInteiro(sc, "Número da senha: ");
        mostrarResultadoBusca(atendimento.buscarPorNumero(numero));
    }

    private static void opcaoBuscarHistorico(Scanner sc, Atendimento atendimento) {
        int numero = lerInteiro(sc, "Número da senha: ");
        mostrarResultadoBusca(atendimento.buscarNoHistorico(numero));
    }

    private static void opcaoRemoverHistorico(Scanner sc, Atendimento atendimento) {
        int numero = lerInteiro(sc, "Número da senha: ");
        if (atendimento.removerDoHistorico(numero)) {
            System.out.println("Removida do histórico.");
        } else {
            System.out.println("Senha não encontrada no histórico.");
        }
    }

    private static void opcaoContarAtendidas(Scanner sc, Atendimento atendimento) {
        TipoSenha tipo = lerTipo(sc);
        int total = atendimento.contarAtendidasPorTipo(tipo);
        System.out.println("Atendidas do tipo " + tipo + ": " + total);
    }

    // ---------- utilitários de entrada/saída ----------

    private static void mostrarResultadoBusca(Senha senha) {
        if (senha != null) {
            System.out.println("Senha encontrada: " + senha);
        } else {
            System.out.println("Senha não encontrada.");
        }
    }

    // Lê um inteiro sem quebrar se o usuário digitar letras: repete até receber um número.
    private static int lerInteiro(Scanner sc, String mensagem) {
        while (true) {
            System.out.print(mensagem);
            String linha = sc.nextLine().trim();
            try {
                return Integer.parseInt(linha);
            } catch (NumberFormatException e) {
                System.out.println("Digite apenas números.");
            }
        }
    }

    private static TipoSenha lerTipo(Scanner sc) {
        int t = lerInteiro(sc, "Tipo (1 = Normal, 2 = Prioritária): ");
        if (t == 2) {
            return TipoSenha.PRIORITARIA;
        }
        return TipoSenha.NORMAL;
    }
}
