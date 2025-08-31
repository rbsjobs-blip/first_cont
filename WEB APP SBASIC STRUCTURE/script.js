document.addEventListener('DOMContentLoaded', () => {
    const generateBtn = document.getElementById('generate-btn');
    const promptInput = document.getElementById('prompt-input');
    const responseArea = document.getElementById('response-area');

    generateBtn.addEventListener('click', async () => {
        const prompt = promptInput.value;
        if (!prompt) {
            alert('Por favor, digite algo no campo de texto.');
            return;
        }

        // Mostra um feedback de carregamento
        responseArea.textContent = 'Gerando resposta...';
        generateBtn.disabled = true;

        try {
            const response = await fetch('/generate', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ prompt: prompt }),
            });

            const data = await response.json();
            responseArea.textContent = data.text || data.error || 'Ocorreu um erro desconhecido.';
        } catch (error) {
            responseArea.textContent = `Erro de conexão com o servidor: ${error}`;
        } finally {
            generateBtn.disabled = false;
        }
    });
});