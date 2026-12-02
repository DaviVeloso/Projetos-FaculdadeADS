package modelos;

/**
 * Tipo de dado estruturado do domínio: representa uma senha de atendimento.
 */
public class Senha {
    private int numero;
    private TipoSenha tipo;
    private StatusSenha status;

    // Toda senha nasce AGUARDANDO; quem decide o número é o gerenciador.
    public Senha(int numero, TipoSenha tipo) {
        this.numero = numero;
        this.tipo = tipo;
        this.status = StatusSenha.AGUARDANDO;
    }

    public int getNumero() {
        return numero;
    }

    public TipoSenha getTipo() {
        return tipo;
    }

    public StatusSenha getStatus() {
        return status;
    }

    // Único setter: o status muda durante o atendimento (o número e o tipo não).
    public void setStatus(StatusSenha status) {
        this.status = status;
    }

    @Override
    public String toString() {
        return "Senha " + numero + " | " + tipo + " | " + status;
    }
}
