import { createClient } from '@/lib/supabase/server'
import Link from 'next/link'
import { Search, ChevronRight } from 'lucide-react'
import { NewClientModal } from './NewClientModal'

export default async function ClientsPage(props: {
  searchParams: Promise<{ q?: string }>
}) {
  const searchParams = await props.searchParams
  const query = searchParams?.q || ''
  const supabase = await createClient()

  const { data: { user } } = await supabase.auth.getUser()

  if (!user) return null

  let dbQuery = supabase
    .from('clients')
    .select('*')
    .eq('user_id', user.id)
    .order('created_at', { ascending: false })

  if (query) {
    dbQuery = dbQuery.ilike('name', `%${query}%`)
  }

  const { data: clients } = await dbQuery

  return (
    <div className="space-y-6">
      <div className="sm:flex sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">대상자 관리</h1>
          <p className="mt-1 text-sm text-slate-500">
            사례관리 대상자 목록을 조회하고 새 대상자를 등록합니다.
          </p>
        </div>
        <div className="mt-4 sm:mt-0 flex gap-3">
          <NewClientModal />
        </div>
      </div>

      <div className="bg-white shadow-sm rounded-xl border border-slate-200 overflow-hidden">
        <div className="p-4 border-b border-slate-200">
          <form className="relative rounded-md shadow-sm max-w-md">
            <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
              <Search className="h-5 w-5 text-slate-400" aria-hidden="true" />
            </div>
            <input
              type="text"
              name="q"
              defaultValue={query}
              className="block w-full rounded-md border-slate-300 pl-10 focus:border-blue-500 focus:ring-blue-500 sm:text-sm py-2 border"
              placeholder="이름으로 대상자 검색..."
            />
          </form>
        </div>

        <ul role="list" className="divide-y divide-slate-200">
          {!clients || clients.length === 0 ? (
            <li className="p-6 text-center text-slate-500">
              검색 결과가 없거나 등록된 대상자가 없습니다.
            </li>
          ) : (
            clients.map((client) => (
              <li key={client.id}>
                <Link href={`/dashboard/clients/${client.id}`} className="block hover:bg-slate-50 transition-colors">
                  <div className="flex items-center px-4 py-4 sm:px-6">
                    <div className="min-w-0 flex-1 flex items-center">
                      <div className="min-w-0 flex-1 px-4 md:grid md:grid-cols-2 md:gap-4">
                        <div>
                          <p className="truncate text-sm font-medium text-blue-600 flex items-center gap-2">
                            {client.name}
                            <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium ${
                              client.status === 'active' ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-100 text-slate-800'
                            }`}>
                              {client.status === 'active' ? '진행중' : '종결'}
                            </span>
                          </p>
                          <p className="mt-2 flex items-center text-sm text-slate-500">
                            <span className="truncate">생년월일: {client.birth_date || '미상'}</span>
                          </p>
                        </div>
                        <div className="hidden md:block">
                          <div>
                            <p className="text-sm text-slate-900">
                              연락처: {client.phone || '없음'}
                            </p>
                          </div>
                        </div>
                      </div>
                    </div>
                    <div>
                      <ChevronRight className="h-5 w-5 text-slate-400" aria-hidden="true" />
                    </div>
                  </div>
                </Link>
              </li>
            ))
          )}
        </ul>
      </div>
    </div>
  )
}
