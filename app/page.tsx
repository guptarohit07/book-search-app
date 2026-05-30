"use client"

import { useState } from "react"
import { Header } from "@/components/header"
import { SearchBar } from "@/components/search-bar"
import { BookCard } from "@/components/book-card"
import { BookCardSkeleton } from "@/components/book-card-skeleton"
import { searchBooks, type Book } from "@/lib/books"
import { ChevronDown } from "lucide-react"
import { Button } from "@/components/ui/button"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"

export default function Home() {
  const [query, setQuery] = useState("")
  const [books, setBooks] = useState<Book[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [isLoadingMore, setIsLoadingMore] = useState(false)
  const [hasSearched, setHasSearched] = useState(false)
  const [hasMore, setHasMore] = useState(false)
  const [offset, setOffset] = useState(0)
  const [error, setError] = useState<string | null>(null)
  const [showNoMorePopup, setShowNoMorePopup] = useState(false)
  const [currentQuery, setCurrentQuery] = useState("")

  const handleSearch = async () => {
    if (!query.trim()) return
    
    setIsLoading(true)
    setError(null)
    setHasSearched(true)
    setOffset(0)
    setCurrentQuery(query)
    
    try {
      const result = await searchBooks(query, 0)
      setBooks(result.books)
      setHasMore(result.hasMore)
    } catch {
      setError("Failed to search books. Please try again.")
      setBooks([])
      setHasMore(false)
    } finally {
      setIsLoading(false)
    }
  }

  const handleFindMore = async () => {
    if (!currentQuery.trim()) return
    
    const newOffset = offset + 6
    setIsLoadingMore(true)
    
    try {
      const result = await searchBooks(currentQuery, newOffset)
      if (result.books.length === 0) {
        setShowNoMorePopup(true)
        setHasMore(false)
      } else {
        setBooks(prev => [...prev, ...result.books])
        setOffset(newOffset)
        setHasMore(result.hasMore)
      }
    } catch {
      setError("Failed to load more books. Please try again.")
    } finally {
      setIsLoadingMore(false)
    }
  }

  const handleReset = () => {
    setQuery("")
    setBooks([])
    setHasSearched(false)
    setError(null)
    setHasMore(false)
    setOffset(0)
    setCurrentQuery("")
  }

  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      
      <main className="flex-1 container mx-auto px-4 py-8">
        {/* Hero Section */}
        {!hasSearched && (
          <div className="max-w-3xl mx-auto text-center mb-12 pt-8">
            <h1 className="text-4xl md:text-5xl font-bold text-foreground mb-4 text-balance">
              Discover Your Next Great Read
            </h1>
            <p className="text-lg text-muted-foreground mb-8 text-pretty">
              Search by book title, author name, or topic. Our semantic search helps you find exactly what you&apos;re looking for.
            </p>
          </div>
        )}

        {/* Search Section */}
        <div className={`mb-8 ${hasSearched ? "pt-4" : ""}`}>
          <SearchBar
            query={query}
            setQuery={setQuery}
            onSearch={handleSearch}
            isLoading={isLoading}
          />
        </div>

        {/* Results Section */}
        <div className="space-y-6">
          {/* Loading State */}
          {isLoading && (
            <div className="space-y-6">
              <BookCardSkeleton />
              <BookCardSkeleton />
            </div>
          )}

          {/* Error State */}
          {error && !isLoading && (
            <div className="text-center py-12">
              <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-destructive/10 mb-4">
                <span className="text-2xl">⚠️</span>
              </div>
              <h3 className="text-lg font-semibold text-foreground mb-2">Something went wrong</h3>
              <p className="text-muted-foreground mb-4">{error}</p>
              <button
                onClick={handleReset}
                className="text-primary hover:underline"
              >
                Try again
              </button>
            </div>
          )}

          {/* No Results State */}
          {!isLoading && !error && hasSearched && books.length === 0 && (
            <div className="text-center py-12">
              <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-muted mb-4">
                <span className="text-2xl">📚</span>
              </div>
              <h3 className="text-lg font-semibold text-foreground mb-2">No books found</h3>
              <p className="text-muted-foreground mb-4">
                Try searching with different keywords or topics.
              </p>
              <button
                onClick={handleReset}
                className="text-primary hover:underline"
              >
                Start a new search
              </button>
            </div>
          )}

          {/* Results Grid */}
          {!isLoading && !error && books.length > 0 && (
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <h2 className="text-xl font-semibold text-foreground">
                  Found {books.length} book{books.length !== 1 ? "s" : ""}
                </h2>
              </div>
              <div className="grid gap-6">
                {books.map((book, index) => (
                  <BookCard
                    key={`${book.key}-${index}`}
                    book={book}
                  />
                ))}
              </div>
              
              {/* Find More Button */}
              {hasMore && (
                <div className="flex justify-center pt-4">
                  <Button
                    onClick={handleFindMore}
                    disabled={isLoadingMore}
                    variant="outline"
                    size="lg"
                    className="gap-2"
                  >
                    {isLoadingMore ? (
                      <>
                        <span className="animate-spin">
                          <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none">
                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                          </svg>
                        </span>
                        Loading more...
                      </>
                    ) : (
                      <>
                        <ChevronDown className="w-4 h-4" />
                        Find More
                      </>
                    )}
                  </Button>
                </div>
              )}
              
              {/* Loading More Skeletons */}
              {isLoadingMore && (
                <div className="space-y-6">
                  <BookCardSkeleton />
                  <BookCardSkeleton />
                </div>
              )}
            </div>
          )}
        </div>
      </main>

      {/* No More Books Popup */}
      <AlertDialog open={showNoMorePopup} onOpenChange={setShowNoMorePopup}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>No More Books Found</AlertDialogTitle>
            <AlertDialogDescription>
              We&apos;ve shown you all the books we could find for &quot;{currentQuery}&quot;. Try a different search term to discover more books.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogAction onClick={() => setShowNoMorePopup(false)}>
              Got it
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Footer */}
      <footer className="border-t border-border py-6">
        <div className="container mx-auto px-4 text-center text-sm text-muted-foreground">
          <p>
            Powered by{" "}
            <a
              href="https://openlibrary.org"
              target="_blank"
              rel="noopener noreferrer"
              className="text-primary hover:underline"
            >
              Open Library
            </a>
            {" "}and{" "}
            <a
              href="https://goodreads.com"
              target="_blank"
              rel="noopener noreferrer"
              className="text-primary hover:underline"
            >
              Goodreads
            </a>
          </p>
        </div>
      </footer>
    </div>
  )
}
