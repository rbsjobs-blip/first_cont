# Plano de Desenvolvimento Detalhado – Fase 2: Implementação de Funcionalidades Interativas

**Para:** Diretor de Projetos e Programação de Linguagens  
**De:** Diretor de Projetos e Programação Gemini DeepThink
**Data:** 29 de agosto de 2025  
**Baseado em:** Análise do plano original do Gemini CLI

## 1. Contexto e Justificativa

O projeto vinia-class completou com sucesso a fase de reparo técnico, resultando em uma base de código estável. Esta Fase 2 transformará os componentes visuais estáticos em funcionalidades interativas completas, seguindo padrões de desenvolvimento modernos com tratamento robusto de erros e experiência de usuário otimizada.

## 2. Arquitetura e Diagnóstico Técnico

### Stack Tecnológico
- **Frontend:** React 18+ com Vite
- **Estilização:** TailwindCSS
- **Gerenciamento de Estado:** React Hooks (useState, useRef, useEffect)

### Problemas Identificados
1. **Players de Mídia:** Componentes simulados sem integração real
2. **Gravação de Voz:** Interface não funcional
3. **Assets Dinâmicos:** Carregamento inadequado de mídia
4. **APIs do Navegador:** Não implementadas

## 3. Plano de Implementação Detalhado

**🎨 NOTA IMPORTANTE - TRABALHO PARALELO DE ESTILIZAÇÃO:**
Durante todo o desenvolvimento, cada novo componente/elemento de UI requer integração visual com TailwindCSS. Esta é uma tarefa implícita mas essencial que deve ser considerada em cada subfase:

- **Mensagens de Erro:** Padronizar cores, ícones e layouts
- **Estados de Loading:** Criar animações consistentes (spinners, skeleton screens)
- **Controles de Mídia:** Integrar com design system existente
- **Sliders e Progressbars:** Manter consistência visual
- **Botões de Ação:** Seguir padrões de hover/active states
- **Layouts Responsivos:** Testar em mobile/tablet/desktop

**💡 SUGESTÃO:** Criar um arquivo `src/styles/components.css` com classes customizadas para elementos recorrentes.

### FASE 1: Sistema de Player de Mídia Funcional

#### **🚨 TAREFA PRIORITÁRIA - Subfase 1.0: Refatoração Completa dos Dados de Atividades**

**⚠️ ATENÇÃO:** Esta é a primeira e mais crítica etapa - deve ser concluída antes de qualquer desenvolvimento de componentes.

**Objetivo:** Padronizar TODOS os 11 arquivos de dados das atividades para o novo sistema `mediaKey`

**Arquivos que Requerem Refatoração:**
```
src/data/
├── activity1_Data.js          ✅ REFATORAR
├── activity2_Data.js          ✅ REFATORAR  
├── activity3_Data.js          ✅ REFATORAR
├── activity4_Data.js          ✅ REFATORAR
├── activity5_Data.js          ✅ REFATORAR
├── activity6_Data.js          ✅ REFATORAR
├── activity7_Data.js          ✅ REFATORAR
├── activity8_9_10_Data.js     ✅ REFATORAR
├── activity11_Data.js         ✅ REFATORAR
├── activity12_Data.js         ✅ REFATORAR
└── activity13_Data.js         ✅ REFATORAR
```

**Padrão de Refatoração Obrigatório:**

```javascript
// ANTES (Padrão Antigo):
export const activityData = [
  {
    id: 1,
    title: "Exemplo",
    videoSrc: "./videos/video1.mp4", // ❌ Caminho direto
    audioSrc: "./audios/audio1.mp3", // ❌ Não funciona no Vite
    imageSrc: "./images/img1.jpg"    // ❌ Não processado
  }
];

// DEPOIS (Novo Padrão Obrigatório):
export const activityData = [
  {
    id: 1,
    title: "Exemplo",
    // Sistema de chaves para mídia
    mediaType: "video",           // ✅ Tipo principal
    mediaKey: "activity1_intro",  // ✅ Chave no mediaAssets.js
    fallbackType: "image",        // ✅ Fallback se mídia falhar
    fallbackKey: "activity1_poster",
    
    // Para atividades com múltiplas mídias
    exercises: [
      {
        type: "pronunciation",
        audioKey: "pronunciation_1", // ✅ Chave específica
        imageKey: "vocabulary_hello", // ✅ Imagem associada
        text: "Hello!"
      }
    ],
    
    // Metadados adicionais
    duration: 120, // segundos estimados
    difficulty: "beginner",
    hasRecording: false // true se atividade incluir gravação
  }
];
```

