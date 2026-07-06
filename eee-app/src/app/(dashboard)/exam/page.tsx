import { ExamPage } from '@/components/exam/ExamPage'
import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'

interface PageProps {
  searchParams: Promise<{ dept?: string; year?: string; sample?: string }>
}

export default async function Exam({ searchParams }: PageProps) {
  const params = await searchParams
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) redirect('/sign-in')

  // Get questions based on context
  let questionsQuery = supabase
    .from('questions')
    .select('*')

  if (params.dept && params.year) {
    // Department exam
    questionsQuery = questionsQuery
      .eq('department_id', params.dept)
      .eq('exam_year_id', params.year)
  } else {
    // Sample exam
    questionsQuery = questionsQuery.eq('is_sample', true)
  }

  const { data: questions } = await questionsQuery.order('question_number')

  // Get settings
  const { data: settings } = await supabase
    .from('app_settings')
    .select('*')
    .in('key', ['show_explanation_immediately', 'pass_percentage'])

  const settingsMap: Record<string, any> = {}
  settings?.forEach(s => { settingsMap[s.key] = s.value })

  return (
    <ExamPage
      questions={questions || []}
      userId={user.id}
      departmentId={params.dept}
      yearId={params.year}
      isSample={!params.dept}
      showExplanationImmediately={settingsMap.show_explanation_immediately === 'true'}
      passPercentage={Number(settingsMap.pass_percentage) || 50}
    />
  )
}
