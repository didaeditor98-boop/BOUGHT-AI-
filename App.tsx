import React, { useState, useEffect, useCallback } from 'react';
import { 
  Clapperboard, 
  Camera, 
  Aperture, 
  Sun, 
  Wand2, 
  Image as ImageIcon,
  Film,
  Sparkles,
  Download,
  Loader2
} from 'lucide-react';

import { UploadedImage, SceneSettings, GeneratedImageResult } from './types';
import { CAMERA_ANGLES, LIGHTING_STYLES, LENS_TYPES } from './constants';
import { generateCinematicScene } from './services/geminiService';
import ImageUploader from './components/ImageUploader';
import Dropdown from './components/Dropdown';

const App: React.FC = () => {
  // --- State ---
  const [characters, setCharacters] = useState<UploadedImage[]>([]);
  const [location, setLocation] = useState<UploadedImage[]>([]);
  const [styleRef, setStyleRef] = useState<UploadedImage[]>([]);
  
  const [sceneDescription, setSceneDescription] = useState<string>("");
  const [settings, setSettings] = useState<SceneSettings>({
    cameraAngle: "",
    lighting: "",
    lens: "",
    numImages: 1
  });

  const [finalPrompt, setFinalPrompt] = useState<string>("");
  const [isGenerating, setIsGenerating] = useState<boolean>(false);
  const [results, setResults] = useState<GeneratedImageResult[]>([]);
  const [error, setError] = useState<string | null>(null);

  // --- Handlers ---
  const handleAddImage = (type: 'character' | 'location' | 'style', files: File[]) => {
    const newImages: UploadedImage[] = files.map(file => ({
      id: Math.random().toString(36).substr(2, 9),
      file,
      previewUrl: URL.createObjectURL(file),
      type
    }));

    if (type === 'character') {
      setCharacters(prev => [...prev, ...newImages]);
    } else if (type === 'location') {
      // Replace existing for single slots
      if (location.length > 0) URL.revokeObjectURL(location[0].previewUrl);
      setLocation(newImages.slice(0, 1)); 
    } else {
      if (styleRef.length > 0) URL.revokeObjectURL(styleRef[0].previewUrl);
      setStyleRef(newImages.slice(0, 1));
    }
  };

  const handleRemoveImage = (type: 'character' | 'location' | 'style', id: string) => {
    if (type === 'character') {
      setCharacters(prev => {
        const target = prev.find(img => img.id === id);
        if (target) URL.revokeObjectURL(target.previewUrl);
        return prev.filter(img => img.id !== id);
      });
    } else if (type === 'location') {
        if (location.length > 0) URL.revokeObjectURL(location[0].previewUrl);
        setLocation([]);
    } else {
        if (styleRef.length > 0) URL.revokeObjectURL(styleRef[0].previewUrl);
        setStyleRef([]);
    }
  };

  // --- Prompt Building Logic ---
  // Updates the final prompt when dependencies change, unless user has manually focused/edited (optional enhancement, here we just auto-update for simplicity)
  useEffect(() => {
    const parts: string[] = [];

    // Base description
    if (sceneDescription.trim()) {
      parts.push(sceneDescription.trim());
    } else {
      parts.push("A cinematic scene featuring the characters provided.");
    }

    // Reference Mentions
    const refNotes: string[] = [];
    if (characters.length > 0) refNotes.push(`Characters: See ${characters.length} attached character reference(s). Keep character consistency.`);
    if (location.length > 0) refNotes.push("Location: See attached location reference. Use this environment.");
    if (styleRef.length > 0) refNotes.push("Style: See attached artistic style reference. Mimic this visual style.");
    
    if (refNotes.length > 0) {
      parts.push(`\n[References: ${refNotes.join(" ")}]`);
    }

    // Technical Details
    const techDetails: string[] = [];
    if (settings.cameraAngle) techDetails.push(`Camera Angle: ${settings.cameraAngle}`);
    if (settings.lighting) techDetails.push(`Lighting: ${settings.lighting}`);
    if (settings.lens) techDetails.push(`Lens/Optics: ${settings.lens}`);
    
    if (techDetails.length > 0) {
      parts.push(`\n[Cinematography: ${techDetails.join(", ")}.]`);
    }

    parts.push("\nHigh resolution, photorealistic, 8k, highly detailed.");

    setFinalPrompt(parts.join(" "));
  }, [sceneDescription, settings, characters.length, location.length, styleRef.length]);


  const handleGenerate = async () => {
    if (!process.env.API_KEY) {
      setError("API Key missing. Please set process.env.API_KEY.");
      return;
    }
    
    if (characters.length === 0 && !sceneDescription) {
        setError("Please provide at least a character image or a scene description.");
        return;
    }

    setIsGenerating(true);
    setError(null);

    try {
      // Collect all images in a specific order: Characters -> Location -> Style
      const allImages = [...characters, ...location, ...styleRef];

      const imageUrls = await generateCinematicScene(finalPrompt, allImages, settings.numImages);
      
      const newResults: GeneratedImageResult[] = imageUrls.map(url => ({
        url,
        prompt: finalPrompt,
        timestamp: Date.now()
      }));

      setResults(prev => [...newResults, ...prev]);
    } catch (err: any) {
      setError(err.message || "Something went wrong during generation.");
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 font-sans selection:bg-indigo-500/30">
      
      {/* Header */}
      <header className="border-b border-slate-800 bg-slate-900/50 backdrop-blur-md sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="bg-gradient-to-tr from-indigo-500 to-purple-500 p-2 rounded-lg">
              <Clapperboard className="w-6 h-6 text-white" />
            </div>
            <h1 className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-white to-slate-400">
              CineGen AI
            </h1>
          </div>
          <div className="hidden md:flex items-center gap-4 text-sm text-slate-400">
            <span className="flex items-center gap-1"><Sparkles className="w-4 h-4 text-indigo-400"/> Gemini Nano Banana Powered</span>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          
          {/* LEFT COLUMN: Controls (Scrollable on desktop if needed, usually sticky) */}
          <div className="lg:col-span-4 space-y-8">
            
            {/* 1. Characters */}
            <section className="bg-slate-900 rounded-xl p-5 border border-slate-800 shadow-xl">
              <h2 className="text-lg font-semibold mb-4 flex items-center gap-2 text-white">
                <div className="w-1 h-6 bg-indigo-500 rounded-full"></div>
                Cast & Context
              </h2>
              
              <div className="space-y-6">
                <ImageUploader 
                  label="Character References" 
                  helperText="Upload images of your characters."
                  images={characters}
                  multiple={true}
                  onAddImages={(f) => handleAddImage('character', f)}
                  onRemoveImage={(id) => handleRemoveImage('character', id)}
                />
                
                <div className="grid grid-cols-2 gap-4">
                  <ImageUploader 
                    label="Location (Opt)" 
                    helperText="Scene environment"
                    images={location}
                    onAddImages={(f) => handleAddImage('location', f)}
                    onRemoveImage={(id) => handleRemoveImage('location', id)}
                  />
                  <ImageUploader 
                    label="Style (Opt)" 
                    helperText="Art/Cinematic style"
                    images={styleRef}
                    onAddImages={(f) => handleAddImage('style', f)}
                    onRemoveImage={(id) => handleRemoveImage('style', id)}
                  />
                </div>
              </div>
            </section>

            {/* 2. Scene Description */}
            <section className="bg-slate-900 rounded-xl p-5 border border-slate-800 shadow-xl">
              <h2 className="text-lg font-semibold mb-4 flex items-center gap-2 text-white">
                <div className="w-1 h-6 bg-pink-500 rounded-full"></div>
                Scene Action
              </h2>
              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-300">Description</label>
                <textarea 
                  value={sceneDescription}
                  onChange={(e) => setSceneDescription(e.target.value)}
                  placeholder="Describe the action... e.g., The hero is standing on a cliff edge looking at the sunset."
                  className="w-full bg-slate-800 border border-slate-700 rounded-lg p-3 text-sm text-slate-100 focus:ring-2 focus:ring-indigo-500 focus:border-transparent min-h-[100px] resize-y"
                />
              </div>
            </section>

            {/* 3. Cinematography */}
            <section className="bg-slate-900 rounded-xl p-5 border border-slate-800 shadow-xl">
              <h2 className="text-lg font-semibold mb-4 flex items-center gap-2 text-white">
                <div className="w-1 h-6 bg-cyan-500 rounded-full"></div>
                Cinematography
              </h2>
              
              <div className="space-y-4">
                <Dropdown 
                  label="Camera Angle"
                  icon={<Camera className="w-4 h-4"/>}
                  value={settings.cameraAngle}
                  onChange={(v) => setSettings({...settings, cameraAngle: v})}
                  options={CAMERA_ANGLES}
                />
                
                <Dropdown 
                  label="Lighting Style"
                  icon={<Sun className="w-4 h-4"/>}
                  value={settings.lighting}
                  onChange={(v) => setSettings({...settings, lighting: v})}
                  options={LIGHTING_STYLES}
                />
                
                <Dropdown 
                  label="Lens / Perspective"
                  icon={<Aperture className="w-4 h-4"/>}
                  value={settings.lens}
                  onChange={(v) => setSettings({...settings, lens: v})}
                  options={LENS_TYPES}
                />

                <div className="pt-2">
                   <label className="text-sm font-medium text-slate-300 mb-2 block">Number of Images</label>
                   <div className="flex items-center gap-4">
                      <input 
                        type="range" 
                        min="1" 
                        max="4" 
                        value={settings.numImages} 
                        onChange={(e) => setSettings({...settings, numImages: parseInt(e.target.value)})}
                        className="w-full h-2 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-indigo-500"
                      />
                      <span className="bg-slate-800 px-3 py-1 rounded-md text-sm font-mono border border-slate-700 min-w-[3rem] text-center">
                        {settings.numImages}
                      </span>
                   </div>
                </div>
              </div>
            </section>
          </div>

          {/* RIGHT COLUMN: Prompt Preview & Results */}
          <div className="lg:col-span-8 flex flex-col gap-8">
            
            {/* Prompt Preview Block */}
            <div className="bg-slate-900/50 rounded-xl border border-slate-800 p-6 flex flex-col gap-4 relative overflow-hidden">
               <div className="absolute top-0 right-0 p-4 opacity-10 pointer-events-none">
                  <Film className="w-32 h-32" />
               </div>
               
               <div className="relative z-10">
                 <h3 className="text-sm font-semibold text-indigo-400 uppercase tracking-wider mb-2 flex items-center gap-2">
                   <Wand2 className="w-4 h-4" /> Compiled Prompt
                 </h3>
                 <textarea 
                    value={finalPrompt}
                    onChange={(e) => setFinalPrompt(e.target.value)}
                    className="w-full bg-slate-950/80 border border-slate-700 rounded-lg p-4 font-mono text-sm text-slate-300 leading-relaxed focus:ring-1 focus:ring-indigo-500 outline-none h-32"
                 />
                 <p className="text-xs text-slate-500 mt-2">
                   This prompt is automatically generated from your inputs. You can manually edit it before generating.
                 </p>
               </div>

               <button 
                onClick={handleGenerate}
                disabled={isGenerating}
                className={`relative z-10 w-full py-4 rounded-lg font-bold text-lg shadow-lg flex items-center justify-center gap-2 transition-all transform active:scale-[0.99]
                  ${isGenerating 
                    ? 'bg-slate-800 text-slate-400 cursor-not-allowed' 
                    : 'bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white shadow-indigo-500/20'
                  }`}
               >
                 {isGenerating ? (
                   <>
                     <Loader2 className="w-5 h-5 animate-spin" />
                     Producing Scene...
                   </>
                 ) : (
                   <>
                     <Clapperboard className="w-5 h-5" />
                     Generate Scene
                   </>
                 )}
               </button>

               {error && (
                 <div className="bg-red-500/10 border border-red-500/20 text-red-400 p-3 rounded-lg text-sm text-center">
                   {error}
                 </div>
               )}
            </div>

            {/* Results Gallery */}
            <div className="space-y-4">
              <h2 className="text-xl font-bold text-white flex items-center gap-2">
                 Generated Scenes
                 <span className="text-xs font-normal text-slate-500 bg-slate-800 px-2 py-0.5 rounded-full">{results.length}</span>
              </h2>
              
              {results.length === 0 ? (
                <div className="border-2 border-dashed border-slate-800 rounded-xl h-64 flex flex-col items-center justify-center text-slate-600">
                   <ImageIcon className="w-12 h-12 mb-3 opacity-20" />
                   <p>No scenes generated yet.</p>
                   <p className="text-sm">Configure your shot and click Generate.</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {results.map((res, idx) => (
                    <div key={`${res.timestamp}-${idx}`} className="group relative bg-slate-900 rounded-xl overflow-hidden border border-slate-800 shadow-2xl animate-fade-in-up">
                      <img 
                        src={res.url} 
                        alt="Generated Scene" 
                        className="w-full h-auto object-cover aspect-video"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-slate-900 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex flex-col justify-end p-4">
                        <div className="flex gap-2 justify-end">
                            <a 
                              href={res.url} 
                              download={`scene-${res.timestamp}.png`}
                              className="bg-white/10 hover:bg-white/20 backdrop-blur-md p-2 rounded-lg text-white transition-colors"
                              title="Download"
                            >
                              <Download className="w-5 h-5" />
                            </a>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-800 mt-12 py-8 bg-slate-900">
        <div className="max-w-7xl mx-auto px-4 text-center text-slate-500 text-sm">
          <p>© {new Date().getFullYear()} CineGen AI. Powered by Google Gemini 2.5 Flash Image.</p>
        </div>
      </footer>
    </div>
  );
};

export default App;
