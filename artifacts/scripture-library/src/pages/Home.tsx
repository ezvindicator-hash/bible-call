import React from 'react';
import { CategoryCard } from '../components/CategoryCard';
import { useLibrary } from '../hooks/use-library';
import { BookOpen } from 'lucide-react';
import { ScrollArea } from '@/components/ui/scroll-area';

export function Home({ 
  categories, 
  searchQuery 
}: { 
  categories: ReturnType<typeof useLibrary>['categories'],
  searchQuery: string
}) {
  return (
    <div className="h-full pb-10 animate-in fade-in duration-500">
      <div className="mb-8">
        <h1 className="text-4xl sm:text-5xl font-serif font-bold text-foreground mb-4 tracking-tight">
          Library
        </h1>
        {searchQuery ? (
          <p className="text-muted-foreground font-body text-xl">
            Showing results for <span className="text-primary italic">"{searchQuery}"</span>
          </p>
        ) : (
          <p className="text-muted-foreground font-body text-xl max-w-3xl">
            A comprehensive reference of Catholic apologetics, drawn from Scripture and the Early Church Fathers.
          </p>
        )}
      </div>

      {categories.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {categories.map((category, idx) => (
            <CategoryCard key={category.id} category={category} index={idx} />
          ))}
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center py-20 text-center border-2 border-dashed border-border rounded-xl bg-card/50">
          <BookOpen className="h-16 w-16 text-muted-foreground/30 mb-4" />
          <h3 className="text-2xl font-serif font-bold text-foreground mb-2">No volumes found</h3>
          <p className="text-muted-foreground font-body text-lg max-w-md">
            The scriptorium does not contain records matching your search. Try different terms or broaden your inquiry.
          </p>
        </div>
      )}
    </div>
  );
}
