import React from 'react';
import { CharacterData } from '../types';
import { BookOpen, Layers, Type, Feather, Sparkles } from 'lucide-react';

interface InfoCardProps {
  data: CharacterData | null;
  loading: boolean;
}

const InfoCard: React.FC<InfoCardProps> = ({ data, loading }) => {
  if (loading) {
    return (
      <div className="w-full h-full p-8 flex flex-col items-center justify-center space-y-4 opacity-50">
        <div className="w-full h-8 bg-stone-200 animate-pulse rounded"></div>
        <div className="w-3/4 h-4 bg-stone-200 animate-pulse rounded"></div>
        <div className="w-full h-32 bg-stone-200 animate-pulse rounded"></div>
      </div>
    );
  }

  if (!data) return null;

  return (
    <div className="flex flex-col h-full space-y-6 overflow-y-auto pr-2 custom-scrollbar">
      
      {/* Header Info */}
      <div className="border-b border-stone-200 pb-4">
        <div className="flex items-baseline space-x-4 mb-2">
          <h2 className="text-6xl font-chinese font-bold text-stone-800">{data.char}</h2>
          <div className="flex flex-col">
            <span className="text-2xl font-medium text-red-600">{data.pinyin.join(', ')}</span>
            <span className="text-sm text-stone-500 uppercase tracking-wide">{data.difficulty}</span>
          </div>
        </div>
        <p className="text-lg text-stone-700 italic">{data.definition}</p>
      </div>

      {/* Grid Stats */}
      <div className="grid grid-cols-2 gap-4">
        <div className="bg-stone-100 p-3 rounded-lg flex items-center space-x-3">
            <div className="bg-white p-2 rounded-full text-stone-600 shadow-sm">
                <Layers className="w-5 h-5" />
            </div>
            <div>
                <p className="text-xs text-stone-500 uppercase">Radical</p>
                <p className="font-chinese font-bold text-lg">{data.radical}</p>
            </div>
        </div>
        <div className="bg-stone-100 p-3 rounded-lg flex items-center space-x-3">
            <div className="bg-white p-2 rounded-full text-stone-600 shadow-sm">
                <Feather className="w-5 h-5" />
            </div>
            <div>
                <p className="text-xs text-stone-500 uppercase">Strokes</p>
                <p className="font-chinese font-bold text-lg">{data.strokeCount}</p>
            </div>
        </div>
      </div>

      {/* Etymology */}
      <div className="bg-amber-50 p-4 rounded-xl border border-amber-100">
        <div className="flex items-center space-x-2 mb-2 text-amber-800">
            <BookOpen className="w-5 h-5" />
            <h3 className="font-semibold">Etymology & Origin</h3>
        </div>
        <p className="text-stone-700 text-sm leading-relaxed">
            {data.etymology}
        </p>
      </div>

      {/* Examples */}
      <div>
        <div className="flex items-center space-x-2 mb-3 text-stone-800">
            <Sparkles className="w-5 h-5" />
            <h3 className="font-semibold">Common Usage</h3>
        </div>
        <div className="space-y-3">
            {data.examples.map((ex, idx) => (
                <div key={idx} className="flex flex-col border-l-2 border-red-400 pl-3 bg-white hover:bg-stone-50 transition-colors p-2 rounded-r-lg">
                    <div className="flex items-baseline space-x-2">
                        <span className="text-lg font-chinese font-bold text-stone-800">{ex.word}</span>
                        <span className="text-sm text-red-500 font-medium">{ex.pinyin}</span>
                    </div>
                    <span className="text-sm text-stone-600">{ex.meaning}</span>
                </div>
            ))}
        </div>
      </div>
    </div>
  );
};

export default InfoCard;