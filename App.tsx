import React, { useState, useEffect } from 'react';
import { Search, Loader2 } from 'lucide-react';
import HanziCanvas from './components/HanziCanvas';
import InfoCard from './components/InfoCard';
import { fetchCharacterData } from './services/geminiService';
import { CharacterData, WriteMode } from './types';

const App: React.FC = () => {
  const [inputChar, setInputChar] = useState('');
  const [activeChar, setActiveChar] = useState('学'); // Default character
  const [charData, setCharData] = useState<CharacterData | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [mode, setMode] = useState<WriteMode>(WriteMode.ANIMATE);

  // Initial load
  useEffect(() => {
    handleSearch(activeChar);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleSearch = async (char: string) => {
    if (!char) return;
    const cleanChar = char.trim().charAt(0); // Only take the first char
    
    // Valid Chinese Char check (Basic range)
    if (!/[\u4e00-\u9fa5]/.test(cleanChar)) {
        setError("Please enter a valid Chinese character.");
        return;
    }

    setLoading(true);
    setError(null);
    setActiveChar(cleanChar);
    
    try {
      const data = await fetchCharacterData(cleanChar);
      setCharData(data);
    } catch (err) {
      console.error(err);
      setError("Failed to retrieve character information. Please check your API key or connection.");
    } finally {
      setLoading(false);
    }
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    handleSearch(inputChar);
    setInputChar('');
  };

  return (
    <div className="min-h-screen flex flex-col bg-stone-100">
      
      {/* Header */}
      <header className="bg-white border-b border-stone-200 sticky top-0 z-50">
        <div className="max-w-6xl mx-auto px-4 py-4 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center space-x-3">
            <div className="bg-red-600 text-white p-2 rounded-lg font-chinese font-bold text-2xl shadow-md">
                汉
            </div>
            <div>
                <h1 className="text-xl font-bold text-stone-800 tracking-tight">Hanzi Master</h1>
                <p className="text-xs text-stone-500">Interactive Learning Assistant</p>
            </div>
          </div>

          <form onSubmit={handleFormSubmit} className="relative w-full sm:w-96">
            <input 
              type="text"
              value={inputChar}
              onChange={(e) => setInputChar(e.target.value)}
              placeholder="Enter a Chinese character (e.g., 爱)..."
              className="w-full pl-10 pr-4 py-2 bg-stone-100 border-2 border-transparent focus:bg-white focus:border-red-500 rounded-full transition-all outline-none"
              maxLength={1}
            />
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-stone-400 w-5 h-5" />
            <button 
                type="submit" 
                disabled={loading || !inputChar}
                className="absolute right-1 top-1/2 transform -translate-y-1/2 bg-red-600 text-white p-1.5 rounded-full hover:bg-red-700 disabled:opacity-50 transition-colors"
            >
                {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Search className="w-4 h-4" />}
            </button>
          </form>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 w-full max-w-6xl mx-auto p-4 md:p-8">
        {error && (
            <div className="mb-6 p-4 bg-red-50 border border-red-200 text-red-700 rounded-lg flex items-center">
                <span className="mr-2">⚠️</span> {error}
            </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 h-full">
            
            {/* Left Column: Canvas & Controls */}
            <div className="lg:col-span-5 flex flex-col items-center">
                <div className="sticky top-24">
                    <HanziCanvas 
                        char={activeChar} 
                        mode={mode} 
                        onModeChange={setMode}
                        onQuizComplete={() => console.log('Quiz finished!')}
                    />
                    
                    <div className="mt-8 text-center max-w-xs mx-auto">
                        <h3 className="text-stone-400 text-sm uppercase tracking-widest font-semibold mb-2">Tips</h3>
                        <p className="text-stone-500 text-sm">
                            {mode === WriteMode.ANIMATE 
                            ? "Watch the stroke order carefully. Red indicates the radical." 
                            : "Trace the strokes in the correct order. The canvas will correct you if you make a mistake."}
                        </p>
                    </div>
                </div>
            </div>

            {/* Right Column: Character Info */}
            <div className="lg:col-span-7">
                <div className="bg-white rounded-2xl shadow-sm border border-stone-200 h-full max-h-[calc(100vh-160px)] p-6 md:p-8 overflow-hidden relative">
                    <InfoCard data={charData} loading={loading} />
                </div>
            </div>
        </div>
      </main>
      
    </div>
  );
};

export default App;