import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import QuizForm from '@/components/admin/quiz-form'

export default async function NewQuizPage() {
  const supabase = await createClient()

  const { data: categories } = await supabase
    .from('categories')
    .select('id, name')
    .order('name')

  if (!categories || categories.length === 0) {
    redirect('/admin/categories')
  }

  return (
    <div className="p-6 md:p-8 max-w-4xl">
      <div className="mb-8">
        <h1 className="text-3xl font-bold tracking-tight">Create Quiz</h1>
        <p className="text-muted-foreground mt-1">
          Add a new quiz with questions and answers
        </p>
      </div>

      <QuizForm categories={categories} />
    </div>
  )
}
