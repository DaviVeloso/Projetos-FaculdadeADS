# Projeto Integrador - Estrutura de Dados I (N1 + N2)

**Aluno:** [seu nome completo]
**Curso:** Análise e Desenvolvimento de Sistemas - UNIALFA
**Disciplina:** Estrutura de Dados I
**Professor:** George Mendes Marra
**Tema:** Sistema de senhas de atendimento (normais e prioritárias)

## Descrição
Sistema de console que simula o atendimento por senhas de um banco ou clínica. O cliente retira uma senha (normal ou prioritária), ela entra em uma fila, o atendente chama a próxima (as prioritárias passam na frente) e, ao final, o atendimento é finalizado e registrado em um histórico. A parte em **Java** implementa o sistema; a parte em **C** demonstra os recursos de memória que Java não oferece (ponteiros, alocação dinâmica e uniões), usando o mesmo tema.

## Itens da ementa implementados

| Item da ementa | Linguagem | Entrega | Onde está |
|---|---|---|---|
| Array (criação, percurso, busca, ordenação simples) | Java | N1 | `GerenciadorSenhas.java` |
| Enum | Java | N1 | `TipoSenha.java`, `StatusSenha.java` |
| Pilha (LIFO, própria, com array) | Java | N1/N2* | `PilhaSenhas.java` |
| Métodos de programação modular | Java | N2 | `Main.java` (um método por opção) e `Atendimento.java` |
| Recursividade | Java | N2 | `ListaSenhas.java` |
| Tipos de dados estruturados | Java | N2 | `Senha.java` (classe) |
| Lista (encadeada, própria) | Java | N2 | `ListaSenhas.java` |
| Fila (FIFO, própria, encadeada) | Java | N2 | `FilaSenhas.java` |
| Ponteiros | C | N2 | `C/src/ponteiros.c` |
| Alocação dinâmica de memória | C | N2 | `C/src/alocacao_dinamica.c` |
| Uniões (`union`) | C | N2 | `C/src/unioes.c` |

\* A Pilha foi dispensada na N1 por orientação do professor e foi implementada junto com a N2.

## Como cada estrutura é usada no sistema (Java)
- **Array** (`GerenciadorSenhas`): registro geral de todas as senhas emitidas (até 100), com busca por número e ordenação (bubble sort) que lista as prioritárias primeiro.
- **Fila** (`FilaSenhas`): duas filas FIFO, uma normal e outra prioritária, com as senhas que aguardam. A chamada só tira do início.
- **Lista** (`ListaSenhas`): histórico das senhas já atendidas, com inserção, busca e remoção.
- **Pilha** (`PilhaSenhas`): últimas senhas chamadas; a do topo é a mais recente. É usada para "desfazer última chamada".
- **Enum**: `TipoSenha` (NORMAL, PRIORITARIA) e `StatusSenha` (AGUARDANDO, EM_ATENDIMENTO, ATENDIDA, CANCELADA).

## Como a recursividade foi aplicada
Em `ListaSenhas.java`, dois métodos percorrem a lista encadeada de forma recursiva:
- `contarPorTipo`: o caso base é chegar ao fim da lista (devolve 0); no passo recursivo soma 1 se o nó atual é do tipo procurado e chama a si mesmo no restante da lista.
- `buscarRecursivo`: os casos base são "fim da lista" (devolve `null`) e "achou o número" (devolve a senha); senão, chama a si mesmo no próximo nó.

## Como ponteiros, alocação dinâmica e uniões foram aplicados (C)
- **Ponteiros** (`ponteiros.c`): troca de dois inteiros por endereço, alteração de uma `struct` através de ponteiro (`->`) e percurso de um array com aritmética de ponteiros.
- **Alocação dinâmica** (`alocacao_dinamica.c`): (1) array dinâmico que dobra de capacidade com `realloc` quando enche; (2) lista encadeada com `malloc` para cada nó e `free` ao remover e ao final. Todos os blocos reservados são liberados.
- **Uniões** (`unioes.c`): a identificação da senha pode ser um número (senha comum) ou um código de texto (senha agendada). A `union Identificacao` guarda um ou outro no mesmo espaço de memória, e uma etiqueta (`TipoId`) indica qual campo vale.

## Organização
```
projeto-estrutura-de-dados/
├── Java/src/
│   ├── Main.java                    (menu de console)
│   ├── modelos/                     (Senha, TipoSenha, StatusSenha)
│   ├── estruturas/                  (PilhaSenhas, FilaSenhas, ListaSenhas)
│   ├── util/                        (GerenciadorSenhas, Atendimento)
│   └── testes/TesteEstruturas.java  (testes no console)
├── C/src/                           (main.c, ponteiros.c, alocacao_dinamica.c, unioes.c, senha.h)
└── README.md
```

## Como compilar e executar

### Java (JDK 17 ou superior; desenvolvido com Java 25)
Dentro da pasta `Java/src`:
```
javac -encoding UTF-8 -d ../out -sourcepath . Main.java testes/TesteEstruturas.java
java -cp ../out Main                      (executa o sistema com menu)
java -cp ../out testes.TesteEstruturas    (executa os testes)
```

### C (compilador gcc)
Dentro da pasta `C`:
```
gcc -Wall -Wextra -o senhas src/main.c src/ponteiros.c src/alocacao_dinamica.c src/unioes.c
./senhas        (no Windows: senhas.exe)
```

## Testes
`testes/TesteEstruturas.java` executa verificações de cada estrutura (array, pilha, fila, lista, recursividade e o fluxo completo de atendimento) e imprime `[OK]` ou `[FALHOU]` para cada uma. Na parte em C, a opção 4 do menu executa todas as demonstrações.
