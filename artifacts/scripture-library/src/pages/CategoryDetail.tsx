import React, { useEffect } from 'react';
import { useParams } from 'wouter';
import { useCategory } from '../hooks/use-library';
import { Link } from 'wouter';
import { ArrowLeft, ChevronDown } from 'lucide-react';
import { VerseRow } from '../components/VerseRow';
import { FatherQuote } from '../components/FatherQuote';
import { OrnamentalDivider } from '../components/OrnamentalDivider';

export default function CategoryDetail() {
  const params = useParams<{ id: string }>();
  const category = useCategory(params.id || '');

  // Scroll to top on mount
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [params.id]);

  if (!category) {
    return (
      <div className="py-20 text-center">
        <h2 className="text-2xl font-serif font-bold">Category not found</h2>
        <Link href="/" className="mt-4 inline-flex items-center text-primary hover:underline">
          <ArrowLeft className="mr-2 h-4 w-4" /> Return to Library
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto pb-20 animate-in slide-in-from-right-8 fade-in duration-500">
      <Link href="/" className="inline-flex items-center text-muted-foreground hover:text-primary transition-colors mb-8 group font-serif tracking-wide text-sm uppercase">
        <ArrowLeft className="mr-2 h-4 w-4 transition-transform group-hover:-translate-x-1" /> Back to Library
      </Link>
      
      <header className="mb-12 text-center">
        <span className="inline-block px-3 py-1 rounded-full border border-primary/20 text-primary font-serif tracking-widest text-xs font-bold uppercase mb-4">
          {category.group}
        </span>
        <h1 className="text-4xl md:text-5xl lg:text-6xl font-serif font-bold text-foreground mb-6 leading-tight">
          {category.name}
        </h1>
        <OrnamentalDivider />
      </header>

      {category.verses.length > 0 && (
        <section className="mb-12">
          <h2 className="text-2xl font-serif font-bold mb-6 text-foreground border-b border-border pb-2">
            Scriptural Evidence
          </h2>
          <div className="space-y-2">
            {category.verses.map((verse, idx) => (
              <VerseRow key={idx} verse={verse} />
            ))}
          </div>
        </section>
      )}

      {category.sections && category.sections.map((section, sIdx) => (
        <details key={sIdx} className="mb-6 group" open>
          <summary className="flex items-center justify-between cursor-pointer list-none text-xl font-serif font-bold text-foreground/90 border-b border-border/50 pb-2 hover:text-primary transition-colors">
            {section.title}
            <ChevronDown className="h-5 w-5 transition-transform group-open:rotate-180 text-muted-foreground" />
          </summary>
          <div className="space-y-2 pt-6 animate-in slide-in-from-top-2 fade-in duration-300">
            {section.verses.map((verse, idx) => (
              <VerseRow key={idx} verse={verse} />
            ))}
          </div>
        </details>
      ))}

      {category.fatherQuotes && category.fatherQuotes.length > 0 && (
        <>
          <OrnamentalDivider className="my-16" />
          <section className="mb-12">
            <h2 className="text-2xl font-serif font-bold mb-8 text-foreground text-center">
              Wisdom of the Fathers
            </h2>
            <div className="space-y-8">
              {category.fatherQuotes.map((quote, idx) => (
                <FatherQuote key={idx} quote={quote} />
              ))}
            </div>
          </section>
        </>
      )}
    </div>
  );
}
