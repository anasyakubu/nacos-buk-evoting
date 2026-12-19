import { useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { AdminSidebar } from '@/components/admin/AdminSidebar';
import { AdminTopbar } from '@/components/admin/AdminTopbar';
import { ElectionTabs } from '@/components/admin/ElectionTabs';

const TITLES: Array<[RegExp, string]> = [
  [/^\/admin\/dashboard/, 'Dashboard'],
  [/^\/admin\/elections\/create/, 'Create election'],
  [/^\/admin\/elections\/[^/]+\/candidates/, 'Candidates'],
  [/^\/admin\/elections\/[^/]+\/positions/, 'Positions'],
  [/^\/admin\/elections\/[^/]+\/voters/, 'Voters'],
  [/^\/admin\/elections\/[^/]+\/results/, 'Results'],
  [/^\/admin\/elections\/[^/]+\/edit/, 'Edit election'],
  [/^\/admin\/elections/, 'Elections'],
  [/^\/admin\/student-import/, 'Student import'],
  [/^\/admin\/admins/, 'Administrators'],
  [/^\/admin\/audit-logs/, 'Audit logs'],
  [/^\/admin\/settings/, 'Settings'],
];

const ELECTION_SCOPED = /^\/admin\/elections\/([^/]+)\/(positions|candidates|voters|results|edit)/;

export function AdminLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { pathname } = useLocation();
  const title = TITLES.find(([re]) => re.test(pathname))?.[1] || 'Admin';
  const electionId = pathname.match(ELECTION_SCOPED)?.[1];

  return (
    <div className="flex min-h-screen bg-paper">
      <AdminSidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} />
      <div className="flex min-w-0 flex-1 flex-col">
        <AdminTopbar onMenu={() => setSidebarOpen(true)} title={title} />
        <main className="flex-1 px-4 py-6 sm:px-8 sm:py-8">
          <div className="mx-auto max-w-6xl">
            {electionId && <ElectionTabs id={electionId} />}
            <div key={pathname} className="admin-page">
              <Outlet />
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
