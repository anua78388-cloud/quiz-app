import { createClient } from '@/lib/supabase/server'
import LeaderboardTable from '@/components/leaderboard-table'

export default async function CandidateLeaderboardPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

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

  // Get available quizzes for filter
  const { data: quizzes } = await supabase
    .from('quizzes')
    .select('id, title')
    .eq('is_published', true)
    .order('title')

  return (
    <div className="p-6 md:p-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold tracking-tight">Leaderboard</h1>
        <p className="text-muted-foreground mt-1">
          See how you stack up against other candidates
        </p>
      </div>

      <LeaderboardTable 
        attempts={attempts || []} 
        quizzes={quizzes || []}
        currentUserId={user?.id}
      />
    </div>
  )
}
