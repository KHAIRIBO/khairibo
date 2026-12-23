"use client";

import { useCallback, useEffect, useState } from "react";

interface TechArticle {
  title: string;
  url: string;
  urlToImage?: string;
  publishedAt: string;
  source?: { name?: string };
}

export default function NewsFeed() {
  const [articles, setArticles] = useState<TechArticle[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const fetchNews = useCallback(async () => {
    setIsLoading(true);
    try {
      const response = await fetch("/api/news");
      const data = await response.json();
      setArticles(Array.isArray(data.articles) ? data.articles.slice(0, 3) : []);
    } catch (error) {
      console.error("Failed to load technology news:", error);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    const requestId = window.setTimeout(() => void fetchNews(), 0);
    return () => window.clearTimeout(requestId);
  }, [fetchNews]);

  return (
    <section className="kbo-section" aria-labelledby="news-title">
      <div className="kbo-wrap">
        <div className="kbo-heading-row">
          <h2 id="news-title">Latest in tech and AI</h2>
          <button type="button" className="kbo-link" onClick={() => void fetchNews()} disabled={isLoading}>
            {isLoading ? "Loading news" : "Refresh news"}
          </button>
        </div>
        {!isLoading && articles.length === 0 && <p>No news loaded. Try refreshing in a moment.</p>}
        <ul className="kbo-news" aria-busy={isLoading}>
          {isLoading && articles.length === 0
            ? [0, 1, 2].map((item) => <li key={item} className="kbo-news-empty" />)
            : articles.map((article) => (
              <li key={article.url}>
                <a href={article.url} target="_blank" rel="noreferrer">
                  {/* eslint-disable-next-line @next/next/no-img-element -- article images come from arbitrary hosts */}
                  {article.urlToImage ? <img src={article.urlToImage} alt="" loading="lazy" /> : <span className="kbo-news-blank" />}
                  <h3>{article.title}</h3>
                  <p>
                    {article.source?.name || "Tech news"},{" "}
                    {new Date(article.publishedAt).toLocaleDateString("en-US", { month: "long", day: "numeric" })}
                  </p>
                </a>
              </li>
            ))}
        </ul>
      </div>
    </section>
  );
}