**Checklist de Refatoração por Arquivo:**
- [ ] Remover todos os caminhos diretos (`./assets/...`)
- [ ] Implementar sistema `mediaKey` para cada mídia
- [ ] Adicionar `fallbackKey` para cada mídia principal
- [ ] Definir `mediaType` apropriado (`video`, `audio`, `image`)
- [ ] Verificar consistency de nomenclatura
- [ ] Testar se todas as chaves existem em `mediaAssets.js`

**Tempo Estimado:** 2-3 dias completos para todos os 11 arquivos

#### Subfase 1.1: Refatoração do VideoPlayer.jsx

**Objetivo:** Transformar div simulado em player HTML5 funcional

**Implementação:**

```jsx
// VideoPlayer.jsx - Versão Refatorada
import React, { useState, useRef, useEffect } from 'react';

const VideoPlayer = ({ 
  src, 
  poster, 
  onLoadError, 
  className = "",
  autoPlay = false 
}) => {
  const videoRef = useRef(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  // Tratamento de carregamento e erros
  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    const handleLoadedData = () => {
      setDuration(video.duration);
      setIsLoading(false);
      setError(null);
    };

    const handleError = (e) => {
      setError('Erro ao carregar o vídeo');
      setIsLoading(false);
      onLoadError?.(e);
    };

    const handleTimeUpdate = () => {
      setCurrentTime(video.currentTime);
    };

    video.addEventListener('loadeddata', handleLoadedData);
    video.addEventListener('error', handleError);
    video.addEventListener('timeupdate', handleTimeUpdate);

    return () => {
      video.removeEventListener('loadeddata', handleLoadedData);
      video.removeEventListener('error', handleError);
      video.removeEventListener('timeupdate', handleTimeUpdate);
    };
  }, [src, onLoadError]);

  const togglePlayPause = async () => {
    const video = videoRef.current;
    if (!video || error) return;

    try {
      if (isPlaying) {
        video.pause();
        setIsPlaying(false);
      } else {
        await video.play();
        setIsPlaying(true);
      }
    } catch (err) {
      console.error('Erro na reprodução:', err);
      setError('Erro na reprodução do vídeo');
    }
  };

  const handleProgressClick = (e) => {
    const video = videoRef.current;
    if (!video || !duration) return;

    const rect = e.currentTarget.getBoundingClientRect();
    const clickX = e.clientX - rect.left;
    const newTime = (clickX / rect.width) * duration;
    
    video.currentTime = newTime;
    setCurrentTime(newTime);
  };

  if (error) {
    return (
      <div className={`bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded ${className}`}>
        <p>⚠️ {error}</p>
        <button 
          onClick={() => window.location.reload()} 
          className="text-red-600 underline mt-2"
        >
          Tentar novamente
        </button>
      </div>
    );
  }

  return (
    <div className={`relative bg-black rounded-lg overflow-hidden ${className}`}>
      <video
        ref={videoRef}
        src={src}
        poster={poster}
        className="w-full h-full object-cover"
        preload="metadata"
      />
      
      {isLoading && (
        <div className="absolute inset-0 flex items-center justify-center bg-gray-900 bg-opacity-50">
          <div className="text-white">Carregando...</div>
        </div>
      )}

      {/* Controles customizados */}
      <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black to-transparent p-4">
        <div 
          className="w-full h-2 bg-gray-600 rounded-full mb-4 cursor-pointer"
          onClick={handleProgressClick}
        >
          <div 
            className="h-full bg-blue-500 rounded-full"
            style={{ width: `${(currentTime / duration) * 100 || 0}%` }}
          />
        </div>
        
        <div className="flex items-center justify-between">
          <button
            onClick={togglePlayPause}
            disabled={isLoading || error}
            className="bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded disabled:opacity-50"
          >
            {isPlaying ? '⏸️ Pausar' : '▶️ Play'}
          </button>
          
          <span className="text-white text-sm">
            {Math.floor(currentTime)}s / {Math.floor(duration)}s
          </span>
        </div>
      </div>
    </div>
  );
};

export default VideoPlayer;
```

