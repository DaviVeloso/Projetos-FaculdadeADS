/*
 * PONTEIROS
 * Um ponteiro guarda o ENDEREÇO de memória de outra variável.
 *   &x  -> endereço de x
 *   *p  -> valor que está no endereço guardado em p
 *   p->campo -> acessa um campo de uma struct através do ponteiro
 */
#include <stdio.h>
#include "senha.h"

const char *nome_tipo(TipoSenha tipo) {
    if (tipo == PRIORITARIA) {
        return "PRIORITARIA";
    }
    return "NORMAL";
}

/* Troca dois inteiros: só funciona porque recebemos os ENDEREÇOS (passagem por referência). */
static void trocar(int *a, int *b) {
    int temp = *a;
    *a = *b;
    *b = temp;
}

/* Altera a senha original através do ponteiro: a mudança aparece fora da função. */
static void avancar_numero(Senha *s, int incremento) {
    s->numero = s->numero + incremento;
}

void demo_ponteiros(void) {
    printf("\n=== PONTEIROS ===\n");

    /* 1) Ponteiro para variável simples */
    int x = 10;
    int *p = &x;
    printf("x = %d | endereco de x = %p | p aponta para %p | *p = %d\n", x, (void *)&x, (void *)p, *p);
    *p = 25;   /* alterar *p altera x */
    printf("depois de *p = 25: x = %d\n", x);

    /* 2) Troca de valores usando ponteiros */
    int a = 1;
    int b = 2;
    printf("antes da troca: a = %d, b = %d\n", a, b);
    trocar(&a, &b);
    printf("depois da troca: a = %d, b = %d\n", a, b);

    /* 3) Ponteiro para struct */
    Senha s = {1, NORMAL};
    printf("senha antes: %d (%s)\n", s.numero, nome_tipo(s.tipo));
    avancar_numero(&s, 9);
    printf("senha depois de avancar_numero(&s, 9): %d (%s)\n", s.numero, nome_tipo(s.tipo));

    /* 4) Percorrendo um array com aritmética de ponteiros */
    Senha fila[3] = {{1, NORMAL}, {2, PRIORITARIA}, {3, NORMAL}};
    Senha *atual = fila;   /* o nome do array já é o endereço do primeiro elemento */
    printf("percorrendo o array com ponteiro:\n");
    for (int i = 0; i < 3; i++) {
        printf("  posicao %d -> senha %d (%s)\n", i, atual->numero, nome_tipo(atual->tipo));
        atual++;   /* avança para o próximo elemento */
    }
}
