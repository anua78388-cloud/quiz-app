export interface Profile {
  id: string
  email: string
  full_name: string | null
  role: 'admin' | 'candidate'
  created_at: string
  updated_at: string
}

export interface Category {
  id: string
  name: string
  description: string | null
  created_by: string | null
  created_at: string
  updated_at: string
}

export interface Quiz {
  id: string
  title: string
  description: string | null
  category_id: string
  created_by: string | null
  is_published: boolean
  created_at: string
  updated_at: string
  category?: Category
  questions?: Question[]
}

export interface Question {
  id: string
  quiz_id: string
  question_text: string
  time_limit: number
  question_order: number
  created_at: string
  updated_at: string
  answers?: Answer[]
}

export interface Answer {
  id: string
  question_id: string
  answer_text: string
  is_correct: boolean
  answer_order: number
  created_at: string
}

export interface QuizAttempt {
  id: string
  quiz_id: string
  user_id: string
  started_at: string
  completed_at: string | null
  total_time_seconds: number | null
  score: number
  total_questions: number
  quiz?: Quiz
  profile?: Profile
}

export interface AttemptAnswer {
  id: string
  attempt_id: string
  question_id: string
  selected_answer_id: string | null
  is_correct: boolean
  time_taken_seconds: number | null
  answered_at: string
}
