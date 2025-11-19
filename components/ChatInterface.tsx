import React, { useState, useRef, useEffect } from 'react';
import { generateStoryFromPrompt } from '../services/gemini';
import { Story } from '../types';

interface ChatInterfaceProps {
  onStoryGenerated: (story: Story) => void;
}

export const ChatInterface: React.FC<ChatInterfaceProps> = ({ onStoryGenerated }) => {
  const [prompt, setPrompt] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // Auto-resize textarea
  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = `${textareaRef.current.scrollHeight}px`;
    }
  }, [prompt]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!prompt.trim() || isGenerating) return;

    setIsGenerating(true);
    try {
      const story = await generateStoryFromPrompt(prompt);
      onStoryGenerated(story);
    } catch (error) {
      console.error("Failed to generate story", error);
      alert("Oops! Something went wrong while creating your magic story. Please try again.");
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="flex flex-col items-center justify-center h-full px-4">
      <div className="w-full max-w-2xl text-center mb-10">
        <h2 className="text-4xl font-bold mb-4 bg-clip-text text-transparent bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500">
          What story shall we tell today?
        </h2>
        <p className="text-gray-500 dark:text-gray-400 text-lg">
          Describe a hero, a place, or an adventure. The magic starts here.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="w-full max-w-3xl relative group">
        <div className="absolute -inset-1 bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 rounded-2xl blur opacity-20 group-hover:opacity-40 transition duration-500"></div>
        <div className="relative bg-white dark:bg-gray-800 rounded-xl shadow-xl border border-gray-200 dark:border-gray-700 overflow-hidden flex flex-col">
          <textarea
            ref={textareaRef}
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder="Example: A brave robot who loves to bake cookies on Mars..."
            className="w-full p-4 md:p-6 bg-transparent border-none outline-none text-gray-800 dark:text-gray-100 text-lg resize-none max-h-60"
            rows={1}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                handleSubmit(e);
              }
            }}
          />
          <div className="px-4 pb-4 flex justify-between items-center">
            <div className="flex gap-2">
                {/* Suggestion chips could go here */}
            </div>
            <button
              type="submit"
              disabled={!prompt.trim() || isGenerating}
              className={`p-2 rounded-lg transition-all duration-200 ${
                prompt.trim() && !isGenerating
                  ? 'bg-indigo-600 text-white shadow-md hover:bg-indigo-700'
                  : 'bg-gray-100 dark:bg-gray-700 text-gray-400 cursor-not-allowed'
              }`}
            >
              {isGenerating ? (
                <div className="w-6 h-6 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
              ) : (
                <svg className="w-6 h-6 transform rotate-90" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
                </svg>
              )}
            </button>
          </div>
        </div>
      </form>

      {/* Quick Suggestions */}
      <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-4 w-full max-w-3xl">
        {[
          "A dinosaur who wants to be a dancer",
          "Two cats solving mysteries in space",
          "A magical tree that grows candy"
        ].map((suggestion) => (
          <button
            key={suggestion}
            onClick={() => setPrompt(suggestion)}
            className="p-4 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800/50 hover:bg-gray-50 dark:hover:bg-gray-750 transition text-left text-sm text-gray-600 dark:text-gray-300"
          >
            {suggestion}
          </button>
        ))}
      </div>
    </div>
  );
};