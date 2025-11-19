import React, { useState, useEffect, useRef } from 'react';
import { Story, StoryPage } from '../types';
import { generateIllustration, generateSpeech } from '../services/gemini';
import { decodeAudioData } from '../utils/audio';

interface StoryViewerProps {
  story: Story;
  onBack: () => void;
}

export const StoryViewer: React.FC<StoryViewerProps> = ({ story, onBack }) => {
  const [currentPageIndex, setCurrentPageIndex] = useState(0);
  const [pages, setPages] = useState<StoryPage[]>(story.pages);
  const [isGeneratingImage, setIsGeneratingImage] = useState(false);
  const [isGeneratingAudio, setIsGeneratingAudio] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  
  const audioContextRef = useRef<AudioContext | null>(null);
  const audioSourceRef = useRef<AudioBufferSourceNode | null>(null);

  const currentPage = pages[currentPageIndex];

  useEffect(() => {
    return () => {
      // Cleanup audio on unmount
      if (audioSourceRef.current) {
        audioSourceRef.current.stop();
      }
      if (audioContextRef.current) {
        audioContextRef.current.close();
      }
    };
  }, []);

  const handleGenerateImage = async () => {
    if (currentPage.imageUrl || isGeneratingImage) return;

    setIsGeneratingImage(true);
    try {
      const imageUrl = await generateIllustration(currentPage.imagePrompt);
      const newPages = [...pages];
      newPages[currentPageIndex] = { ...currentPage, imageUrl };
      setPages(newPages);
    } catch (error) {
      console.error("Error generating image:", error);
      alert("Could not paint the picture right now. Try again!");
    } finally {
      setIsGeneratingImage(false);
    }
  };

  const handlePlayAudio = async () => {
    if (isPlaying) {
      if (audioSourceRef.current) {
        audioSourceRef.current.stop();
        setIsPlaying(false);
      }
      return;
    }

    if (!audioContextRef.current) {
      audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
    }

    if (audioContextRef.current.state === 'suspended') {
        await audioContextRef.current.resume();
    }

    try {
      let buffer = currentPage.audioBuffer;

      if (!buffer) {
        setIsGeneratingAudio(true);
        // Fetch audio
        const base64Audio = await generateSpeech(currentPage.text);
        buffer = await decodeAudioData(base64Audio, audioContextRef.current);
        
        // Cache buffer
        const newPages = [...pages];
        newPages[currentPageIndex] = { ...currentPage, audioBuffer: buffer };
        setPages(newPages);
        setIsGeneratingAudio(false);
      }

      // Play
      const source = audioContextRef.current.createBufferSource();
      source.buffer = buffer!;
      source.connect(audioContextRef.current.destination);
      source.onended = () => setIsPlaying(false);
      source.start();
      audioSourceRef.current = source;
      setIsPlaying(true);

    } catch (error) {
      console.error("Error playing audio:", error);
      setIsGeneratingAudio(false);
      setIsPlaying(false);
      alert("Can't read aloud right now.");
    }
  };

  const handleNext = () => {
    if (audioSourceRef.current) {
        audioSourceRef.current.stop();
        setIsPlaying(false);
    }
    if (currentPageIndex < pages.length - 1) setCurrentPageIndex(prev => prev + 1);
  };

  const handlePrev = () => {
    if (audioSourceRef.current) {
        audioSourceRef.current.stop();
        setIsPlaying(false);
    }
    if (currentPageIndex > 0) setCurrentPageIndex(prev => prev - 1);
  };

  return (
    <div className="flex flex-col h-full overflow-hidden">
      {/* Header / Nav */}
      <div className="flex items-center justify-between p-4 border-b border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800">
        <button onClick={onBack} className="flex items-center text-gray-600 dark:text-gray-300 hover:text-indigo-600 dark:hover:text-indigo-400">
          <svg className="w-5 h-5 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" /></svg>
          Back to Library
        </button>
        <h3 className="font-semibold text-lg text-gray-800 dark:text-white truncate max-w-md">{story.title}</h3>
        <div className="text-sm text-gray-500">
          Page {currentPageIndex + 1} of {pages.length}
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 overflow-y-auto p-4 md:p-8 bg-gray-50 dark:bg-gray-900 flex flex-col items-center">
        <div className="w-full max-w-4xl bg-white dark:bg-gray-800 rounded-3xl shadow-2xl overflow-hidden border border-gray-200 dark:border-gray-700 flex flex-col md:flex-row min-h-[600px]">
          
          {/* Image Section */}
          <div className="w-full md:w-1/2 bg-gray-100 dark:bg-gray-900 relative flex items-center justify-center border-b md:border-b-0 md:border-r border-gray-200 dark:border-gray-700">
            {currentPage.imageUrl ? (
              <img 
                src={currentPage.imageUrl} 
                alt="Story Illustration" 
                className="w-full h-full object-cover animate-fade-in" 
              />
            ) : (
              <div className="flex flex-col items-center justify-center p-8 text-center">
                 <div className="w-20 h-20 bg-indigo-100 dark:bg-indigo-900/30 rounded-full flex items-center justify-center mb-4 text-indigo-500">
                    <svg className="w-10 h-10" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>
                 </div>
                 <p className="text-gray-500 dark:text-gray-400 mb-6 max-w-xs text-sm italic">
                   "{currentPage.imagePrompt}"
                 </p>
                 <button
                   onClick={handleGenerateImage}
                   disabled={isGeneratingImage}
                   className="px-6 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-full font-medium transition-all shadow-lg hover:shadow-indigo-500/30 disabled:opacity-50 flex items-center gap-2"
                 >
                   {isGeneratingImage ? 'Painting...' : 'Reveal Magic Picture'}
                   {!isGeneratingImage && <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" /></svg>}
                 </button>
              </div>
            )}
          </div>

          {/* Text Section */}
          <div className="w-full md:w-1/2 p-8 md:p-12 flex flex-col justify-between">
            <div>
                <div className="font-serif text-2xl md:text-3xl leading-relaxed text-gray-800 dark:text-gray-100 mb-8">
                {currentPage.text}
                </div>
            </div>
            
            <div className="flex items-center gap-4 mt-4">
                <button 
                  onClick={handlePlayAudio}
                  disabled={isGeneratingAudio}
                  className={`flex items-center gap-2 px-4 py-2 rounded-full border transition-all ${isPlaying ? 'bg-red-50 border-red-200 text-red-600 dark:bg-red-900/20 dark:border-red-800 dark:text-red-400' : 'bg-white dark:bg-gray-700 border-gray-200 dark:border-gray-600 hover:border-indigo-300 text-gray-700 dark:text-gray-200'}`}
                >
                    {isGeneratingAudio ? (
                        <span className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin"></span>
                    ) : isPlaying ? (
                        <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24"><path d="M6 4h4v16H6V4zm8 0h4v16h-4V4z"/></svg>
                    ) : (
                        <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg>
                    )}
                    <span className="font-medium text-sm">{isPlaying ? 'Stop Reading' : (isGeneratingAudio ? 'Loading Voice...' : 'Read Aloud')}</span>
                </button>
            </div>
          </div>
        </div>

        {/* Controls */}
        <div className="flex items-center justify-center gap-6 mt-8">
            <button 
              onClick={handlePrev}
              disabled={currentPageIndex === 0}
              className="p-3 rounded-full bg-white dark:bg-gray-800 text-gray-600 dark:text-gray-300 shadow-md disabled:opacity-30 disabled:shadow-none hover:scale-110 transition-transform"
            >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" /></svg>
            </button>
            
            <div className="flex gap-2">
                {pages.map((_, idx) => (
                    <div key={idx} className={`w-2.5 h-2.5 rounded-full transition-colors ${idx === currentPageIndex ? 'bg-indigo-600' : 'bg-gray-300 dark:bg-gray-600'}`} />
                ))}
            </div>

            <button 
              onClick={handleNext}
              disabled={currentPageIndex === pages.length - 1}
              className="p-3 rounded-full bg-white dark:bg-gray-800 text-gray-600 dark:text-gray-300 shadow-md disabled:opacity-30 disabled:shadow-none hover:scale-110 transition-transform"
            >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" /></svg>
            </button>
        </div>
      </div>
    </div>
  );
};