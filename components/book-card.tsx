"use client"

import Image from "next/image"
import { Star, ExternalLink, BookOpen, Globe, Tag } from "lucide-react"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import type { Book } from "@/lib/books"

interface BookCardProps {
  book: Book
}

export function BookCard({ book }: BookCardProps) {
  // Map language codes to full names
  const languageNames: Record<string, string> = {
    eng: "English",
    spa: "Spanish",
    fre: "French",
    ger: "German",
    ita: "Italian",
    por: "Portuguese",
    rus: "Russian",
    chi: "Chinese",
    jpn: "Japanese",
    kor: "Korean",
    ara: "Arabic",
    hin: "Hindi",
    dut: "Dutch",
    swe: "Swedish",
    pol: "Polish",
  }

  const getLanguageName = (code: string) => {
    return languageNames[code.toLowerCase()] || code.toUpperCase()
  }

  return (
    <Card className="overflow-hidden bg-card border-border shadow-lg hover:shadow-xl transition-all duration-300">
      <CardContent className="p-0">
        <div className="flex flex-col md:flex-row">
          {/* Book Cover */}
          <div className="relative w-full md:w-64 h-80 md:h-auto flex-shrink-0 bg-muted">
            {book.coverUrl ? (
              <Image
                src={book.coverUrl}
                alt={`Cover of ${book.title}`}
                fill
                className="object-cover"
                sizes="(max-width: 768px) 100vw, 256px"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center bg-secondary">
                <BookOpen className="w-16 h-16 text-muted-foreground" />
              </div>
            )}
          </div>

          {/* Book Details */}
          <div className="flex-1 p-6 space-y-4">
            {/* Title */}
            <div>
              <h2 className="text-2xl font-bold text-foreground leading-tight text-balance">
                {book.title}
              </h2>
              {book.firstPublishYear && (
                <p className="text-sm text-muted-foreground mt-1">
                  First published: {book.firstPublishYear}
                </p>
              )}
            </div>

            {/* Authors */}
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-sm font-medium text-muted-foreground">By:</span>
              {book.authors.length > 0 ? (
                book.authors.map((author, index) => (
                  <span key={author.key || index}>
                    {author.authorUrl ? (
                      <a
                        href={author.authorUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-primary hover:text-primary/80 hover:underline font-medium transition-colors"
                      >
                        {author.name}
                      </a>
                    ) : (
                      <span className="font-medium text-foreground">
                        {author.name}
                      </span>
                    )}
                    {index < book.authors.length - 1 && (
                      <span className="text-muted-foreground">, </span>
                    )}
                  </span>
                ))
              ) : (
                <span className="text-muted-foreground">Unknown Author</span>
              )}
            </div>

            {/* Rating */}
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-1.5">
                <Star className="w-5 h-5 fill-accent text-accent" />
                <span className="font-semibold text-foreground">
                  {book.rating ? book.rating.toFixed(1) : "N/A"}
                </span>
                <span className="text-sm text-muted-foreground">/ 5</span>
              </div>
              {book.ratingsCount > 0 && (
                <span className="text-sm text-muted-foreground">
                  ({book.ratingsCount.toLocaleString()} ratings)
                </span>
              )}
            </div>

            {/* Description */}
            <div className="space-y-1.5">
              <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide">
                Description
              </h3>
              <p className="text-foreground/90 leading-relaxed line-clamp-4">
                {book.description}
              </p>
            </div>

            {/* Language */}
            <div className="flex items-center gap-2">
              <Globe className="w-4 h-4 text-muted-foreground" />
              <span className="text-sm font-medium text-muted-foreground">Language:</span>
              <span className="text-sm text-foreground">
                {book.language.map(getLanguageName).join(", ")}
              </span>
            </div>

            {/* Genres */}
            {book.genres.length > 0 && (
              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <Tag className="w-4 h-4 text-muted-foreground" />
                  <span className="text-sm font-medium text-muted-foreground">Genres:</span>
                </div>
                <div className="flex flex-wrap gap-2">
                  {book.genres.map((genre, index) => (
                    <Badge 
                      key={index} 
                      variant="secondary"
                      className="text-xs font-medium"
                    >
                      {genre}
                    </Badge>
                  ))}
                </div>
              </div>
            )}

            {/* Action Button */}
            <div className="pt-4 border-t border-border">
              <Button
                asChild
                className="w-full sm:w-auto bg-primary hover:bg-primary/90"
              >
                <a
                  href={book.goodreadsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-center gap-2"
                >
                  <ExternalLink className="w-4 h-4" />
                  More on Goodreads
                </a>
              </Button>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
