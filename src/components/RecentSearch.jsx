import { useState } from "react";

function RecentSearch({
  recentHistory,
  setRecentHistory,
  setSelectedHistory,
  onNewChat,
  onOpenSettings,
  isSidebarOpen,
  setIsSidebarOpen,
  darkMode,
  setDarkMode,
}) {
  const clearHistory = () => {
    if (window.confirm("Are you sure you want to clear all history?")) {
      localStorage.removeItem("history");
      setRecentHistory([]);
    }
  };

  const deleteHistoryItem = (e, itemToDelete) => {
    e.stopPropagation(); // prevent triggering the click on history item
    const history = JSON.parse(localStorage.getItem("history")) || [];
    const updated = history.filter((item) => item !== itemToDelete);
    setRecentHistory(updated);
    localStorage.setItem("history", JSON.stringify(updated));
  };

  return (
    <div
      className={`fixed md:relative top-0 left-0 h-full z-40 transition-all duration-300 ease-in-out flex flex-col border-r border-zinc-200/50 dark:border-zinc-800/80 ${
        isSidebarOpen ? "w-[280px]" : "w-0 -translate-x-full md:w-0 md:translate-x-0 overflow-hidden"
      } bg-[#f0f4f9] dark:bg-[#1e1f20] text-zinc-800 dark:text-zinc-200`}
    >
      <div className="flex flex-col h-full p-4 justify-between">
        
        {/* Top Section */}
        <div className="flex flex-col overflow-hidden">
          {/* Header & Collapse Toggle */}
          <div className="flex items-center justify-between mb-6">
            <button
              onClick={() => setIsSidebarOpen(false)}
              className="p-2 hover:bg-zinc-200 dark:hover:bg-zinc-800 rounded-full transition-colors cursor-pointer md:hidden"
              title="Close sidebar"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
            <span className="font-bold text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-violet-600 dark:from-blue-400 dark:to-violet-400 text-lg tracking-wide pl-2">
              HexaMind
            </span>
          </div>

          {/* New Chat Button */}
          <button
            onClick={onNewChat}
            className="flex items-center gap-3 px-4 py-3 bg-zinc-200/70 hover:bg-zinc-300/60 dark:bg-zinc-800/60 dark:hover:bg-zinc-700/80 rounded-full text-sm font-medium transition-all duration-200 shadow-sm cursor-pointer border border-zinc-300/40 dark:border-zinc-700/40 w-fit mb-6"
          >
            <svg className="w-5 h-5 text-blue-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
            <span>New chat</span>
          </button>

          {/* Recent Header */}
          <div className="flex items-center justify-between px-2 mb-2">
            <span className="text-xs font-semibold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider">
              Recent
            </span>
            {recentHistory.length > 0 && (
              <button
                onClick={clearHistory}
                className="p-1 hover:bg-zinc-200 dark:hover:bg-zinc-800 rounded-full transition-colors text-zinc-400 hover:text-red-500 cursor-pointer"
                title="Clear all history"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                </svg>
              </button>
            )}
          </div>

          {/* History List */}
          <div className="overflow-y-auto flex-grow custom-scrollbar space-y-1 max-h-[calc(100vh-270px)] pr-1">
            {recentHistory.length === 0 ? (
              <div className="text-zinc-400 dark:text-zinc-500 text-xs px-3 py-4 italic">
                Your recent searches will appear here.
              </div>
            ) : (
              recentHistory.map((item, index) => (
                <div
                  key={`${item}-${index}`}
                  onClick={() => setSelectedHistory(item)}
                  className="group flex items-center justify-between px-3 py-2.5 rounded-full hover:bg-zinc-200/60 dark:hover:bg-zinc-800/60 cursor-pointer transition-all duration-150 text-sm font-light text-zinc-700 dark:text-zinc-300"
                >
                  <div className="flex items-center gap-3 overflow-hidden w-full pr-1">
                    <svg className="w-4 h-4 text-zinc-400 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                    </svg>
                    <span className="truncate w-full text-left">{item}</span>
                  </div>
                  <button
                    onClick={(e) => deleteHistoryItem(e, item)}
                    className="opacity-0 group-hover:opacity-100 p-1 hover:bg-zinc-300 dark:hover:bg-zinc-700 rounded-full text-zinc-400 hover:text-red-500 transition-all duration-150 cursor-pointer"
                    title="Delete item"
                  >
                    <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  </button>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Bottom Section */}
        <div className="border-t border-zinc-200/80 dark:border-zinc-800/80 pt-4 flex flex-col gap-2">
          {/* Settings Trigger */}
          <button
            onClick={onOpenSettings}
            className="flex items-center gap-3 px-3 py-2 rounded-lg hover:bg-zinc-200/50 dark:hover:bg-zinc-800/50 text-sm font-medium transition-colors text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100 cursor-pointer w-full text-left"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
            </svg>
            <span>API Settings</span>
          </button>

          {/* Theme Toggle */}
          <button
            onClick={() => setDarkMode(darkMode === "dark" ? "light" : "dark")}
            className="flex items-center gap-3 px-3 py-2 rounded-lg hover:bg-zinc-200/50 dark:hover:bg-zinc-800/50 text-sm font-medium transition-colors text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100 cursor-pointer w-full text-left"
          >
            {darkMode === "dark" ? (
              <>
                <svg className="w-5 h-5 text-yellow-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364-6.364l-.707.707M6.343 17.657l-.707.707m2.828-9.9a5 5 0 117.07 7.07l-7.07-7.07z" />
                </svg>
                <span>Light Mode</span>
              </>
            ) : (
              <>
                <svg className="w-5 h-5 text-indigo-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z" />
                </svg>
                <span>Dark Mode</span>
              </>
            )}
          </button>
        </div>
        
      </div>
    </div>
  );
}

export default RecentSearch;