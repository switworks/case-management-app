'use server'

import { createClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'

export async function createClientRecord(formData: FormData) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    throw new Error('Not authenticated')
  }

  const name = formData.get('name') as string
  const phone = formData.get('phone') as string
  const birth_date = formData.get('birth_date') as string
  const notes = formData.get('notes') as string

  const { error } = await supabase
    .from('clients')
    .insert({
      user_id: user.id,
      name,
      phone,
      birth_date: birth_date || null,
      notes,
      status: 'active'
    })

  if (error) {
    console.error('Failed to create client:', error)
    return { error: '대상자 등록에 실패했습니다.' }
  }

  revalidatePath('/dashboard/clients')
  revalidatePath('/dashboard')
  return { success: true }
}

export async function createLogRecord(clientId: string, formData: FormData) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    throw new Error('Not authenticated')
  }

  const log_date = formData.get('log_date') as string
  const type = formData.get('type') as 'office' | 'home' | 'phone' | 'etc'
  const content = formData.get('content') as string
  const next_plan = formData.get('next_plan') as string

  const { error } = await supabase
    .from('counseling_logs')
    .insert({
      user_id: user.id,
      client_id: clientId,
      log_date: new Date(log_date).toISOString(),
      type,
      content,
      next_plan
    })

  if (error) {
    console.error('Failed to create log:', error)
    return { error: '상담 일지 등록에 실패했습니다.' }
  }

  revalidatePath(`/dashboard/clients/${clientId}`)
  revalidatePath('/dashboard')
  return { success: true }
}
