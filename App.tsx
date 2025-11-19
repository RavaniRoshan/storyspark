import React, { useState, useEffect } from 'react';
import { Layout } from './components/Layout';
import { Login } from './components/Login';
import { ChatInterface } from './components/ChatInterface';
import { StoryViewer } from './components/StoryViewer';
import { User, AppView, Story } from './types';

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  
  // Initialize dark mode safely based on system preference
  const [darkMode, setDarkMode] = useState(() => {
    if (typeof window !== 'undefined' && window.matchMedia) {
      return window.matchMedia('(prefers-color-scheme: dark)').matches;
    }
    return false;
  });

  const [currentView, setCurrentView] = useState<AppView>(AppView.LOGIN);
  const [stories, setStories] = useState<Story[]>([]);
  const [activeStoryId, setActiveStoryId] = useState<string | undefined>(undefined);

  // Persist theme changes to DOM
  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [darkMode]);

  const handleLogin = (loggedInUser: User) => {
    setUser(loggedInUser);
    setCurrentView(AppView.CREATE_STORY);
  };

  const handleLogout = () => {
    setUser(null);
    setCurrentView(AppView.LOGIN);
    setActiveStoryId(undefined);
  };

  const handleStoryGenerated = (story: Story) => {
    setStories(prev => [story, ...prev]);
    setActiveStoryId(story.id);
    setCurrentView(AppView.READ_STORY);
  };

  const handleSelectStory = (story: Story) => {
    setActiveStoryId(story.id);
    setCurrentView(AppView.READ_STORY);
  };

  const handleNavigate = (view: AppView) => {
    setCurrentView(view);
    if (view === AppView.CREATE_STORY) {
      setActiveStoryId(undefined);
    }
  };

  const activeStory = stories.find(s => s.id === activeStoryId);

  // Early return for Login screen must happen AFTER all hooks are declared
  if (!user) {
    return (
        <div className={darkMode ? 'dark' : ''}>
            <Login onLogin={handleLogin} />
        </div>
    );
  }

  return (
    <Layout
      user={user}
      currentView={currentView}
      stories={stories}
      activeStoryId={activeStoryId}
      darkMode={darkMode}
      toggleDarkMode={() => setDarkMode(!darkMode)}
      onNavigate={handleNavigate}
      onSelectStory={handleSelectStory}
      onLogout={handleLogout}
    >
      {currentView === AppView.CREATE_STORY && (
        <ChatInterface onStoryGenerated={handleStoryGenerated} />
      )}
      
      {currentView === AppView.READ_STORY && activeStory && (
        <StoryViewer 
            story={activeStory} 
            onBack={() => handleNavigate(AppView.CREATE_STORY)} 
        />
      )}
      
      {currentView === AppView.READ_STORY && !activeStory && (
          <div className="flex items-center justify-center h-full text-gray-400">Story not found.</div>
      )}
    </Layout>
  );
}