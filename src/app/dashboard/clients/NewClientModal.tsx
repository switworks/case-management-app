'use client'

import { useState } from 'react'
import { Plus, X } from 'lucide-react'
import { createClientRecord } from './actions'

export function NewClientModal() {
  const [isOpen, setIsOpen] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState('')

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setIsSubmitting(true)
    setError('')

    const formData = new FormData(e.currentTarget)
    const result = await createClientRecord(formData)

    setIsSubmitting(false)

    if (result?.error) {
      setError(result.error)
    } else {
      setIsOpen(false)
    }
  }

  return (
    <>
      <button
        onClick={() => setIsOpen(true)}
        className="inline-flex items-center justify-center rounded-md border border-transparent bg-blue-600 px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 sm:w-auto"
      >
        <Plus className="-ml-1 mr-2 h-5 w-5" aria-hidden="true" />
        새 대상자 등록
      </button>

      {isOpen && (
        <div className="fixed inset-0 z-[100] overflow-y-auto">
          {/* 중앙 정렬을 위한 컨테이너 */}
          <div className="flex min-h-full items-center justify-center p-4 text-center sm:p-0">
            
            {/* 배경 오버레이: 클릭 시 닫힘 */}
            <div 
              className="fixed inset-0 bg-slate-500/75 transition-opacity" 
              aria-hidden="true" 
              onClick={() => setIsOpen(false)}
            />

            {/* 모달 본체: relative와 z-index를 주어 오버레이보다 위에 오도록 함 */}
            <div className="relative transform overflow-hidden rounded-lg bg-white px-4 pt-5 pb-4 text-left shadow-xl transition-all sm:my-8 sm:w-full sm:max-w-lg sm:p-6 z-10">
              <div className="absolute top-0 right-0 hidden pt-4 pr-4 sm:block">
                <button
                  type="button"
                  className="rounded-md bg-white text-slate-400 hover:text-slate-500 focus:outline-none"
                  onClick={() => setIsOpen(false)}
                >
                  <span className="sr-only">Close</span>
                  <X className="h-6 w-6" aria-hidden="true" />
                </button>
              </div>
              <div className="sm:flex sm:items-start">
                <div className="mt-3 w-full text-center sm:mt-0 sm:text-left">
                  <h3 className="text-lg font-bold leading-6 text-slate-900" id="modal-title">
                    새 대상자 등록
                  </h3>
                  <div className="mt-2">
                    <p className="text-sm text-slate-500">
                      새로운 사례관리 대상자의 기본 정보를 입력해주세요.
                    </p>
                  </div>
                  <form onSubmit={handleSubmit} className="mt-6 space-y-4 w-full text-left">
                    <div>
                      <label htmlFor="name" className="block text-sm font-medium text-slate-700">이름</label>
                      <input type="text" name="name" id="name" required className="mt-1 block w-full rounded-md border-slate-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm border px-3 py-2 text-slate-900 bg-white" />
                    </div>
                    <div>
                      <label htmlFor="phone" className="block text-sm font-medium text-slate-700">연락처</label>
                      <input type="text" name="phone" id="phone" placeholder="010-0000-0000" className="mt-1 block w-full rounded-md border-slate-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm border px-3 py-2 text-slate-900 bg-white" />
                    </div>
                    <div>
                      <label htmlFor="birth_date" className="block text-sm font-medium text-slate-700">생년월일</label>
                      <input type="date" name="birth_date" id="birth_date" className="mt-1 block w-full rounded-md border-slate-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm border px-3 py-2 text-slate-900 bg-white" />
                    </div>
                    <div>
                      <label htmlFor="notes" className="block text-sm font-medium text-slate-700">특이사항 (선택)</label>
                      <textarea name="notes" id="notes" rows={3} className="mt-1 block w-full rounded-md border-slate-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm border px-3 py-2 text-slate-900 bg-white"></textarea>
                    </div>
                    
                    {error && (
                      <p className="text-sm text-red-600 mt-2">{error}</p>
                    )}

                    <div className="mt-5 sm:mt-4 sm:flex sm:flex-row-reverse gap-2">
                      <button
                        type="submit"
                        disabled={isSubmitting}
                        className="inline-flex w-full justify-center rounded-md border border-transparent bg-blue-600 px-4 py-2 text-base font-medium text-white shadow-sm hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 sm:w-auto sm:text-sm disabled:opacity-50"
                      >
                        {isSubmitting ? '등록 중...' : '등록하기'}
                      </button>
                      <button
                        type="button"
                        className="mt-3 inline-flex w-full justify-center rounded-md border border-slate-300 bg-white px-4 py-2 text-base font-medium text-slate-700 shadow-sm hover:text-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 sm:mt-0 sm:w-auto sm:text-sm"
                        onClick={() => setIsOpen(false)}
                      >
                        취소
                      </button>
                    </div>
                  </form>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  )
}