**Critérios de Aceitação:**
- [ ] Player carrega e reproduz vídeo MP4
- [ ] Controles funcionam corretamente
- [ ] Tratamento de erros implementado
- [ ] Interface responsiva
- [ ] Estados de loading visíveis

#### Subfase 1.2: Sistema de Importação de Assets + Inventário Completo

**Objetivo:** Implementar carregamento correto de mídia no Vite e catalogar TODOS os assets existentes

**🔍 PRIMEIRO: Inventário Completo de Assets Existentes**
```bash
# Execute no terminal para mapear todos os assets:
find src/assets -type f -name "*.mp4" -o -name "*.mp3" -o -name "*.wav" -o -name "*.jpg" -o -name "*.png" -o -name "*.webp" | sort
```

**Estrutura de Arquivos Atual (a ser verificada):**
```
src/
├── assets/
│   ├── videos/ (verificar se existe)
│   │   └── [listar todos os .mp4 encontrados]
│   ├── audios/ (verificar se existe)  
│   │   └── [listar todos os .mp3/.wav encontrados]
│   └── images/ (verificar se existe)
│       ├── vocabulary/ (verificar estrutura)
│       ├── contexts/ (verificar estrutura)
│       └── [outros diretórios encontrados]
├── data/
│   ├── mediaAssets.js (🚨 CRIAR)
│   └── [11 arquivos de atividades existentes]
└── components/
```

**⚠️ AÇÃO OBRIGATÓRIA:** Antes de implementar `mediaAssets.js`, faça um inventário completo:
1. Liste TODOS os arquivos de mídia existentes
2. Identifique a estrutura real de diretórios
3. Verifique nomenclatura e padrões existentes
4. Documente arquivos faltantes ou quebrados

**Implementação do Sistema de Assets:**

```javascript
// src/data/mediaAssets.js
// Importações estáticas para o Vite processar
import activity1Video from '../assets/videos/activity1_intro.mp4';
import activity2Video from '../assets/videos/activity2_demo.mp4';
import pronunciation1 from '../assets/audios/pronunciation_1.mp3';
import vocabularySetA from '../assets/audios/vocabulary_set_a.mp3';

export const mediaAssets = {
  videos: {
    activity1_intro: activity1Video,
    activity2_demo: activity2Video,
  },
  audios: {
    pronunciation_1: pronunciation1,
    vocabulary_set_a: vocabularySetA,
  },
  // Função helper para verificar se asset existe
  getAsset: (type, key) => {
    const asset = mediaAssets[type]?.[key];
    if (!asset) {
      console.warn(`Asset não encontrado: ${type}/${key}`);
      return null;
    }
    return asset;
  }
};

// Hook customizado para carregar assets
export const useMediaAsset = (type, key) => {
  const [asset, setAsset] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    setLoading(true);
    setError(null);

    const assetUrl = mediaAssets.getAsset(type, key);
    
    if (!assetUrl) {
      setError(`Asset ${type}/${key} não encontrado`);
      setLoading(false);
      return;
    }

    setAsset(assetUrl);
    setLoading(false);
  }, [type, key]);

  return { asset, loading, error };
};
```

**Atualização dos Dados de Atividade:**

