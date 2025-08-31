import os
import sys
import google.generativeai as genai
from flask import Flask, request, jsonify, render_template

# --- 1. Configuração Inicial ---
app = Flask(__name__)

try:
    # A melhor prática é ler a chave de uma variável de ambiente.
    api_key = os.environ['GEMINI_API_KEY']
    genai.configure(api_key=api_key)
    print("Chave de API do Gemini encontrada e configurada com sucesso.")
except KeyError:
    print("ERRO CRÍTICO: A variável de ambiente 'GEMINI_API_KEY' não foi encontrada.", file=sys.stderr)
    sys.exit(1)

# Inicializa o modelo Gemini Pro
model = genai.GenerativeModel('gemini-pro')

# --- 2. Definição das Rotas da API ---

@app.route('/')
def index():
    """Serve a página principal do aplicativo (index.html)."""
    return render_template('index.html')

@app.route('/generate', methods=['POST'])
def generate():
    """Recebe um prompt via POST, gera conteúdo e retorna como JSON."""
    try:
        # Valida se o request contém JSON
        if not request.json or 'prompt' not in request.json:
            return jsonify({"error": "Requisição inválida. O campo 'prompt' é obrigatório."}), 400

        prompt = request.json['prompt']
        response = model.generate_content(prompt)

        return jsonify({"text": response.text})

    except Exception as e:
        print(f"ERRO durante a geração de conteúdo: {e}", file=sys.stderr)
        return jsonify({"error": "Ocorreu um erro interno no servidor."}), 500

# --- 3. Execução do Servidor ---
if __name__ == '__main__':
    # Executa o servidor Flask na rede local, acessível por outros dispositivos.
    app.run(host='0.0.0.0', port=5000, debug=True)