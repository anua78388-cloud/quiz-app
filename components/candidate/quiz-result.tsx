import Link from 'next/link'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Quiz, Question, Answer, QuizAttempt, AttemptAnswer } from '@/lib/types'
import { CheckCircle2, XCircle, Clock, Trophy, ArrowLeft, RotateCcw } from 'lucide-react'
import { cn } from '@/lib/utils'

interface QuizResultProps {
  quiz: Quiz & { 
    category: { id: string; name: string } | null
    questions: (Question & { answers: Answer[] })[]
  }
  attempt: QuizAttempt & { attempt_answers: AttemptAnswer[] }
}

export default function QuizResult({ quiz, attempt }: QuizResultProps) {
  const score = attempt.score
  const total = attempt.total_questions
  const percentage = Math.round((score / total) * 100)
  const totalTime = attempt.total_time_seconds || 0

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${mins}:${secs.toString().padStart(2, '0')}`
  }

  const getGrade = () => {
    if (percentage >= 90) return { label: 'Excellent!', color: 'text-accent' }
    if (percentage >= 70) return { label: 'Great Job!', color: 'text-primary' }
    if (percentage >= 50) return { label: 'Good Effort', color: 'text-yellow-600' }
    return { label: 'Keep Practicing', color: 'text-muted-foreground' }
  }

  const grade = getGrade()

  // Create a map of question answers
  const answerMap = new Map(
    attempt.attempt_answers.map(a => [a.question_id, a])
  )

  return (
    <div className="p-6 md:p-8 max-w-3xl mx-auto space-y-6">
      {/* Results Summary */}
      <Card>
        <CardHeader className="text-center pb-2">
          <div className="mx-auto mb-4">
            <Trophy className={cn("h-16 w-16", grade.color)} />
          </div>
          <CardTitle className="text-3xl">{grade.label}</CardTitle>
          <CardDescription className="text-base">
            {quiz.title}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-center gap-8 py-6 border-y my-4">
            <div className="text-center">
              <div className="text-4xl font-bold text-primary">{percentage}%</div>
              <p className="text-sm text-muted-foreground">Score</p>
            </div>
            <div className="text-center">
              <div className="text-4xl font-bold">{score}/{total}</div>
              <p className="text-sm text-muted-foreground">Correct</p>
            </div>
            <div className="text-center">
              <div className="flex items-center justify-center gap-1 text-4xl font-bold">
                <Clock className="h-8 w-8" />
                {formatTime(totalTime)}
              </div>
              <p className="text-sm text-muted-foreground">Time</p>
            </div>
          </div>

          <div className="flex gap-3 justify-center">
            <Button asChild variant="outline">
              <Link href="/candidate/quizzes">
                <ArrowLeft className="h-4 w-4 mr-2" />
                Back to Quizzes
              </Link>
            </Button>
            <Button asChild>
              <Link href="/candidate/leaderboard">
                <Trophy className="h-4 w-4 mr-2" />
                View Leaderboard
              </Link>
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Question Review */}
      <Card>
        <CardHeader>
          <CardTitle>Review Answers</CardTitle>
          <CardDescription>See how you did on each question</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {quiz.questions.map((question, index) => {
            const attemptAnswer = answerMap.get(question.id)
            const isCorrect = attemptAnswer?.is_correct
            const selectedAnswerId = attemptAnswer?.selected_answer_id
            const correctAnswer = question.answers.find(a => a.is_correct)

            return (
              <div key={question.id} className="border rounded-lg p-4">
                <div className="flex items-start gap-3 mb-3">
                  <div className={cn(
                    "h-6 w-6 rounded-full flex items-center justify-center shrink-0",
                    isCorrect ? "bg-accent text-accent-foreground" : "bg-destructive text-destructive-foreground"
                  )}>
                    {isCorrect ? (
                      <CheckCircle2 className="h-4 w-4" />
                    ) : (
                      <XCircle className="h-4 w-4" />
                    )}
                  </div>
                  <div>
                    <p className="font-medium">
                      Question {index + 1}
                    </p>
                    <p className="text-muted-foreground">{question.question_text}</p>
                  </div>
                </div>

                <div className="ml-9 space-y-2">
                  {question.answers.map((answer) => {
                    const isSelected = answer.id === selectedAnswerId
                    const isCorrectAnswer = answer.is_correct

                    return (
                      <div
                        key={answer.id}
                        className={cn(
                          "p-2 rounded text-sm",
                          isCorrectAnswer && "bg-accent/10 border border-accent",
                          isSelected && !isCorrectAnswer && "bg-destructive/10 border border-destructive"
                        )}
                      >
                        <div className="flex items-center gap-2">
                          {isCorrectAnswer && (
                            <Badge className="bg-accent text-accent-foreground">Correct</Badge>
                          )}
                          {isSelected && !isCorrectAnswer && (
                            <Badge variant="destructive">Your Answer</Badge>
                          )}
                          {isSelected && isCorrectAnswer && (
                            <Badge className="bg-accent text-accent-foreground">Your Answer</Badge>
                          )}
                          <span>{answer.answer_text}</span>
                        </div>
                      </div>
                    )
                  })}
                  {!selectedAnswerId && (
                    <p className="text-sm text-muted-foreground italic">
                      No answer selected (time expired)
                    </p>
                  )}
                </div>
              </div>
            )
          })}
        </CardContent>
      </Card>
    </div>
  )
}