```javascript
// src/data/activityData.js - Exemplo atualizado
export const activity8_9_10_Data = [
  {
    id: 1,
    title: "Introdução aos Cumprimentos",
    mediaType: "video",
    mediaKey: "activity1_intro", // Chave para buscar no mediaAssets
    fallbackType: "image", // Fallback se vídeo falhar
    fallbackKey: "activity1_poster",
    description: "Aprenda cumprimentos básicos em inglês",
    exercises: [
      {
        type: "pronunciation",
        audioKey: "pronunciation_1",
        text: "Hello, how are you?",
        expectedResponse: "Fine, thank you!"
      }
    ]
  }
  // ... outros dados
];
```

#### Subfase 1.3: Componente de Audio Player

**Implementação:**

```jsx
// AudioPlayer.jsx
import React, { useState, useRef, useEffect } from 'react';
import { useMediaAsset } from '../data/mediaAssets';

const AudioPlayer = ({ 
  audioKey, 
  title = "Audio", 
  autoPlay = false,
  onPlaybackComplete,
  showWaveform = false 
}) => {
  const { asset: audioSrc, loading, error } = useMediaAsset('audios', audioKey);
  const audioRef = useRef(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(1);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio || !audioSrc) return;

    const handleLoadedMetadata = () => {
      setDuration(audio.duration);
    };

    const handleTimeUpdate = () => {
      setCurrentTime(audio.currentTime);
    };

    const handleEnded = () => {
      setIsPlaying(false);
      onPlaybackComplete?.();
    };

    audio.addEventListener('loadedmetadata', handleLoadedMetadata);
    audio.addEventListener('timeupdate', handleTimeUpdate);
    audio.addEventListener('ended', handleEnded);

    return () => {
      audio.removeEventListener('loadedmetadata', handleLoadedMetadata);
      audio.removeEventListener('timeupdate', handleTimeUpdate);
      audio.removeEventListener('ended', handleEnded);
    };
  }, [audioSrc, onPlaybackComplete]);

  const togglePlayPause = async () => {
    const audio = audioRef.current;
    if (!audio || error) return;

    try {
      if (isPlaying) {
        audio.pause();
        setIsPlaying(false);
      } else {
        await audio.play();
        setIsPlaying(true);
      }
    } catch (err) {
      console.error('Erro na reprodução do áudio:', err);
    }
  };

  if (loading) {
    return <div className="animate-pulse bg-gray-200 h-16 rounded-lg"></div>;
  }

  if (error) {
    return (
      <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-2 rounded">
        ⚠️ {error}
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg shadow-md p-4">
      <audio ref={audioRef} src={audioSrc} preload="metadata" />
      
      <div className="flex items-center space-x-4">
        <button
          onClick={togglePlayPause}
          className="bg-blue-500 hover:bg-blue-600 text-white p-3 rounded-full transition-colors"
        >
          {isPlaying ? '⏸️' : '▶️'}
        </button>
        
        <div className="flex-1">
          <div className="text-sm font-medium text-gray-900 mb-1">{title}</div>
          <div className="w-full bg-gray-200 rounded-full h-2">
            <div 
              className="bg-blue-500 h-2 rounded-full transition-all duration-300"
              style={{ width: `${(currentTime / duration) * 100 || 0}%` }}
            />
          </div>
          <div className="text-xs text-gray-500 mt-1">
            {Math.floor(currentTime)}s / {Math.floor(duration)}s
          </div>
        </div>
        
        <div className="flex items-center space-x-2">
          <span className="text-xs">🔊</span>
          <input
            type="range"
            min="0"
            max="1"
            step="0.1"
            value={volume}
            onChange={(e) => {
              const newVolume = parseFloat(e.target.value);
              setVolume(newVolume);
              if (audioRef.current) {
                audioRef.current.volume = newVolume;
              }
            }}
            className="w-16"
          />
        </div>
      </div>
    </div>
  );
};

export default AudioPlayer;
```

### FASE 2: Sistema de Gravação de Voz

#### Subfase 2.1: Hook de Gravação de Áudio

**Implementação:**

