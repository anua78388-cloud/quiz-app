import { createClient } from '@/lib/supabase/client'

// Fetch all categories with their published quizzes + question count
export async function getCategoriesWithQuizzes() {
  const supabase = createClient()

  const { data, error } = await supabase
    .from('categories')
    .select(`
      id,
      name,
      description,
      quizzes (
        id,
        title,
        description,
        is_published,
        questions ( count )
      )
    `)
    .order('name')

  if (error) throw error

  // Filter to only published quizzes
  return data?.map(category => ({
    ...category,
    quizzes: category.quizzes.filter(q => q.is_published)
  })) ?? []
}

// Fetch a single quiz with all questions and answers
export async function getQuizWithQuestions(quizId: string) {
  const supabase = createClient()

  const { data, error } = await supabase
    .from('quizzes')
    .select(`
      *,
      category:categories ( id, name ),
      questions (
        id,
        question_text,
        time_limit,
        question_order,
        answers (
          id,
          answer_text,
          answer_order
        )
      )
    `)
    .eq('id', quizId)
    .eq('is_published', true)
    .order('question_order', { referencedTable: 'questions' })
    .order('answer_order',   { referencedTable: 'questions.answers' })
    .single()

  if (error) throw error
  return data
}

// Fetch attempt result WITH correct answers + time taken per question
export async function getAttemptResult(attemptId: string) {
  const supabase = createClient()

  const { data: attempt, error: attemptError } = await supabase
    .from('quiz_attempts')
    .select(`
      *,
      quiz:quizzes ( id, title, description )
    `)
    .eq('id', attemptId)
    .single()

  if (attemptError) throw attemptError

  const { data: attemptAnswers, error: answersError } = await supabase
    .from('attempt_answers')
    .select(`
      id,
      is_correct,
      time_taken_seconds,
      selected_answer_id,
      question:questions (
        id,
        question_text,
        time_limit,
        question_order,
        answers (
          id,
          answer_text,
          is_correct,
          answer_order
        )
      )
    `)
    .eq('attempt_id', attemptId)
    .order('question_order', { referencedTable: 'question' })

  if (answersError) throw answersError

  return { attempt, attemptAnswers }
}