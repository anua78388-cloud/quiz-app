import { createClient } from '@/lib/supabase/server'
import { notFound } from 'next/navigation'
import QuizStart from '@/components/candidate/quiz-start'
import QuizResult from '@/components/candidate/quiz-result'

interface QuizDetailPageProps {
  params: Promise<{ id: string }>
}

export default async function QuizDetailPage({ params }: QuizDetailPageProps) {
  const { id } = await params
  const supabase = await createClient()
  
  const { data: { user } } = await supabase.auth.getUser()

  const [{ data: quiz }, { data: attempt }] = await Promise.all([
    supabase
      .from('quizzes')
      .select(`
        *,
        category:categories(id, name),
        questions(
          *,
          answers(*)
        )
      `)
      .eq('id', id)
      .eq('is_published', true)
      .order('question_order', { referencedTable: 'questions', ascending: true })
      .single(),
    supabase
      .from('quiz_attempts')
      .select(`
        *,
        attempt_answers(*)
      `)
      .eq('quiz_id', id)
      .eq('user_id', user?.id)
      .single(),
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

  // If attempt is completed, show results
  if (attempt?.completed_at) {
    return <QuizResult quiz={quizWithSortedAnswers} attempt={attempt} />
  }

  // Otherwise show quiz start / take quiz
  return <QuizStart quiz={quizWithSortedAnswers} existingAttempt={attempt} />
}
