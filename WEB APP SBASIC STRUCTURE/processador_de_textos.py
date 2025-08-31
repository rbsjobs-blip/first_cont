# processador_de_textos.py (correção final da criação do Part)
import os
import argparse
from google import genai
from google.genai import types

# --- 1. Configuração ---
DIRETORIO_ENTRADA = "textos_para_revisar"
DIRETORIO_SAIDA = "textos_revisados"

def processar_arquivos(instrucao_usuario):
    """
    Processa todos os arquivos .txt em um diretório usando a API Gemini.
    """
    # --- 2. Inicialização da API ---
    try:
        client = genai.Client()
        print("Cliente da API inicializado com sucesso.")
    except Exception as e:
        print(f"Erro ao inicializar o cliente da API: {e}")
        return

    # --- 3. Preparação dos Diretórios ---
    if not os.path.exists(DIRETORIO_ENTRADA):
        print(f"ERRO: O diretório de entrada '{DIRETORIO_ENTRADA}' não foi encontrado.")
        return
    os.makedirs(DIRETORIO_SAIDA, exist_ok=True)
    print(f"Arquivos revisados serão salvos em '{DIRETORIO_SAIDA}'.")

    # --- 4. Lógica Principal (Loop de Processamento) ---
    for nome_arquivo in os.listdir(DIRETORIO_ENTRADA):
        if nome_arquivo.endswith(".txt"):
            caminho_arquivo_entrada = os.path.join(DIRETORIO_ENTRADA, nome_arquivo)
            print(f"\nProcessando arquivo: {nome_arquivo}...")

            try:
                with open(caminho_arquivo_entrada, 'r', encoding='utf-8') as f:
                    conteudo_arquivo = f.read()

                # Monta o prompt completo em uma única string
                prompt_completo = (
                    f"**Instrução:**\n{instrucao_usuario}\n\n"
                    f"---\n\n"
                    f"**Conteúdo do Arquivo para Processar:**\n{conteudo_arquivo}"
                )

                # Monta o prompt estruturado com a sintaxe correta (CORRIGIDO)
                prompt_estruturado = types.Content(
                    role="user",
                    parts=[
                        types.Part(text=prompt_completo) # Correção aplicada aqui
                    ]
                )

                response = client.models.generate_content(
                    model="gemini-2.5-pro",
                    contents=[prompt_estruturado]
                )

                nome_arquivo_saida = f"revisado_{nome_arquivo}"
                caminho_arquivo_saida = os.path.join(DIRETORIO_SAIDA, nome_arquivo_saida)
                with open(caminho_arquivo_saida, 'w', encoding='utf-8') as f:
                    f.write(response.text)

                print(f"-> Sucesso! Salvo como '{nome_arquivo_saida}'.")

            except Exception as e:
                print(f"-> ERRO ao processar {nome_arquivo}: {e}")

if __name__ == "__main__":
    parser = argparse.ArgumentParser(description="Processa arquivos de texto com a API Gemini.")
    parser.add_argument("instrucao", type=str, help="A instrução a ser enviada para a IA.")
    args = parser.parse_args()
    processar_arquivos(args.instrucao)
