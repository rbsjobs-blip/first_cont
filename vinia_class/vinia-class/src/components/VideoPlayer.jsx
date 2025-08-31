// src/components/VideoPlayer.jsx
import React, { useState } from 'react';
import { Play, Pause } from 'lucide-react';

const VideoPlayer = ({ src }) => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [progress] = useState(0);
  // Em um cenário real, usaríamos eventos de vídeo para atualizar o progresso.
  // Para esta simulação, vamos apenas mostrar um player estático.

  const handlePlayPause = () => {
    // Isso controlaria a reprodução do vídeo
    setIsPlaying(!isPlaying);
  };

  return (
    <div className="w-full max-w-2xl mx-auto bg-black rounded-lg overflow-hidden shadow-xl">
      <div className="relative aspect-video">
        {/* Placeholder para o vídeo */}
        <div className="w-full h-full bg-gray-900 flex items-center justify-center">
          <p className="text-gray-500">O conteúdo do vídeo "{src}" apareceria aqui.</p>
        </div>
        
        {/* Controles Customizados */}
        <div className="absolute bottom-0 left-0 right-0 p-4 bg-gradient-to-t from-black/60 to-transparent">
          <div className="flex items-center gap-4">
            <button onClick={handlePlayPause} className="text-white">
              {isPlaying ? <Pause size={28} /> : <Play size={28} />}
            </button>
            <div className="w-full bg-gray-500/50 rounded-full h-2">
              <div className="bg-red-500 h-2 rounded-full" style={{ width: `${progress}%` }}></div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default VideoPlayer;
