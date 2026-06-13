interface SuggestedPromptsProps {
  prompts: string[];
  onClick: (text: string) => void;
}

export default function SuggestedPrompts({ prompts, onClick }: SuggestedPromptsProps) {
  return (
    <div className="flex flex-wrap gap-2">
      {prompts.map((prompt, i) => (
        <button
          key={i}
          onClick={() => onClick(prompt)}
          className="px-3 py-1.5 text-xs font-medium rounded-full border border-emerald-300 dark:border-emerald-600 text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-900/30 hover:bg-emerald-100 dark:hover:bg-emerald-900/50 transition"
        >
          {prompt}
        </button>
      ))}
    </div>
  );
}
