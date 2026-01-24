"use client";

import { useEffect, useState, useCallback } from "react";
import useSWR from "swr";
import { Header } from "@/components/news/header";
import { NewsTicker } from "@/components/news/news-ticker";
import { NewsCard } from "@/components/news/news-card";
import { CategoryTabs } from "@/components/news/category-tabs";
import { CategorySection, categoryConfig } from "@/components/news/category-section";
import { NewsSkeleton } from "@/components/news/skeleton";
import type { RSSFeed, RSSItem } from "@/app/api/rss/route";
import { TrendingUp, Clock, Newspaper, Flame } from "lucide-react";

// --- NOVO COMPONENTE: STORIES ESTILO INSTAGRAM ---
function NewsStories({ items }: { items: RSSItem[] }) {
  return (
    <div className="w-full border-b border-border bg-background py-4">
      <div className="mx-auto max-w-7xl px-4">
        <div className="flex space-x-4 overflow-x-auto pb-2 scrollbar-hide">
          {items.slice(0, 15).map((item, index) => (
            <a
              key={`story-${index}`}
              href={item.link}
              target="_blank"
              rel="noopener noreferrer"
              className="flex flex-shrink-0 flex-col items-center gap-1 group"
            >
              <div className="relative p-[2.5px] rounded-full bg-gradient-to-tr from-yellow-400 via-red-500 to-purple-600 transition-transform group-hover:scale-105 active:scale-95">
                <div className="bg-background rounded-full p-[2px]">
                  <div className="h-16 w-16 overflow-hidden rounded-full border border-border bg-muted sm:h-20 sm:w-20">
                    <img
                      src={item.imageUrl || `https://picsum.photos/seed/${index}/200/200`}
                      alt=""
                      className="h-full w-full object-cover"
                      onError={(e) => {
                        e.currentTarget.src = `https://picsum.photos/seed/${index}/200/200`;
                      }}
                    />
                  </div>
                </div>
              </div>
              <span className="w-20 truncate text-center text-[11px] font-medium text-foreground">
                {item.source || "Destaque"}
              </span>
            </a>
          ))}
        </div>
      </div>
    </div>
  );
}
// ----------------------------------------------

const fetcher = (url: string) => fetch(url).then((res) => res.json());
const REFRESH_INTERVAL = 5 * 60 * 1000;

