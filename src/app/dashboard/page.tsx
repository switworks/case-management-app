import { createClient } from '@/lib/supabase/server'

import { Activity, Users, CalendarDays, FileText } from 'lucide-react'
import Link from 'next/link'
import { format } from 'date-fns'
import { ko } from 'date-fns/locale'

export default async function DashboardPage() {
  const supabase = await createClient()

  // Get user info
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    return null
  }

  // Fetch stats: total clients, this month's logs
  const now = new Date()
  const firstDayOfMonth = new Date(now.getFullYear(), now.getMonth(), 1).toISOString()

  const { count: clientsCount } = await supabase
    .from('clients')
    .select('*', { count: 'exact', head: true })
    .eq('user_id', user.id)

  const { count: activeClientsCount } = await supabase
    .from('clients')
    .select('*', { count: 'exact', head: true })
    .eq('user_id', user.id)
    .eq('status', 'active')

  const { count: logsThisMonth } = await supabase
    .from('counseling_logs')
    .select('*', { count: 'exact', head: true })
    .eq('user_id', user.id)
    .gte('log_date', firstDayOfMonth)

  // Fetch recent 5 logs
  const { data: recentLogs } = await supabase
    .from('counseling_logs')
    .select(`
      id,
      log_date,
      type,
      content,
      clients (
        name
      )
    `)
    .eq('user_id', user.id)
    .order('log_date', { ascending: false })
    .limit(5)

  const stats = [
    {
      title: '총 대상자 수',
      value: clientsCount || 0,
      icon: Users,
      description: '등록된 전체 대상자',
      color: 'text-blue-600',
      bgColor: 'bg-blue-100',
    },
    {
      title: '진행중인 사례',
      value: activeClientsCount || 0,
      icon: Activity,
      description: '상태가 "Active"인 대상자',
      color: 'text-emerald-600',
      bgColor: 'bg-emerald-100',
    },
    {
      title: '이번 달 상담',
      value: logsThisMonth || 0,
      icon: CalendarDays,
      description: '이번 달 작성된 상담 일지',
      color: 'text-amber-600',
      bgColor: 'bg-amber-100',
    },
  ]

  const typeLabels: Record<string, string> = {
    office: '내방',
    home: '가정방문',
    phone: '전화',
    etc: '기타'
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">대시보드</h1>
        <p className="mt-1 text-sm text-slate-500">
          사례관리 현황을 한눈에 확인하세요.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {stats.map((item) => (
          <div key={item.title} className="bg-white overflow-hidden shadow-sm rounded-xl border border-slate-200">
            <div className="p-5">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <div className={`p-3 rounded-md ${item.bgColor}`}>
                    <item.icon className={`h-6 w-6 ${item.color}`} aria-hidden="true" />
                  </div>
                </div>
                <div className="ml-5 w-0 flex-1">
                  <dl>
                    <dt className="text-sm font-medium text-slate-500 truncate">{item.title}</dt>
                    <dd>
                      <div className="text-2xl font-bold text-slate-900">{item.value}</div>
                    </dd>
                  </dl>
                </div>
              </div>
            </div>
            <div className="bg-slate-50 px-5 py-3 border-t border-slate-200">
              <div className="text-sm text-slate-500">{item.description}</div>
            </div>
          </div>
        ))}
      </div>

      <div className="bg-white shadow-sm rounded-xl border border-slate-200 overflow-hidden">
        <div className="px-6 py-5 border-b border-slate-200 flex items-center justify-between">
          <h3 className="text-lg leading-6 font-medium text-slate-900 flex items-center gap-2">
            <FileText className="w-5 h-5 text-slate-500" />
            최근 상담 기록
          </h3>
          <Link href="/dashboard/clients" className="text-sm font-medium text-blue-600 hover:text-blue-500">
            대상자 목록 보기 &rarr;
          </Link>
        </div>
        <div className="divide-y divide-slate-200">
          {!recentLogs || recentLogs.length === 0 ? (
            <div className="p-6 text-center text-slate-500">
              최근 작성된 상담 기록이 없습니다.
            </div>
          ) : (
            recentLogs.map((log) => (
              <div key={log.id} className="p-6 hover:bg-slate-50 transition-colors">
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center space-x-3">
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                      {typeLabels[log.type] || log.type}
                    </span>
                    <span className="text-sm font-medium text-slate-900">
                      {/* @ts-ignore - Supabase type inference limitation for joined tables */}
                      {log.clients?.name} 대상자
                    </span>
                  </div>
                  <div className="text-sm text-slate-500">
                    {format(new Date(log.log_date), 'yyyy년 MM월 dd일 HH:mm', { locale: ko })}
                  </div>
                </div>
                <p className="text-sm text-slate-600 line-clamp-2 mt-2">
                  {log.content}
                </p>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  )
}
