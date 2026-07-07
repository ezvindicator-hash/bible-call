import React from 'react';
import { Category } from '../lib/types';
import { Link } from 'wouter';
import { BookOpen } from 'lucide-react';

interface CategoryCardProps {
  category: Category;
  index: number;
}

export function CategoryCard({ category, index }: CategoryCardProps) {
  // Count total verses including sections
  const verseCount = category.verses.length + (category.sections?.reduce((acc, sec) => acc + sec.verses.length, 0) || 0);
  const quotesCount = category.fatherQuotes.length;

  return (
    <Link href={`/category/${category.id}`} className="group h-full flex flex-col no-underline">
      <div 
        className="flex flex-col h-full rounded-lg border border-card-border bg-card parchment-gradient p-6 shadow-sm transition-all duration-300 hover:shadow-md hover:-translate-y-1 animate-in fade-in slide-in-from-bottom-4"
        style={{ animationDelay: `${index * 50}ms`, animationFillMode: 'both' }}
        data-testid={`card-category-${category.id}`}
      >
        <div className="mb-4 flex items-center justify-between">
          <span className="inline-flex items-center rounded-full border border-primary/20 bg-primary/10 px-2.5 py-0.5 text-xs font-semibold text-primary">
            {category.group}
          </span>
          <BookOpen className="h-5 w-5 text-muted-foreground opacity-50 group-hover:text-primary transition-colors" />
        </div>
        
        <h3 className="font-serif text-2xl font-bold leading-tight mb-2 text-card-foreground group-hover:text-primary transition-colors">
          {category.name}
        </h3>
        
        <div className="mt-auto pt-6 flex items-center gap-4 text-sm text-muted-foreground">
          <span className="flex items-center gap-1.5">
            <span className="font-medium text-foreground">{verseCount}</span> Verses
          </span>
          {quotesCount > 0 && (
            <>
              <span className="w-1 h-1 rounded-full bg-border"></span>
              <span className="flex items-center gap-1.5">
                <span className="font-medium text-foreground">{quotesCount}</span> Quotes
              </span>
            </>
          )}
        </div>
      </div>
    </Link>
  );
}
