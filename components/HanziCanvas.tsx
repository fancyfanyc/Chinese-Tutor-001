import React, { useEffect, useRef, useState } from 'react';
import HanziWriter from 'hanzi-writer';
import { WriteMode } from '../types';
import { RefreshCw, Play, Pencil, Eraser } from 'lucide-react';

interface HanziCanvasProps {
  char: string;
  mode: WriteMode;
  onModeChange: (mode: WriteMode) => void;
  onQuizComplete?: () => void;
}

const HanziCanvas: React.FC<HanziCanvasProps> = ({ char, mode, onModeChange, onQuizComplete }) => {
  const writerRef = useRef<HanziWriter | null>(null);
  const targetDivRef = useRef<HTMLDivElement>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);

  // Initialize Writer
  useEffect(() => {
    if (!targetDivRef.current) return;

    setLoadError(false);
    setIsLoading(true);

    try {
        // Clean up previous instance
        if (targetDivRef.current.innerHTML) {
            targetDivRef.current.innerHTML = '';
        }

        const writer = HanziWriter.create(targetDivRef.current, char, {
            width: 300,
            height: 300,
            padding: 20,
            showOutline: true,
            strokeAnimationSpeed: 1, // 1x speed
            delayBetweenStrokes: 200, // ms
            strokeColor: '#1e293b', // slate-800
            radicalColor: '#dc2626', // red-600 for radical
            outlineColor: '#cbd5e1', // slate-300
            drawingWidth: 20, // thicker brush
            showCharacter: false, // Don't show filled char immediately
        });

        writerRef.current = writer;

        // Load data explicitly to handle errors
        writer.quiz({
            onComplete: () => {
                // Initial load dummy quiz just to ensure data is loaded
                writer.cancelQuiz();
                setIsLoading(false);
            }
        });
        
        // Slight hack: HanziWriter loads async. We trigger an animate to ensure it loads, 
        // then immediately stop to be ready.
        writer.animateCharacter({
            onComplete: () => {
                setIsLoading(false);
                if (mode === WriteMode.ANIMATE) {
                    writer.loopCharacterAnimation();
                }
            }
        });

    } catch (err) {
        console.error("Error loading HanziWriter:", err);
        setLoadError(true);
        setIsLoading(false);
    }

    return () => {
        // Cleanup if necessary, though clearing innerHTML handles most
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [char]);

  // Handle Mode Changes
  useEffect(() => {
    if (!writerRef.current || isLoading) return;

    const writer = writerRef.current;
    
    // Stop all ongoing actions
    writer.cancelQuiz();
    writer.hideCharacter();
    writer.showOutline();

    if (mode === WriteMode.ANIMATE) {
        writer.loopCharacterAnimation();
    } else if (mode === WriteMode.QUIZ) {
        writer.quiz({
            onComplete: (summary) => {
                if (onQuizComplete) onQuizComplete();
                // Simple animation to celebrate completion
                writer.animateCharacter();
            },
            onMistake: (strokeData) => {
                console.log('Mistake on stroke ' + strokeData.strokeNum);
            }
        });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mode, isLoading, onQuizComplete]);

  const handleRestart = () => {
    if (!writerRef.current) return;
    if (mode === WriteMode.ANIMATE) {
        writerRef.current.hideCharacter();
        writerRef.current.loopCharacterAnimation();
    } else {
        writerRef.current.cancelQuiz();
        writerRef.current.hideCharacter();
        writerRef.current.showOutline();
        writerRef.current.quiz();
    }
  };

  return (
    <div className="flex flex-col items-center space-y-4">
      
      {/* Canvas Container with Mi Zi Ge Background */}
      <div className="relative w-[300px] h-[300px] shadow-xl rounded-lg overflow-hidden border-4 border-stone-800 bg-white mizige-bg">
        <div className="mizige-lines"></div>
        <div className="mizige-diagonals"></div>
        
        {/* The actual writer target */}
        <div ref={targetDivRef} className="absolute inset-0 z-10 cursor-crosshair touch-none" />
        
        {isLoading && (
            <div className="absolute inset-0 z-20 flex items-center justify-center bg-white/80">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-red-600"></div>
            </div>
        )}

        {loadError && (
            <div className="absolute inset-0 z-20 flex items-center justify-center bg-white text-red-600 p-4 text-center">
                Character stroke data not available.
            </div>
        )}
      </div>

      {/* Controls */}
      <div className="flex space-x-2 bg-white p-2 rounded-xl shadow-sm border border-stone-200">
        <button
          onClick={() => onModeChange(WriteMode.ANIMATE)}
          className={`flex items-center px-4 py-2 rounded-lg transition-colors ${
            mode === WriteMode.ANIMATE 
            ? 'bg-blue-100 text-blue-700 font-semibold' 
            : 'text-stone-600 hover:bg-stone-100'
          }`}
        >
          <Play className="w-4 h-4 mr-2" />
          Watch
        </button>

        <button
          onClick={() => onModeChange(WriteMode.QUIZ)}
          className={`flex items-center px-4 py-2 rounded-lg transition-colors ${
            mode === WriteMode.QUIZ 
            ? 'bg-red-100 text-red-700 font-semibold' 
            : 'text-stone-600 hover:bg-stone-100'
          }`}
        >
          <Pencil className="w-4 h-4 mr-2" />
          Practice
        </button>

        <button
          onClick={handleRestart}
          className="p-2 text-stone-600 hover:bg-stone-100 rounded-lg"
          title="Restart"
        >
          <RefreshCw className="w-5 h-5" />
        </button>
      </div>
      
      <div className="text-sm text-stone-500 font-medium">
        {mode === WriteMode.QUIZ ? 'Draw the character in the box above' : 'Watch the stroke order animation'}
      </div>
    </div>
  );
};

export default HanziCanvas;