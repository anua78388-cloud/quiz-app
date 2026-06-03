'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Switch } from '@/components/ui/switch'
import { toast } from 'sonner'
import { Plus, Trash2, Loader2, GripVertical } from 'lucide-react'
import { Category, Question, Answer } from '@/lib/types'

interface QuizFormProps {
  categories: Pick<Category, 'id' | 'name'>[]
  quiz?: {
    id: string
    title: string
    description: string | null
    category_id: string
    is_published: boolean
    questions: (Question & { answers: Answer[] })[]
  }
}

interface QuestionFormData {
  id?: string
  question_text: string
  time_limit: number
  answers: {
    id?: string
    answer_text: string
    is_correct: boolean
  }[]
}

export default function QuizForm({ categories, quiz }: QuizFormProps) {
  const router = useRouter()
  const [isLoading, setIsLoading] = useState(false)
  const [title, setTitle] = useState(quiz?.title || '')
  const [description, setDescription] = useState(quiz?.description || '')
  const [categoryId, setCategoryId] = useState(quiz?.category_id || '')
  const [isPublished, setIsPublished] = useState(quiz?.is_published || false)
  const [questions, setQuestions] = useState<QuestionFormData[]>(
    quiz?.questions?.map((q) => ({
      id: q.id,
      question_text: q.question_text,
      time_limit: q.time_limit,
      answers: q.answers?.map((a) => ({
        id: a.id,
        answer_text: a.answer_text,
        is_correct: a.is_correct,
      })) || [],
    })) || []
  )

  const addQuestion = () => {
    setQuestions([
      ...questions,
      {
        question_text: '',
        time_limit: 30,
        answers: [
          { answer_text: '', is_correct: true },
          { answer_text: '', is_correct: false },
          { answer_text: '', is_correct: false },
          { answer_text: '', is_correct: false },
        ],
      },
    ])
  }

  const removeQuestion = (index: number) => {
    setQuestions(questions.filter((_, i) => i !== index))
  }

  const updateQuestion = (index: number, field: keyof QuestionFormData, value: string | number) => {
    const updated = [...questions]
    updated[index] = { ...updated[index], [field]: value }
    setQuestions(updated)
  }

  const updateAnswer = (qIndex: number, aIndex: number, field: string, value: string | boolean) => {
    const updated = [...questions]
    if (field === 'is_correct' && value === true) {
      // Only one correct answer per question
      updated[qIndex].answers = updated[qIndex].answers.map((a, i) => ({
        ...a,
        is_correct: i === aIndex,
      }))
    } else {
      updated[qIndex].answers[aIndex] = {
        ...updated[qIndex].answers[aIndex],
        [field]: value,
      }
    }
    setQuestions(updated)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!title.trim()) {
      toast.error('Please enter a quiz title')
      return
    }

    if (!categoryId) {
      toast.error('Please select a category')
      return
    }

    if (questions.length === 0) {
      toast.error('Please add at least one question')
      return
    }

    for (let i = 0; i < questions.length; i++) {
      const q = questions[i]
      if (!q.question_text.trim()) {
        toast.error(`Question ${i + 1} is empty`)
        return
      }
      const hasCorrect = q.answers.some((a) => a.is_correct)
      if (!hasCorrect) {
        toast.error(`Question ${i + 1} needs a correct answer`)
        return
      }
      const filledAnswers = q.answers.filter((a) => a.answer_text.trim())
      if (filledAnswers.length < 2) {
        toast.error(`Question ${i + 1} needs at least 2 answers`)
        return
      }
    }

    setIsLoading(true)
    const supabase = createClient()

    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
      toast.error('You must be logged in')
      setIsLoading(false)
      return
    }

    try {
      if (quiz?.id) {
        // Update existing quiz
        const { error: quizError } = await supabase
          .from('quizzes')
          .update({
            title: title.trim(),
            description: description.trim() || null,
            category_id: categoryId,
            is_published: isPublished,
            updated_at: new Date().toISOString(),
          })
          .eq('id', quiz.id)

        if (quizError) throw quizError

        // Delete existing questions and answers
        await supabase.from('questions').delete().eq('quiz_id', quiz.id)

        // Insert new questions
        for (let i = 0; i < questions.length; i++) {
          const q = questions[i]
          const { data: questionData, error: questionError } = await supabase
            .from('questions')
            .insert({
              quiz_id: quiz.id,
              question_text: q.question_text.trim(),
              time_limit: q.time_limit,
              question_order: i + 1,
            })
            .select()
            .single()

          if (questionError) throw questionError

          const answersToInsert = q.answers
            .filter((a) => a.answer_text.trim())
            .map((a, idx) => ({
              question_id: questionData.id,
              answer_text: a.answer_text.trim(),
              is_correct: a.is_correct,
              answer_order: idx + 1,
            }))

          const { error: answersError } = await supabase.from('answers').insert(answersToInsert)
          if (answersError) throw answersError
        }

        toast.success('Quiz updated successfully')
      } else {
        // Create new quiz
        const { data: quizData, error: quizError } = await supabase
          .from('quizzes')
          .insert({
            title: title.trim(),
            description: description.trim() || null,
            category_id: categoryId,
            created_by: user.id,
            is_published: isPublished,
          })
          .select()
          .single()

        if (quizError) throw quizError

        // Insert questions
        for (let i = 0; i < questions.length; i++) {
          const q = questions[i]
          const { data: questionData, error: questionError } = await supabase
            .from('questions')
            .insert({
              quiz_id: quizData.id,
              question_text: q.question_text.trim(),
              time_limit: q.time_limit,
              question_order: i + 1,
            })
            .select()
            .single()

          if (questionError) throw questionError

          const answersToInsert = q.answers
            .filter((a) => a.answer_text.trim())
            .map((a, idx) => ({
              question_id: questionData.id,
              answer_text: a.answer_text.trim(),
              is_correct: a.is_correct,
              answer_order: idx + 1,
            }))

          const { error: answersError } = await supabase.from('answers').insert(answersToInsert)
          if (answersError) throw answersError
        }

        toast.success('Quiz created successfully')
      }

      router.push('/admin/quizzes')
      router.refresh()
    } catch (error) {
      console.error(error)
      toast.error('Failed to save quiz')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Quiz Details</CardTitle>
          <CardDescription>Basic information about your quiz</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="title">Title</Label>
            <Input
              id="title"
              placeholder="e.g., Basic Mathematics Quiz"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              disabled={isLoading}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="description">Description (optional)</Label>
            <Textarea
              id="description"
              placeholder="A brief description of this quiz"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              disabled={isLoading}
              rows={3}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="category">Category</Label>
            <Select value={categoryId} onValueChange={setCategoryId} disabled={isLoading}>
              <SelectTrigger>
                <SelectValue placeholder="Select a category" />
              </SelectTrigger>
              <SelectContent>
                {categories.map((category) => (
                  <SelectItem key={category.id} value={category.id}>
                    {category.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label htmlFor="published">Publish Quiz</Label>
              <p className="text-sm text-muted-foreground">
                Make this quiz available to candidates
              </p>
            </div>
            <Switch
              id="published"
              checked={isPublished}
              onCheckedChange={setIsPublished}
              disabled={isLoading}
            />
          </div>
        </CardContent>
      </Card>

      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-xl font-semibold">Questions</h2>
            <p className="text-sm text-muted-foreground">Add questions with multiple choice answers</p>
          </div>
          <Button type="button" onClick={addQuestion} variant="outline" disabled={isLoading}>
            <Plus className="h-4 w-4 mr-2" />
            Add Question
          </Button>
        </div>

        {questions.length === 0 ? (
          <Card className="border-dashed">
            <CardContent className="py-12 text-center">
              <p className="text-muted-foreground">No questions yet. Click &quot;Add Question&quot; to get started.</p>
            </CardContent>
          </Card>
        ) : (
          questions.map((question, qIndex) => (
            <Card key={qIndex}>
              <CardHeader className="pb-4">
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-2">
                    <GripVertical className="h-5 w-5 text-muted-foreground" />
                    <CardTitle className="text-lg">Question {qIndex + 1}</CardTitle>
                  </div>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    onClick={() => removeQuestion(qIndex)}
                    disabled={isLoading}
                    className="text-destructive hover:text-destructive"
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label>Question Text</Label>
                  <Textarea
                    placeholder="Enter your question"
                    value={question.question_text}
                    onChange={(e) => updateQuestion(qIndex, 'question_text', e.target.value)}
                    disabled={isLoading}
                    rows={2}
                  />
                </div>
                <div className="space-y-2">
                  <Label>Time Limit (seconds)</Label>
                  <Input
                    type="number"
                    min={5}
                    max={300}
                    value={question.time_limit}
                    onChange={(e) => updateQuestion(qIndex, 'time_limit', parseInt(e.target.value) || 30)}
                    disabled={isLoading}
                    className="w-32"
                  />
                </div>
                <div className="space-y-3">
                  <Label>Answers (select the correct one)</Label>
                  {question.answers.map((answer, aIndex) => (
                    <div key={aIndex} className="flex items-center gap-3">
                      <input
                        type="radio"
                        name={`correct-${qIndex}`}
                        checked={answer.is_correct}
                        onChange={() => updateAnswer(qIndex, aIndex, 'is_correct', true)}
                        disabled={isLoading}
                        className="h-4 w-4 text-primary"
                      />
                      <Input
                        placeholder={`Answer ${aIndex + 1}`}
                        value={answer.answer_text}
                        onChange={(e) => updateAnswer(qIndex, aIndex, 'answer_text', e.target.value)}
                        disabled={isLoading}
                        className={answer.is_correct ? 'border-primary' : ''}
                      />
                    </div>
                  ))}
                  <p className="text-xs text-muted-foreground">
                    Select the radio button next to the correct answer
                  </p>
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>

      <div className="flex gap-4 justify-end pt-4">
        <Button
          type="button"
          variant="outline"
          onClick={() => router.push('/admin/quizzes')}
          disabled={isLoading}
        >
          Cancel
        </Button>
        <Button type="submit" disabled={isLoading}>
          {isLoading ? (
            <>
              <Loader2 className="h-4 w-4 mr-2 animate-spin" />
              Saving...
            </>
          ) : quiz?.id ? (
            'Update Quiz'
          ) : (
            'Create Quiz'
          )}
        </Button>
      </div>
    </form>
  )
}
