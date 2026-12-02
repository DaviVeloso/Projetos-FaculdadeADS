/*
 * ALOCAÇÃO DINÂMICA DE MEMÓRIA
 *   malloc  -> reserva memória em tempo de execução
 *   realloc -> muda o tamanho de um bloco já reservado
 *   free    -> devolve a memória (se esquecer, há "vazamento de memória")
 * Duas aplicações: array dinâmico (realloc) e lista encadeada (malloc/free por nó).
 */
#include <stdio.h>
#include <stdlib.h>
#include "senha.h"

/* ---------- 1) Array dinâmico que cresce com realloc ---------- */

static void demo_array_dinamico(void) {
    int capacidade = 2;
    int quantidade = 0;
    Senha *vetor = malloc(capacidade * sizeof(Senha));
    if (vetor == NULL) {
        printf("Erro: sem memoria.\n");
        return;
    }

    for (int i = 1; i <= 5; i++) {
        if (quantidade == capacidade) {
            capacidade = capacidade * 2;
            Senha *novo = realloc(vetor, capacidade * sizeof(Senha));
            if (novo == NULL) {
                printf("Erro: sem memoria no realloc.\n");
                free(vetor);   /* o bloco antigo continua válido: libera antes de sair */
                return;
            }
            vetor = novo;
            printf("  (array cresceu para capacidade %d)\n", capacidade);
        }
        vetor[quantidade].numero = i;
        if (i % 2 == 0) {
            vetor[quantidade].tipo = PRIORITARIA;
        } else {
            vetor[quantidade].tipo = NORMAL;
        }
        quantidade++;
    }

    for (int i = 0; i < quantidade; i++) {
        printf("  senha %d (%s)\n", vetor[i].numero, nome_tipo(vetor[i].tipo));
    }

    free(vetor);   /* libera o bloco todo de uma vez */
}

/* ---------- 2) Lista encadeada (usada como fila de atendimento) ---------- */

typedef struct No {
    Senha dado;
    struct No *proximo;
} No;

/* Insere no fim e devolve o (possivelmente novo) início da lista. */
static No *inserir_fim(No *inicio, Senha dado) {
    No *novo = malloc(sizeof(No));
    if (novo == NULL) {
        printf("Erro: sem memoria.\n");
        return inicio;
    }
    novo->dado = dado;
    novo->proximo = NULL;

    if (inicio == NULL) {
        return novo;
    }
    No *atual = inicio;
    while (atual->proximo != NULL) {
        atual = atual->proximo;
    }
    atual->proximo = novo;
    return inicio;
}

/* Remove o primeiro nó (quem chegou antes é atendido primeiro) e devolve o novo início. */
static No *remover_inicio(No *inicio, Senha *removida) {
    if (inicio == NULL) {
        return NULL;
    }
    No *segundo = inicio->proximo;
    *removida = inicio->dado;
    free(inicio);   /* libera só o nó que saiu */
    return segundo;
}

static void listar(No *inicio) {
    if (inicio == NULL) {
        printf("  (lista vazia)\n");
        return;
    }
    for (No *atual = inicio; atual != NULL; atual = atual->proximo) {
        printf("  senha %d (%s)\n", atual->dado.numero, nome_tipo(atual->dado.tipo));
    }
}

/* Libera TODOS os nós restantes. */
static void liberar_lista(No *inicio) {
    while (inicio != NULL) {
        No *proximo = inicio->proximo;
        free(inicio);
        inicio = proximo;
    }
}

static void demo_lista_encadeada(void) {
    No *lista = NULL;

    lista = inserir_fim(lista, (Senha){1, NORMAL});
    lista = inserir_fim(lista, (Senha){2, PRIORITARIA});
    lista = inserir_fim(lista, (Senha){3, NORMAL});
    printf("lista apos 3 insercoes:\n");
    listar(lista);

    Senha atendida;
    lista = remover_inicio(lista, &atendida);
    printf("atendida a senha %d. Lista agora:\n", atendida.numero);
    listar(lista);

    liberar_lista(lista);   /* sem isso, os nós restantes vazariam */
    lista = NULL;
}

void demo_alocacao_dinamica(void) {
    printf("\n=== ALOCACAO DINAMICA DE MEMORIA ===\n");
    printf("-- Array dinamico (malloc + realloc + free) --\n");
    demo_array_dinamico();
    printf("-- Lista encadeada (malloc + free por no) --\n");
    demo_lista_encadeada();
}
