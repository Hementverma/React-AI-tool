import Answer from "./Answers";

const QuestionAnswer = ({ item, index }) => {
  const isQuestion = item.type === "q";

  return (
    <div className={`flex w-full mb-6 ${isQuestion ? "justify-end" : "justify-start animate-fade-in"}`}>
      <div className={`flex max-w-[85%] sm:max-w-[75%] ${isQuestion ? "flex-row-reverse" : "flex-row"} gap-3`}>
        
        {/* Avatar */}
        <div className={`flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold ${
          isQuestion 
            ? "bg-gradient-to-tr from-pink-500 to-violet-600 text-white shadow-sm"
            : "bg-gradient-to-tr from-blue-600 via-purple-600 to-pink-500 text-white shadow-md animate-pulse"
        }`}>
          {isQuestion ? (
            <span>U</span>
          ) : (
            <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19.428 15.428a2 2 0 00-1.022-.547l-2.387-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z" />
            </svg>
          )}
        </div>

        {/* Message Bubble / Content */}
        <div className="flex flex-col">
          {isQuestion ? (
            <div className="px-4 py-2.5 rounded-2xl bg-zinc-100 dark:bg-zinc-800 text-zinc-900 dark:text-zinc-100 shadow-sm border border-zinc-200/50 dark:border-zinc-700/50 rounded-tr-none text-left">
              <span className="whitespace-pre-wrap text-[15px] leading-relaxed"><Answer ans={item.text} totalResult={1} index={index} type={item.type} /></span>
            </div>
          ) : (
            <div className="px-1 py-0.5 text-zinc-900 dark:text-zinc-100 text-left">
              <div className="text-[15px] leading-relaxed prose prose-sm dark:prose-invert max-w-none">
                <Answer ans={item.text} totalResult={1} index={index} type={item.type} />
              </div>
            </div>
          )}
        </div>

      </div>
    </div>
  );
};

export default QuestionAnswer;