```jsx
// hooks/useAudioRecorder.js
import { useState, useRef, useCallback } from 'react';

export const useAudioRecorder = () => {
  const [isRecording, setIsRecording] = useState(false);
  const [audioBlob, setAudioBlob] = useState(null);
  const [audioUrl, setAudioUrl] = useState(null);
  const [duration, setDuration] = useState(0);
  const [error, setError] = useState(null);
  const [permission, setPermission] = useState('prompt'); // 'granted', 'denied', 'prompt'

  const mediaRecorderRef = useRef(null);
  const streamRef = useRef(null);
  const chunksRef = useRef([]);
  const startTimeRef = useRef(null);
  const timerRef = useRef(null);

  // Verificar suporte do navegador
  const isSupported = useCallback(() => {
    return !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia && window.MediaRecorder);
  }, []);

  // Solicitar permissão de microfone
  const requestPermission = useCallback(async () => {
    if (!isSupported()) {
      setError('Gravação de áudio não suportada neste navegador');
      return false;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ 
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true
        } 
      });
      
      setPermission('granted');
      setError(null);
      
      // Parar o stream imediatamente após verificar permissão
      stream.getTracks().forEach(track => track.stop());
      return true;
    } catch (err) {
      setPermission('denied');
      if (err.name === 'NotAllowedError') {
        setError('Permissão de microfone negada. Verifique as configurações do navegador.');
      } else if (err.name === 'NotFoundError') {
        setError('Nenhum microfone encontrado.');
      } else {
        setError('Erro ao acessar o microfone: ' + err.message);
      }
      return false;
    }
  }, [isSupported]);

  // Iniciar gravação
  const startRecording = useCallback(async () => {
    if (isRecording) return;

    const hasPermission = await requestPermission();
    if (!hasPermission) return;

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ 
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true
        } 
      });
      
      streamRef.current = stream;
      chunksRef.current = [];

      const mediaRecorder = new MediaRecorder(stream, {
        mimeType: MediaRecorder.isTypeSupported('audio/webm') ? 'audio/webm' : 'audio/mp4'
      });

      mediaRecorderRef.current = mediaRecorder;

      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          chunksRef.current.push(event.data);
        }
      };

      mediaRecorder.onstop = () => {
        const blob = new Blob(chunksRef.current, { 
          type: mediaRecorder.mimeType 
        });
        const url = URL.createObjectURL(blob);
        
        setAudioBlob(blob);
        setAudioUrl(url);
        setIsRecording(false);
        
        // Limpar timer
        if (timerRef.current) {
          clearInterval(timerRef.current);
        }
      };

      mediaRecorder.start(100); // Coletar dados a cada 100ms
      setIsRecording(true);
      startTimeRef.current = Date.now();
      
      // Iniciar contador de tempo
      timerRef.current = setInterval(() => {
        if (startTimeRef.current) {
          setDuration(Math.floor((Date.now() - startTimeRef.current) / 1000));
        }
      }, 1000);

    } catch (err) {
      setError('Erro ao iniciar gravação: ' + err.message);
    }
  }, [isRecording, requestPermission]);

  // Parar gravação
  const stopRecording = useCallback(() => {
    if (!isRecording || !mediaRecorderRef.current) return;

    mediaRecorderRef.current.stop();
    
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
    }

    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
  }, [isRecording]);

  // Limpar gravação
  const clearRecording = useCallback(() => {
    if (audioUrl) {
      URL.revokeObjectURL(audioUrl);
    }
    setAudioBlob(null);
    setAudioUrl(null);
    setDuration(0);
    setError(null);
  }, [audioUrl]);

  return {
    isRecording,
    audioBlob,
    audioUrl,
    duration,
    error,
    permission,
    isSupported: isSupported(),
    startRecording,
    stopRecording,
    clearRecording,
    requestPermission
  };
};
```

#### Subfase 2.2: Componente de Gravação Atualizado

**Implementação:**

