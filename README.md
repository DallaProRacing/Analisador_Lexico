# Analisador Léxico — V2

Versão atualizada do analisador léxico com:
- Fundo branco e layout clean.
- Campo para adicionar palavras que constroem automaticamente um autômato (trie-like).
- Campo para testar palavras contra o autômato.
- Tabela de transições (δ) gerada dinamicamente.

## Como usar
1. Abra `index.html` no navegador.
2. Em "Adicionar palavras", insira palavras separadas por vírgula (ex.: `teste, abc`) e clique em **Adicionar**.
3. A tabela de transições será construída e exibida abaixo.
4. Em "Testar palavras", digite uma palavra e clique em **Buscar** para ver se ela é reconhecida.
5. Use **Apagar Tabela** para reiniciar o autômato.

## Observações técnicas
- As variáveis e comentários no código estão em português.
- O autômato construído corresponde exatamente às palavras adicionadas (um autômato determinístico que reconhece esse conjunto).
