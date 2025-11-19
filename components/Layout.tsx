import React from 'react';
import { User, Story, AppView } from '../types';

interface LayoutProps {
  user: User;
  currentView: AppView;
  stories: Story[];
  activeStoryId?: string;
  darkMode: boolean;
  toggleDarkMode: () => void;
  onNavigate: (view: AppView) => void;
  onSelectStory: (story: Story) => void;
  onLogout: () => void;
  children: React.ReactNode;
}

export const Layout: React.FC<LayoutProps> = ({ 
  user, 
  currentView, 
  stories, 
  activeStoryId, 
  darkMode, 
  toggleDarkMode,
  onNavigate,
  onSelectStory,
  onLogout,
  children 
}) => {
  return (
    <div className={`flex h-screen w-screen ${darkMode ? 'dark' : ''}`}>
      {/* Sidebar - Figma Style */}
      <div className="w-64 bg-gray-900 text-gray-300 flex flex-col flex-shrink-0 border-r border-gray-800">
        <div className="p-4 border-b border-gray-800 flex items-center gap-3">
            <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center text-white font-bold">S</div>
            <span className="font-semibold text-white">StorySpark</span>
        </div>

        <div className="p-2 flex-1 overflow-y-auto">
            <div className="mb-6 mt-2 px-2">
                <button 
                    onClick={() => onNavigate(AppView.CREATE_STORY)}
                    className={`w-full flex items-center gap-3 px-3 py-2 rounded-md transition-colors ${currentView === AppView.CREATE_STORY ? 'bg-indigo-600 text-white' : 'hover:bg-gray-800 text-gray-300'}`}
                >
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" /></svg>
                    New Story
                </button>
            </div>

            <div className="px-4 mb-2 text-xs font-semibold text-gray-500 uppercase tracking-wider">Your Library</div>
            <ul>
                {stories.length === 0 && (
                    <li className="px-4 text-sm text-gray-600 italic">No stories yet. Create one!</li>
                )}
                {stories.map(story => (
                    <li key={story.id}>
                        <button
                            onClick={() => onSelectStory(story)}
                            className={`w-full text-left px-4 py-2 text-sm rounded-md truncate transition-colors mb-1 flex items-center gap-2 ${activeStoryId === story.id ? 'bg-gray-800 text-white' : 'hover:bg-gray-800'}`}
                        >
                            <svg className="w-4 h-4 opacity-50" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" /></svg>
                            <span className="truncate">{story.title}</span>
                        </button>
                    </li>
                ))}
            </ul>
        </div>

        {/* User Profile & Footer */}
        <div className="p-4 border-t border-gray-800 bg-gray-900">
            <div className="flex items-center gap-3 mb-4">
                <img src={user.avatar} alt="Avatar" className="w-8 h-8 rounded-full bg-gray-700" />
                <div className="flex-1 overflow-hidden">
                    <div className="text-sm font-medium text-white truncate">{user.name}</div>
                    <div className="text-xs text-gray-500 truncate">{user.email}</div>
                </div>
            </div>
            <div className="flex items-center justify-between">
                 <button onClick={toggleDarkMode} className="p-2 text-gray-400 hover:text-white rounded-md hover:bg-gray-800 transition-colors">
                    {darkMode ? (
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z" /></svg>
                    ) : (
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z" /></svg>
                    )}
                 </button>
                 <button onClick={onLogout} className="p-2 text-gray-400 hover:text-red-400 rounded-md hover:bg-gray-800 transition-colors">
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" /></svg>
                 </button>
            </div>
        </div>
      </div>

      {/* Main Canvas */}
      <div className="flex-1 bg-gray-50 dark:bg-gray-900 text-gray-900 dark:text-gray-100 overflow-hidden relative">
        {children}
      </div>
    </div>
  );
};