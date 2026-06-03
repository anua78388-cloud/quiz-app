'use client'

import { useState, useEffect, useCallback } from 'react'
import { createClient } from '@/lib/supabase/client'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Progress } from '@/components/ui/progress'
import { Quiz, Question, Answer, QuizAttempt } from '@/lib/types'
import { cn } from '@/lib/utils'
import { Clock, CheckCircle2, Loader2 } from 'lucide-react'
import { toast } from 'sonner'

interface QuizPlayerProps {
  quiz: Quiz & { 
    questions: (Question & { answers: Answer[] })[]
  }
  attempt: QuizAttempt
  onComplete: () => void
}

export default function QuizPlayer({ quiz, attempt, onComplete }: QuizPlayerProps) {
  const [currentIndex, setCurrentIndex] = useState(0)
  const [selectedAnswer, setSelectedAnswer] = useState<string | null>(null)
  const [timeLeft, setTimeLeft] = useState(quiz.questions[0]?.time_limit || 30)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [answeredQuestions, setAnsweredQuestions] = useState<Set<string>>(new Set())
  const [startTime, setStartTime] = useState(Date.now())
  const [totalTimeSpent, setTotalTimeSpent] = useState(0)

  const currentQuestion = quiz.questions[currentIndex]
  const isLastQuestion = currentIndex === quiz.questions.length - 1
  const progress = ((currentIndex) / quiz.questions.length) * 100

  const submitAnswer = useCallback(async (answerId: string | null, timeTaken: number) => {
    if (answeredQuestions.has(currentQuestion.id)) return
    
    setIsSubmitting(true)
    const supabase = createClient()

    const correctAnswer = currentQuestion.answers.find(a => a.is_correct)
    const isCorrect = answerId === correctAnswer?.id

    const { error } = await supabase.from('attempt_answers').insert({
      attempt_id: attempt.id,
      question_id: currentQuestion.id,
      selected_answer_id: answerId,
      is_correct: isCorrect,
      time_taken_seconds: timeTaken,
    })

    if (error) {
      toast.error('Failed to save answer')
      setIsSubmitting(false)
      return
    }

    setAnsweredQuestions(prev => new Set(prev).add(currentQuestion.id))
    setTotalTimeSpent(prev => prev + timeTaken)

    if (isLastQuestion) {
      // Complete the quiz
      const newTotalTime = totalTimeSpent + timeTaken
      
      // Calculate final score
      const { data: answers } = await supabase
        .from('attempt_answers')
        .select('is_correct')
        .eq('attempt_id', attempt.id)

      const correctCount = (answers?.filter(a => a.is_correct).length || 0) + (isCorrect ? 1 : 0)

      await supabase
        .from('quiz_attempts')
        .update({
          completed_at: new Date().toISOString(),
          total_time_seconds: newTotalTime,
          score: correctCount,
        })
        .eq('id', attempt.id)

      toast.success('Quiz completed!')
      onComplete()
    } else {
      // Move to next question
      setCurrentIndex(prev => prev + 1)
      setSelectedAnswer(null)
      setStartTime(Date.now())
      setTimeLeft(quiz.questions[currentIndex + 1]?.time_limit || 30)
    }

    setIsSubmitting(false)
  }, [answeredQuestions, attempt.id, currentQuestion, isLastQuestion, onComplete, quiz.questions, currentIndex, totalTimeSpent])

  // Timer effect
  useEffect(() => {
    if (timeLeft <= 0) {
      // Time's up - submit with no answer
      const timeTaken = currentQuestion.time_limit
      submitAnswer(null, timeTaken)
      return
    }

    const timer = setInterval(() => {
      setTimeLeft(prev => prev - 1)
    }, 1000)

    return () => clearInterval(timer)
  }, [timeLeft, currentQuestion.time_limit, submitAnswer])

  const handleSubmit = () => {
    const timeTaken = Math.round((Date.now() - startTime) / 1000)
    submitAnswer(selectedAnswer, timeTaken)
  }

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${mins}:${secs.toString().padStart(2, '0')}`
  }

  const timePercentage = (timeLeft / currentQuestion.time_limit) * 100
  const isLowTime = timeLeft <= 10

  return (
    <div className="min-h-screen bg-background p-4 md:p-8">
      <div className="max-w-3xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm text-muted-foreground">Question {currentIndex + 1} of {quiz.questions.length}</p>
            <Progress value={progress} className="w-48 mt-2" />
          </div>
          <div className={cn(
            "flex items-center gap-2 px-4 py-2 rounded-full font-mono text-lg",
            isLowTime ? "bg-destructive/10 text-destructive animate-pulse" : "bg-muted"
          )}>
            <Clock className="h-5 w-5" />
            {formatTime(timeLeft)}
          </div>
        </div>

        {/* Question Card */}
        <Card>
          <CardHeader>
            <CardTitle className="text-xl leading-relaxed">
              {currentQuestion.question_text}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {currentQuestion.answers.map((answer) => (
              <button
                key={answer.id}
                onClick={() => !isSubmitting && setSelectedAnswer(answer.id)}
                disabled={isSubmitting}
                className={cn(
                  "w-full p-4 text-left rounded-lg border-2 transition-all",
                  selectedAnswer === answer.id
                    ? "border-primary bg-primary/5"
                    : "border-border hover:border-primary/50 hover:bg-muted/50",
                  isSubmitting && "opacity-50 cursor-not-allowed"
                )}
              >
                <div className="flex items-center gap-3">
                  <div className={cn(
                    "h-6 w-6 rounded-full border-2 flex items-center justify-center",
                    selectedAnswer === answer.id
                      ? "border-primary bg-primary text-primary-foreground"
                      : "border-muted-foreground"
                  )}>
                    {selectedAnswer === answer.id && (
                      <CheckCircle2 className="h-4 w-4" />
                    )}
                  </div>
                  <span className="text-base">{answer.answer_text}</span>
                </div>
              </button>
            ))}
          </CardContent>
        </Card>

        {/* Timer progress */}
        <div className="space-y-2">
          <Progress 
            value={timePercentage} 
            className={cn(
              "h-2",
              isLowTime && "[&>div]:bg-destructive"
            )}
          />
        </div>

        {/* Submit Button */}
        <div className="flex justify-end">
          <Button
            onClick={handleSubmit}
            disabled={!selectedAnswer || isSubmitting}
            size="lg"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                Submitting...
              </>
            ) : isLastQuestion ? (
              'Finish Quiz'
            ) : (
              'Next Question'
            )}
          </Button>
        </div>
      </div>
    </div>
  )
}
