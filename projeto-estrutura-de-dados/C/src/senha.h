#ifndef SENHA_H
#define SENHA_H

/* Tipos compartilhados pelos módulos em C (mesmo tema do projeto em Java: senhas de atendimento). */

typedef enum {
    NORMAL,
    PRIORITARIA
} TipoSenha;

typedef struct {
    int numero;
    TipoSenha tipo;
} Senha;

/* Texto do tipo da senha ("NORMAL" ou "PRIORITARIA"). */
const char *nome_tipo(TipoSenha tipo);

/* Demonstrações (cada uma está em um arquivo .c). */
void demo_ponteiros(void);
void demo_alocacao_dinamica(void);
void demo_unioes(void);

#endif
