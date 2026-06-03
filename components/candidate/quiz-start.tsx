'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Quiz, Question, Answer, QuizAttempt } from '@/lib/types'
import { FileQuestion, Clock, Tag, Play, Loader2 } from 'lucide-react'
import QuizPlayer from './quiz-player'
import { toast } from 'sonner'

interface QuizStartProps {
  quiz: Quiz & { 
    category: { id: string; name: string } | null
    questions: (Question & { answers: Answer[] })[]
  }
  existingAttempt: QuizAttempt | null
}

export default function QuizStart({ quiz, existingAttempt }: QuizStartProps) {
  const [isStarting, setIsStarting] = useState(false)
  const [attempt, setAttempt] = useState<QuizAttempt | null>(existingAttempt)
  const [isPlaying, setIsPlaying] = useState(false)
  const router = useRouter()

  const handleStart = async () => {
    setIsStarting(true)
    const supabase = createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
      toast.error('You must be logged in')
      setIsStarting(false)
      return
    }

    if (existingAttempt && !existingAttempt.completed_at) {
      // Resume existing attempt
      setAttempt(existingAttempt)
      setIsPlaying(true)
      setIsStarting(false)
      return
    }

    // Create new attempt
    const { data, error } = await supabase
      .from('quiz_attempts')
      .insert({
        quiz_id: quiz.id,
        user_id: user.id,
        total_questions: quiz.questions.length,
      })
      .select()
      .single()

    if (error) {
      toast.error(error.message)
      setIsStarting(false)
      return
    }

    setAttempt(data)
    setIsPlaying(true)
    setIsStarting(false)
  }

  const handleComplete = () => {
    router.refresh()
  }

  if (isPlaying && attempt) {
    return (
      <QuizPlayer 
        quiz={quiz} 
        attempt={attempt} 
        onComplete={handleComplete}
      />
    )
  }

  const totalTime = quiz.questions.reduce((acc, q) => acc + q.time_limit, 0)

  return (
    <div className="p-6 md:p-8 max-w-2xl mx-auto">
      <Card>
        <CardHeader className="text-center">
          <Badge variant="secondary" className="w-fit mx-auto mb-4">
            <Tag className="h-3 w-3 mr-1" />
            {quiz.category?.name || 'Uncategorized'}
          </Badge>
          <CardTitle className="text-2xl">{quiz.title}</CardTitle>
          {quiz.description && (
            <CardDescription className="text-base">
              {quiz.description}
            </CardDescription>
          )}
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="flex items-center justify-center gap-8 py-4 border-y">
            <div className="text-center">
              <div className="flex items-center justify-center gap-2 text-2xl font-bold text-primary">
                <FileQuestion className="h-6 w-6" />
                {quiz.questions.length}
              </div>
              <p className="text-sm text-muted-foreground">Questions</p>
            </div>
            <div className="text-center">
              <div className="flex items-center justify-center gap-2 text-2xl font-bold text-primary">
                <Clock className="h-6 w-6" />
                {Math.ceil(totalTime / 60)}
              </div>
              <p className="text-sm text-muted-foreground">Minutes (max)</p>
            </div>
          </div>

          <div className="bg-muted/50 rounded-lg p-4 space-y-2">
            <h3 className="font-semibold">Instructions</h3>
            <ul className="text-sm text-muted-foreground space-y-1">
              <li>Each question has a time limit. Answer before time runs out.</li>
              <li>Select one answer per question.</li>
              <li>Your progress is saved automatically.</li>
              <li>Complete all questions to see your final score.</li>
              <li>Your ranking is based on both accuracy and speed.</li>
            </ul>
          </div>

          <Button 
            onClick={handleStart} 
            disabled={isStarting}
            className="w-full"
            size="lg"
          >
            {isStarting ? (
              <>
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                Starting...
              </>
            ) : existingAttempt && !existingAttempt.completed_at ? (
              <>
                <Play className="h-4 w-4 mr-2" />
                Resume Quiz
              </>
            ) : (
              <>
                <Play className="h-4 w-4 mr-2" />
                Start Quiz
              </>
            )}
          </Button>
        </CardContent>
      </Card>
    </div>
  )
}