export default function Home() {
  const [lastUpdate, setLastUpdate] = useState<Date | null>(null);

  const { data, error, isLoading, mutate } = useSWR<RSSFeed>("/api/rss", fetcher, {
    refreshInterval: REFRESH_INTERVAL,
    revalidateOnFocus: false,
    onSuccess: () => {
      setLastUpdate(new Date());
    },
  });

  const handleRefresh = useCallback(() => {
    mutate();
  }, [mutate]);

  useEffect(() => {
    if (data) {
      setLastUpdate(new Date());
    }
  }, [data]);

  const items = data?.items || [];
  const categories = data?.categories;

  const featuredItem = items[0];
  const secondaryItems = items.slice(1, 5);
  const sidebarItems = items.slice(5, 15);

  if (error) {
    return (
      <div className="flex min-h-screen flex-col">
        <Header lastUpdate={lastUpdate} isLoading={isLoading} onRefresh={handleRefresh} />
        <main className="flex flex-1 items-center justify-center">
          <div className="text-center">
            <Newspaper className="mx-auto mb-4 h-16 w-16 text-muted-foreground" />
            <h2 className="mb-2 text-xl font-semibold">Erro ao carregar notícias</h2>
            <button onClick={handleRefresh} className="rounded-md bg-primary px-4 py-2 text-primary-foreground">
              Tentar novamente
            </button>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen flex-col bg-background">
      <Header lastUpdate={lastUpdate} isLoading={isLoading} onRefresh={handleRefresh} />

      {/* Letreiro Digital */}
      {items.length > 0 && <NewsTicker items={items} />}

      {/* SEÇÃO DE CÍRCULOS (INSTAGRAM STYLE) */}
      {!isLoading && items.length > 0 && <NewsStories items={items} />}

      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6">
        {isLoading && items.length === 0 ? (
          <NewsSkeleton />
        ) : (
          <>
            {/* Destaque Principal */}
            {featuredItem && (
              <section className="mb-8">
                <div className="mb-4 flex items-center gap-2 border-b-2 border-primary pb-2">
                  <Flame className="h-5 w-5 text-primary" />
                  <h2 className="font-serif text-xl font-bold">Últimas Notícias</h2>
                </div>
                <div className="grid gap-4 lg:grid-cols-3">
                  <div className="lg:col-span-2">
                    <NewsCard item={featuredItem} variant="featured" />
                  </div>
                  <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-1">
                    {secondaryItems.map((item, index) => (
                      <article key={`${item.link}-${index}`} className="group flex gap-3 rounded-lg bg-card p-3 shadow-md transition-shadow hover:shadow-lg">
                        <a href={item.link} target="_blank" rel="noopener noreferrer" className="flex flex-1 gap-3">
                          <div className="relative h-16 w-24 flex-shrink-0 overflow-hidden rounded">
                            <img
                              src={item.imageUrl || `https://picsum.photos/seed/${index}/200/150`}
                              alt=""
                              className="h-full w-full object-cover"
                            />
                          </div>
                          <div className="flex flex-1 flex-col justify-center">
                            {item.source && <span className="mb-1 text-[10px] font-bold text-primary">{item.source}</span>}
                            <h3 className="line-clamp-2 text-sm font-semibold leading-tight group-hover:text-primary transition-colors">
                              {item.title}
                            </h3>
                          </div>
                        </a>
                      </article>
                    ))}
                  </div>
                </div>
              </section>
            )}

            {categories && <CategoryTabs categories={categories} />}

            {categories && (
              <div className="space-y-8">
                <div className="grid gap-8 xl:grid-cols-2">
                  <CategorySection title={categoryConfig.brasil.title} icon={categoryConfig.brasil.icon} items={categories.brasil} color={categoryConfig.brasil.color} variant="list" />
                  <CategorySection title={categoryConfig.mundo.title} icon={categoryConfig.mundo.icon} items={categories.mundo} color={categoryConfig.mundo.color} variant="list" />
                </div>
                <CategorySection title={categoryConfig.economia.title} icon={categoryConfig.economia.icon} items={categories.economia} color={categoryConfig.economia.color} variant="horizontal" />
                <CategorySection title={categoryConfig.tecnologia.title} icon={categoryConfig.tecnologia.icon} items={categories.tecnologia} color={categoryConfig.tecnologia.color} variant="grid" />
              </div>
            )}

            <div className="mt-8 grid gap-6 lg:grid-cols-3">
              <div className="lg:col-span-2">
                <div className="mb-4 flex items-center gap-2 border-b-2 border-primary pb-2">
                  <TrendingUp className="h-5 w-5 text-primary" />
                  <h2 className="font-serif text-xl font-bold">Destaques do Dia</h2>
                </div>
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  {items.slice(0, 6).map((item, index) => (
                    <NewsCard key={`highlight-${item.link}-${index}`} item={item} variant="medium" />
                  ))}
                </div>
              </div>
              <aside>
                <div className="rounded-lg bg-card p-4 shadow-md">
                  <div className="mb-4 flex items-center gap-2 border-b-2 border-accent pb-2">
                    <Clock className="h-4 w-4 text-accent" />
                    <h2 className="font-serif text-lg font-bold text-card-foreground">Mais Recentes</h2>
                  </div>
                  <div className="space-y-0">
                    {sidebarItems.map((item, index) => (
                      <NewsCard key={`sidebar-${item.link}-${index}`} item={item} variant="small" />
                    ))}
                  </div>
                </div>
              </aside>
            </div>
          </>
        )}
      </main>

      <footer className="border-t border-border bg-card py-6 mt-10">
        <div className="mx-auto max-w-7xl px-4 text-center">
          <p className="text-sm text-muted-foreground">Portal RSS - Notícias agregadas de múltiplas fontes</p>
        </div>
      </footer>
    </div>
  );
}
