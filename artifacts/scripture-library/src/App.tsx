import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Toaster } from '@/components/ui/toaster';
import { TooltipProvider } from '@/components/ui/tooltip';
import NotFound from '@/pages/not-found';
import { Route, Switch, Router as WouterRouter } from 'wouter';
import { ThemeProvider } from '@/components/ThemeProvider';
import { Header } from '@/components/Header';
import { Sidebar, MobileGroupChips } from '@/components/Sidebar';
import { useLibrary } from '@/hooks/use-library';
import { Home } from '@/pages/Home';
import CategoryDetail from '@/pages/CategoryDetail';

const queryClient = new QueryClient();

function LibraryApp() {
  const { 
    categories, 
    groups, 
    searchQuery, 
    setSearchQuery, 
    selectedGroup, 
    setSelectedGroup 
  } = useLibrary();

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col relative">
      <Header searchQuery={searchQuery} setSearchQuery={setSearchQuery} />
      <div className="container mx-auto flex-1 items-start md:grid md:grid-cols-[220px_minmax(0,1fr)] md:gap-6 lg:grid-cols-[240px_minmax(0,1fr)] lg:gap-10 px-4 md:px-6 pt-2 md:pt-6">
        <aside className="fixed top-20 z-30 -ml-2 hidden h-[calc(100vh-5rem)] w-full shrink-0 md:sticky md:block">
          <Sidebar 
            groups={groups} 
            selectedGroup={selectedGroup} 
            setSelectedGroup={setSelectedGroup} 
          />
        </aside>
        <main className="relative py-2 md:py-6 lg:py-8 w-full max-w-full overflow-hidden">
          <div className="mb-4 md:hidden">
            <MobileGroupChips 
              groups={groups} 
              selectedGroup={selectedGroup} 
              setSelectedGroup={setSelectedGroup} 
            />
          </div>
          <div>
            <Switch>
              <Route path="/">
                <Home categories={categories} searchQuery={searchQuery} />
              </Route>
              <Route path="/category/:id" component={CategoryDetail} />
              <Route component={NotFound} />
            </Switch>
          </div>
        </main>
      </div>
    </div>
  );
}

function App() {
  return (
    <ThemeProvider attribute="class" defaultTheme="system" enableSystem>
      <QueryClientProvider client={queryClient}>
        <TooltipProvider>
          <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, '')}>
            <LibraryApp />
          </WouterRouter>
          <Toaster />
        </TooltipProvider>
      </QueryClientProvider>
    </ThemeProvider>
  );
}

export default App;
