import { createClient } from '@/lib/supabase/server'
import LeaderboardTable from '@/components/leaderboard-table'

export default async function AdminLeaderboardPage() {
  const supabase = await createClient()

  // Get all completed attempts with user info
  const { data: attempts } = await supabase
    .from('quiz_attempts')
    .select(`
      *,
      quiz:quizzes(id, title, category:categories(name)),
      profile:profiles(id, full_name, email)
    `)
    .not('completed_at', 'is', null)
    .order('score', { ascending: false })

  // Get all quizzes for filter
  const { data: quizzes } = await supabase
    .from('quizzes')
    .select('id, title')
    .order('title')

  return (
    <div className="p-6 md:p-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold tracking-tight">Leaderboard</h1>
        <p className="text-muted-foreground mt-1">
          View all candidate scores and rankings
        </p>
      </div>

      <LeaderboardTable 
        attempts={attempts || []} 
        quizzes={quizzes || []}
        isAdmin
      />
    </div>
  )
}
