/*
 * UNIÕES (union)
 * Todos os campos de uma union ocupam o MESMO espaço de memória:
 * só um deles vale por vez. Por isso guardamos junto uma "etiqueta" (tag)
 * que diz qual campo está em uso.
 *
 * Cenário: a identificação de uma senha pode ser
 *   - um NÚMERO (senha comum, tirada no totem), ou
 *   - um CÓDIGO em texto (senha agendada, ex.: "AG-042").
 */
#include <stdio.h>
#include <string.h>
#include "senha.h"

typedef enum {
    ID_NUMERO,
    ID_CODIGO
} TipoId;

typedef union {
    int numero;
    char codigo[8];
} Identificacao;

typedef struct {
    TipoId tipo_id;        /* a etiqueta: qual campo da union está valendo */
    Identificacao id;
    TipoSenha tipo;
} SenhaMista;

static void mostrar(const SenhaMista *s) {
    if (s->tipo_id == ID_NUMERO) {
        printf("  senha numerica %d (%s)\n", s->id.numero, nome_tipo(s->tipo));
    } else {
        printf("  senha agendada %s (%s)\n", s->id.codigo, nome_tipo(s->tipo));
    }
}

void demo_unioes(void) {
    printf("\n=== UNIOES ===\n");

    SenhaMista a;
    a.tipo_id = ID_NUMERO;
    a.id.numero = 17;
    a.tipo = NORMAL;

    SenhaMista b;
    b.tipo_id = ID_CODIGO;
    strcpy(b.id.codigo, "AG-042");
    b.tipo = PRIORITARIA;

    mostrar(&a);
    mostrar(&b);

    /* A union ocupa o tamanho do MAIOR campo, e não a soma dos campos. */
    printf("  sizeof(int) = %zu | sizeof(char[8]) = %zu | sizeof(union Identificacao) = %zu\n",
           sizeof(int), sizeof(char[8]), sizeof(Identificacao));

    /* Mostra que os campos compartilham memória: escrever em um sobrescreve o outro. */
    Identificacao u;
    u.numero = 100;
    printf("  u.numero = %d\n", u.numero);
    strcpy(u.codigo, "XY");
    printf("  depois de escrever u.codigo = \"%s\", o campo u.numero deixou de valer\n", u.codigo);
}
