# Plano de Projeto: Meu Primeiro Script com o SDK Google Gen AI

**Objetivo:** Criar um programa Python que pergunta algo ao usuário, envia para a API do Gemini e imprime a resposta no terminal.

**Ferramentas Corretas:**
*   **Biblioteca:** `google-genai`
*   **Modelo:** `gemini-2.5-flash`

---

## Passos Sequenciais do Projeto

### Sessão 1: Preparação do Ambiente
- [ ] Crie uma nova pasta no seu computador chamada `meu_projeto_gemini`.
- [ ] Abra essa pasta no seu editor de código (como o VS Code).
- [ ] Abra o terminal dentro do editor e crie um ambiente virtual: `python -m venv .venv`
- [ ] Ative o ambiente virtual. No Windows: `.venv\Scripts\activate`

### Sessão 2: Instalação e Configuração da API
- [ ] Com o ambiente ativado, instale a biblioteca correta no terminal: `pip install google-genai`
- [ ] Acesse o [Google AI Studio](https://aistudio.google.com/app/apikey) para criar sua chave de API gratuita.
- [ ] Crie um arquivo na sua pasta chamado `.env` (começa com um ponto). Dentro dele, escreva: `GEMINI_API_KEY="SUA_CHAVE_AQUI"` (cole a chave que você copiou).
- [ ] Para o Python ler esse arquivo, instale outra biblioteca: `pip install python-dotenv`

### Sessão 3: O Primeiro Código: Conexão
- [ ] Crie um arquivo chamado `main.py`.
- [ ] Escreva o código para carregar a chave e criar o cliente.
  ```python
  from google import genai
  import os
  from dotenv import load_dotenv

  load_dotenv() # Carrega as variáveis do arquivo .env

  # Pega a chave do ambiente
  api_key = os.getenv("GEMINI_API_KEY")

  # Cria o cliente
  client = genai.Client(api_key=api_key)

  print("Cliente da API criado com sucesso!")
  ```
- [ ] Rode o programa (`python main.py`) e veja se a mensagem de sucesso aparece.

### Sessão 4: Enviando um Prompt Fixo
- [ ] No `main.py`, use o cliente para gerar conteúdo com o modelo correto.
  ```python
  # ... (código anterior) ...

  result = client.generate_text(
      model="gemini-2.5-flash",
      prompt="Explique o que é uma API em uma frase."
  )

  print(result)
  ```
- [ ] Rode o programa e veja a resposta da IA no seu terminal.

### Sessão 5: Tornando o Script Interativo
- [ ] Modifique o `main.py` para usar a entrada do usuário.
  ```python
  # ... (código de configuração) ...

  prompt_do_usuario = input("O que você gostaria de perguntar ao Gemini? ")

  result = client.generate_text(
      model="gemini-2.5-flash",
      prompt=prompt_do_usuario
  )

  print("\n--- Resposta do Gemini ---\n")
  print(result)
  ```
- [ ] Rode e teste com suas perguntas.
