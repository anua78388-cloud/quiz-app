import { createClient } from '@/lib/supabase/server'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { History, Clock, CheckCircle2 } from 'lucide-react'
import Link from 'next/link'
import { format } from 'date-fns'

export default async function CandidateHistoryPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  const { data: attempts } = await supabase
    .from('quiz_attempts')
    .select(`
      *,
      quiz:quizzes(
        id,
        title,
        category:categories(name)
      )
    `)
    .eq('user_id', user?.id)
    .not('completed_at', 'is', null)
    .order('completed_at', { ascending: false })

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${mins}:${secs.toString().padStart(2, '0')}`
  }

  return (
    <div className="p-6 md:p-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold tracking-tight">My Attempts</h1>
        <p className="text-muted-foreground mt-1">
          View your quiz history and results
        </p>
      </div>

      {attempts && attempts.length > 0 ? (
        <div className="space-y-4">
          {attempts.map((attempt) => {
            const percentage = Math.round((attempt.score / attempt.total_questions) * 100)
            
            return (
              <Link key={attempt.id} href={`/candidate/quizzes/${attempt.quiz_id}`}>
                <Card className="hover:bg-muted/50 transition-colors cursor-pointer">
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between">
                      <div className="space-y-1">
                        <h3 className="font-semibold text-lg">{attempt.quiz?.title}</h3>
                        <div className="flex items-center gap-3 text-sm text-muted-foreground">
                          <Badge variant="secondary">{attempt.quiz?.category?.name}</Badge>
                          <span className="flex items-center gap-1">
                            <Clock className="h-4 w-4" />
                            {formatTime(attempt.total_time_seconds || 0)}
                          </span>
                          <span>
                            {format(new Date(attempt.completed_at!), 'MMM d, yyyy')}
                          </span>
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="text-2xl font-bold">
                          {attempt.score}/{attempt.total_questions}
                        </div>
                        <Badge 
                          className={
                            percentage >= 70 
                              ? 'bg-accent text-accent-foreground' 
                              : percentage >= 50 
                              ? 'bg-yellow-500 text-white'
                              : 'bg-destructive text-destructive-foreground'
                          }
                        >
                          {percentage}%
                        </Badge>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </Link>
            )
          })}
        </div>
      ) : (
        <Card>
          <CardContent className="py-12 text-center">
            <History className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-lg font-medium">No attempts yet</h3>
            <p className="text-muted-foreground mt-1">
              Take a quiz to see your history here
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
