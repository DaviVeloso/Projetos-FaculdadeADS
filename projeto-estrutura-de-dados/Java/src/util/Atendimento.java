package util;

import estruturas.FilaSenhas;
import estruturas.ListaSenhas;
import estruturas.PilhaSenhas;
import modelos.Senha;
import modelos.StatusSenha;
import modelos.TipoSenha;

/**
 * Parte da N2: junta TODAS as estruturas em um fluxo de atendimento.
 *
 *  - Array   (GerenciadorSenhas): registro geral de todas as senhas emitidas;
 *  - Fila    (FilaSenhas): duas filas FIFO, uma normal e uma prioritária (quem espera);
 *  - Lista   (ListaSenhas): histórico das senhas já atendidas;
 *  - Pilha   (PilhaSenhas): últimas senhas chamadas (a do topo é a chamada mais recente).
 */
public class Atendimento {
    private GerenciadorSenhas registro = new GerenciadorSenhas();
    private FilaSenhas filaNormal = new FilaSenhas();
    private FilaSenhas filaPrioritaria = new FilaSenhas();
    private ListaSenhas atendidas = new ListaSenhas();
    private PilhaSenhas ultimasChamadas = new PilhaSenhas(50);

    // Emite a senha (array) e já coloca na fila do tipo dela.
    public Senha emitir(TipoSenha tipo) {
        Senha senha = registro.emitir(tipo);
        if (senha != null) {
            filaDoTipo(tipo).enfileirar(senha);
        }
        return senha;
    }

    // Chama a próxima: prioritárias primeiro; se não houver, a primeira normal.
    public Senha chamarProxima() {
        Senha senha = proximaValida(filaPrioritaria);
        if (senha == null) {
            senha = proximaValida(filaNormal);
        }
        if (senha != null) {
            senha.setStatus(StatusSenha.EM_ATENDIMENTO);
            ultimasChamadas.empilhar(senha);
        }
        return senha;
    }

    // Finaliza uma senha que está EM_ATENDIMENTO e guarda no histórico (lista).
    public boolean finalizar(int numero) {
        Senha senha = registro.buscarPorNumero(numero);
        if (senha == null || senha.getStatus() != StatusSenha.EM_ATENDIMENTO) {
            return false;
        }
        senha.setStatus(StatusSenha.ATENDIDA);
        atendidas.inserir(senha);
        return true;
    }

    // Cancela uma senha que ainda está AGUARDANDO. Ela continua na fila, mas será ignorada na chamada.
    public boolean cancelar(int numero) {
        Senha senha = registro.buscarPorNumero(numero);
        if (senha == null || senha.getStatus() != StatusSenha.AGUARDANDO) {
            return false;
        }
        senha.setStatus(StatusSenha.CANCELADA);
        return true;
    }

    // Desfaz a última chamada (pilha): só vale se a senha do topo ainda estiver EM_ATENDIMENTO.
    // A senha volta a AGUARDANDO e entra no FIM da fila do tipo dela.
    public Senha desfazerUltimaChamada() {
        Senha topo = ultimasChamadas.consultarTopo();
        if (topo == null || topo.getStatus() != StatusSenha.EM_ATENDIMENTO) {
            return null;
        }
        ultimasChamadas.desempilhar();
        topo.setStatus(StatusSenha.AGUARDANDO);
        filaDoTipo(topo.getTipo()).enfileirar(topo);
        return topo;
    }

    // ---------- consultas ----------

    public void listarTodas() {
        registro.listarTodas();
    }

    public void listarOrdenadas() {
        registro.listarOrdenadas();
    }

    public Senha buscarPorNumero(int numero) {
        return registro.buscarPorNumero(numero);
    }

    public void mostrarFilas() {
        System.out.println("--- Fila PRIORITÁRIA (" + filaPrioritaria.tamanho() + ") ---");
        filaPrioritaria.listar();
        System.out.println("--- Fila NORMAL (" + filaNormal.tamanho() + ") ---");
        filaNormal.listar();
    }

    public void mostrarUltimasChamadas() {
        System.out.println("--- Últimas chamadas (topo = mais recente) ---");
        ultimasChamadas.listar();
    }

    public void mostrarHistorico() {
        System.out.println("--- Histórico de atendidas (" + atendidas.tamanho() + ") ---");
        atendidas.listar();
    }

    // Busca recursiva no histórico.
    public Senha buscarNoHistorico(int numero) {
        return atendidas.buscarRecursivo(numero);
    }

    public boolean removerDoHistorico(int numero) {
        return atendidas.remover(numero);
    }

    // Contagem recursiva no histórico.
    public int contarAtendidasPorTipo(TipoSenha tipo) {
        return atendidas.contarPorTipo(tipo);
    }

    // ---------- métodos auxiliares (modularização) ----------

    private FilaSenhas filaDoTipo(TipoSenha tipo) {
        if (tipo == TipoSenha.PRIORITARIA) {
            return filaPrioritaria;
        }
        return filaNormal;
    }

    // Tira da fila a próxima senha que NÃO foi cancelada (descarta as canceladas pelo caminho).
    private Senha proximaValida(FilaSenhas fila) {
        Senha senha = fila.desenfileirar();
        while (senha != null && senha.getStatus() == StatusSenha.CANCELADA) {
            senha = fila.desenfileirar();
        }
        return senha;
    }
}
