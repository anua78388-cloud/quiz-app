import { createClient } from '@/lib/supabase/server'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { FileQuestion, Trophy, Clock, Target, FolderOpen, Tag } from 'lucide-react'
import Link from 'next/link'

export default async function CandidateDashboard() {
  const supabase = await createClient()
  
  const { data: { user } } = await supabase.auth.getUser()

  const [
    { count: availableQuizzesCount },
    { data: myAttempts },
    { data: recentQuizzes },
    { data: categories },
  ] = await Promise.all([
    supabase
      .from('quizzes')
      .select('*', { count: 'exact', head: true })
      .eq('is_published', true),
    supabase
      .from('quiz_attempts')
      .select('*', { count: 'exact' })
      .eq('user_id', user?.id)
      .not('completed_at', 'is', null),
    supabase
      .from('quizzes')
      .select(`
        id,
        title,
        description,
        category:categories(name),
        questions(count)
      `)
      .eq('is_published', true)
      .order('created_at', { ascending: false })
      .limit(3),
    supabase
      .from('categories')
      .select(`
        id,
        name,
        description,
        quizzes!inner(
          id,
          questions(count)
        )
      `)
      .eq('quizzes.is_published', true)
      .order('name', { ascending: true }),
  ])

  const totalScore = myAttempts?.reduce((acc, attempt) => acc + (attempt.score || 0), 0) || 0
  const totalQuestions = myAttempts?.reduce((acc, attempt) => acc + (attempt.total_questions || 0), 0) || 0
  const avgScore = totalQuestions > 0 ? Math.round((totalScore / totalQuestions) * 100) : 0

  // Calculate total questions per category
  const categoriesWithCounts = categories?.map((cat) => {
    const totalQuestionsInCategory = cat.quizzes?.reduce(
      (acc: number, quiz: { questions: { count: number }[] }) =>
        acc + (quiz.questions?.[0]?.count || 0),
      0
    ) || 0
    return {
      ...cat,
      quizCount: cat.quizzes?.length || 0,
      questionCount: totalQuestionsInCategory,
    }
  }) || []

  return (
    <div className="p-6 md:p-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold tracking-tight">Dashboard</h1>
        <p className="text-muted-foreground mt-1">
          Welcome back! Ready to test your knowledge?
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4 mb-8">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Available Quizzes
            </CardTitle>
            <FileQuestion className="h-5 w-5 text-primary" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{availableQuizzesCount ?? 0}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Quizzes Completed
            </CardTitle>
            <Target className="h-5 w-5 text-accent" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{myAttempts?.length || 0}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Average Score
            </CardTitle>
            <Trophy className="h-5 w-5 text-primary" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{avgScore}%</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Questions Answered
            </CardTitle>
            <Clock className="h-5 w-5 text-accent" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{totalQuestions}</div>
          </CardContent>
        </Card>
      </div>

      {/* Categories Section */}
      {categoriesWithCounts.length > 0 && (
        <div className="mb-8">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-semibold">Quiz Categories</h2>
            <Button asChild variant="outline" size="sm">
              <Link href="/candidate/quizzes">Browse All</Link>
            </Button>
          </div>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {categoriesWithCounts.map((cat) => (
              <Link key={cat.id} href={`/candidate/quizzes?category=${cat.id}`}>
                <Card className="hover:bg-muted/50 transition-colors cursor-pointer h-full">
                  <CardContent className="pt-5 pb-4">
                    <div className="flex items-start gap-3">
                      <div className="h-9 w-9 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
                        <FolderOpen className="h-5 w-5 text-primary" />
                      </div>
                      <div className="min-w-0">
                        <p className="font-semibold truncate">{cat.name}</p>
                        <div className="flex items-center gap-3 mt-1 text-xs text-muted-foreground">
                          <span className="flex items-center gap-1">
                            <FileQuestion className="h-3 w-3" />
                            {cat.quizCount} {cat.quizCount === 1 ? 'quiz' : 'quizzes'}
                          </span>
                          <span className="flex items-center gap-1">
                            <Tag className="h-3 w-3" />
                            {cat.questionCount} {cat.questionCount === 1 ? 'question' : 'questions'}
                          </span>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        </div>
      )}

      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Recent Quizzes</CardTitle>
            <CardDescription>Latest quizzes available for you</CardDescription>
          </CardHeader>
          <CardContent>
            {recentQuizzes && recentQuizzes.length > 0 ? (
              <div className="space-y-3">
                {recentQuizzes.map((quiz) => (
                  <Link
                    key={quiz.id}
                    href={`/candidate/quizzes/${quiz.id}`}
                    className="flex items-center justify-between p-3 rounded-lg hover:bg-muted transition-colors"
                  >
                    <div>
                      <p className="font-medium">{quiz.title}</p>
                      <p className="text-sm text-muted-foreground">
                        {quiz.category?.name && (
                          <Badge variant="secondary" className="mr-2 text-xs">
                            {quiz.category.name}
                          </Badge>
                        )}
                        {quiz.questions?.[0]?.count || 0} questions
                      </p>
                    </div>
                    <Button size="sm">Start</Button>
                  </Link>
                ))}
              </div>
            ) : (
              <p className="text-muted-foreground text-center py-8">
                No quizzes available yet
              </p>
            )}
            <Button asChild variant="outline" className="w-full mt-4">
              <Link href="/candidate/quizzes">View All Quizzes</Link>
            </Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Quick Actions</CardTitle>
            <CardDescription>Things you can do</CardDescription>
          </CardHeader>
          <CardContent className="grid gap-2">
            <Link 
              href="/candidate/quizzes" 
              className="flex items-center gap-3 p-3 rounded-lg hover:bg-muted transition-colors"
            >
              <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center">
                <FileQuestion className="h-5 w-5 text-primary" />
              </div>
              <div>
                <p className="font-medium">Browse Quizzes</p>
                <p className="text-sm text-muted-foreground">Find a quiz to take</p>
              </div>
            </Link>
            <Link 
              href="/candidate/history" 
              className="flex items-center gap-3 p-3 rounded-lg hover:bg-muted transition-colors"
            >
              <div className="h-10 w-10 rounded-lg bg-accent/10 flex items-center justify-center">
                <Clock className="h-5 w-5 text-accent" />
              </div>
              <div>
                <p className="font-medium">View History</p>
                <p className="text-sm text-muted-foreground">See your past attempts</p>
              </div>
            </Link>
            <Link 
              href="/candidate/leaderboard" 
              className="flex items-center gap-3 p-3 rounded-lg hover:bg-muted transition-colors"
            >
              <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center">
                <Trophy className="h-5 w-5 text-primary" />
              </div>
              <div>
                <p className="font-medium">Leaderboard</p>
                <p className="text-sm text-muted-foreground">See top performers</p>
              </div>
            </Link>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
