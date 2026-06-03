import { createClient } from '@/lib/supabase/server'
import { notFound } from 'next/navigation'
import QuizForm from '@/components/admin/quiz-form'

interface EditQuizPageProps {
  params: Promise<{ id: string }>
}

export default async function EditQuizPage({ params }: EditQuizPageProps) {
  const { id } = await params
  const supabase = await createClient()

  const [{ data: quiz }, { data: categories }] = await Promise.all([
    supabase
      .from('quizzes')
      .select(`
        *,
        questions(
          *,
          answers(*)
        )
      `)
      .eq('id', id)
      .order('question_order', { referencedTable: 'questions', ascending: true })
      .single(),
    supabase.from('categories').select('id, name').order('name'),
  ])

  if (!quiz) {
    notFound()
  }

  // Sort answers by answer_order
  const quizWithSortedAnswers = {
    ...quiz,
    questions: quiz.questions?.map((q: { answers?: { answer_order: number }[] }) => ({
      ...q,
      answers: q.answers?.sort((a: { answer_order: number }, b: { answer_order: number }) => a.answer_order - b.answer_order) || [],
    })) || [],
  }

  return (
    <div className="p-6 md:p-8 max-w-4xl">
      <div className="mb-8">
        <h1 className="text-3xl font-bold tracking-tight">Edit Quiz</h1>
        <p className="text-muted-foreground mt-1">
          Update your quiz details and questions
        </p>
      </div>

      <QuizForm categories={categories || []} quiz={quizWithSortedAnswers} />
    </div>
  )
}
