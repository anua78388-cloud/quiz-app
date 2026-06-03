import { createClient } from '@/lib/supabase/server'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import Link from 'next/link'
import { FileQuestion, Clock, Tag, FolderOpen } from 'lucide-react'

interface PageProps {
  searchParams: Promise<{ category?: string }>
}

export default async function CandidateQuizzesPage({ searchParams }: PageProps) {
  const { category: categoryId } = await searchParams
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  // FIX: removed !inner + .eq('quizzes.is_published') — unreliable in Supabase JS.
  // Instead: fetch all categories with is_published in the nested select,
  // then filter in JS to show only categories that have ≥1 published quiz.
  const { data: categoriesRaw } = await supabase
    .from('categories')
    .select(`
      id,
      name,
      quizzes (
        id,
        is_published
      )
    `)
    .order('name', { ascending: true })

  // Keep only categories that have at least one published quiz
  const categories = categoriesRaw?.filter(cat =>
    cat.quizzes?.some((q: { is_published: boolean }) => q.is_published)
  ) ?? []

  // Fetch published quizzes, filtered by category if selected
  let quizzesQuery = supabase
    .from('quizzes')
    .select(`
      *,
      category:categories(id, name),
      questions(count)
    `)
    .eq('is_published', true)
    .order('created_at', { ascending: false })

  if (categoryId) {
    quizzesQuery = quizzesQuery.eq('category_id', categoryId)
  }

  const { data: quizzes } = await quizzesQuery

  // Get user's attempts to show completion status
  const { data: attempts } = await supabase
    .from('quiz_attempts')
    .select('quiz_id, completed_at, score, total_questions')
    .eq('user_id', user?.id ?? '')
    .not('completed_at', 'is', null)

  const attemptMap = new Map(attempts?.map(a => [a.quiz_id, a]) || [])

  const activeCategory = categories?.find(c => c.id === categoryId)

  return (
    <div className="p-6 md:p-8">
      <div className="mb-6">
        <h1 className="text-3xl font-bold tracking-tight">Available Quizzes</h1>
        <p className="text-muted-foreground mt-1">
          Browse and take quizzes to test your knowledge
        </p>
      </div>

      {/* Category Filter Bar */}
      {categories.length > 0 && (
        <div className="mb-6 flex flex-wrap gap-2">
          <Link href="/candidate/quizzes">
            <Badge
              variant={!categoryId ? 'default' : 'outline'}
              className="cursor-pointer px-3 py-1 text-sm hover:bg-primary/90 transition-colors"
            >
              <FolderOpen className="h-3 w-3 mr-1" />
              All Categories
            </Badge>
          </Link>
          {categories.map((cat) => (
            <Link key={cat.id} href={`/candidate/quizzes?category=${cat.id}`}>
              <Badge
                variant={categoryId === cat.id ? 'default' : 'outline'}
                className="cursor-pointer px-3 py-1 text-sm hover:bg-primary/90 transition-colors"
              >
                <Tag className="h-3 w-3 mr-1" />
                {cat.name}
              </Badge>
            </Link>
          ))}
        </div>
      )}

      {/* Active category header */}
      {activeCategory && (
        <div className="mb-5 flex items-center gap-2">
          <FolderOpen className="h-5 w-5 text-primary" />
          <h2 className="text-lg font-semibold">{activeCategory.name}</h2>
          <span className="text-muted-foreground text-sm">
            — {quizzes?.length || 0} {quizzes?.length === 1 ? 'quiz' : 'quizzes'}
          </span>
        </div>
      )}

      {quizzes && quizzes.length > 0 ? (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {quizzes.map((quiz) => {
            const attempt = attemptMap.get(quiz.id)
            const isCompleted = !!attempt?.completed_at
            const questionCount = quiz.questions?.[0]?.count || 0

            return (
              <Card key={quiz.id} className="flex flex-col">
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <Badge variant="secondary" className="mb-2">
                      <Tag className="h-3 w-3 mr-1" />
                      {quiz.category?.name || 'Uncategorized'}
                    </Badge>
                    {isCompleted && (
                      <Badge className="bg-accent text-accent-foreground">
                        Completed
                      </Badge>
                    )}
                  </div>
                  <CardTitle className="line-clamp-2">{quiz.title}</CardTitle>
                  {quiz.description && (
                    <CardDescription className="line-clamp-2">
                      {quiz.description}
                    </CardDescription>
                  )}
                </CardHeader>
                <CardContent className="flex-1 flex flex-col justify-end">
                  <div className="flex items-center gap-4 text-sm text-muted-foreground mb-4">
                    <div className="flex items-center gap-1">
                      <FileQuestion className="h-4 w-4" />
                      {questionCount} questions
                    </div>
                    <div className="flex items-center gap-1">
                      <Clock className="h-4 w-4" />
                      ~{Math.ceil(questionCount * 0.5)} min
                    </div>
                  </div>
                  {isCompleted && attempt ? (
                    <div className="space-y-2">
                      <p className="text-sm">
                        Score:{' '}
                        <span className="font-semibold">
                          {attempt.score}/{attempt.total_questions}
                        </span>{' '}
                        ({Math.round((attempt.score / attempt.total_questions) * 100)}%)
                      </p>
                      <Button asChild variant="outline" className="w-full">
                        <Link href={`/candidate/quizzes/${quiz.id}`}>View Results</Link>
                      </Button>
                    </div>
                  ) : (
                    <Button asChild className="w-full">
                      <Link href={`/candidate/quizzes/${quiz.id}`}>Start Quiz</Link>
                    </Button>
                  )}
                </CardContent>
              </Card>
            )
          })}
        </div>
      ) : (
        <Card>
          <CardContent className="py-12 text-center">
            <FileQuestion className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-lg font-medium">
              {categoryId ? 'No quizzes in this category' : 'No quizzes available'}
            </h3>
            <p className="text-muted-foreground mt-1">
              {categoryId
                ? 'Try selecting a different category'
                : 'Check back later for new quizzes'}
            </p>
            {categoryId && (
              <Button asChild variant="outline" className="mt-4">
                <Link href="/candidate/quizzes">View All Quizzes</Link>
              </Button>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  )
}