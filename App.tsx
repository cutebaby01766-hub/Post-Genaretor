
import React, { useState, useEffect, useCallback } from 'react';
import Header from './components/Header';
import Home from './components/Home';
import Settings from './components/Settings';
import type { Page, FullSchedule, Post } from './types';
import { Page as PageEnum } from './types';
import { INITIAL_SCHEDULE } from './constants';
import { generatePostAndImage } from './services/geminiService';

const App: React.FC = () => {
  const [page, setPage] = useState<Page>(PageEnum.Home);
  const [apiKey, setApiKey] = useState<string>('');
  const [schedule, setSchedule] = useState<FullSchedule>(INITIAL_SCHEDULE);
  const [error, setError] = useState<string | null>(null);
  const [loadingStates, setLoadingStates] = useState<boolean[][]>(
    Array(7).fill(Array(3).fill(false))
  );

  useEffect(() => {
    const savedApiKey = localStorage.getItem('gemini_api_key') || '';
    setApiKey(savedApiKey);

    const savedSchedule = localStorage.getItem('social_schedule');
    if (savedSchedule) {
      setSchedule(JSON.parse(savedSchedule));
    }

    if (!savedApiKey) {
      setPage(PageEnum.Settings);
    }
  }, []);

  const handleSetApiKey = (key: string) => {
    setApiKey(key);
    if(key) {
      setPage(PageEnum.Home);
    }
  };

  const updatePost = useCallback((dayIndex: number, slotIndex: number, newPostData: Partial<Post>) => {
    setSchedule(prevSchedule => {
      const newSchedule = JSON.parse(JSON.stringify(prevSchedule));
      newSchedule[dayIndex][slotIndex] = { ...newSchedule[dayIndex][slotIndex], ...newPostData };
      localStorage.setItem('social_schedule', JSON.stringify(newSchedule));
      return newSchedule;
    });
  }, []);

  const setLoading = (dayIndex: number, slotIndex: number, isLoading: boolean) => {
    setLoadingStates(prev => {
      const newStates = prev.map(row => [...row]);
      newStates[dayIndex][slotIndex] = isLoading;
      return newStates;
    });
  };

  const generatePost = useCallback(async (prompt: string, dayIndex: number, slotIndex: number) => {
    if (!apiKey) {
      setError("API Key not set. Please go to Settings.");
      setPage(PageEnum.Settings);
      return;
    }
    setError(null);
    setLoading(dayIndex, slotIndex, true);

    try {
      const result = await generatePostAndImage(prompt, apiKey);
      updatePost(dayIndex, slotIndex, {
        generatedText: result.text,
        generatedImage: result.imageUrl,
      });
    } catch (err) {
      console.error(err);
      setError(err instanceof Error ? err.message : "An unknown error occurred.");
    } finally {
      setLoading(dayIndex, slotIndex, false);
    }
  }, [apiKey, updatePost]);


  const renderPage = () => {
    switch (page) {
      case PageEnum.Home:
        return apiKey ? 
          <Home 
            schedule={schedule} 
            updatePost={updatePost} 
            generatePost={generatePost}
            loadingStates={loadingStates}
          /> : 
          <div className="text-center p-8 text-yellow-300">Please set your API Key in the Settings page to begin.</div>;
      case PageEnum.Settings:
        return <Settings apiKey={apiKey} setApiKey={handleSetApiKey} />;
      default:
        return <Home 
            schedule={schedule} 
            updatePost={updatePost} 
            generatePost={generatePost}
            loadingStates={loadingStates}
          />;
    }
  };

  return (
    <div className="min-h-screen bg-gray-900 text-gray-100">
      <Header activePage={page} setPage={setPage} apiKeySet={!!apiKey} />
      <main>
        {error && (
          <div className="container mx-auto p-4">
            <div className="bg-red-800 border border-red-600 text-white px-4 py-3 rounded relative" role="alert">
              <strong className="font-bold">Error: </strong>
              <span className="block sm:inline">{error}</span>
            </div>
          </div>
        )}
        {renderPage()}
      </main>
    </div>
  );
};

export default App;