```jsx
// Activity2_Checklist.jsx - Seção de gravação atualizada
import React from 'react';
import { useAudioRecorder } from '../hooks/useAudioRecorder';

const RecordingSection = ({ onRecordingComplete, targetPhrase }) => {
  const {
    isRecording,
    audioUrl,
    duration,
    error,
    permission,
    isSupported,
    startRecording,
    stopRecording,
    clearRecording
  } = useAudioRecorder();

  const handleRecordingComplete = () => {
    onRecordingComplete?.(audioUrl);
  };

  if (!isSupported) {
    return (
      <div className="bg-yellow-100 border border-yellow-400 text-yellow-700 px-4 py-3 rounded">
        ⚠️ Seu navegador não suporta gravação de áudio. Tente usar Chrome, Firefox ou Safari.
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded">
        <p>❌ {error}</p>
        {permission === 'denied' && (
          <div className="mt-2 text-sm">
            <p>Para habilitar o microfone:</p>
            <ul className="list-disc ml-5 mt-1">
              <li>Chrome: Clique no ícone do cadeado na barra de endereços</li>
              <li>Firefox: Clique no ícone do escudo na barra de endereços</li>
              <li>Safari: Vá em Preferências → Sites → Microfone</li>
            </ul>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg shadow-md p-6">
      <div className="text-center mb-4">
        <h3 className="text-lg font-semibold mb-2">Pratique a Pronúncia</h3>
        <p className="text-gray-600">Grave-se falando: <strong>"{targetPhrase}"</strong></p>
      </div>

      <div className="flex flex-col items-center space-y-4">
        {/* Indicador visual de gravação */}
        {isRecording && (
          <div className="flex items-center space-x-2 text-red-600">
            <div className="w-3 h-3 bg-red-500 rounded-full animate-pulse"></div>
            <span className="font-mono text-lg">{duration}s</span>
          </div>
        )}

        {/* Controles principais */}
        <div className="flex space-x-4">
          <button
            onClick={isRecording ? stopRecording : startRecording}
            className={`px-6 py-3 rounded-lg font-medium transition-colors ${
              isRecording 
                ? 'bg-red-500 hover:bg-red-600 text-white' 
                : 'bg-green-500 hover:bg-green-600 text-white'
            }`}
            disabled={!isSupported}
          >
            {isRecording ? '⏹️ Parar Gravação' : '🎤 Iniciar Gravação'}
          </button>

          {audioUrl && (
            <button
              onClick={clearRecording}
              className="px-4 py-3 bg-gray-500 hover:bg-gray-600 text-white rounded-lg"
            >
              🗑️ Limpar
            </button>
          )}
        </div>

        {/* Player de reprodução */}
        {audioUrl && (
          <div className="w-full max-w-md">
            <div className="bg-gray-50 rounded-lg p-4">
              <h4 className="text-sm font-medium mb-2">Sua Gravação:</h4>
              <audio
                src={audioUrl}
                controls
                className="w-full"
                onEnded={handleRecordingComplete}
              />
              <div className="text-xs text-gray-500 mt-1">
                Duração: {duration}s
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default RecordingSection;
```

## 4. Cronograma e Marcos de Entrega (Atualizado)

### **SEMANA 1: Refatoração de Dados e Preparação**
**Dia 1-2:**
- [ ] **CRÍTICO:** Inventário completo de todos os assets existentes
- [ ] Análise da estrutura atual de dados das 11 atividades
- [ ] Criação do `mediaAssets.js` baseado no inventário real

**Dia 3-5:**
- [ ] **CRÍTICO:** Refatoração completa dos 11 arquivos de dados
- [ ] Validação de consistency entre dados e assets
- [ ] Testes de importação no Vite
- [ ] **PARALELO:** Início do design system para novos elementos UI

### Semana 2: Players de Mídia
- [ ] VideoPlayer funcional + estilização TailwindCSS
- [ ] AudioPlayer funcional + estilização TailwindCSS  
- [ ] Estados de loading/erro com design consistente
- [ ] Testes cross-browser
- [ ] Integração com dados refatorados

### Semana 3: Sistema de Gravação
- [ ] Hook de gravação + UI de permissões estilizada
- [ ] Interface atualizada com feedback visual
- [ ] Tratamento de permissões com UX clara
- [ ] **PARALELO:** Refinamento visual de todos os componentes
- [ ] Testes de compatibilidade

