import { Button } from "@/components/ui/button";

interface SuggestionChipsProps {
  suggestions: string[];
  onSuggestionClick: (suggestion: string) => void;
}

export const SuggestionChips = ({ suggestions, onSuggestionClick }: SuggestionChipsProps) => {
  return (
    <div className="flex flex-wrap gap-2 animate-in fade-in slide-in-from-bottom-4 duration-500">
      {suggestions.map((suggestion) => (
        <Button
          key={suggestion}
          variant="outline"
          size="sm"
          onClick={() => onSuggestionClick(suggestion)}
          className="transition-all hover:bg-primary hover:text-primary-foreground"
        >
          {suggestion}
        </Button>
      ))}
    </div>
  );
};