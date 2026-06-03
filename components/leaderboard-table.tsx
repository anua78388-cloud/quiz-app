'use client'

import { useState, useMemo } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { Trophy, Medal, Award, Clock, User } from 'lucide-react'
import { cn } from '@/lib/utils'
import { format } from 'date-fns'

interface LeaderboardAttempt {
  id: string
  quiz_id: string
  user_id: string
  score: number
  total_questions: number
  total_time_seconds: number | null
  completed_at: string
  quiz: {
    id: string
    title: string
    category: { name: string } | null
  } | null
  profile: {
    id: string
    full_name: string | null
    email: string
  } | null
}

interface LeaderboardTableProps {
  attempts: LeaderboardAttempt[]
  quizzes: { id: string; title: string }[]
  currentUserId?: string
  isAdmin?: boolean
}

export default function LeaderboardTable({ 
  attempts, 
  quizzes, 
  currentUserId,
  isAdmin 
}: LeaderboardTableProps) {
  const [selectedQuiz, setSelectedQuiz] = useState<string>('all')

  const filteredAndRanked = useMemo(() => {
    let filtered = attempts

    // Filter by quiz if selected
    if (selectedQuiz !== 'all') {
      filtered = attempts.filter(a => a.quiz_id === selectedQuiz)
    }

    // Sort by: 1) score (desc), 2) time (asc for same score)
    const sorted = [...filtered].sort((a, b) => {
      const scoreA = a.score / a.total_questions
      const scoreB = b.score / b.total_questions
      
      if (scoreB !== scoreA) {
        return scoreB - scoreA // Higher score first
      }
      
      // Same percentage, faster time wins
      return (a.total_time_seconds || 0) - (b.total_time_seconds || 0)
    })

    // Add rank
    return sorted.map((attempt, index) => ({
      ...attempt,
      rank: index + 1,
    }))
  }, [attempts, selectedQuiz])

  const formatTime = (seconds: number | null) => {
    if (!seconds) return '-'
    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${mins}:${secs.toString().padStart(2, '0')}`
  }

  const getRankIcon = (rank: number) => {
    switch (rank) {
      case 1:
        return <Trophy className="h-5 w-5 text-yellow-500" />
      case 2:
        return <Medal className="h-5 w-5 text-gray-400" />
      case 3:
        return <Award className="h-5 w-5 text-amber-600" />
      default:
        return <span className="w-5 text-center font-mono">{rank}</span>
    }
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle>Rankings</CardTitle>
            <CardDescription>
              Ranked by score percentage and time taken
            </CardDescription>
          </div>
          <Select value={selectedQuiz} onValueChange={setSelectedQuiz}>
            <SelectTrigger className="w-[200px]">
              <SelectValue placeholder="Filter by quiz" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Quizzes</SelectItem>
              {quizzes.map((quiz) => (
                <SelectItem key={quiz.id} value={quiz.id}>
                  {quiz.title}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </CardHeader>
      <CardContent>
        {filteredAndRanked.length > 0 ? (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-[60px]">Rank</TableHead>
                <TableHead>Candidate</TableHead>
                <TableHead>Quiz</TableHead>
                <TableHead className="text-center">Score</TableHead>
                <TableHead className="text-center">Time</TableHead>
                <TableHead className="text-right">Date</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredAndRanked.map((attempt) => {
                const percentage = Math.round((attempt.score / attempt.total_questions) * 100)
                const isCurrentUser = attempt.user_id === currentUserId

                return (
                  <TableRow 
                    key={attempt.id}
                    className={cn(isCurrentUser && "bg-primary/5")}
                  >
                    <TableCell>
                      <div className="flex items-center justify-center">
                        {getRankIcon(attempt.rank)}
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <div className="h-8 w-8 rounded-full bg-muted flex items-center justify-center">
                          <User className="h-4 w-4 text-muted-foreground" />
                        </div>
                        <div>
                          <p className={cn("font-medium", isCurrentUser && "text-primary")}>
                            {attempt.profile?.full_name || 'Anonymous'}
                            {isCurrentUser && (
                              <Badge variant="outline" className="ml-2 text-xs">You</Badge>
                            )}
                          </p>
                          {isAdmin && (
                            <p className="text-xs text-muted-foreground">
                              {attempt.profile?.email}
                            </p>
                          )}
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div>
                        <p className="font-medium">{attempt.quiz?.title}</p>
                        <Badge variant="secondary" className="text-xs">
                          {attempt.quiz?.category?.name || 'Uncategorized'}
                        </Badge>
                      </div>
                    </TableCell>
                    <TableCell className="text-center">
                      <div className="flex flex-col items-center">
                        <span className="font-bold">{attempt.score}/{attempt.total_questions}</span>
                        <Badge 
                          className={cn(
                            "text-xs",
                            percentage >= 70 
                              ? 'bg-accent text-accent-foreground' 
                              : percentage >= 50 
                              ? 'bg-yellow-500 text-white'
                              : 'bg-destructive text-destructive-foreground'
                          )}
                        >
                          {percentage}%
                        </Badge>
                      </div>
                    </TableCell>
                    <TableCell className="text-center">
                      <div className="flex items-center justify-center gap-1 text-muted-foreground">
                        <Clock className="h-4 w-4" />
                        {formatTime(attempt.total_time_seconds)}
                      </div>
                    </TableCell>
                    <TableCell className="text-right text-muted-foreground">
                      {format(new Date(attempt.completed_at), 'MMM d, yyyy')}
                    </TableCell>
                  </TableRow>
                )
              })}
            </TableBody>
          </Table>
        ) : (
          <div className="text-center py-12">
            <Trophy className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-lg font-medium">No results yet</h3>
            <p className="text-muted-foreground mt-1">
              {selectedQuiz === 'all' 
                ? 'Complete a quiz to appear on the leaderboard'
                : 'No one has completed this quiz yet'}
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
