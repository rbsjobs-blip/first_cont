# PLANO DE EXECUÇÃO DETALHADO PARA GEMINI CLI - PROJETO VINIA_CLASS

## 1. ANÁLISE TÉCNICA COMPLETA

### Tecnologia Identificada:
- **Framework:** React 19.1.1 com Vite 7.1.2
- **Linguagem:** JavaScript (JSX)
- **CSS Framework:** Tailwind CSS 4.1.12
- **Build Tool:** Vite
- **Linter:** ESLint 9.33.0
- **Ícones:** Lucide React
- **Arquitetura:** Context API para gerenciamento de estado

### Estrutura do Projeto:
```
vinia-class/
├── src/
│   ├── components/     # 13 componentes de atividades
│   ├── contexts/       # LessonContext.jsx
│   ├── data/          # Dados das atividades
│   ├── assets/        # Imagens e áudios
│   ├── App.jsx
│   └── main.jsx
├── package.json
├── vite.config.js     # PROBLEMA: contém config do Tailwind
├── tailwind.config.js
└── eslint.config.js
```

## 2. PROBLEMAS IDENTIFICADOS (CRÍTICOS)

### A. PROBLEMA CRÍTICO - Configuração Vite Incorreta
**Arquivo:** `vite.config.js`
**Status:** BLOQUEADOR - Impede build
**Descrição:** O arquivo contém configuração do Tailwind CSS em vez da configuração do Vite

**Conteúdo Atual (INCORRETO):**
```javascript
/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {},
  },
  plugins: [],
}
```

**Conteúdo Correto Necessário:**
```javascript
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
})
```

### B. PROBLEMAS ESLint (7 erros)

#### B.1. Escape Characters Desnecessários
**Arquivos afetados:**
- `Activity6_ParagraphFill.jsx:76`
- `Activity7_MindMap.jsx:27`
**Erro:** `Unnecessary escape character: \[`

#### B.2. Variáveis Não Utilizadas
**Arquivo:** `VideoPlayer.jsx`
- Linha 2: `useRef` importado mas não usado
- Linha 7: `setProgress` declarado mas não usado

#### B.3. Problema React Refresh
**Arquivo:** `LessonContext.jsx:6`
**Erro:** Arquivo exporta tanto componente quanto hook

#### B.4. Variável Global Não Definida
**Arquivos:** `tailwind.config.js` e `vite.config.js`
**Erro:** `'module' is not defined` (conflito ES modules vs CommonJS)

### C. PROBLEMAS DE BUILD
- Build falha completamente devido ao vite.config.js incorreto
- Projeto configurado como ES module mas usando sintaxe CommonJS

## 3. PLANO DE EXECUÇÃO SEQUENCIAL PARA GEMINI CLI

### FASE 1: CORREÇÃO CRÍTICA - CONFIGURAÇÃO VITE

**Pesquisa Necessária:**
"Vite React config setup 2024 ES modules syntax defineConfig"

**Comandos Sequenciais:**
```bash
# 1. Navegar para o diretório do projeto
cd "D:\Development\vinia_class\vinia-class"

# 2. Backup do arquivo problemático
cp vite.config.js vite.config.js.backup

# 3. Corrigir vite.config.js com conteúdo correto
```

**Arquivo a Corrigir:** `vite.config.js`
**Substituir todo o conteúdo por:**
```javascript
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
})
```

**Validação:**
```bash
npm run build
```
**Resultado Esperado:** Build deve funcionar sem erros de configuração

### FASE 2: CORREÇÕES ESLint

#### 2.1. Corrigir Escape Characters
**Pesquisa:** "JavaScript unnecessary escape character bracket fix ESLint"

**Arquivos para corrigir:**
- `src/components/Activity6_ParagraphFill.jsx` linha 76
- `src/components/Activity7_MindMap.jsx` linha 27

