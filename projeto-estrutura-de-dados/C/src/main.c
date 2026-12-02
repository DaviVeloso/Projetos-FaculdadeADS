/*
 * Menu para executar as demonstrações em C:
 * ponteiros, alocação dinâmica de memória e uniões.
 */
#include <stdio.h>
#include "senha.h"

int main(void) {
    int opcao = -1;

    do {
        printf("\n=== DEMONSTRACOES EM C ===\n");
        printf("1 - Ponteiros\n");
        printf("2 - Alocacao dinamica de memoria\n");
        printf("3 - Uniões\n");
        printf("4 - Executar todas\n");
        printf("0 - Sair\n");
        printf("Opcao: ");

        if (scanf("%d", &opcao) != 1) {
            /* entrada que não é número: descarta a linha e repete */
            int c;
            while ((c = getchar()) != '\n' && c != EOF) {
            }
            if (c == EOF) {
                break;
            }
            opcao = -1;
        }

        switch (opcao) {
            case 1:
                demo_ponteiros();
                break;
            case 2:
                demo_alocacao_dinamica();
                break;
            case 3:
                demo_unioes();
                break;
            case 4:
                demo_ponteiros();
                demo_alocacao_dinamica();
                demo_unioes();
                break;
            case 0:
                printf("Encerrando...\n");
                break;
            default:
                printf("Opcao invalida.\n");
        }
    } while (opcao != 0);

    return 0;
}
