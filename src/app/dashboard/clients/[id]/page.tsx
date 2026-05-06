import { createClient } from '@/lib/supabase/server'
import { notFound } from 'next/navigation'
import Link from 'next/link'
import { ArrowLeft, UserCircle2, Calendar, Phone, FileText } from 'lucide-react'
import { LogForm } from './LogForm'
import { format } from 'date-fns'
import { ko } from 'date-fns/locale'

export default async function ClientDetailPage(props: {
  params: Promise<{ id: string }>
}) {
  const params = await props.params;
  const { id } = params;
  const supabase = await createClient()

  const { data: { user } } = await supabase.auth.getUser()

  if (!user) return null

  // Fetch client info
  const { data: client, error: clientError } = await supabase
    .from('clients')
    .select('*')
    .eq('id', id)
    .eq('user_id', user.id)
    .single()

  if (clientError || !client) {
    notFound()
  }

  // Fetch logs
  const { data: logs } = await supabase
    .from('counseling_logs')
    .select('*')
    .eq('client_id', id)
    .order('log_date', { ascending: false })

  const typeLabels: Record<string, string> = {
    office: '내방',
    home: '가정방문',
    phone: '전화',
    etc: '기타'
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Link href="/dashboard/clients" className="p-2 -ml-2 rounded-full hover:bg-slate-200 text-slate-500 transition-colors">
          <ArrowLeft className="w-5 h-5" />
        </Link>
        <div>
          <h1 className="text-2xl font-bold text-slate-900">{client.name} 대상자</h1>
          <p className="mt-1 text-sm text-slate-500">상세 정보 및 상담 이력 관리</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column: Info & Form */}
        <div className="lg:col-span-1 space-y-6">
          {/* Client Info Card */}
          <div className="bg-white shadow-sm rounded-xl border border-slate-200 overflow-hidden">
            <div className="p-5 border-b border-slate-200 bg-slate-50">
              <h3 className="text-lg font-medium text-slate-900 flex items-center gap-2">
                <UserCircle2 className="w-5 h-5 text-slate-500" />
                기본 정보
              </h3>
            </div>
            <div className="p-5 space-y-4">
              <div className="flex items-start gap-3">
                <Calendar className="w-5 h-5 text-slate-400 mt-0.5" />
                <div>
                  <p className="text-sm font-medium text-slate-500">생년월일</p>
                  <p className="mt-1 text-sm text-slate-900">{client.birth_date || '미상'}</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Phone className="w-5 h-5 text-slate-400 mt-0.5" />
                <div>
                  <p className="text-sm font-medium text-slate-500">연락처</p>
                  <p className="mt-1 text-sm text-slate-900">{client.phone || '없음'}</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <FileText className="w-5 h-5 text-slate-400 mt-0.5" />
                <div>
                  <p className="text-sm font-medium text-slate-500">특이사항</p>
                  <p className="mt-1 text-sm text-slate-900 whitespace-pre-wrap">{client.notes || '없음'}</p>
                </div>
              </div>
            </div>
          </div>

          {/* New Log Form Card */}
          <div className="bg-white shadow-sm rounded-xl border border-slate-200 overflow-hidden">
            <div className="p-5 border-b border-slate-200 bg-slate-50">
              <h3 className="text-lg font-medium text-slate-900 flex items-center gap-2">
                상담 일지 작성
              </h3>
            </div>
            <div className="p-5">
              <LogForm clientId={client.id} />
            </div>
          </div>
        </div>

        {/* Right Column: History Timeline */}
        <div className="lg:col-span-2">
          <div className="bg-white shadow-sm rounded-xl border border-slate-200 overflow-hidden h-full">
            <div className="p-5 border-b border-slate-200 bg-slate-50">
              <h3 className="text-lg font-medium text-slate-900 flex items-center gap-2">
                상담 이력 ({logs?.length || 0}건)
              </h3>
            </div>
            <div className="p-6">
              {!logs || logs.length === 0 ? (
                <div className="text-center text-slate-500 py-10">
                  작성된 상담 기록이 없습니다.
                </div>
              ) : (
                <div className="flow-root">
                  <ul role="list" className="-mb-8">
                    {logs.map((log, logIdx) => (
                      <li key={log.id}>
                        <div className="relative pb-8">
                          {logIdx !== logs.length - 1 ? (
                            <span className="absolute top-5 left-5 -ml-px h-full w-0.5 bg-slate-200" aria-hidden="true"></span>
                          ) : null}
                          <div className="relative flex items-start space-x-3">
                            <div className="relative">
                              <div className="h-10 w-10 rounded-full bg-blue-100 flex items-center justify-center ring-8 ring-white">
                                <FileText className="h-5 w-5 text-blue-600" aria-hidden="true" />
                              </div>
                            </div>
                            <div className="min-w-0 flex-1 bg-white border border-slate-200 rounded-lg shadow-sm p-4">
                              <div className="mb-2 flex justify-between items-center">
                                <div>
                                  <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-slate-100 text-slate-800">
                                    {typeLabels[log.type] || log.type}
                                  </span>
                                </div>
                                <div className="text-sm text-slate-500">
                                  {format(new Date(log.log_date), 'yyyy. MM. dd HH:mm', { locale: ko })}
                                </div>
                              </div>
                              <p className="text-sm text-slate-700 whitespace-pre-wrap">{log.content}</p>
                              {log.next_plan && (
                                <div className="mt-3 pt-3 border-t border-slate-100">
                                  <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">향후 계획</span>
                                  <p className="mt-1 text-sm text-slate-600 whitespace-pre-wrap">{log.next_plan}</p>
                                </div>
                              )}
                            </div>
                          </div>
                        </div>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
