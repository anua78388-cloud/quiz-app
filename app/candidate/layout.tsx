import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import CandidateSidebar from '@/components/candidate/candidate-sidebar'

export default async function CandidateLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const supabase = await createClient()
  
  const { data: { user } } = await supabase.auth.getUser()
  
  if (!user) {
    redirect('/auth/login?role=candidate')
  }

  const { data: profile } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', user.id)
    .single()

  if (!profile) {
    redirect('/auth/login?role=candidate')
  }

  // If admin, redirect to admin panel
  if (profile.role === 'admin') {
    redirect('/admin')
  }

  return (
    <div className="min-h-screen bg-background flex">
      <CandidateSidebar user={profile} />
      <main className="flex-1 overflow-auto">
        {children}
      </main>
    </div>
  )
}