**Ação:** Remover `\` antes de `[` em strings

#### 2.2. Corrigir Imports Não Utilizados
**Arquivo:** `src/components/VideoPlayer.jsx`

**Ações:**
- Remover import `useRef` se não utilizado
- Remover variável `setProgress` se não utilizada
- OU adicionar underscore no início: `_useRef`, `_setProgress`

#### 2.3. Corrigir React Refresh Warning
**Arquivo:** `src/contexts/LessonContext.jsx`

**Pesquisa:** "React refresh only export components fix context hook"

**Solução:** Separar hook em arquivo próprio ou mover para outro arquivo

#### 2.4. Corrigir Configuração CommonJS
**Pesquisa:** "CommonJS to ES modules Tailwind config fix module.exports"

**Arquivo:** `tailwind.config.js`
**Substituir:**
```javascript
/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {},
  },
  plugins: [],
}
```

### FASE 3: VERIFICAÇÕES E TESTES

#### 3.1. Teste de Lint
```bash
npm run lint
```
**Resultado Esperado:** 0 erros

#### 3.2. Teste de Build
```bash
npm run build
```
**Resultado Esperado:** Build bem-sucedido

#### 3.3. Teste de Desenvolvimento
```bash
npm run dev
```
**Resultado Esperado:** Servidor de desenvolvimento funcionando

## 4. COMANDOS DE VALIDAÇÃO FINAL

### Sequência Completa de Validação:
```bash
# 1. Limpar dependências e reinstalar
cd "D:\Development\vinia_class\vinia-class"
rm -rf node_modules package-lock.json
npm install

# 2. Verificar lint
npm run lint

# 3. Verificar build
npm run build

# 4. Testar desenvolvimento
npm run dev

# 5. Verificar se aplicação carrega
# Abrir http://localhost:5173 no navegador
```

### Critérios de Sucesso:
- ✅ `npm run lint` retorna 0 erros
- ✅ `npm run build` executa sem erros
- ✅ `npm run dev` inicia servidor
- ✅ Aplicação carrega no navegador
- ✅ Navegação entre atividades funciona
- ✅ Componentes renderizam corretamente

## 5. PROBLEMAS MENORES IDENTIFICADOS

### A. Possível Falta de Assets
- Apenas 1 imagem encontrada em `/src/assets/images/`
- Diretório `/src/assets/audio/` está vazio
- Podem existir referências a arquivos inexistentes

### B. Estrutura de Dados
- 9 arquivos de dados para 11 atividades
- Verificar se todas as atividades têm dados correspondentes

### C. Funcionalidades Potenciais Não Implementadas
- VideoPlayer pode não estar completamente implementado
- Algumas atividades podem ter funcionalidades parciais

## 6. CHECKLIST DE VERIFICAÇÃO PÓS-CORREÇÃO

### Funcionalidades Core:
- [ ] Navegação entre atividades (Previous/Next)
- [ ] Renderização de componentes individuais
- [ ] Context API funcionando
- [ ] Salvamento de respostas
- [ ] Layout responsivo com Tailwind

### Arquivos Críticos:
- [ ] `vite.config.js` - Configuração Vite correta
- [ ] `tailwind.config.js` - Sintaxe ES modules
- [ ] `package.json` - Dependências corretas
- [ ] `src/main.jsx` - Ponto de entrada
- [ ] `src/contexts/LessonContext.jsx` - Estado global

### Performance:
- [ ] Bundle size razoável após build
- [ ] Tempo de carregamento adequado
- [ ] Sem warnings de console críticos

## NOTAS IMPORTANTES PARA GEMINI CLI:

1. **PRIORIDADE MÁXIMA:** Corrigir `vite.config.js` primeiro
2. **PESQUISAR:** Sempre buscar sintaxe mais recente do Vite/React
3. **VALIDAR:** Testar cada correção individualmente
4. **BACKUP:** Fazer backup antes de modificar arquivos
5. **VERIFICAR:** Confirmar que todas as dependências estão instaladas

Este projeto é uma aplicação educacional React com 11 atividades interativas. Uma vez corrigidos os problemas de configuração, deve funcionar perfeitamente.