### Semana 4: Integração, Estilização Final e Testes
- [ ] Integração completa de todos os componentes
- [ ] **CRÍTICO:** Review e padronização visual final
- [ ] Testes de performance e responsividade
- [ ] Otimizações finais
- [ ] Documentação

## 5. Critérios de Qualidade e Testes

### Testes Funcionais
- [ ] Players reproduzem mídia corretamente
- [ ] Controles respondem adequadamente
- [ ] Gravação funciona em diferentes navegadores
- [ ] Estados de erro são tratados
- [ ] Loading states são apresentados
- [ ] **CRÍTICO:** Todos os 11 arquivos de dados funcionam corretamente
- [ ] **CRÍTICO:** Todas as `mediaKeys` resolvem para assets existentes
- [ ] Fallbacks funcionam quando mídia principal falha

### Testes de Performance
- [ ] Arquivos de mídia carregam em < 3s
- [ ] Interface permanece responsiva durante reprodução
- [ ] Memória é liberada adequadamente
- [ ] Sem vazamentos de recursos

### Testes de Compatibilidade
- [ ] Chrome 90+
- [ ] Firefox 88+
- [ ] Safari 14+
- [ ] Edge 90+

### Testes de UX/UI
- [ ] **NOVO:** Consistência visual em todos os componentes
- [ ] **NOVO:** Estados de loading com animações suaves
- [ ] **NOVO:** Mensagens de erro com design claro e acionável
- [ ] **NOVO:** Controles de mídia integrados ao design system
- [ ] **NOVO:** Responsividade em mobile/tablet/desktop
- [ ] **NOVO:** Contrast ratio adequado (WCAG AA)
- [ ] **NOVO:** Focus states visíveis para acessibilidade

## 6. Tratamento de Riscos

### Risco: Navegadores não suportados
**Mitigação:** Implementar detecção de features e fallbacks apropriados

### Risco: Refatoração de dados causa quebra em componentes existentes  
**Mitigação:** Implementar refatoração em ambiente isolado, testar cada arquivo individualmente antes de integrar

### Risco: Inconsistência visual entre componentes novos e existentes
**Mitigação:** Criar design system documentado, revisar cada componente contra padrões estabelecidos

### Risco: Arquivos de mídia grandes
**Mitigação:** Implementar lazy loading e compressão otimizada

### Risco: Políticas de autoplay
**Mitigação:** Sempre requerer interação do usuário antes da reprodução

### Risco: Permissões de microfone negadas
**Mitigação:** Interface clara de instruções e recovery

## 7. Métricas de Sucesso

- [ ] ✅ **CRÍTICO:** Todos os 11 arquivos de dados refatorados e funcionais
- [ ] ✅ **CRÍTICO:** Zero links quebrados entre `mediaKeys` e assets
- [ ] 100% dos players de mídia funcionais
- [ ] < 2% de taxa de erro em gravações  
- [ ] Suporte a 95%+ dos navegadores modernos
- [ ] Tempo de carregamento < 3s para assets
- [ ] ✅ **NOVO:** Consistência visual de 100% entre componentes
- [ ] ✅ **NOVO:** Score de acessibilidade > 90 (Lighthouse)
- [ ] Feedback positivo de usuários em testes

---

## 🚨 RESUMO DE TAREFAS CRÍTICAS PRIORITÁRIAS:

### **ANTES DE QUALQUER DESENVOLVIMENTO DE COMPONENTES:**
1. **Inventário completo de assets** (Dia 1)
2. **Refatoração dos 11 arquivos de dados** (Dias 2-5)  
3. **Validação de consistency** entre dados e assets (Dia 5)

### **DURANTE TODO O DESENVOLVIMENTO:**
- Estilização TailwindCSS paralela para cada componente
- Testes de responsividade e acessibilidade
- Validação contra design system

Este plano agora reflete adequadamente a complexidade real do projeto, priorizando as tarefas fundamentais que devem ser concluídas antes do desenvolvimento dos componentes funcionais.