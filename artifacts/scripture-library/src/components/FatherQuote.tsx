import React from 'react';
import { FatherQuote as FatherQuoteType } from '../lib/types';
import { Quote } from 'lucide-react';

export function FatherQuote({ quote }: { quote: FatherQuoteType }) {
  return (
    <blockquote className="relative my-8 rounded-r-lg border-l-4 border-primary bg-card/50 px-6 py-6 sm:px-8 sm:py-8 shadow-sm parchment-gradient">
      <Quote className="absolute left-4 top-4 h-8 w-8 text-primary/20 -scale-x-100" />
      <p className="relative z-10 text-xl font-body italic leading-relaxed text-foreground mb-4 pt-2">
        "{quote.quote}"
      </p>
      <footer className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-4 font-serif text-sm mt-4 text-muted-foreground">
        <strong className="text-primary tracking-wider uppercase">{quote.author}</strong>
        <span className="hidden sm:inline w-1 h-1 rounded-full bg-border"></span>
        <span className="italic">{quote.date}</span>
        <span className="hidden sm:inline w-1 h-1 rounded-full bg-border"></span>
        <cite className="not-italic opacity-80">{quote.source}</cite>
      </footer>
    </blockquote>
  );
}
