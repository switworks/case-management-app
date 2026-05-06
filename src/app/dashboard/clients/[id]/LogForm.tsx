'use client'

import { useState } from 'react'
import { createLogRecord } from '../actions'

export function LogForm({ clientId }: { clientId: string }) {
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState('')

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setIsSubmitting(true)
    setError('')

    const formData = new FormData(e.currentTarget)
    const result = await createLogRecord(clientId, formData)

    setIsSubmitting(false)

    if (result?.error) {
      setError(result.error)
    } else {
      // form reset
      ;(e.target as HTMLFormElement).reset()
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="log_date" className="block text-sm font-medium text-slate-700">상담 일시</label>
          <input type="datetime-local" name="log_date" id="log_date" required className="mt-1 block w-full rounded-md border-slate-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm border px-3 py-2" />
        </div>
        <div>
          <label htmlFor="type" className="block text-sm font-medium text-slate-700">상담 방법</label>
          <select name="type" id="type" required className="mt-1 block w-full rounded-md border-slate-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm border px-3 py-2 bg-white">
            <option value="office">내방 상담</option>
            <option value="home">가정 방문</option>
            <option value="phone">전화 상담</option>
            <option value="etc">기타</option>
          </select>
        </div>
      </div>
      
      <div>
        <label htmlFor="content" className="block text-sm font-medium text-slate-700">상담 내용</label>
        <textarea name="content" id="content" rows={5} required className="mt-1 block w-full rounded-md border-slate-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm border px-3 py-2 placeholder-slate-400" placeholder="상담한 주요 내용과 클라이언트의 반응 등을 상세히 기록하세요."></textarea>
      </div>

      <div>
        <label htmlFor="next_plan" className="block text-sm font-medium text-slate-700">향후 계획 (선택)</label>
        <textarea name="next_plan" id="next_plan" rows={2} className="mt-1 block w-full rounded-md border-slate-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm border px-3 py-2 placeholder-slate-400" placeholder="다음 상담 일정이나 제공할 서비스 계획을 적어주세요."></textarea>
      </div>
      
      {error && (
        <p className="text-sm text-red-600 mt-2">{error}</p>
      )}

      <div className="pt-2 flex justify-end">
        <button
          type="submit"
          disabled={isSubmitting}
          className="inline-flex justify-center rounded-md border border-transparent bg-blue-600 px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:opacity-50"
        >
          {isSubmitting ? '저장 중...' : '상담 일지 저장'}
        </button>
      </div>
    </form>
  )
}
