import { createClient } from '@/lib/supabase/server'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import QuizList from '@/components/admin/quiz-list'
import Link from 'next/link'
import { Plus } from 'lucide-react'

export default async function QuizzesPage() {
  const supabase = await createClient()

  const { data: quizzes } = await supabase
    .from('quizzes')
    .select(`
      *,
      category:categories(id, name),
      questions(count)
    `)
    .order('created_at', { ascending: false })

  return (
    <div className="p-6 md:p-8">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Quizzes</h1>
          <p className="text-muted-foreground mt-1">
            Create and manage your quizzes
          </p>
        </div>
        <Button asChild>
          <Link href="/admin/quizzes/new">
            <Plus className="h-4 w-4 mr-2" />
            New Quiz
          </Link>
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>All Quizzes</CardTitle>
          <CardDescription>
            {quizzes?.length || 0} quizzes created
          </CardDescription>
        </CardHeader>
        <CardContent>
          <QuizList quizzes={quizzes || []} />
        </CardContent>
      </Card>
    </div>
  )
}
