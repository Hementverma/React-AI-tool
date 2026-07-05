import { useEffect, useRef, useState } from "react";
import "./App.css";
import { URL } from "./constants";
import RecentSearch from "./components/RecentSearch";
import QuestionAnswer from "./components/QuestionAnswer";

function App() {
  const [question, setQuestion] = useState("");
  const [result, setResult] = useState([]);
  const [recentHistory, setRecentHistory] = useState(
    JSON.parse(localStorage.getItem("history")) || []
  );
  const [selectedHistory, setSelectedHistory] = useState("");
  const scrollToAns = useRef(null);
  const [loader, setLoader] = useState(false);
  const [darkMode, setDarkMode] = useState("dark");
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);

  // Settings Modal State
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [customApiKey, setCustomApiKey] = useState(
    localStorage.getItem("custom_gemini_api_key") || ""
  );

  // 🌙 Dark Mode Effect
  useEffect(() => {
    if (darkMode === "dark") {
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
    }
  }, [darkMode]);

  // Adjust sidebar state on window resize
  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth < 768) {
        setIsSidebarOpen(false);
      } else {
        setIsSidebarOpen(true);
      }
    };
    window.addEventListener("resize", handleResize);
    handleResize(); // run initially
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  // 🚀 Ask Question
  const askQuestion = async (overrideText) => {
    const payloadText = (typeof overrideText === "string" ? overrideText : question) || selectedHistory;
    if (!payloadText.trim()) return;

    // Save search history locally
    let history = JSON.parse(localStorage.getItem("history")) || [];
    history = [
      payloadText.charAt(0).toUpperCase() + payloadText.slice(1).trim(),
      ...history,
    ];
    // Keep last 20 queries, remove duplicates
    history = [...new Set(history)].slice(0, 20);
    localStorage.setItem("history", JSON.stringify(history));
    setRecentHistory(history);

    // If query was from history, clear selected history state
    setSelectedHistory("");
    setQuestion("");

    // Prepare payload
    const payload = {
      contents: [
        {
          parts: [{ text: payloadText }],
        },
      ],
    };

    // Determine the API Endpoint URL
    const activeKey = localStorage.getItem("custom_gemini_api_key");
    const activeUrl = activeKey
      ? `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${activeKey}`
      : URL;

    try {
      setLoader(true);

      // Append the question bubble instantly
      setResult((prev) => [...prev, { type: "q", text: payloadText }]);

      const response = await fetch(activeUrl, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });

      const data = await response.json();
      console.log("API RESPONSE 👉", data);

      if (data.error) {
        throw new Error(data.error.message || "API Error");
      }

      const answerText = data?.candidates?.[0]?.content?.parts?.[0]?.text;
      const finalAnswer = answerText || "No response content received. 😕";

      setResult((prev) => [...prev, { type: "a", text: finalAnswer }]);

      setTimeout(() => {
        scrollToAns.current?.scrollTo({
          top: scrollToAns.current.scrollHeight,
          behavior: "smooth",
        });
      }, 100);

    } catch (error) {
      console.error("Fetch error:", error);
      setResult((prev) => [
        ...prev,
        {
          type: "a",
          text: `**Error:** Failed to connect to Gemini API. ${error.message || ""}\n\n*Tip: Check your API Key settings at the bottom-left.* 😢`,
        },
      ]);
    } finally {
      setLoader(false);
      setTimeout(() => {
        scrollToAns.current?.scrollTo({
          top: scrollToAns.current.scrollHeight,
          behavior: "smooth",
        });
      }, 50);
    }
  };

  // ⌨️ Enter key handler
  const isEnter = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      askQuestion();
    }
  };

  // 🔁 History click auto ask
  useEffect(() => {
    if (selectedHistory) {
      askQuestion(selectedHistory);
    }
  }, [selectedHistory]);

  const handleNewChat = () => {
    setResult([]);
    setQuestion("");
    setSelectedHistory("");
  };

  const saveSettings = (key) => {
    localStorage.setItem("custom_gemini_api_key", key);
    setCustomApiKey(key);
    setIsSettingsOpen(false);
  };

  const clearCustomKey = () => {
    localStorage.removeItem("custom_gemini_api_key");
    setCustomApiKey("");
    setIsSettingsOpen(false);
  };

  const suggestionCards = [
    {
      title: "Write code",
      desc: "Implement a clean JavaScript Quicksort algorithm.",
      text: "Write a clean JavaScript function to find the longest common subsequence in two strings and explain its time complexity.",
      icon: "💻",
    },
    {
      title: "Draft an email",
      desc: "Draft a polite delay notice email to a client.",
      text: "Draft a polite email to a client explaining a project delay of one week due to technical testing issues.",
      icon: "✉️",
    },
    {
      title: "Brainstorm startup names",
      desc: "Get names for a new SaaS platform.",
      text: "Suggest 5 creative and modern brand names for a SaaS startup building developer productivity tools with AI.",
      icon: "💡",
    },
    {
      title: "Explain a concept",
      desc: "Explain React Server Components clearly.",
      text: "Explain what React Server Components (RSC) are, how they differ from SSR, and why they are useful in simple terms.",
      icon: "🧠",
    },
  ];

  return (
    <div className={`flex h-screen w-screen overflow-hidden ${darkMode === "dark" ? "dark bg-[#131314]" : "light bg-[#ffffff]"}`}>
      
      {/* Sidebar Component */}
      <RecentSearch
        recentHistory={recentHistory}
        setRecentHistory={setRecentHistory}
        setSelectedHistory={setSelectedHistory}
        onNewChat={handleNewChat}
        onOpenSettings={() => setIsSettingsOpen(true)}
        isSidebarOpen={isSidebarOpen}
        setIsSidebarOpen={setIsSidebarOpen}
        darkMode={darkMode}
        setDarkMode={setDarkMode}
      />

      {/* Main Container */}
      <div className="flex-1 flex flex-col h-full overflow-hidden relative">
        
        {/* Navbar */}
        <header className="flex items-center justify-between px-6 py-4 border-b border-zinc-200/50 dark:border-zinc-800/80">
          <div className="flex items-center gap-3">
            {/* Sidebar toggle button */}
            {!isSidebarOpen && (
              <button
                onClick={() => setIsSidebarOpen(true)}
                className="p-2 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-full transition-colors cursor-pointer"
                title="Expand sidebar"
              >
                <svg className="w-5 h-5 text-zinc-600 dark:text-zinc-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                </svg>
              </button>
            )}
            
            {/* Model Selector Dropdown */}
            <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors cursor-pointer">
              <span className="text-sm font-semibold text-zinc-800 dark:text-zinc-200">Gemini 2.5 Flash</span>
              <svg className="w-4 h-4 text-zinc-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
              </svg>
            </div>
          </div>

          {/* User profile and status indicators */}
          <div className="flex items-center gap-3">
            {customApiKey && (
              <span className="text-xs px-2.5 py-1 bg-green-500/10 text-green-500 rounded-full font-medium border border-green-500/25">
                Custom API Key
              </span>
            )}
            <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-pink-500 to-purple-600 flex items-center justify-center text-white font-bold shadow-sm">
              U
            </div>
          </div>
        </header>

        {/* Chat / Welcome Area */}
        <main
          ref={scrollToAns}
          className="flex-1 overflow-y-auto px-4 sm:px-6 md:px-8 py-6 custom-scrollbar flex flex-col items-center"
        >
          {result.length === 0 ? (
            /* Welcome / Starter View */
            <div className="max-w-[850px] w-full mt-10 md:mt-16 flex flex-col text-left px-4">
              
              {/* Animated Gradient Greeting */}
              <h1 className="text-4xl sm:text-5xl font-semibold tracking-tight leading-tight">
                <span className="bg-clip-text text-transparent bg-gradient-to-r from-blue-500 via-purple-500 to-pink-500 dark:from-blue-400 dark:via-purple-400 dark:to-pink-400">
                  Hello, HexaMind User.
                </span>
              </h1>
              <h2 className="text-3xl sm:text-4xl font-semibold tracking-tight text-zinc-400 dark:text-zinc-500 mt-2 mb-12">
                How can I help you today?
              </h2>

              {/* Suggestions Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 w-full">
                {suggestionCards.map((card, idx) => (
                  <div
                    key={idx}
                    onClick={() => askQuestion(card.text)}
                    className="p-5 rounded-2xl bg-zinc-50 dark:bg-zinc-800/40 hover:bg-zinc-100 dark:hover:bg-zinc-800/70 border border-zinc-200/50 dark:border-zinc-700/30 cursor-pointer transition-all duration-200 hover:scale-[1.02] flex flex-col justify-between h-[180px] shadow-sm relative group"
                  >
                    <div className="flex flex-col text-left">
                      <span className="text-sm font-semibold text-zinc-800 dark:text-zinc-200 mb-1">
                        {card.title}
                      </span>
                      <span className="text-xs text-zinc-500 dark:text-zinc-400 font-light leading-relaxed">
                        {card.desc}
                      </span>
                    </div>
                    
                    <div className="flex items-center justify-between mt-4">
                      <span className="text-lg">{card.icon}</span>
                      <span className="opacity-0 group-hover:opacity-100 transition-opacity p-1 bg-blue-500/10 dark:bg-blue-400/10 text-blue-500 dark:text-blue-400 rounded-full">
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 5l7 7m0 0l-7 7m7-7H3" />
                        </svg>
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            /* Chat Message History */
            <div className="max-w-[850px] w-full px-4 flex flex-col">
              {result.map((item, index) => (
                <QuestionAnswer key={index} item={item} index={index} />
              ))}
              
              {/* Loader/Thinking indicator */}
              {loader && (
                <div className="flex justify-start gap-3 mb-6 animate-pulse">
                  <div className="w-8 h-8 rounded-full thinking-sparkle flex items-center justify-center text-white font-bold shadow-md">
                    <svg className="w-5 h-5 animate-spin" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                    </svg>
                  </div>
                  <div className="flex flex-col text-left py-1">
                    <span className="text-sm font-medium text-zinc-500 dark:text-zinc-400">
                      Gemini is generating response...
                    </span>
                  </div>
                </div>
              )}
            </div>
          )}
        </main>

        {/* Input Bar Section */}
        <footer className="w-full flex flex-col items-center px-4 py-4 md:py-6 bg-gradient-to-t from-[#131314]/90 to-transparent">
          <div className="max-w-[850px] w-full flex flex-col">
            
            {/* Main Input Form */}
            <div className="flex items-center gap-2 p-2.5 pl-4 rounded-full bg-zinc-100 dark:bg-zinc-800 border border-zinc-200/50 dark:border-zinc-700/50 shadow-md">
              <input
                type="text"
                value={question}
                onKeyDown={isEnter}
                onChange={(e) => setQuestion(e.target.value)}
                className="flex-1 bg-transparent border-none outline-none text-zinc-900 dark:text-zinc-100 placeholder-zinc-500 text-[15px] py-1 px-1"
                placeholder="Ask Gemini anything..."
                disabled={loader}
              />
              
              <div className="flex items-center gap-1.5 pr-1">
                {/* Gear settings button */}
                <button
                  onClick={() => setIsSettingsOpen(true)}
                  className="p-2.5 text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200 hover:bg-zinc-200 dark:hover:bg-zinc-700 rounded-full transition-colors cursor-pointer"
                  title="Configure custom API Key"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                  </svg>
                </button>

                {/* Send button */}
                <button
                  onClick={() => askQuestion()}
                  className={`p-2.5 rounded-full transition-all duration-200 cursor-pointer ${
                    question.trim() && !loader
                      ? "bg-blue-600 hover:bg-blue-700 text-white shadow-sm"
                      : "text-zinc-400 dark:text-zinc-500 bg-transparent hover:bg-zinc-200 dark:hover:bg-zinc-700"
                  }`}
                  disabled={loader}
                  title="Send message"
                >
                  <svg className="w-5 h-5 transform rotate-90" fill="currentColor" viewBox="0 0 20 20">
                    <path d="M10.894 2.553a1 1 0 00-1.788 0l-7 14a1 1 0 001.169 1.409l5-1.429A1 1 0 009 15.571V11a1 1 0 112 0v4.571a1 1 0 00.725.962l5 1.428a1 1 0 001.17-1.408l-7-14z" />
                  </svg>
                </button>
              </div>
            </div>

            {/* Disclaimer footer */}
            <span className="text-[11px] text-zinc-400 dark:text-zinc-500 text-center mt-2.5 font-light">
              Gemini may display inaccurate info, including about people, so double-check its responses.
            </span>
          </div>
        </footer>

      </div>

      {/* Settings Modal (API Key Management) */}
      {isSettingsOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-in">
          <div className="w-full max-w-md bg-white dark:bg-[#1e1f20] rounded-3xl border border-zinc-200/50 dark:border-zinc-800/80 shadow-2xl p-6 overflow-hidden">
            <h3 className="text-lg font-semibold text-zinc-900 dark:text-zinc-100 mb-2">
              Gemini API Settings
            </h3>
            <p className="text-xs text-zinc-500 dark:text-zinc-400 mb-6 leading-relaxed">
              Enter your personal Google Gemini API key to override the default shared key. Your key will be saved locally in your browser.
            </p>

            <div className="mb-6">
              <label className="block text-xs font-semibold text-zinc-500 dark:text-zinc-400 uppercase tracking-wide mb-2">
                API Key
              </label>
              <input
                type="password"
                defaultValue={customApiKey}
                id="modal-api-key-input"
                className="w-full p-3 rounded-xl bg-zinc-50 dark:bg-zinc-800/60 border border-zinc-200 dark:border-zinc-700/50 outline-none text-sm text-zinc-900 dark:text-zinc-100 placeholder-zinc-400"
                placeholder="AIzaSy..."
              />
              <span className="block text-[11px] text-zinc-400 dark:text-zinc-500 mt-2">
                Need an API key? You can get a free one at{" "}
                <a
                  href="https://aistudio.google.com/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-blue-500 hover:underline"
                >
                  Google AI Studio
                </a>.
              </span>
            </div>

            <div className="flex items-center justify-between gap-3 border-t border-zinc-200/50 dark:border-zinc-800/50 pt-4">
              <button
                onClick={clearCustomKey}
                className="px-4 py-2 text-xs font-medium text-red-500 hover:bg-red-500/10 rounded-lg transition-colors cursor-pointer"
              >
                Clear Key
              </button>
              
              <div className="flex items-center gap-3">
                <button
                  onClick={() => setIsSettingsOpen(false)}
                  className="px-4 py-2 text-xs font-medium text-zinc-500 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-lg transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  onClick={() => {
                    const keyVal = document.getElementById("modal-api-key-input")?.value || "";
                    saveSettings(keyVal);
                  }}
                  className="px-4 py-2 text-xs font-medium bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors shadow-sm cursor-pointer"
                >
                  Save
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}

export default App;
