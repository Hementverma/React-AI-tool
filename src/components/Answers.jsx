import { useState } from "react";
import SyntaxHighlighter from "react-syntax-highlighter/dist/cjs/light";
import { dark } from 'react-syntax-highlighter/dist/esm/styles/prism';
import ReactMarkdown from 'react-markdown';

const CodeBlock = ({ language, value }) => {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(value);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="relative my-4 rounded-xl overflow-hidden border border-zinc-300 dark:border-zinc-700 shadow-md bg-zinc-900">
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-2 bg-zinc-950/70 border-b border-zinc-800 text-xs text-zinc-400 font-mono">
        <span>{language || "code"}</span>
        <button
          onClick={handleCopy}
          className="flex items-center gap-1 hover:text-zinc-200 transition-colors cursor-pointer focus:outline-none"
        >
          {copied ? (
            <span className="text-green-400 font-medium">Copied!</span>
          ) : (
            <>
              <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 5H6a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2v-1M8 5a2 2 0 002 2h2a2 2 0 002-2M8 5a2 2 0 012-2h2a2 2 0 012 2m0 0h2a2 2 0 012 2v3m2 4H10m0 0l3-3m-3 3l3 3" />
              </svg>
              <span>Copy code</span>
            </>
          )}
        </button>
      </div>
      {/* Code */}
      <div className="text-sm overflow-x-auto p-4 font-mono leading-relaxed">
        <SyntaxHighlighter
          language={language}
          style={dark}
          PreTag="div"
          customStyle={{ margin: 0, padding: 0, background: "transparent" }}
        >
          {value}
        </SyntaxHighlighter>
      </div>
    </div>
  );
};

const Answer = ({ ans, type }) => {
  const isQuestion = type === 'q';

  // If this is a question, we render plain text (as it doesn't need heavy markdown styling)
  if (isQuestion) {
    return <span>{ans}</span>;
  }

  const renderer = {
    code({ node, inline, className, children, ...props }) {
      const match = /language-(\w+)/.exec(className || '');
      const value = String(children).replace(/\n$/, '');
      return !inline && match ? (
        <CodeBlock language={match[1]} value={value} />
      ) : (
        <code {...props} className="bg-zinc-200 dark:bg-zinc-800 px-1.5 py-0.5 rounded text-sm font-mono text-pink-600 dark:text-pink-400">
          {children}
        </code>
      );
    },
    h1: ({ children }) => <h1 className="text-2xl font-bold mt-6 mb-3 text-zinc-900 dark:text-white border-b border-zinc-200 dark:border-zinc-700/50 pb-2">{children}</h1>,
    h2: ({ children }) => <h2 className="text-xl font-bold mt-5 mb-2 text-zinc-900 dark:text-white">{children}</h2>,
    h3: ({ children }) => <h3 className="text-lg font-bold mt-4 mb-2 text-zinc-900 dark:text-white">{children}</h3>,
    p: ({ children }) => <p className="mb-4 leading-relaxed text-zinc-700 dark:text-zinc-300">{children}</p>,
    ul: ({ children }) => <ul className="list-disc pl-6 mb-4 space-y-1.5 text-zinc-700 dark:text-zinc-300">{children}</ul>,
    ol: ({ children }) => <ol className="list-decimal pl-6 mb-4 space-y-1.5 text-zinc-700 dark:text-zinc-300">{children}</ol>,
    li: ({ children }) => <li className="pl-1">{children}</li>,
    blockquote: ({ children }) => (
      <blockquote className="border-l-4 border-violet-500 pl-4 py-1 my-4 italic text-zinc-600 dark:text-zinc-400 bg-zinc-50 dark:bg-zinc-800/40 rounded-r-md">
        {children}
      </blockquote>
    ),
    table: ({ children }) => (
      <div className="overflow-x-auto my-4 rounded-xl border border-zinc-200 dark:border-zinc-700 shadow-sm">
        <table className="min-w-full divide-y divide-zinc-200 dark:divide-zinc-700 text-sm text-left">{children}</table>
      </div>
    ),
    thead: ({ children }) => <thead className="bg-zinc-50 dark:bg-zinc-800/60 font-semibold text-zinc-900 dark:text-zinc-100">{children}</thead>,
    tbody: ({ children }) => <tbody className="divide-y divide-zinc-200 dark:divide-zinc-700/50 bg-white dark:bg-zinc-900/50">{children}</tbody>,
    tr: ({ children }) => <tr className="hover:bg-zinc-50/50 dark:hover:bg-zinc-800/30 transition-colors">{children}</tr>,
    th: ({ children }) => <th className="px-4 py-3 font-semibold border-b border-zinc-200 dark:border-zinc-700">{children}</th>,
    td: ({ children }) => <td className="px-4 py-3 border-b border-zinc-100 dark:border-zinc-800/40 text-zinc-700 dark:text-zinc-300">{children}</td>,
  };

  return (
    <div className="markdown-body">
      <ReactMarkdown components={renderer}>{ans}</ReactMarkdown>
    </div>
  );
};

export default Answer;