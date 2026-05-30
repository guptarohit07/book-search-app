export interface Book {
  key: string
  title: string
  authors: Author[]
  description: string
  coverUrl: string | null
  language: string[]
  genres: string[]
  rating: number | null
  ratingsCount: number
  firstPublishYear: number | null
  goodreadsUrl: string
  isbn: string | null
}

export interface Author {
  name: string
  key: string
  authorUrl: string | null
}

interface OpenLibrarySearchResult {
  key: string
  title: string
  author_name?: string[]
  author_key?: string[]
  first_publish_year?: number
  cover_i?: number
  subject?: string[]
  language?: string[]
  ratings_average?: number
  ratings_count?: number
  isbn?: string[]
}

interface OpenLibraryWorksResponse {
  description?: string | { value: string }
  subjects?: string[]
}

export async function searchBooks(query: string, offset: number = 0): Promise<{ books: Book[], hasMore: boolean }> {
  const limit = 6
  const response = await fetch(
    `https://openlibrary.org/search.json?q=${encodeURIComponent(query)}&limit=${limit + 1}&offset=${offset}&fields=key,title,author_name,author_key,first_publish_year,cover_i,subject,language,ratings_average,ratings_count,isbn`
  )
  
  if (!response.ok) {
    throw new Error("Failed to search books")
  }
  
  const data = await response.json()
  const docs: OpenLibrarySearchResult[] = data.docs || []
  
  // Check if there are more results
  const hasMore = docs.length > limit
  const docsToProcess = docs.slice(0, limit)
  
  // Fetch additional details for each book
  const books = await Promise.all(
    docsToProcess.map(async (doc) => {
      const workKey = doc.key
      let description = ""
      let subjects: string[] = doc.subject?.slice(0, 5) || []
      
      // Try to fetch work details for description
      try {
        const workResponse = await fetch(`https://openlibrary.org${workKey}.json`)
        if (workResponse.ok) {
          const workData: OpenLibraryWorksResponse = await workResponse.json()
          if (workData.description) {
            description = typeof workData.description === "string" 
              ? workData.description 
              : workData.description.value
          }
          if (workData.subjects && workData.subjects.length > 0) {
            subjects = workData.subjects.slice(0, 5)
          }
        }
      } catch {
        // Use default empty description
      }
      
      const authors: Author[] = (doc.author_name || []).map((name, index) => {
        const authorKey = doc.author_key?.[index] || ""
        // Use Open Library author page - guaranteed to work since we have the key from the API
        const authorUrl = authorKey ? `https://openlibrary.org/authors/${authorKey}` : null
        return {
          name,
          key: authorKey,
          authorUrl
        }
      })
      
      const coverUrl = doc.cover_i 
        ? `https://covers.openlibrary.org/b/id/${doc.cover_i}-L.jpg`
        : null
      
      // Get ISBN for direct Goodreads link
      const isbn = doc.isbn?.[0] || null
      
      // Create a direct Goodreads book URL using ISBN, or fall back to search
      const goodreadsUrl = isbn 
        ? `https://www.goodreads.com/book/isbn/${isbn}`
        : `https://www.goodreads.com/search?q=${encodeURIComponent(doc.title + " " + (doc.author_name?.[0] || ""))}`
      
      return {
        key: workKey,
        title: doc.title,
        authors,
        description: description || "No description available for this book.",
        coverUrl,
        language: doc.language?.slice(0, 3) || ["Unknown"],
        genres: subjects,
        rating: doc.ratings_average ? Math.round(doc.ratings_average * 10) / 10 : null,
        ratingsCount: doc.ratings_count || 0,
        firstPublishYear: doc.first_publish_year || null,
        goodreadsUrl,
        isbn
      }
    })
  )
  
  return { books, hasMore }
}
